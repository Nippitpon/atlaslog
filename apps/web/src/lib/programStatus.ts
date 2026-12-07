import type {
  DayStatus, ProgramMeta, ProgramMetaState, ProgramProgressState, ProgramConfig,
  Session, StructuredDay, StructuredProgram, StructuredWeek,
} from '@atlaslog/shared'
import { dateFromYMD } from './utils.js'

export type ProgramStatus = 'not_setup' | 'active' | 'paused' | 'ended' | 'completed'

export type ProgramDateState = 'upcoming' | 'running' | 'over'

// Where today sits against the plan's own dates. endDate is the day AFTER the last
// training day (programEndDate = start + weeks × 7), so a program ending on the
// 26th hands over to one starting on the 26th. A missing or unparseable startDate
// reads as running — configs saved before dates mattered must not vanish.
export function programDateState(config: ProgramConfig, now: Date = new Date()): ProgramDateState {
  if (!config.startDate) return 'running'
  const start = dateFromYMD(config.startDate)
  if (Number.isNaN(start.getTime())) return 'running'
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (today < start) return 'upcoming'
  if (config.endDate) {
    const end = dateFromYMD(config.endDate)
    if (!Number.isNaN(end.getTime()) && today >= end) return 'over'
  }
  return 'running'
}

// Whole calendar days from today to startDate (0 = starts today). Rounded, not
// floored: a DST change makes a local-midnight difference 23 or 25 hours.
export function daysUntilStart(startDate: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((dateFromYMD(startDate).getTime() - today.getTime()) / 86400000)
}

// Every day accounted for — trained, or explicitly skipped by the user. Derived
// from the program's own day list, not the recorded keys (`every(s => s ===
// 'done')` over those marks a 4-day week done once its first logged day is).
export function isWeekDone(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): boolean {
  const days = progress[programId]?.[week.id] ?? {}
  return week.days.length > 0 && week.days.every(d => isSettled(days[d.id]))
}

// A day nobody has to come back to. Skipping is the only way to settle a day
// without training it, and it has to be deliberate.
export const isSettled = (s: DayStatus | undefined): boolean => s === 'done' || s === 'skipped'

// Id-aware replacement for the store's old getWeekStatus, which compared a count
// of recorded keys against week.days.length: progress can hold day ids from an
// older shape of the program (edited, re-imported, or an old cloud snapshot), so
// counting keys reports both false 'done' and permanently-stuck weeks.
export function weekStatus(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): DayStatus {
  if (isWeekDone(programId, week, progress)) return 'done'
  const days = progress[programId]?.[week.id] ?? {}
  return week.days.some(d => days[d.id] && days[d.id] !== 'not_started')
    ? 'in_progress'
    : 'not_started'
}

// Counted off the program's own day list, never off the recorded keys: progress
// can still hold day ids from an older shape of the program (edited, re-imported,
// or an old cloud snapshot), and those would inflate the total.
export function doneDaysInWeek(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): number {
  const days = progress[programId]?.[week.id] ?? {}
  return week.days.filter(d => days[d.id] === 'done').length
}

// Days the user skipped on purpose. Kept apart from doneDays everywhere: they
// close out a week without pretending the training happened.
export function skippedDaysInWeek(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): number {
  const days = progress[programId]?.[week.id] ?? {}
  return week.days.filter(d => days[d.id] === 'skipped').length
}

// Days still waiting on the user — what Home's "days left behind" line counts.
export function remainingDays(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): number {
  const days = progress[programId]?.[week.id] ?? {}
  return week.days.filter(d => !isSettled(days[d.id])).length
}

// Every day accounted for. Derived from remainingDays rather than adding the two
// counters, so it inherits the "count off week.days, never off recorded keys" rule.
export function settledDaysInWeek(
  programId: string,
  week: StructuredWeek,
  progress: ProgramProgressState,
): number {
  return week.days.length - remainingDays(programId, week, progress)
}

export function countDoneWeeks(program: StructuredProgram, progress: ProgramProgressState): number {
  return program.weeks.filter(w => isWeekDone(program.id, w, progress)).length
}

