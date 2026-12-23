import { describe, it, expect } from 'vitest'
import type {
  BodyMetricEntry, OneRMEntry, OneRMLift, ProgramCompletion, RunEntry, Session, StructuredProgram, WorkoutSet,
} from '@atlaslog/shared'
import { ACHIEVEMENT_SPECS, RULES, type LadderTiers } from './achievementConfig.js'
import { evaluateAchievements, measuredIds, prEvents, streakByWeek, type AchievementData } from './achievements.js'

// Local noon so the calendar day is stable in any test-runner timezone.
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).toISOString()

let n = 0
const set = (w: number, r: number, extra: Partial<WorkoutSet> = {}): WorkoutSet => ({ w, r, done: true, ...extra })
const session = (date: string, ex: [string, WorkoutSet[]][] = [['squat', [set(100, 5)]]], over: Partial<Session> = {}): Session => ({
  id: `s${++n}`, programId: 'quick', name: 'S', date, duration: 60, volume: 1000, setCount: 1,
  exercises: ex.map(([exerciseId, sets]) => ({ exerciseId, sets, isMain: true })),
  ...over,
})
const run = (date: string, km = 5, min = 30, over: Partial<RunEntry> = {}): RunEntry =>
  ({ id: `r${++n}`, date, distanceKm: km, durationMin: min, ...over })
const rm = (date: string, lift: OneRMLift, kg: number): OneRMEntry => ({ id: `o${++n}`, date, lift, weightKg: kg })
const weigh = (date: string, kg: number, over: Partial<BodyMetricEntry> = {}): BodyMetricEntry =>
  ({ id: `b${++n}`, date, weightKg: kg, ...over })
const completion = (kinds: ProgramCompletion['kinds'], over: Partial<ProgramCompletion> = {}): ProgramCompletion =>
  ({ programId: `p${++n}`, name: 'P', kinds, completedAt: 1, skipPct: 0, ...over })

const data = (over: Partial<AchievementData> = {}): AchievementData => ({
  history: [], runs: [], oneRMHistory: [], bodyMetrics: [], programs: [], progress: {}, completions: [], ...over,
})
const get = (d: AchievementData, id: string) => evaluateAchievements(d).find(a => a.id === id)!
const ladder = (id: string) => ACHIEVEMENT_SPECS.find(s => s.id === id)!.tiers as LadderTiers

