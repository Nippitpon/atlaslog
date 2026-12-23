import type { Session, WorkoutSet, ProgramOneRMs, OneRMEntry, OneRMLift } from '@atlaslog/shared'
import { getRpePct, SBD_IDS } from './rpeTable.js'
import { ymdOfISO } from './utils.js'

export const LIFT_ORDER: OneRMLift[] = ['squat', 'bench', 'deadlift']

// The RPE table caps at 10 reps (rpeTable.ts:21) and Brzycki's denominator hits
// zero at 37 reps, so both paths clamp to the same ceiling. Past 10 reps the
// estimate is noise for a powerlifting 1RM — under-reporting beats a spike.
const MAX_REPS = 10

// Keep the estimated series drawable: 150 sessions across a 284px plot is 2px a
// point. Above this we keep the best point per ISO week instead.
const MAX_ESTIMATED_POINTS = 120

// Invert the app's own RPE table: the weight was pct% of 1RM, so 1RM = w / pct.
export function e1rmFromRpe(w: number, reps: number, rpe: number): number {
  const pct = getRpePct(Math.min(reps, MAX_REPS), rpe)
  return pct > 0 ? (w * 100) / pct : 0
}

// Brzycki, not Epley. At 1 rep Brzycki returns exactly w; Epley returns w × 1.033,
// claiming 3.3% more than the single you just completed — a constant upward bias
// on every top single, fatal for a chart that exists to show trend.
export function e1rmFromReps(w: number, reps: number): number {
  const r = Math.min(reps, MAX_REPS)
  return (w * 36) / (37 - r)
}

export function setE1RM(set: Pick<WorkoutSet, 'w' | 'r' | 'rpe'>): number | null {
  if (!(set.w > 0) || !(set.r > 0)) return null
  if (set.rpe != null && set.rpe > 0) {
    const v = e1rmFromRpe(set.w, set.r, set.rpe)
    return v > 0 ? v : null
  }
  return e1rmFromReps(set.w, set.r)
}

export interface OneRMPoint {
  date: string                   // ISO
  t: number                      // epoch ms — the chart's x, parsed once here
  value: number                  // kg, unrounded; round at display time
  kind: 'logged' | 'estimated'
  entryId?: string               // logged → deletable
  sessionId?: string             // estimated → traceable back to the session
  reps?: number
  rpe?: number
  basis?: 'rpe' | 'reps'         // which formula produced it
}

export interface LiftSeries {
  lift: OneRMLift
  manual: OneRMPoint[]
  estimated: OneRMPoint[]
}