export interface ProgramProgress {
  doneDays: number      // trained
  skippedDays: number   // deliberately skipped
  settledDays: number   // doneDays + skippedDays
  totalDays: number
  doneWeeks: number
  totalWeeks: number
  settledPct: number    // how far through the plan — reaches 100
  trainedPct: number    // the share actually trained — never above settledPct
}

// How far through a program the user actually is. Measured in DAYS: counting
// finished weeks reports 0% forever for anyone who skips one day a week, which
// is most people — the work was done, the number just never moved.
export function programProgress(
  program: StructuredProgram,
  progress: ProgramProgressState,
): ProgramProgress {
  let doneDays = 0
  let skippedDays = 0
  let totalDays = 0
  for (const week of program.weeks) {
    doneDays += doneDaysInWeek(program.id, week, progress)
    skippedDays += skippedDaysInWeek(program.id, week, progress)
    totalDays += week.days.length
  }
  // Two percentages, deliberately both: a finished program has to be able to read
  // 100%, and the training actually done must stay visible inside it. There is no
  // field called `pct` any more precisely so no caller can keep the old meaning by
  // accident. Draw the skipped segment as settledPct - trainedPct, never as its own
  // rounding of skippedDays, or the two segments stop summing to settledPct.
  const settledDays = doneDays + skippedDays
  return {
    doneDays,
    skippedDays,
    settledDays,
    totalDays,
    doneWeeks: countDoneWeeks(program, progress),
    totalWeeks: program.weeks.length,
    settledPct: totalDays ? Math.round((settledDays / totalDays) * 100) : 0,
    trainedPct: totalDays ? Math.round((doneDays / totalDays) * 100) : 0,
  }
}

// Highest week POSITION the user has touched at all (any day off not_started);
// 0 when the program has never been started. This is "which week am I on" for
// display — unlike doneWeeks + 1, one unfinished day doesn't freeze it at week 1.
export function reachedWeekNum(program: StructuredProgram, progress: ProgramProgressState): number {
  let reached = 0
  program.weeks.forEach((w, i) => {
    if (weekStatus(program.id, w, progress) !== 'not_started') reached = i + 1
  })
  return reached
}

export function hasStarted(program: StructuredProgram, progress: ProgramProgressState): boolean {
  const byWeek = progress[program.id] ?? {}
  return Object.values(byWeek).some(week => Object.values(week).some(s => s !== 'not_started'))
}

// A plan the user has run out of. Two things this must not get wrong:
// · a weekly routine has one week, so it completes when every day is settled; the
//   Restart button on its overview is the way back, and meta.finishedAt covers
//   ending it early (see getProgramStatus);
// · the denominator is program.weeks, the same list countDoneWeeks iterates —
//   program.totalWeeks is a separate metadata field that nothing keeps in sync, and
//   a stale one reports completion early or never at all;
// · a week with no days can never satisfy isWeekDone, so it must be out of the
//   denominator rather than let into isWeekDone — a program of nothing but empty
//   weeks is not complete, it is empty.
export function isProgramComplete(
  program: StructuredProgram,
  progress: ProgramProgressState,
): boolean {
  const trackable = program.weeks.filter(w => w.days.length > 0).length
  return trackable > 0 && countDoneWeeks(program, progress) === trackable
}

export function getProgramStatus(
  program: StructuredProgram,
  config: ProgramConfig | null | undefined,
  meta: ProgramMeta | undefined,
  progress: ProgramProgressState,
  now: Date = new Date(),
): ProgramStatus {
  if (isProgramComplete(program, progress) || (program.weekly && meta?.finishedAt)) return 'completed'
  if (meta?.paused) return 'paused'
  if (config) {
    // A start date still ahead is not a status of its own: the plan is set up, so it
    // sits with the active ones (Home's countdown is driven by programDateState).
    return programDateState(config, now) === 'over' ? 'ended' : 'active'
  }
  // Weekly routines never get a config (useProgramStore drops it), so they only
  // read as active once something has actually been logged against them.
  if (program.weekly && hasStarted(program, progress)) return 'active'
  return 'not_setup'
}

// Session.programId is the composite `programId/weekId/dayId` minted by
// dayToProgram(); quick sessions carry a bare single-segment id.
export function lastPlayedAt(programId: string, history: Session[]): number {
  for (const s of history) {
    if (s.programId.split('/')[0] !== programId) continue
    const t = Date.parse(s.date)
    if (!Number.isNaN(t)) return t
  }
  return 0
}