describe('config', () => {
  it('every spec has a measurement and a unique id', () => {
    const ids = ACHIEVEMENT_SPECS.map(s => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(measuredIds().sort()).toEqual([...ids].sort())
  })

  it('ladders get harder step by step', () => {
    for (const s of ACHIEVEMENT_SPECS) {
      if (s.tiers === 'special') continue
      const t = [...s.tiers]
      expect(t, s.id).toEqual([...t].sort((a, b) => s.lowerIsBetter ? b - a : a - b))
    }
  })
})

describe('ladder steps (below / exactly / above)', () => {
  it('Showing Up counts lifting sessions and runs together', () => {
    const [bronze, silver] = ladder('fit.showing-up')
    const workouts = (k: number) => data({
      history: Array.from({ length: k - 1 }, (_, i) => session(at(2026, 1, 1 + (i % 28)))),
      runs: [run(at(2026, 2, 1))],
    })
    expect(get(workouts(bronze - 1), 'fit.showing-up').tier).toBeNull()
    expect(get(workouts(bronze), 'fit.showing-up')).toMatchObject({ tier: 'bronze', nextTarget: silver, unlockedIds: ['fit.showing-up.bronze'] })
    expect(get(workouts(silver + 1), 'fit.showing-up').unlockedIds).toEqual(['fit.showing-up.bronze', 'fit.showing-up.silver'])
  })

  it('Plate Club takes the best 1RM ever logged', () => {
    const [bronze, silver] = ladder('pl.plate-squat')
    const d = data({ oneRMHistory: [rm(at(2026, 1, 1), 'squat', silver), rm(at(2026, 2, 1), 'squat', bronze - 5)] })
    expect(get(d, 'pl.plate-squat')).toMatchObject({ value: silver, tier: 'silver' })
    expect(get(data({ oneRMHistory: [rm(at(2026, 1, 1), 'squat', bronze - 0.5)] }), 'pl.plate-squat').tier).toBeNull()
  })

  it('Distance Badge needs the distance in one run, not in total', () => {
    const [bronze] = ladder('hyb.distance-badge')
    expect(get(data({ runs: [run(at(2026, 1, 1), bronze - 1), run(at(2026, 1, 2), bronze - 1)] }), 'hyb.distance-badge').tier).toBeNull()
    expect(get(data({ runs: [run(at(2026, 1, 1), bronze)] }), 'hyb.distance-badge').tier).toBe('bronze')
  })

  it('Pace Setter: lower is better, and only runs of the minimum distance count', () => {
    const [bronze, silver] = ladder('hyb.pace-setter')
    const km = RULES.paceMinKm
    expect(get(data({ runs: [run(at(2026, 1, 1), km, bronze * km)] }), 'hyb.pace-setter').tier).toBe('bronze')
    expect(get(data({ runs: [run(at(2026, 1, 1), km, silver * km)] }), 'hyb.pace-setter').tier).toBe('silver')
    expect(get(data({ runs: [run(at(2026, 1, 1), km, (bronze + 0.5) * km)] }), 'hyb.pace-setter').tier).toBeNull()
    // Fast but too short
    expect(get(data({ runs: [run(at(2026, 1, 1), km - 1, (km - 1) * 3)] }), 'hyb.pace-setter').tier).toBeNull()
  })
})

describe('what counts as training', () => {
  it('a session with no ticked set is not a workout', () => {
    const empty = session(at(2026, 1, 1), [['squat', [{ w: 100, r: 5, done: false }]]])
    expect(get(data({ history: [empty] }), 'fit.first-step').tier).toBeNull()
    expect(get(data({ history: [session(at(2026, 1, 1))] }), 'fit.first-step').tier).toBe('special')
  })

  it('a session of only missed attempts (×0) is not a workout', () => {
    const misses = session(at(2026, 1, 1), [['bench', [set(107.5, 0)]]])
    expect(get(data({ history: [misses] }), 'fit.first-step').tier).toBeNull()
  })

  it('a zero-distance run is not a run', () => {
    expect(get(data({ runs: [run(at(2026, 1, 1), 0)] }), 'hyb.first-run').tier).toBeNull()
  })
})

describe('streaks', () => {
  it('Weekly Habit is the longest run of weeks with enough workouts, across a year end', () => {
    const k = RULES.weeklyHabitMinWorkouts
    // Mon 2025-12-22, 2025-12-29, 2026-01-05 — three consecutive weeks
    const week = (y: number, m: number, d: number) => Array.from({ length: k }, (_, i) => session(at(y, m, d + i)))
    const d = data({ history: [...week(2025, 12, 22), ...week(2025, 12, 29), ...week(2026, 1, 5)] })
    expect(get(d, 'fit.weekly-habit').value).toBe(3)
    // One workout short in the middle week breaks it
    const broken = data({ history: [...week(2025, 12, 22), ...week(2025, 12, 29).slice(1), ...week(2026, 1, 5)] })
    expect(get(broken, 'fit.weekly-habit').value).toBe(1)
  })

  it('streakByWeek counts consecutive Mondays', () => {
    expect([...streakByWeek(['2026-01-05', '2026-01-12', '2026-01-26']).values()]).toEqual([1, 2, 1])
  })

  it('Hybrid Week needs both lifts and runs that week', () => {
    const wk = (d: number) => [session(at(2026, 1, d)), session(at(2026, 1, d + 1))]
    const rn = (d: number) => [run(at(2026, 1, d)), run(at(2026, 1, d + 2))]
    expect(get(data({ history: [...wk(5), ...wk(12)], runs: [...rn(5), ...rn(12)] }), 'hyb.hybrid-week').value).toBe(2)
    expect(get(data({ history: [...wk(5), ...wk(12)], runs: rn(5) }), 'hyb.hybrid-week').value).toBe(1)
  })
})

describe('one-offs', () => {
  it('Comeback needs a gap of the configured length between workouts', () => {
    const gap = RULES.comebackGapDays
    expect(get(data({ history: [session(at(2026, 1, 1)), session(at(2026, 1, 1 + gap))] }), 'fit.comeback').tier).toBe('special')
    expect(get(data({ history: [session(at(2026, 1, 1)), session(at(2026, 1, gap))] }), 'fit.comeback').tier).toBeNull()
  })

  it('Early Bird counts workouts before the cut-off hour', () => {
    const h = RULES.earlyBirdBeforeHour
    const d = data({ history: [session(at(2026, 1, 1, h - 1)), session(at(2026, 1, 2, h))], runs: [run(at(2026, 1, 3, 5))] })
    expect(get(d, 'fit.early-bird').value).toBe(2)
  })

  it('Composition Check needs fat % or muscle mass, not just weight', () => {
    expect(get(data({ bodyMetrics: [weigh(at(2026, 1, 1), 80)] }), 'fit.composition-check').tier).toBeNull()
    expect(get(data({ bodyMetrics: [weigh(at(2026, 1, 1), 80, { bodyFatPct: 15 })] }), 'fit.composition-check').tier).toBe('special')
  })

  it('Double Day counts calendar days with both a lift and a run', () => {
    const d = data({ history: [session(at(2026, 1, 1)), session(at(2026, 1, 2))], runs: [run(at(2026, 1, 1, 18)), run(at(2026, 1, 3))] })
    expect(get(d, 'hyb.double-day').value).toBe(1)
  })
})

describe('powerlifting', () => {
  it('Competition Reps counts done reps of S/B/D only; Self-Aware counts sets with a real RPE', () => {
    const s = session(at(2026, 1, 1), [
      ['squat', [set(100, 5, { rpe: 8 }), set(100, 5), { w: 100, r: 5, done: false }]],
      ['row', [set(60, 10, { rpe: 7 })]],
    ])
    expect(get(data({ history: [s] }), 'pl.competition-reps').value).toBe(10)
    expect(get(data({ history: [s] }), 'pl.self-aware').value).toBe(2)
  })

  it('PRs: the first value is a baseline, and a lift scores at most one PR per week', () => {
    const e1 = (date: string, w: number) => session(date, [['squat', [set(w, 1)]]])
    const history = [e1(at(2026, 1, 5), 100), e1(at(2026, 1, 6), 110), e1(at(2026, 1, 8), 120), e1(at(2026, 1, 13), 130)]
    expect(prEvents(history, [])).toHaveLength(2)
    // A 1RM test beating the previous test is a PR too
    expect(prEvents([], [rm(at(2026, 1, 1), 'bench', 100), rm(at(2026, 2, 1), 'bench', 105)])).toHaveLength(1)
  })

  it('Iron Discipline counts PL completions within the skip limit', () => {
    const d = data({
      completions: [
        completion(['pl'], { skipPct: RULES.ironDisciplineMaxSkip }),
        completion(['pl'], { skipPct: RULES.ironDisciplineMaxSkip + 0.01 }),
        completion(['hybrid'], { skipPct: 0 }),
      ],
    })
    expect(get(d, 'pl.iron-discipline').value).toBe(1)
    expect(get(d, 'pl.program-finisher').value).toBe(2)
  })

  it('Peak Week counts Peaking/Taper weeks with every day trained (survives restart)', () => {
    const program: StructuredProgram = {
      id: 'pk', name: 'Pk', description: '', totalWeeks: 2, daysPerWeek: 2, focus: '',
      weeks: [
        { id: 'w1', weekNumber: 1, phase: 'Peaking', days: [
          { id: 'a', dayOfWeek: 'Mon', focus: '', exercises: [] }, { id: 'b', dayOfWeek: 'Wed', focus: '', exercises: [] }] },
        { id: 'w2', weekNumber: 2, phase: 'Taper', days: [{ id: 'a', dayOfWeek: 'Mon', focus: '', exercises: [] }] },
      ],
    }
    const s = (ref: string, d: number) => session(at(2026, 1, d), undefined, { programId: ref })
    const d = data({ programs: [program], history: [s('pk/w1/a', 5), s('pk/w1/b', 7), s('pk/w2/a', 12)] })
    expect(get(d, 'pl.peak-week').value).toBe(2)
    expect(get({ ...d, history: d.history.slice(1) }, 'pl.peak-week').value).toBe(1)
  })

  it('Relative Strength uses the weigh-in nearest the test; locked without any', () => {
    const tests = [rm(at(2026, 1, 1), 'squat', 200), rm(at(2026, 1, 1), 'bench', 140), rm(at(2026, 1, 1), 'deadlift', 260)]
    expect(get(data({ oneRMHistory: tests }), 'pl.relative-strength')).toMatchObject({ value: null, lock: 'needs-bodyweight' })
    const d = data({ oneRMHistory: tests, bodyMetrics: [weigh(at(2025, 12, 30), 100), weigh(at(2026, 6, 1), 50)] })
    expect(get(d, 'pl.relative-strength').value).toBe(6)
  })
})

describe('hybrid specials', () => {
  it('Strong & Fast needs the total ratio and a fast 5K inside the window', () => {
    const bw = 75
    const total = RULES.strongFastMinBw * bw
    const tests = [rm(at(2026, 3, 1), 'squat', total / 3), rm(at(2026, 3, 1), 'bench', total / 3), rm(at(2026, 3, 1), 'deadlift', total / 3)]
    const fast = run(at(2026, 4, 1), 5, RULES.strongFastMax5kMin)
    const base = { oneRMHistory: tests, bodyMetrics: [weigh(at(2026, 3, 1), bw)] }
    expect(get(data({ ...base, runs: [fast] }), 'hyb.strong-fast').tier).toBe('special')
    expect(get(data({ ...base, runs: [run(at(2026, 12, 1), 5, RULES.strongFastMax5kMin)] }), 'hyb.strong-fast').tier).toBeNull()
    expect(get(data({ ...base, runs: [run(at(2026, 4, 1), 5, RULES.strongFastMax5kMin + 1)] }), 'hyb.strong-fast').tier).toBeNull()
  })

  it('1000 lb + 10K', () => {
    const third = RULES.thousandLbKg / 3
    const tests = (['squat', 'bench', 'deadlift'] as const).map(l => rm(at(2026, 1, 1), l, third))
    expect(get(data({ oneRMHistory: tests, runs: [run(at(2026, 1, 2), RULES.thousandRunKm, 60)] }), 'hyb.thousand-10k').tier).toBe('special')
    expect(get(data({ oneRMHistory: tests, runs: [run(at(2026, 1, 2), RULES.thousandRunKm - 0.1, 60)] }), 'hyb.thousand-10k').tier).toBeNull()
  })
})

describe('category locks', () => {
  it('with no data: nothing unlocked, PL and Hybrid locked, fitness open', () => {
    const all = evaluateAchievements(data())
    expect(all.every(a => a.unlockedIds.length === 0)).toBe(true)
    expect(all.filter(a => a.category === 'fitness').every(a => a.lock !== 'category')).toBe(true)
    expect(all.filter(a => a.category !== 'fitness').every(a => a.lock != null)).toBe(true)
  })

  it('a locked category is still measured, and opens with a completion of that kind', () => {
    const d = data({ runs: [run(at(2026, 1, 1))] })
    expect(get(d, 'hyb.first-run')).toMatchObject({ tier: 'special', lock: 'category' })
    expect(get({ ...d, completions: [completion(['hybrid'])] }, 'hyb.first-run').lock).toBeUndefined()
    expect(get({ ...d, completions: [completion(['pl'])] }, 'hyb.first-run').lock).toBe('category')
  })
})
