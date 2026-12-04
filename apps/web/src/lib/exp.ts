import type { AchievementProgress, AchievementTier, ExpPillar, ExpSummary } from '@atlaslog/shared'
import { ATHLETE_TIERS, EXP, LEVEL, TIER_EXP } from './achievementConfig.js'
import {
  evaluateAchievements, muscleGroupsByWeek, prEvents, realRuns, realSessions, streakByWeek,
  trainedDayRefs, trainedWeeks, weekKey, type AchievementData,
} from './achievements.js'
import { ymdOfISO } from './utils.js'

interface Grant { pillar: ExpPillar; exp: number }

const doneSets = (s: AchievementData['history'][number]): number =>
  s.exercises ? s.exercises.reduce((a, e) => a + e.sets.filter(st => st.done).length, 0) : s.setCount

// (ก) Training EXP. Per-day grants share the daily cap; weekly and program
// bonuses sit outside it (each has its own cap), since a day's cap exists to stop
// logging the same session over and over, not to eat a week's streak bonus.
export function trainingExp(data: AchievementData): { total: number; pillars: Record<ExpPillar, number> } {
  const sessions = realSessions(data.history)
  const runs = realRuns(data.runs)
  const pillars: Record<ExpPillar, number> = { consistency: 0, volume: 0, mastery: 0, diversity: 0 }

  const byDay = new Map<string, Grant[]>()
  const onDay = (iso: string, g: Grant) => {
    const k = ymdOfISO(iso)
    const list = byDay.get(k) ?? []
    list.push(g)
    byDay.set(k, list)
  }

  for (const s of sessions) {
    onDay(s.date, { pillar: 'volume', exp: Math.min(EXP.sessionCap, EXP.sessionBase + EXP.sessionPerSet * doneSets(s)) })
  }
  for (const r of runs) {
    onDay(r.date, { pillar: 'volume', exp: Math.min(EXP.runCap, Math.round(EXP.runBase + EXP.runPerKm * r.distanceKm)) })
  }
  const dayRefs = trainedDayRefs(sessions, runs)
  for (const date of dayRefs.values()) onDay(date, { pillar: 'consistency', exp: EXP.programDayDone })
  for (const pr of prEvents(data.history, data.oneRMHistory)) onDay(pr.date, { pillar: 'mastery', exp: EXP.pr })
  const weighedWeeks = new Set<string>()
  for (const m of [...data.bodyMetrics].sort((a, b) => a.date.localeCompare(b.date))) {
    const w = weekKey(m.date)
    if (weighedWeeks.has(w)) continue
    weighedWeeks.add(w)
    onDay(m.date, { pillar: 'consistency', exp: EXP.weighIn })
  }

  for (const grants of byDay.values()) {
    let room = EXP.dailyCap
    for (const g of grants) {
      const got = Math.min(room, g.exp)
      pillars[g.pillar] += got
      room -= got
    }
  }

  pillars.consistency += trainedWeeks(data.programs, dayRefs).length * EXP.programWeekDone
  pillars.mastery += data.completions.length * EXP.programComplete

  const workoutsPerWeek = new Map<string, number>()
  for (const iso of [...sessions.map(s => s.date), ...runs.map(r => r.date)]) {
    workoutsPerWeek.set(weekKey(iso), (workoutsPerWeek.get(weekKey(iso)) ?? 0) + 1)
  }
  const activeWeeks = [...workoutsPerWeek].filter(([, n]) => n >= EXP.activeWeekMinWorkouts).map(([w]) => w)
  for (const streak of streakByWeek(activeWeeks).values()) {
    pillars.consistency += Math.min(EXP.activeWeekCap, EXP.activeWeekPerStreak * streak)
  }
  for (const groups of muscleGroupsByWeek(sessions).values()) {
    pillars.diversity += Math.min(EXP.muscleGroupCap, EXP.muscleGroupPerWeek * groups.size)
  }

  const total = pillars.consistency + pillars.volume + pillars.mastery + pillars.diversity
  return { total, pillars }
}

// (ข) Achievement EXP — only categories already unlocked count toward the level.
export function achievementExp(achievements: AchievementProgress[]): number {
  let exp = 0
  for (const a of achievements) {
    if (a.lock === 'category') continue
    for (const id of a.unlockedIds) exp += TIER_EXP[id.slice(id.lastIndexOf('.') + 1) as AchievementTier]
  }
  return exp
}

// EXP from level L to L+1 = base + step × (L − 1).
export const expToNext = (level: number): number => LEVEL.base + LEVEL.step * (level - 1)

export function levelFromExp(exp: number): { level: number; levelExp: number; levelNeed: number } {
  let level = 1
  let left = Math.max(0, exp)
  while (level < LEVEL.max && left >= expToNext(level)) {
    left -= expToNext(level)
    level++
  }
  return { level, levelExp: left, levelNeed: level < LEVEL.max ? expToNext(level) : 0 }
}

export function tierFromLevel(level: number): string {
  let name = ATHLETE_TIERS[0]!.name
  for (const t of ATHLETE_TIERS) if (level >= t.fromLevel) name = t.name
  return name
}

// The one entry point the UI needs. Pass `achievements` when the caller already
// evaluated them, to avoid scoring the whole history twice.
export function computeExp(data: AchievementData, achievements = evaluateAchievements(data)): ExpSummary {
  const training = trainingExp(data)
  const fromAchievements = achievementExp(achievements)
  const total = training.total + fromAchievements
  const { level, levelExp, levelNeed } = levelFromExp(total)
  return {
    total,
    trainingExp: training.total,
    achievementExp: fromAchievements,
    pillars: training.pillars,
    level, levelExp, levelNeed,
    tier: tierFromLevel(level),
  }
}