// Newest interaction of any kind: trained, edited, or set up. Used for list order.
export function programRecency(
  program: StructuredProgram,
  meta: ProgramMeta | undefined,
  history: Session[],
): number {
  return Math.max(lastPlayedAt(program.id, history), meta?.updatedAt ?? 0, meta?.activatedAt ?? 0)
}

// Newest sign that the user is actually RUNNING this program — trained it, or
// deliberately set it up / resumed it. Editing deliberately doesn't count: tweaking
// a program you aren't training shouldn't take over the Dashboard.
export function programActivity(
  programId: string,
  meta: ProgramMeta | undefined,
  history: Session[],
): number {
  return Math.max(lastPlayedAt(programId, history), meta?.activatedAt ?? 0)
}

// Favourites pinned on top, then most-recently-touched, then name so the order
// stays stable across reloads (the cloud hydrate returns rows unordered).
export function sortPrograms(
  programs: StructuredProgram[],
  metas: ProgramMetaState,
  history: Session[],
): StructuredProgram[] {
  return [...programs].sort((a, b) => {
    const favA = metas[a.id]?.favorite ? 1 : 0
    const favB = metas[b.id]?.favorite ? 1 : 0
    if (favA !== favB) return favB - favA
    const recA = programRecency(a, metas[a.id], history)
    const recB = programRecency(b, metas[b.id], history)
    if (recA !== recB) return recB - recA
    return a.name.localeCompare(b.name)
  })
}

export type HomePick =
  | { kind: 'current'; id: string }
  | { kind: 'upcoming'; id: string; startDate: string; daysUntil: number }

// Pick what Home shows — status first, then dates. Paused programs are set aside
// (pausing the old plan to start a new one must hand Home to the new one), then:
//   1. a program whose dates cover today — the one trained/activated most recently
//      wins when several overlap;
//   2. otherwise the nearest upcoming one, as a countdown;
//   3. otherwise a program past its endDate that was never finished, so someone
//      running behind still finds their plan (log.md round 38).
// Only when every open program is paused does Home fall back to the most recently
// active paused one, so the user still gets its Resume card instead of a blank Home.
// An upcoming program outranks an overdue one so an abandoned plan can't hold the
// slot forever. Setting a program up stamps activatedAt, which is why activity
// alone can't decide: it put a program starting next week ahead of the running one.
export function pickHomeProgram(
  programs: StructuredProgram[],
  configs: { [programId: string]: ProgramConfig },
  metas: ProgramMetaState,
  progress: ProgramProgressState,
  history: Session[],
  now: Date = new Date(),
): HomePick | null {
  // Config-only, matching the Dashboard's existing scope — weekly routines have
  // no config and still can't drive the current-week card (see log.md round 24).
  const allOpen = programs.filter(p => configs[p.id] && !isProgramComplete(p, progress))
  if (!allOpen.length) return null
  const open = allOpen.filter(p => !metas[p.id]?.paused)

  const inState = (state: ProgramDateState) =>
    open.filter(p => programDateState(configs[p.id]!, now) === state)
  const order = Object.keys(configs)
  // Most recently trained/activated, then latest startDate, then the old
  // insertion order so users with neither a session nor activatedAt don't shift.
  const newest = (list: StructuredProgram[]) => [...list].sort((a, b) =>
    programActivity(b.id, metas[b.id], history) - programActivity(a.id, metas[a.id], history)
    || configs[b.id]!.startDate.localeCompare(configs[a.id]!.startDate)
    || order.indexOf(a.id) - order.indexOf(b.id),
  )[0]!

  const running = inState('running')
  if (running.length) return { kind: 'current', id: newest(running).id }

  const upcoming = inState('upcoming')
  if (upcoming.length) {
    const next = [...upcoming].sort((a, b) =>
      configs[a.id]!.startDate.localeCompare(configs[b.id]!.startDate)
      || order.indexOf(a.id) - order.indexOf(b.id),
    )[0]!
    const startDate = configs[next.id]!.startDate
    return { kind: 'upcoming', id: next.id, startDate, daysUntil: daysUntilStart(startDate, now) }
  }

  const over = inState('over')
  if (over.length) return { kind: 'current', id: newest(over).id }

  return { kind: 'current', id: newest(allOpen).id }
}

