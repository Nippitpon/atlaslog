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
type QueueEntry = { userId: string | null; op: SyncOp }

function readQueue(): QueueEntry[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown[]
    return parsed.map(e =>
      // migrate legacy bare-op entries (pre user-scoping) → unknown owner
      e && typeof e === 'object' && 'op' in (e as object)
        ? (e as QueueEntry)
        : { userId: null, op: e as SyncOp }
    )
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

function enqueue(op: SyncOp, userId: string | null) {
  const q = readQueue()
  // Program state is a full snapshot — only the latest per user matters
  if (op.kind === 'program-state-upsert') {
    writeQueue([
      ...q.filter(e => !(e.op.kind === 'program-state-upsert' && e.userId === userId)),
      { userId, op },
    ])
  } else {
    writeQueue([...q, { userId, op }])
  }
}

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
  const queued = readQueue()
  if (queued.length === 0) return

  const { data }: { data: { user: User | null } } = await supabase.auth.getUser()
  if (!data.user) return

  const currentId = data.user.id
  flushing = true
  const remaining: QueueEntry[] = []
  try {
    for (const entry of queued) {
      // Never write another user's queued op under the current account —
      // keep it so the rightful owner can flush it when they sign in here.
      // Legacy/unowned entries (userId null) belong to the active user.
      if (entry.userId && entry.userId !== currentId) {
        remaining.push(entry)
        continue
      }
      try {
        await runOp(entry.op, currentId)
      } catch {
        remaining.push(entry)
      }
    }
  } finally {
    writeQueue(remaining)
    flushing = false
  }
}
