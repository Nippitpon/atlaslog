import type { Session, StructuredProgram, ProgramStateSnapshot, BodyMetricEntry, RunEntry, Exercise, OneRMEntry } from '@atlaslog/shared'
import { supabase } from './supabase.js'
import type { User } from '@supabase/supabase-js'

const QUEUE_KEY = 'atlas:v1:sync-queue'

type SyncOp =
  | { kind: 'session-upsert'; payload: Session }
  | { kind: 'program-upsert'; payload: StructuredProgram }
  | { kind: 'program-delete'; payload: { id: string } }
  | { kind: 'program-state-upsert'; payload: ProgramStateSnapshot }
  | { kind: 'body-metric-upsert'; payload: BodyMetricEntry }
  | { kind: 'body-metric-delete'; payload: { id: string } }
  | { kind: 'run-upsert'; payload: RunEntry }
  | { kind: 'run-delete'; payload: { id: string } }
  | { kind: 'one-rm-upsert'; payload: OneRMEntry }
  | { kind: 'one-rm-delete'; payload: { id: string } }
  | { kind: 'exercise-upsert'; payload: Exercise }
  | { kind: 'exercise-delete'; payload: { id: string } }

// Each entry remembers WHO queued it. At flush time we only write entries that
// belong to the currently signed-in user, so switching accounts on a shared
// device can never sync one user's pending ops under another user's account.
// `qid` lets a flush remove exactly the entries it sent, so an op queued while
// the flush is in flight survives.
type QueueEntry = { qid: string; userId: string | null; op: SyncOp }

const LAST_USER_KEY = 'atlas:v1:last-user'

function newQid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function readQueue(): QueueEntry[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown[]
    let migrated = false
    const entries = parsed.map(e => {
      // legacy bare-op entries (pre user-scoping) → unknown owner
      const entry = e && typeof e === 'object' && 'op' in (e as object)
        ? (e as QueueEntry)
        : { qid: '', userId: null, op: e as SyncOp }
      if (entry.qid) return entry
      migrated = true
      return { ...entry, qid: newQid() }
    })
    // Persist minted qids, or the next read would mint different ones.
    if (migrated) writeQueue(entries)
    return entries
  } catch {
    return []
  }
}

function writeQueue(entries: QueueEntry[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(entries))
  } catch {
    // ignore quota / serialization errors
  }
}

function lastUser(): string | null {
  try {
    return localStorage.getItem(LAST_USER_KEY)
  } catch {
    return null
  }
}

// Called whenever a user is known to be signed in. Unowned entries (queued
// while signed out) are handed to the PREVIOUS user — almost always the device
// owner whose session lapsed — never to whoever happens to sign in next. Only
// when no user was ever recorded (first run of this code, or a fresh device)
// does the current user claim them, which matches the old behaviour once.
export function rememberUser(userId: string) {
  const prev = lastUser()
  const q = readQueue()
  if (q.some(e => e.userId === null)) {
    const owner = prev ?? userId
    writeQueue(q.map(e => (e.userId === null ? { ...e, userId: owner } : e)))
  }
  try {
    localStorage.setItem(LAST_USER_KEY, userId)
  } catch {
    // ignore
  }
}

// `userId` null = no session right now; attribute it to the last signed-in user.
function enqueue(op: SyncOp, userId: string | null) {
  const owner = userId ?? lastUser()
  const q = readQueue()
  const entry: QueueEntry = { qid: newQid(), userId: owner, op }
  // Program state is a full snapshot — only the latest per user matters
  if (op.kind === 'program-state-upsert') {
    writeQueue([
      ...q.filter(e => !(e.op.kind === 'program-state-upsert' && e.userId === owner)),
      entry,
    ])
  } else {
    writeQueue([...q, entry])
  }
}

// Ops still waiting for this user, oldest first. A cloud load must lay these
// over what it fetched — the cloud hasn't seen them yet.
export function pendingOps(userId: string): SyncOp[] {
  return readQueue().filter(e => e.userId === userId).map(e => e.op)
}