export type ProgramGroupKey = 'active' | 'paused' | 'ended' | 'completed' | 'not_started'

export const PROGRAM_GROUP_LABEL: Record<ProgramGroupKey, string> = {
  active: 'ACTIVE',
  paused: 'PAUSED',
  ended: 'ENDED',
  completed: 'COMPLETED',
  not_started: 'NOT STARTED',
}

export interface ProgramGroup {
  key: ProgramGroupKey
  label: string
  items: { program: StructuredProgram; status: ProgramStatus }[]
}

const GROUP_OF: Record<ProgramStatus, ProgramGroupKey> = {
  active: 'active', paused: 'paused',
  ended: 'ended', completed: 'completed', not_setup: 'not_started',
}

// Programs page order: ACTIVE → PAUSED → ENDED → COMPLETED → NOT STARTED. Empty
// groups are dropped. Inside a group the usual order (favourites, then recency,
// then name) holds, except ACTIVE: programs already running lead (most recently
// trained first), then the ones whose start date is still ahead, soonest first.
// Without that, a plan set up for next week (fresh activatedAt) would sit above
// the one being trained.
export function groupProgramsByStatus(
  programs: StructuredProgram[],
  configs: { [programId: string]: ProgramConfig },
  metas: ProgramMetaState,
  progress: ProgramProgressState,
  history: Session[],
  now: Date = new Date(),
): ProgramGroup[] {
  const groups = (Object.keys(PROGRAM_GROUP_LABEL) as ProgramGroupKey[])
    .map((key): ProgramGroup => ({ key, label: PROGRAM_GROUP_LABEL[key], items: [] }))
  const byKey = new Map(groups.map(g => [g.key, g]))
  for (const program of sortPrograms(programs, metas, history)) {
    const status = getProgramStatus(program, configs[program.id], metas[program.id], progress, now)
    byKey.get(GROUP_OF[status])!.items.push({ program, status })
  }
  const queued = (id: string) => {
    const config = configs[id]
    return !!config && programDateState(config, now) === 'upcoming'
  }
  byKey.get('active')!.items.sort((a, b) => {
    const qa = queued(a.program.id)
    const qb = queued(b.program.id)
    if (qa !== qb) return qa ? 1 : -1
    if (qa) return configs[a.program.id]!.startDate.localeCompare(configs[b.program.id]!.startDate)
    return programActivity(b.program.id, metas[b.program.id], history)
      - programActivity(a.program.id, metas[a.program.id], history)
  })
  return groups.filter(g => g.items.length > 0)
}

// Where the plan's dates say you should be. Local midnight on both sides —
// new Date('2026-08-18') is UTC, so comparing it to a local now shifts the
// rollover to 07:00 in Bangkok (see utils.dateFromYMD).
export function scheduledWeekNum(startDate: string, totalWeeks: number, now: Date): number {
  const start = dateFromYMD(startDate)
  if (Number.isNaN(start.getTime())) return 1
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((today.getTime() - start.getTime()) / 86400000)
  return Math.min(Math.max(Math.floor(days / 7) + 1, 1), Math.max(totalWeeks, 1))
}

