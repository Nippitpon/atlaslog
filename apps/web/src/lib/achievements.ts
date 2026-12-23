import type {
  AchievementCategory, AchievementProgress, AchievementTier, BodyMetricEntry, OneRMEntry, OneRMLift,
  ProgramCompletion, ProgramProgressState, RunEntry, Session, StructuredProgram,
} from '@atlaslog/shared'
import { ACHIEVEMENT_SPECS, RULES, type AchievementSpec } from './achievementConfig.js'
import { SBD_IDS } from './rpeTable.js'
import { isLiftedSet, prDaysByLift } from './sessionStats.js'
import { startOfTrainingWeek } from './programStatus.js'
import { getExercise, ymdLocal, ymdOfISO } from './utils.js'

// Everything the engine reads. All of it already exists in the stores (and, for
// a coach, in the athlete's synced rows) — nothing new is asked of the user.
export interface AchievementData {
  history: Session[]
  runs: RunEntry[]
  oneRMHistory: OneRMEntry[]
  bodyMetrics: BodyMetricEntry[]
  programs: StructuredProgram[]
  progress: ProgramProgressState
  completions: ProgramCompletion[]
}

const LADDER: AchievementTier[] = ['bronze', 'silver', 'gold', 'platinum']
const DAY_MS = 86_400_000

// ─── Shared derivations (used by both achievements and EXP) ──────────────────

// Only real training counts: a session with at least one lifted set (a ×0 miss alone is not training), a run with
// distance. Old sessions saved before `exercises` existed fall back to setCount.
export function realSessions(history: Session[]): Session[] {
  return history.filter(s => s.exercises
    ? s.exercises.some(e => e.sets.some(isLiftedSet))
    : s.setCount > 0)
}
export const realRuns = (runs: RunEntry[]): RunEntry[] => runs.filter(r => r.distanceKm > 0)

// Mon-start week key, the same week startOfTrainingWeek and the History calendar use.
export const weekKey = (iso: string): string => ymdLocal(startOfTrainingWeek(new Date(iso)))

function weekIndex(weekYmd: string): number {
  const [y, m, d] = weekYmd.split('-').map(Number)
  return Math.round(Date.UTC(y!, m! - 1, d!) / (7 * DAY_MS))
}

// For each qualifying week, how many consecutive qualifying weeks end there.
export function streakByWeek(weeks: Iterable<string>): Map<string, number> {
  const sorted = [...new Set(weeks)].sort()
  const out = new Map<string, number>()
  let prev: number | null = null
  let run = 0
  for (const w of sorted) {
    const i = weekIndex(w)
    run = prev != null && i === prev + 1 ? run + 1 : 1
    out.set(w, run)
    prev = i
  }
  return out
}
const longestStreak = (weeks: Iterable<string>): number => Math.max(0, ...streakByWeek(weeks).values())

function countBy<T>(items: T[], key: (t: T) => string): Map<string, number> {
  const m = new Map<string, number>()
  for (const it of items) m.set(key(it), (m.get(key(it)) ?? 0) + 1)
  return m
}

// Day refs ('program/week/day') that have real training logged against them —
// sessions carry it in programId, runs in dayRef. Survives a program restart,
// unlike progress, so "trained this day" can't be lost by pressing Restart.
export function trainedDayRefs(sessions: Session[], runs: RunEntry[]): Map<string, string> {
  const first = new Map<string, string>()
  const add = (ref: string | undefined, date: string) => {
    if (!ref || ref.split('/').length !== 3) return
    const cur = first.get(ref)
    if (!cur || date < cur) first.set(ref, date)
  }
  for (const s of sessions) add(s.programId, s.date)
  for (const r of runs) add(r.dayRef, r.date)
  return first
}

// Program weeks in which every day was trained, with the date the last day was.
export function trainedWeeks(
  programs: StructuredProgram[],
  dayRefs: Map<string, string>,
): { program: StructuredProgram; weekId: string; phase: string; date: string }[] {
  const out: { program: StructuredProgram; weekId: string; phase: string; date: string }[] = []
  for (const program of programs) {
    for (const week of program.weeks) {
      if (!week.days.length) continue
      const dates = week.days.map(d => dayRefs.get(`${program.id}/${week.id}/${d.id}`))
      if (dates.some(d => !d)) continue
      out.push({ program, weekId: week.id, phase: week.phase, date: dates.sort().at(-1)! })
    }
  }
  return out
}

