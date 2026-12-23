import { describe, it, expect } from 'vitest'
import type { ProgramCompletion, RunEntry, Session } from '@atlaslog/shared'
import { ATHLETE_TIERS, EXP, LEVEL, RULES, TIER_EXP } from './achievementConfig.js'
import type { AchievementData } from './achievements.js'
import { computeExp, expToNext, levelFromExp, tierFromLevel, trainingExp } from './exp.js'

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).toISOString()
let n = 0
const session = (date: string, sets = 5, exerciseId = 'squat', over: Partial<Session> = {}): Session => ({
  id: `s${++n}`, programId: 'quick', name: 'S', date, duration: 60, volume: 1000, setCount: sets,
  exercises: [{ exerciseId, sets: Array.from({ length: sets }, () => ({ w: 100, r: 5, done: true })) }],
  ...over,
})
const run = (date: string, km = 5, min = 30): RunEntry => ({ id: `r${++n}`, date, distanceKm: km, durationMin: min })
const data = (over: Partial<AchievementData> = {}): AchievementData => ({
  history: [], runs: [], oneRMHistory: [], bodyMetrics: [], programs: [], progress: {}, completions: [], ...over,
})

describe('levels and tiers', () => {
  it('no data = level 1, 0 EXP, first tier', () => {
    const e = computeExp(data())
    expect(e).toMatchObject({ total: 0, level: 1, levelExp: 0, levelNeed: expToNext(1), tier: ATHLETE_TIERS[0]!.name })
  })

  it('crosses a level exactly at the threshold', () => {
    const toLv3 = expToNext(1) + expToNext(2)
    expect(levelFromExp(toLv3 - 1)).toMatchObject({ level: 2, levelExp: expToNext(2) - 1 })
    expect(levelFromExp(toLv3)).toMatchObject({ level: 3, levelExp: 0 })
  })

  it('stops at the max level', () => {
    expect(levelFromExp(Number.MAX_SAFE_INTEGER)).toMatchObject({ level: LEVEL.max, levelNeed: 0 })
  })

  it('tier boundaries follow the config', () => {
    for (const t of ATHLETE_TIERS) {
      expect(tierFromLevel(t.fromLevel)).toBe(t.name)
      if (t.fromLevel > 1) expect(tierFromLevel(t.fromLevel - 1)).not.toBe(t.name)
    }
  })
})

describe('training EXP', () => {
  it('session = base + per set, capped', () => {
    expect(trainingExp(data({ history: [session(at(2026, 1, 1), 5)] })).pillars.volume)
      .toBe(Math.min(EXP.sessionCap, EXP.sessionBase + 5 * EXP.sessionPerSet))
    expect(trainingExp(data({ history: [session(at(2026, 1, 1), 200)] })).pillars.volume).toBe(EXP.sessionCap)
  })

  it('a missed attempt (×0) earns no per-set EXP', () => {
    const s = session(at(2026, 1, 1), 2)
    s.exercises![0]!.sets.push({ w: 110, r: 0, done: true })
    expect(trainingExp(data({ history: [s] })).pillars.volume)
      .toBe(Math.min(EXP.sessionCap, EXP.sessionBase + 2 * EXP.sessionPerSet))
  })

  it('run = base + per km, capped', () => {
    expect(trainingExp(data({ runs: [run(at(2026, 1, 1), 2)] })).pillars.volume).toBe(EXP.runBase + 2 * EXP.runPerKm)
    expect(trainingExp(data({ runs: [run(at(2026, 1, 1), 100)] })).pillars.volume).toBe(EXP.runCap)
  })

  it('per-day grants share the daily cap', () => {
    const lots = Array.from({ length: 20 }, () => session(at(2026, 1, 1), 30))
    expect(trainingExp(data({ history: lots })).pillars.volume).toBe(EXP.dailyCap)
    // Spread over two days, each day gets its own cap
    const twoDays = [...lots, ...Array.from({ length: 20 }, () => session(at(2026, 1, 2), 30))]
    expect(trainingExp(data({ history: twoDays })).pillars.volume).toBe(2 * EXP.dailyCap)
  })

  it('active-week streak bonus grows across a month end and caps', () => {
    const k = EXP.activeWeekMinWorkouts
    const week = (m: number, d: number) => Array.from({ length: k }, (_, i) => run(at(2026, m, d + i), 0.1))
    // Mon 2026-01-26 and Mon 2026-02-02: streak 1 then 2
    const e = trainingExp(data({ runs: [...week(1, 26), ...week(2, 2)] }))
    expect(e.pillars.consistency).toBe(EXP.activeWeekPerStreak * 1 + EXP.activeWeekPerStreak * 2)
  })

  it('diversity pays per muscle group per week, capped', () => {
    const groups = [['squat', 'Legs'], ['bench', 'Chest']]
    const e = trainingExp(data({ history: groups.map(([id]) => session(at(2026, 1, 5), 1, id)) }))
    expect(e.pillars.diversity).toBe(Math.min(EXP.muscleGroupCap, 2 * EXP.muscleGroupPerWeek))
    expect(RULES.muscleGroups.length * EXP.muscleGroupPerWeek).toBeGreaterThanOrEqual(EXP.muscleGroupCap)
  })

  it('a program day trained and a completed program count, a weigh-in once per week', () => {
    const c: ProgramCompletion = { programId: 'p', name: 'P', kinds: [], completedAt: 1 }
    const e = trainingExp(data({
      history: [session(at(2026, 1, 5), 1, 'squat', { programId: 'p/w1/d1' })],
      completions: [c],
      bodyMetrics: [
        { id: 'a', date: at(2026, 1, 5), weightKg: 80 },
        { id: 'b', date: at(2026, 1, 6), weightKg: 80 },
      ],
    }))
    expect(e.pillars.mastery).toBe(EXP.programComplete)
    expect(e.pillars.consistency).toBe(EXP.programDayDone + EXP.weighIn)
  })

  it('deleting a run lowers the EXP (nothing is stored)', () => {
    const runs = [run(at(2026, 1, 1)), run(at(2026, 1, 3))]
    expect(computeExp(data({ runs })).total).toBeGreaterThan(computeExp(data({ runs: runs.slice(1) })).total)
  })
})

describe('achievement EXP', () => {
  it('locked categories add nothing until unlocked, then pay out retroactively', () => {
    // 8 min/km: too slow for any Pace Setter step, so only the listed ones move
    const d = data({ runs: [run(at(2026, 1, 1), 10, 80)] })
    const locked = computeExp(d)
    const unlocked = computeExp({ ...d, completions: [{ programId: 'h', name: 'H', kinds: ['hybrid'], completedAt: 1 }] })
    // first-run (special) + distance-badge bronze + silver + hybrid-plan-done bronze
    expect(unlocked.achievementExp - locked.achievementExp)
      .toBe(TIER_EXP.special + TIER_EXP.bronze + TIER_EXP.silver + TIER_EXP.bronze)
  })
})