// Training weeks run Mon → Sun (Sunday is the last training day), so Sunday
// belongs to the week that started on Monday — the card doesn't jump on Sunday morning.
export function startOfTrainingWeek(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

// Highest week POSITION actually trained since `sinceMs`. Same composite-id parse
// as lastPlayedAt. Every 'done' day has a session (useAppStore writes both on
// finish), so this is the only signal that says which week you're really on.
export function trainedWeekNumSince(
  program: StructuredProgram,
  history: Session[],
  sinceMs: number,
): number {
  const posByWeekId = new Map(program.weeks.map((w, i) => [w.id, i + 1]))
  let best = 0
  for (const s of history) {
    const [pid, weekId] = s.programId.split('/')
    if (pid !== program.id || !weekId) continue
    const t = Date.parse(s.date)
    if (Number.isNaN(t) || t < sinceMs) continue
    best = Math.max(best, posByWeekId.get(weekId) ?? 0)
  }
  return best
}

export interface ActiveWeek {
  week: StructuredWeek
  weekNum: number
  scheduledWeekNum: number
  weeksBehind: number
  doneWeeks: number
  leftovers: { week: StructuredWeek; weekNum: number; remaining: number }[]
}

// The week Home shows. Calendar-driven, but never past a week the user has
// actually reached — a program set up 5 weeks ago and never trained still shows
// W1 rather than jumping into its peaking block (log.md round 38). Weeks left
// unfinished behind it come back as `leftovers` instead of pinning the card.
export function pickActiveWeek(
  program: StructuredProgram,
  progress: ProgramProgressState,
  config: ProgramConfig,
  history: Session[],
  now: Date = new Date(),
): ActiveWeek | null {
  const total = program.weeks.length
  if (!total) return null

  let firstUnfinished = total
  for (let i = 0; i < total; i++) {
    const w = program.weeks[i]!
    // An empty week can never be done, so it must not pin the card forever.
    if (w.days.length > 0 && !isWeekDone(program.id, w, progress)) {
      firstUnfinished = i + 1
      break
    }
  }

  // Trained this calendar week → that's the week you're on, and you only move up
  // once it's finished. Otherwise the ceiling is one past whatever you've touched.
  const lastTouched = reachedWeekNum(program, progress)
  const trained = trainedWeekNumSince(program, history, startOfTrainingWeek(now).getTime())
  const ceiling = trained > 0
    ? trained + (isWeekDone(program.id, program.weeks[trained - 1]!, progress) ? 1 : 0)
    : lastTouched + 1

  const scheduled = scheduledWeekNum(config.startDate, total, now)
  const weekNum = Math.min(Math.max(firstUnfinished, Math.min(scheduled, ceiling)), total)
  const week = program.weeks[weekNum - 1]
  if (!week) return null

  const leftovers = program.weeks.slice(0, weekNum - 1)
    .map((w, i) => ({ week: w, weekNum: i + 1, remaining: remainingDays(program.id, w, progress) }))
    .filter(x => x.remaining > 0)

  return {
    week,
    weekNum,
    scheduledWeekNum: scheduled,
    weeksBehind: scheduled - weekNum,
    doneWeeks: countDoneWeeks(program, progress),
    leftovers,
  }
}

export interface DayRefTarget {
  program: StructuredProgram
  week: StructuredWeek
  weekNum: number
  day: StructuredDay
}

// `programId/weekId/dayId` — the same composite dayToProgram() stamps onto a
// Workout/Session, reused so a logged run can point back at the day it was
// prescribed for. Ids are opaque, so callers going into a URL must encode it.
export function dayRef(programId: string, weekId: string, dayId: string): string {
  return `${programId}/${weekId}/${dayId}`
}

// Resolve a dayRef against the programs the user actually has. Returns null for
// a malformed ref and for one whose ids no longer exist — a program can be
// deleted, re-imported, or edited (updateCustomProgram prunes day ids), and a
// run stored before that must not resurrect a day that is gone.
export function resolveDayRef(
  ref: string | undefined | null,
  programs: StructuredProgram[],
): DayRefTarget | null {
  const parts = (ref ?? '').split('/')
  if (parts.length !== 3) return null
  const [programId, weekId, dayId] = parts
  const program = programs.find(p => p.id === programId)
  if (!program) return null
  const weekIdx = program.weeks.findIndex(w => w.id === weekId)
  if (weekIdx < 0) return null
  const week = program.weeks[weekIdx]!
  const day = week.days.find(d => d.id === dayId)
  if (!day) return null
  return { program, week, weekNum: weekIdx + 1, day }
}


// JS Date.getDay() numbering — only for date arithmetic (dayDate).
const DAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
// Display order: training weeks run Mon → Sun, so Sunday sorts last, not first.
const DAY_ORDER: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }

// Calendar order for a week's days. Days are stored in the order they were added,
// so a Wed added after Fri would otherwise list last. Stable, so same-weekday ties keep order.
export function sortDaysByWeekday<T extends { dayOfWeek: string }>(days: T[]): T[] {
  return [...days].sort((a, b) => (DAY_ORDER[a.dayOfWeek] ?? 8) - (DAY_ORDER[b.dayOfWeek] ?? 8))
}