// One PR per lift per week, from either a session e1RM beating every earlier one
// (prDaysByLift) or a 1RM test beating every earlier test for that lift. The
// first value of each source is a baseline, never a PR.
export function prEvents(history: Session[], oneRMHistory: OneRMEntry[]): { lift: OneRMLift; date: string }[] {
  const raw: { lift: OneRMLift; date: string }[] = []
  for (const [ymd, prs] of prDaysByLift(history)) for (const pr of prs) raw.push({ lift: pr.lift, date: ymd })
  const best = new Map<OneRMLift, number>()
  for (const e of [...oneRMHistory].sort((a, b) => a.date.localeCompare(b.date))) {
    const prior = best.get(e.lift)
    if (prior != null && e.weightKg > prior) raw.push({ lift: e.lift, date: ymdOfISO(e.date) })
    if (prior == null || e.weightKg > prior) best.set(e.lift, e.weightKg)
  }
  const seen = new Set<string>()
  return raw
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter(p => {
      const k = `${p.lift}@${weekKey(p.date)}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
}

export function muscleGroupsByWeek(sessions: Session[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>()
  const tracked = new Set<string>(RULES.muscleGroups)
  for (const s of sessions) {
    for (const ex of s.exercises ?? []) {
      if (!ex.sets.some(isLiftedSet)) continue
      const group = getExercise(ex.exerciseId).group
      if (!tracked.has(group)) continue
      const k = weekKey(s.date)
      const set = out.get(k) ?? new Set<string>()
      set.add(group)
      out.set(k, set)
    }
  }
  return out
}

// Best 1RM per lift as of each test date (running max), for Total / BW ratios.
function totalsOverTime(oneRMHistory: OneRMEntry[]): { date: string; total: number }[] {
  const best: Partial<Record<OneRMLift, number>> = {}
  const out: { date: string; total: number }[] = []
  for (const e of [...oneRMHistory].sort((a, b) => a.date.localeCompare(b.date))) {
    best[e.lift] = Math.max(best[e.lift] ?? 0, e.weightKg)
    out.push({ date: e.date, total: (best.squat ?? 0) + (best.bench ?? 0) + (best.deadlift ?? 0) })
  }
  return out
}

// Body weight from the weigh-in closest in time to `iso`.
function weightNear(bodyMetrics: BodyMetricEntry[], iso: string): number | undefined {
  const t = new Date(iso).getTime()
  let best: BodyMetricEntry | undefined
  for (const m of bodyMetrics) {
    if (!(m.weightKg > 0)) continue
    if (!best || Math.abs(new Date(m.date).getTime() - t) < Math.abs(new Date(best.date).getTime() - t)) best = m
  }
  return best?.weightKg
}

const paceOf = (r: RunEntry) => r.durationMin / r.distanceKm

function skipPctOf(c: ProgramCompletion, data: AchievementData): number | undefined {
  if (c.skipPct != null) return c.skipPct
  // Rows recorded before skipPct existed: read it off progress if still there.
  const program = data.programs.find(p => p.id === c.programId)
  if (!program) return undefined
  const days = program.weeks.flatMap(w => w.days.map(d => data.progress[program.id]?.[w.id]?.[d.id]))
  if (!days.length || days.some(s => s !== 'done' && s !== 'skipped')) return undefined
  return days.filter(s => s === 'skipped').length / days.length
}

// ─── Measurements — one per achievement id ───────────────────────────────────

// null = can't be measured (no body weight). Special achievements measure 1 / 0.
type Measure = (d: AchievementData, x: Derived) => number | null

interface Derived {
  sessions: Session[]
  runs: RunEntry[]
  workoutDates: string[]
  dayRefs: Map<string, string>
}

const bestLift = (d: AchievementData, lift: OneRMLift) =>
  Math.max(0, ...d.oneRMHistory.filter(e => e.lift === lift).map(e => e.weightKg))
const bestTotal = (d: AchievementData) =>
  bestLift(d, 'squat') + bestLift(d, 'bench') + bestLift(d, 'deadlift')
const flag = (b: boolean) => (b ? 1 : 0)

const MEASURES: Record<string, Measure> = {
  'fit.first-step': (_, x) => flag(x.sessions.length > 0),
  'fit.showing-up': (_, x) => x.sessions.length + x.runs.length,
  'fit.weekly-habit': (_, x) => {
    const perWeek = countBy(x.workoutDates, weekKey)
    return longestStreak([...perWeek].filter(([, n]) => n >= RULES.weeklyHabitMinWorkouts).map(([w]) => w))
  },
  'fit.time-under-iron': (_, x) =>
    (x.sessions.reduce((a, s) => a + s.duration, 0) + x.runs.reduce((a, r) => a + r.durationMin, 0)) / 60,
  'fit.heavy-mover': (_, x) => x.sessions.reduce((a, s) => a + s.volume, 0) / 1000,
  'fit.full-body-week': (_, x) =>
    [...muscleGroupsByWeek(x.sessions).values()].filter(g => g.size >= RULES.muscleGroups.length).length,
  'fit.know-yourself': d => new Set(d.bodyMetrics.map(m => weekKey(m.date))).size,
  'fit.composition-check': d => flag(d.bodyMetrics.some(m => m.bodyFatPct != null || m.skeletalMuscleKg != null)),
  'fit.comeback': (_, x) => {
    const t = [...x.workoutDates].sort().map(iso => new Date(iso).getTime())
    return flag(t.some((v, i) => i > 0 && v - t[i - 1]! >= RULES.comebackGapDays * DAY_MS))
  },
  'fit.early-bird': (_, x) => x.workoutDates.filter(iso => new Date(iso).getHours() < RULES.earlyBirdBeforeHour).length,

  'pl.tested': d => flag(d.oneRMHistory.length > 0),
  'pl.plate-squat': d => bestLift(d, 'squat'),
  'pl.plate-bench': d => bestLift(d, 'bench'),
  'pl.plate-deadlift': d => bestLift(d, 'deadlift'),
  'pl.total': d => bestTotal(d),
  'pl.relative-strength': d => {
    if (!d.bodyMetrics.some(m => m.weightKg > 0)) return null
    let best = 0
    for (const { date, total } of totalsOverTime(d.oneRMHistory)) {
      const bw = weightNear(d.bodyMetrics, date)
      if (bw) best = Math.max(best, total / bw)
    }
    return best
  },
  'pl.pr-hunter': d => prEvents(d.history, d.oneRMHistory).length,
  'pl.program-finisher': d => d.completions.filter(c => c.kinds.includes('pl')).length,
  'pl.iron-discipline': d => d.completions.filter(c => {
    if (!c.kinds.includes('pl')) return false
    const skip = skipPctOf(c, d)
    return skip != null && skip <= RULES.ironDisciplineMaxSkip
  }).length,
  'pl.peak-week': (d, x) =>
    trainedWeeks(d.programs, x.dayRefs).filter(w => w.phase === 'Peaking' || w.phase === 'Taper').length,
  'pl.competition-reps': (_, x) => x.sessions.reduce((a, s) => a + (s.exercises ?? [])
    .filter(e => SBD_IDS[e.exerciseId])
    .reduce((b, e) => b + e.sets.filter(st => st.done).reduce((c, st) => c + Math.max(0, st.r), 0), 0), 0),
  'pl.self-aware': (_, x) => x.sessions.reduce((a, s) => a + (s.exercises ?? [])
    .reduce((b, e) => b + e.sets.filter(st => isLiftedSet(st) && st.rpe != null && st.rpe > 0).length, 0), 0),

  'hyb.first-run': (_, x) => flag(x.runs.length > 0),
  'hyb.mileage': (_, x) => x.runs.reduce((a, r) => a + r.distanceKm, 0),
  'hyb.distance-badge': (_, x) => Math.max(0, ...x.runs.map(r => r.distanceKm)),
  'hyb.pace-setter': (_, x) => {
    const paces = x.runs.filter(r => r.distanceKm >= RULES.paceMinKm && r.durationMin > 0).map(paceOf)
    return paces.length ? Math.min(...paces) : 0
  },
  'hyb.double-day': (_, x) => {
    const liftDays = new Set(x.sessions.map(s => ymdOfISO(s.date)))
    return new Set(x.runs.map(r => ymdOfISO(r.date)).filter(d => liftDays.has(d))).size
  },
  'hyb.hybrid-week': (_, x) => {
    const lifts = countBy(x.sessions, s => weekKey(s.date))
    const runs = countBy(x.runs, r => weekKey(r.date))
    return longestStreak([...lifts].filter(([w, n]) =>
      n >= RULES.hybridWeekMinLifts && (runs.get(w) ?? 0) >= RULES.hybridWeekMinRuns).map(([w]) => w))
  },
  'hyb.balanced-month': (_, x) => {
    const lifts = countBy(x.sessions, s => ymdOfISO(s.date).slice(0, 7))
    const km = new Map<string, number>()
    for (const r of x.runs) km.set(ymdOfISO(r.date).slice(0, 7), (km.get(ymdOfISO(r.date).slice(0, 7)) ?? 0) + r.distanceKm)
    return [...lifts].filter(([m, n]) => n >= RULES.balancedMonthMinLifts && (km.get(m) ?? 0) >= RULES.balancedMonthMinKm).length
  },
  'hyb.strong-fast': (d, x) => {
    if (!d.bodyMetrics.some(m => m.weightKg > 0)) return null
    const fast5k = x.runs.filter(r => r.distanceKm >= 5 && paceOf(r) * 5 <= RULES.strongFastMax5kMin)
    const window = RULES.strongFastWindowDays * DAY_MS
    return flag(totalsOverTime(d.oneRMHistory).some(({ date, total }) => {
      const bw = weightNear(d.bodyMetrics, date)
      if (!bw || total / bw < RULES.strongFastMinBw) return false
      const t = new Date(date).getTime()
      return fast5k.some(r => Math.abs(new Date(r.date).getTime() - t) <= window)
    }))
  },
  'hyb.thousand-10k': (d, x) =>
    flag(bestTotal(d) >= RULES.thousandLbKg && x.runs.some(r => r.distanceKm >= RULES.thousandRunKm)),
  'hyb.hybrid-plan-done': d => d.completions.filter(c => c.kinds.includes('hybrid')).length,
}

// ─── Evaluation ──────────────────────────────────────────────────────────────

export function unlockedCategories(completions: ProgramCompletion[]): Set<AchievementCategory> {
  const out = new Set<AchievementCategory>(['fitness'])
  if (completions.some(c => c.kinds.includes('pl'))) out.add('powerlifting')
  if (completions.some(c => c.kinds.includes('hybrid'))) out.add('hybrid')
  return out
}

function reached(spec: AchievementSpec, value: number): { tier: AchievementTier | null; next: number | null; ids: string[] } {
  if (spec.tiers === 'special') {
    return value >= 1
      ? { tier: 'special', next: null, ids: [`${spec.id}.special`] }
      : { tier: null, next: null, ids: [] }
  }
  // A pace of 0 means "no qualifying run", not "infinitely fast".
  const meets = (t: number) => spec.lowerIsBetter ? value > 0 && value <= t : value >= t
  const ids: string[] = []
  let tier: AchievementTier | null = null
  let next: number | null = null
  for (let i = 0; i < spec.tiers.length; i++) {
    const threshold = spec.tiers[i]!
    if (meets(threshold)) {
      tier = LADDER[i]!
      ids.push(`${spec.id}.${LADDER[i]}`)
    } else if (next == null) {
      next = threshold
    }
  }
  return { tier, next, ids }
}

// Every achievement, scored. Locked categories are still measured — unlocking
// one later pays out every step already reached (§1.1) — but carry lock:
// 'category' so callers keep their EXP out of the level until then.
export function evaluateAchievements(data: AchievementData): AchievementProgress[] {
  const sessions = realSessions(data.history)
  const runs = realRuns(data.runs)
  const x: Derived = {
    sessions,
    runs,
    workoutDates: [...sessions.map(s => s.date), ...runs.map(r => r.date)],
    dayRefs: trainedDayRefs(sessions, runs),
  }
  const open = unlockedCategories(data.completions)
  return ACHIEVEMENT_SPECS.map(spec => {
    const value = MEASURES[spec.id]!(data, x)
    const base = { id: spec.id, category: spec.category, title: spec.title, condition: spec.condition, unit: spec.unit }
    if (value == null) {
      return { ...base, value: null, tier: null, nextTarget: null, unlockedIds: [], lock: 'needs-bodyweight' as const }
    }
    const { tier, next, ids } = reached(spec, value)
    return {
      ...base, value, tier, nextTarget: next, unlockedIds: ids,
      ...(open.has(spec.category) ? {} : { lock: 'category' as const }),
    }
  })
}

// For the config test: every spec must have a measurement.
export const measuredIds = (): string[] => Object.keys(MEASURES)