// Keep the best point per bucket, preserving chronological order.
function bestPer(points: OneRMPoint[], keyOf: (d: Date) => string): OneRMPoint[] {
  const byKey = new Map<string, OneRMPoint>()
  for (const p of points) {
    const key = keyOf(new Date(p.t))
    const cur = byKey.get(key)
    if (!cur || p.value > cur.value) byKey.set(key, p)
  }
  return [...byKey.values()].sort((a, b) => a.t - b.t)
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function weekKey(d: Date): string {
  const w = new Date(d)
  w.setHours(0, 0, 0, 0)
  w.setDate(w.getDate() - w.getDay())
  return dayKey(w)
}

// Two sessions on the same day would plot at the same x and draw as a vertical
// spike, so the estimated trend keeps one point per calendar day. Long histories
// thin further to one per week — 150 points across a 284px plot is 2px apiece.
function thinEstimated(points: OneRMPoint[]): OneRMPoint[] {
  const daily = bestPer(points, dayKey)
  return daily.length <= MAX_ESTIMATED_POINTS ? daily : bestPer(daily, weekKey)
}

// One max-e1RM point per (session, lift). Main sets only, completed sets only,
// SBD only. Both series come back oldest → newest so the chart reads left to right.
export function buildLiftSeries(history: Session[], entries: OneRMEntry[]): LiftSeries[] {
  const manual = new Map<OneRMLift, OneRMPoint[]>()
  const estimated = new Map<OneRMLift, OneRMPoint[]>()
  for (const lift of LIFT_ORDER) {
    manual.set(lift, [])
    estimated.set(lift, [])
  }

  for (const entry of entries) {
    const bucket = manual.get(entry.lift)
    if (!bucket) continue
    bucket.push({
      date: entry.date,
      t: new Date(entry.date).getTime(),
      value: entry.weightKg,
      kind: 'logged',
      entryId: entry.id,
    })
  }

  for (const session of history) {
    const best = new Map<OneRMLift, OneRMPoint>()
    for (const ex of session.exercises ?? []) {
      if (!ex.isMain) continue
      const lift = SBD_IDS[ex.exerciseId]
      if (!lift) continue
      for (const st of ex.sets) {
        if (!st.done) continue
        const value = setE1RM(st)
        if (value == null) continue
        const cur = best.get(lift)
        if (cur && cur.value >= value) continue
        best.set(lift, {
          date: session.date,
          t: new Date(session.date).getTime(),
          value,
          kind: 'estimated',
          sessionId: session.id,
          reps: st.r,
          rpe: st.rpe,
          basis: st.rpe != null && st.rpe > 0 ? 'rpe' : 'reps',
        })
      }
    }
    for (const [lift, point] of best) estimated.get(lift)?.push(point)
  }

  return LIFT_ORDER.map(lift => ({
    lift,
    manual: (manual.get(lift) ?? []).sort((a, b) => a.t - b.t),
    estimated: thinEstimated((estimated.get(lift) ?? []).sort((a, b) => a.t - b.t)),
  }))
}

export function latestEntryFor(entries: OneRMEntry[], lift: OneRMLift): OneRMEntry | undefined {
  let latest: OneRMEntry | undefined
  for (const e of entries) {
    if (e.lift !== lift) continue
    if (!latest || e.date.localeCompare(latest.date) > 0) latest = e
  }
  return latest
}

// Oldest logged value per lift — the baseline the current total is measured against.
export function firstOneRMs(entries: OneRMEntry[], fallback: ProgramOneRMs): ProgramOneRMs {
  const out = { ...fallback }
  const seen = new Set<OneRMLift>()
  for (const e of [...entries].sort((a, b) => a.date.localeCompare(b.date))) {
    if (seen.has(e.lift)) continue
    seen.add(e.lift)
    out[e.lift] = e.weightKg
  }
  return out
}

export interface TotalPoint {
  day: string        // local YYYY-MM-DD — one point per test day
  date: string       // ISO of the newest entry that day
  t: number
  value: number
  delta: number      // vs the previous point; 0 on the first
  note?: string
  entryIds: string[] // the rows logged that day — where the day's note lives
}

// SBD total as it stood on each day a 1RM was logged. A lift not yet tested by
// that day counts at its baseline, so the first point always equals the
// firstOneRMs() total and the line only moves when a lift actually changes.
// Grouped by local day, not raw timestamp: "today" entries carry the real
// instant, so S/B/D logged minutes apart would otherwise be three points.
export function buildTotalSeries(entries: OneRMEntry[], fallback: ProgramOneRMs): TotalPoint[] {
  const current = firstOneRMs(entries, fallback)
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const out: TotalPoint[] = []
  let i = 0
  while (i < sorted.length) {
    const day = ymdOfISO(sorted[i]!.date)
    const group: OneRMEntry[] = []
    while (i < sorted.length && ymdOfISO(sorted[i]!.date) === day) group.push(sorted[i++]!)
    for (const e of group) current[e.lift] = e.weightKg
    const value = Math.round((current.squat + current.bench + current.deadlift) * 10) / 10
    const prev = out[out.length - 1]
    const last = group[group.length - 1]!
    out.push({
      day,
      date: last.date,
      t: new Date(last.date).getTime(),
      value,
      delta: prev ? Math.round((value - prev.value) * 10) / 10 : 0,
      note: [...group].reverse().find(e => e.note?.trim())?.note,
      entryIds: group.map(e => e.id),
    })
  }
  return out
}

// Newest logged value per lift, falling back per-lift when history has none for it.
export function latestOneRMs(entries: OneRMEntry[], fallback: ProgramOneRMs): ProgramOneRMs {
  const out = { ...fallback }
  for (const lift of LIFT_ORDER) {
    const latest = latestEntryFor(entries, lift)
    if (latest) out[lift] = latest.weightKg
  }
  return out
}

export interface OneRMCandidate {
  lift: OneRMLift
  weightKg: number
  from: number
}

// Heaviest completed single per S/B/D that beats the current 1RM — offered at
// Finish. Singles only: a multi-rep set is an estimate, and ×0 is a miss.
export function trainingOneRMCandidates(
  exercises: { exerciseId: string; sets: Pick<WorkoutSet, 'done' | 'w' | 'r'>[] }[],
  current: ProgramOneRMs,
): OneRMCandidate[] {
  const best: Partial<Record<OneRMLift, number>> = {}
  for (const ex of exercises) {
    const lift = SBD_IDS[ex.exerciseId]
    if (!lift) continue
    for (const s of ex.sets) {
      if (!s.done || s.r !== 1 || !(s.w > current[lift])) continue
      if (best[lift] == null || s.w > best[lift]!) best[lift] = s.w
    }
  }
  return LIFT_ORDER.filter(l => best[l] != null).map(l => ({ lift: l, weightKg: best[l]!, from: current[l] }))
}