// The next day still to train AFTER today in this week (Mon → Sun), for Home's
// rest-day card. Stays inside the week: the week after is pickActiveWeek's call.
export function nextOpenDay(
  week: StructuredWeek,
  todayShort: string,
  statusOf: (dayId: string) => DayStatus | undefined,
): StructuredDay | null {
  const today = DAY_ORDER[todayShort] ?? 0
  return sortDaysByWeekday(week.days)
    .find(d => (DAY_ORDER[d.dayOfWeek] ?? 8) > today && !isSettled(statusOf(d.id))) ?? null
}

// The calendar date a program day falls on. Weeks are 7-day blocks counted from
// startDate (same arithmetic as scheduledWeekNum and the week ranges shown on the
// overview page), and every weekday name appears exactly once inside a block —
// so the mapping is unambiguous even when startDate isn't a Monday.
export function dayDate(startDate: string, weekNumber: number, dayOfWeek: string): Date | null {
  const start = dateFromYMD(startDate)
  if (Number.isNaN(start.getTime())) return null
  const target = DAY_INDEX[dayOfWeek]
  if (target === undefined) return null
  start.setDate(start.getDate() + (weekNumber - 1) * 7)
  start.setDate(start.getDate() + ((target - start.getDay() + 7) % 7))
  return start
}

// Has this day already gone by? Local midnight on both sides (see dateFromYMD).
// Today is NOT past — there's still time to train it.
export function isDayPast(
  startDate: string,
  weekNumber: number,
  dayOfWeek: string,
  now: Date = new Date(),
): boolean {
  const d = dayDate(startDate, weekNumber, dayOfWeek)
  if (!d) return false
  return d < new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

// One source for the day badge, which three pages render identically (Week days,
// week rows on the overview, the week header) — adding 'skipped' to a copy in
// each was what surfaced the duplication.
export const DAY_STATUS_STYLE: Record<
  DayStatus,
  { label: string; bg: string; border: string; color: string }
> = {
  not_started: { label: 'Not started', bg: 'var(--surface-2)',       border: 'var(--border)',           color: 'var(--muted)' },
  in_progress: { label: 'In progress', bg: 'rgba(var(--accent-rgb),0.12)',  border: 'rgba(var(--accent-rgb),0.35)',   color: 'var(--accent)' },
  done:        { label: 'Done',        bg: 'rgba(74,222,128,0.1)',   border: 'rgba(74,222,128,0.3)',    color: '#4ade80' },
  skipped:     { label: 'Skipped',     bg: 'var(--surface-2)',       border: 'var(--border-strong)',    color: 'var(--text-2)' },
}

// Left edge of a day/week card, keyed off the same status.
export const DAY_STATUS_EDGE: Record<DayStatus, string> = {
  not_started: 'var(--surface-3)',
  in_progress: 'var(--accent)',
  done: '#4ade80',
  skipped: 'var(--border-strong)',
}

export const PROGRAM_STATUS_STYLE: Record<
  Exclude<ProgramStatus, 'not_setup'>,
  { label: string; color: string; bg: string; border: string }
> = {
  // Green means finished, matching DAY_STATUS_STYLE.done — a completed program is
  // a page of green DONE badges under a green pill, which reads as one idea. Grey
  // read as "switched off" and made finishing look worse than still going.
  // ACTIVE takes the #3aaaff family, not the #60a5fa used elsewhere: that hex is
  // PHASE_COLOR Accumulation, which sits two rows below this pill inside the same
  // card on ProgramsPage. Both colours come from a token because the bright
  // variants read at ~1.5:1 on a white card; the 15% tints work in either theme.
  active:    { label: 'ACTIVE',    color: 'var(--status-active)', bg: 'rgba(58,170,255,0.15)', border: 'rgba(58,170,255,0.4)' },
  paused:    { label: 'PAUSED',    color: '#f59e0b',              bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)' },
  completed: { label: 'COMPLETED', color: 'var(--status-done)',   bg: 'rgba(74,222,128,0.15)', border: 'rgba(74,222,128,0.4)' },
  ended:     { label: 'ENDED',     color: 'var(--text-2)',        bg: 'var(--surface-2)',      border: 'var(--border-strong)' },
}