type PendingKinds = { upsert: SyncOp['kind']; del?: SyncOp['kind'] }

// Replays pending upserts/deletes (in queue order) onto a list fetched from the cloud.
export function applyPending<T extends { id: string }>(list: T[], ops: SyncOp[], kinds: PendingKinds): T[] {
  let out = list
  for (const op of ops) {
    if (op.kind === kinds.upsert) {
      const item = op.payload as unknown as T
      out = out.some(x => x.id === item.id) ? out.map(x => (x.id === item.id ? item : x)) : [item, ...out]
    } else if (kinds.del && op.kind === kinds.del) {
      const { id } = op.payload as { id: string }
      out = out.filter(x => x.id !== id)
    }
  }
  return out
}

export type { SyncOp }

function sessionRow(session: Session, userId: string) {
  return {
    id: session.id,
    user_id: userId,
    program_id: session.programId,
    name: session.name,
    date: session.date,
    duration: session.duration,
    volume: session.volume,
    set_count: session.setCount,
    exercises: session.exercises,
  }
}

async function runOp(op: SyncOp, userId: string): Promise<void> {
  if (op.kind === 'session-upsert') {
    const { error } = await supabase.from('sessions').upsert(sessionRow(op.payload, userId))
    if (error) throw error
  } else if (op.kind === 'program-upsert') {
    const { error } = await supabase
      .from('custom_programs')
      .upsert({ id: op.payload.id, user_id: userId, program: op.payload })
    if (error) throw error
  } else if (op.kind === 'program-state-upsert') {
    const { error } = await supabase.from('program_state').upsert({
      user_id: userId,
      progress: op.payload.progress,
      configs: op.payload.configs,
      custom_accessories: op.payload.customAccessories,
      program_meta: op.payload.programMeta ?? {},
      bio: op.payload.bio ?? {},
      personal_one_rms: op.payload.personalOneRMs ?? null,
      program_completions: op.payload.programCompletions ?? [],
      updated_at: new Date().toISOString(),
    })
    if (error) throw error
  } else if (op.kind === 'body-metric-upsert') {
    const { error } = await supabase.from('body_metrics').upsert({
      id: op.payload.id,
      user_id: userId,
      date: op.payload.date,
      weight_kg: op.payload.weightKg,
      skeletal_muscle_kg: op.payload.skeletalMuscleKg ?? null,
      body_fat_pct: op.payload.bodyFatPct ?? null,
    })
    if (error) throw error
  } else if (op.kind === 'body-metric-delete') {
    const { error } = await supabase.from('body_metrics').delete().eq('id', op.payload.id)
    if (error) throw error
  } else if (op.kind === 'run-upsert') {
    const { error } = await supabase.from('runs').upsert({
      id: op.payload.id,
      user_id: userId,
      date: op.payload.date,
      distance_km: op.payload.distanceKm,
      duration_min: op.payload.durationMin,
      note: op.payload.note ?? null,
      day_ref: op.payload.dayRef ?? null,
    })
    if (error) throw error
  } else if (op.kind === 'run-delete') {
    const { error } = await supabase.from('runs').delete().eq('id', op.payload.id)
    if (error) throw error
  } else if (op.kind === 'one-rm-upsert') {
    const { error } = await supabase.from('one_rm_records').upsert({
      id: op.payload.id,
      user_id: userId,
      date: op.payload.date,
      lift: op.payload.lift,
      weight_kg: op.payload.weightKg,
      source: op.payload.source ?? 'manual',
      note: op.payload.note ?? null,
    })
    if (error) throw error
  } else if (op.kind === 'one-rm-delete') {
    const { error } = await supabase.from('one_rm_records').delete().eq('id', op.payload.id)
    if (error) throw error
  } else if (op.kind === 'exercise-upsert') {
    const { error } = await supabase.from('custom_exercises').upsert({
      id: op.payload.id,
      name: op.payload.name,
      muscle_group: op.payload.group,
      equipment: op.payload.equipment || null,
      created_by: userId,
    })
    if (error) throw error
  } else if (op.kind === 'exercise-delete') {
    const { error } = await supabase.from('custom_exercises').delete().eq('id', op.payload.id)
    if (error) throw error
  } else {
    const { error } = await supabase.from('custom_programs').delete().eq('id', op.payload.id)
    if (error) throw error
  }
}

