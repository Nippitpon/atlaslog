import type { Session, RunEntry } from '@atlaslog/shared'
import { EXERCISES, CUSTOM_EXERCISES, DB_EXERCISES } from './data.js'

// Monday 00:00 local of the week containing `d` — weeks run Mon → Sun, like programs (round 80).
export function startOfWeek(d: Date = new Date()): Date {
  const monday = new Date(d)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7)
  return monday
}

// Lift volume (kg × reps) and run distance per day of the current week. Kept as
// two numbers, never summed: kg and km have no common unit.
export function weeklyVolume(history: Session[], runs: RunEntry[] = []) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const weekStart = startOfWeek(today)

  const days = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const next = new Date(d)
    next.setDate(next.getDate() + 1)
    const vol = history
      .filter(h => { const hd = new Date(h.date); return hd >= d && hd < next })
      .reduce((sum, h) => sum + h.volume, 0)
    const km = runs
      .filter(r => { const rd = new Date(r.date); return rd >= d && rd < next })
      .reduce((sum, r) => sum + r.distanceKm, 0)
    days.push({
      date: d,
      label: ['S','M','T','W','T','F','S'][d.getDay()],
      volume: vol,
      runKm: km,
      isToday: d.getTime() === today.getTime(),
    })
  }
  return days
}

export function getExercise(id: string) {
  return EXERCISES.find(e => e.id === id)
    ?? DB_EXERCISES.find(e => e.id === id)
    ?? CUSTOM_EXERCISES.find(e => e.id === id)
    ?? { id, name: 'Exercise', group: '', equipment: '' }
}

// ExerciseDB media CDN. gifPath is the record's media_id (e.g. "2gPfomN").
// The host was NXDOMAIN on 2026-07-01 and resolves again as of 2026-10-14. If it dies
// again, set this to '' — thumbnails fall back to the icon. Single place that builds the URL.
const MEDIA_HOST = 'https://static.exercisedb.dev/media'
export function exerciseGifUrl(gifPath?: string): string | null {
  return MEDIA_HOST && gifPath ? `${MEDIA_HOST}/${gifPath}.gif` : null
}

// A Date → 'YYYY-MM-DD' in the LOCAL calendar. The only correct way to bucket a
// timestamp by calendar day here: iso.slice(0, 10) is UTC, so in UTC+7 anything
// logged after 17:00 local lands on the previous day.
export function ymdLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Bucket a stored timestamp by local calendar day. Session.date is a real UTC
// instant (new Date().toISOString() on finish) while RunEntry.date is anchored at
// local noon — reading either through local getters is correct.
export function ymdOfISO(iso: string): string {
  return ymdLocal(new Date(iso))
}

// Today as 'YYYY-MM-DD' in the LOCAL calendar, for <input type="date"> defaults.
// Not toISOString().split('T')[0] — that is UTC, so in UTC+7 it returns yesterday
// until 07:00 local.
export function todayYMD(): string {
  return ymdLocal(new Date())
}

// 'YYYY-MM-DD' → LOCAL midnight. new Date('2026-08-18') is UTC midnight, which is
// 07:00 in Bangkok, so week maths against a local `new Date()` rolls over at 07:00.
export function dateFromYMD(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
}

// Where a program's plan runs out: startDate + totalWeeks × 7 days, local
// midnight throughout (see dateFromYMD). Setup, Import, the program editor and
// Restart all have to agree on this, so it lives here rather than in each sheet.
export function programEndDate(startDate: string, totalWeeks: number): string {
  const d = dateFromYMD(startDate)
  d.setDate(d.getDate() + totalWeeks * 7)
  return ymdLocal(d)
}

// 'YYYY-MM-DD' from a date picker → ISO timestamp anchored at LOCAL noon, so the
// stored timestamptz renders as the same calendar day in any timezone.
export function isoFromYMD(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0).toISOString()
}

// Absolute calendar date as DD/MM/YYYY — app-wide format. Year is C.E. (ค.ศ.).
export function formatDMY(input: string | Date) {
  const d = input instanceof Date ? input : new Date(input)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()}`
}

// Short DD/MM (no year) — for compact ranges
export function formatDM(input: string | Date) {
  const d = input instanceof Date ? input : new Date(input)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

export function formatDate(iso: string) {
  const d = new Date(iso); d.setHours(0, 0, 0, 0)
  const now = new Date(); now.setHours(0, 0, 0, 0)
  const diff = Math.round((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'TODAY'
  if (diff === 1) return 'YESTERDAY'
  if (diff > 0 && diff < 7) return `${diff} DAYS AGO`
  return formatDMY(d)
}

export function programVolume(prog: { exercises: { sets: { w: number; r: number }[] }[] }) {
  return prog.exercises.reduce((s, ex) =>
    s + ex.sets.reduce((ss, st) => ss + (st.w * st.r), 0), 0)
}

export function muscleColor(group: string) {
  const map: Record<string, string> = {
    Chest: '#f472b6', Back: '#4ecdc4', Legs: '#ffd93d',
    Shoulders: '#a78bfa', Arms: '#3aaaff', Core: '#ff9b3a', Other: '#7a8a99',
  }
  return map[group] ?? '#888'
}

// Distance (km) and time (min) are stored at 2 decimal places — enough for a
// GPS-watch readout, and it keeps what is shown equal to what is calculated.
// Also the fix for float sums: 5.1 + 5.2 + 5.3 is 15.600000000000001.
export function round2(n: number): number {
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0
}

// A 2-dp number without the noise of trailing zeros: 5 → "5", 5.5 → "5.5",
// 5.25 → "5.25". Rounds first, so it never renders more precision than is stored.
export function formatNum2(n: number): string {
  return String(round2(n))
}

// Human label for a program running target, e.g. "5 km · 30 min" (empty if neither set)
export function runTarget(ex: { distanceKm?: number; durationMin?: number }): string {
  const parts: string[] = []
  if (ex.distanceKm) parts.push(`${formatNum2(ex.distanceKm)} km`)
  if (ex.durationMin) parts.push(`${formatNum2(ex.durationMin)} min`)
  return parts.join(' · ')
}

// Running pace: min/km → "M:SS" (per km)
export function formatPace(distanceKm: number, durationMin: number): string {
  if (!distanceKm || !durationMin) return '—'
  const paceMin = durationMin / distanceKm
  const m = Math.floor(paceMin)
  const s = Math.round((paceMin - m) * 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function getDayOfWeek() {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  const now = new Date()
  return `${days[now.getDay()].toUpperCase()} · ${formatDMY(now)}`
}

// Move one item within a list (used by every drag-to-reorder surface).
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}