async function attempt(op: SyncOp, userId: string): Promise<void> {
  try {
    await runOp(op, userId)
  } catch {
    enqueue(op, userId)
  }
}

export async function syncSession(session: Session) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'session-upsert', payload: session }, null)
  await attempt({ kind: 'session-upsert', payload: session }, data.user.id)
}

export async function syncProgramUpsert(program: StructuredProgram) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'program-upsert', payload: program }, null)
  await attempt({ kind: 'program-upsert', payload: program }, data.user.id)
}

export async function syncProgramDelete(id: string) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'program-delete', payload: { id } }, null)
  await attempt({ kind: 'program-delete', payload: { id } }, data.user.id)
}

export async function syncProgramState(snapshot: ProgramStateSnapshot) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'program-state-upsert', payload: snapshot }, null)
  await attempt({ kind: 'program-state-upsert', payload: snapshot }, data.user.id)
}

export async function syncBodyMetric(entry: BodyMetricEntry) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'body-metric-upsert', payload: entry }, null)
  await attempt({ kind: 'body-metric-upsert', payload: entry }, data.user.id)
}

export async function syncBodyMetricDelete(id: string) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'body-metric-delete', payload: { id } }, null)
  await attempt({ kind: 'body-metric-delete', payload: { id } }, data.user.id)
}

export async function syncRun(entry: RunEntry) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'run-upsert', payload: entry }, null)
  await attempt({ kind: 'run-upsert', payload: entry }, data.user.id)
}

export async function syncRunDelete(id: string) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'run-delete', payload: { id } }, null)
  await attempt({ kind: 'run-delete', payload: { id } }, data.user.id)
}

export async function syncOneRM(entry: OneRMEntry) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'one-rm-upsert', payload: entry }, null)
  await attempt({ kind: 'one-rm-upsert', payload: entry }, data.user.id)
}

export async function syncOneRMDelete(id: string) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'one-rm-delete', payload: { id } }, null)
  await attempt({ kind: 'one-rm-delete', payload: { id } }, data.user.id)
}

export async function syncExercise(ex: Exercise) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'exercise-upsert', payload: ex }, null)
  await attempt({ kind: 'exercise-upsert', payload: ex }, data.user.id)
}

export async function syncExerciseDelete(id: string) {
  const { data } = await supabase.auth.getUser()
  if (!data.user) return enqueue({ kind: 'exercise-delete', payload: { id } }, null)
  await attempt({ kind: 'exercise-delete', payload: { id } }, data.user.id)
}

let flushing = false

export async function flushQueue() {
  if (flushing) return
  if (readQueue().length === 0) return

  // Claimed before the first await, so a second caller (init + SIGNED_IN fire
  // together) can't start a parallel flush that sends the same ops again.
  flushing = true
  const sent = new Set<string>()
  try {
    const { data }: { data: { user: User | null } } = await supabase.auth.getUser()
    if (!data.user) return
    const currentId = data.user.id
    rememberUser(currentId)
    // Re-read: rememberUser may have just assigned owners to unowned entries.
    for (const entry of readQueue()) {
      // Never write another user's queued op under the current account —
      // keep it so the rightful owner can flush it when they sign in here.
      if (entry.userId !== currentId) continue
      try {
        await runOp(entry.op, currentId)
        sent.add(entry.qid)
      } catch {
        // stays queued
      }
    }
  } finally {
    // Read again rather than writing a stale copy: ops enqueued mid-flush must survive.
    writeQueue(readQueue().filter(e => !sent.has(e.qid)))
    flushing = false
  }
}
