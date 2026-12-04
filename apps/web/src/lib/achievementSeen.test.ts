import { describe, it, expect } from 'vitest'
import type { AchievementCategory, AchievementProgress } from '@atlaslog/shared'
import { TIER_EXP } from './achievementConfig.js'
import { currentSeen, diffSeen, earnedIds } from './achievementSeen.js'
import { formatAchValue, progressToNext } from './achievementFormat.js'

const ach = (id: string, category: AchievementCategory, unlockedIds: string[], over: Partial<AchievementProgress> = {}): AchievementProgress => ({
  id, category, title: id, condition: '', unit: '', value: 0, tier: null, nextTarget: null, unlockedIds, ...over,
})
const cats = (...c: AchievementCategory[]) => new Set<AchievementCategory>(['fitness', ...c])

describe('diffSeen', () => {
  const base = [
    ach('fit.first-step', 'fitness', ['fit.first-step.special']),
    ach('pl.tested', 'powerlifting', ['pl.tested.special'], { lock: 'category' }),
  ]

  it('first time = one summary, never a flood of toasts', () => {
    const out = diffSeen(null, base, cats(), 3, 'Rookie')
    expect(out).toEqual([{ kind: 'first-run', level: 3, tier: 'Rookie', count: 1 }])
  })

  it('first time with nothing earned says nothing', () => {
    expect(diffSeen(null, [], cats(), 1, 'Rookie')).toEqual([])
  })

  it('nothing new = nothing to show', () => {
    expect(diffSeen(currentSeen(base, cats(), 3), base, cats(), 3, 'Rookie')).toEqual([])
  })

  it('locked-category steps are not announced, and not counted as earned', () => {
    expect(earnedIds(base)).toEqual(['fit.first-step.special'])
  })

  it('a newly opened category is one combined toast with its EXP', () => {
    const prev = currentSeen(base, cats(), 3)
    const open = base.map(a => ({ ...a, lock: undefined }))
    expect(diffSeen(prev, open, cats('powerlifting'), 3, 'Rookie')).toEqual([
      { kind: 'category', category: 'powerlifting', count: 1, exp: TIER_EXP.special },
    ])
  })

  it('a few new steps toast one by one, many collapse into one', () => {
    const prev = currentSeen([], cats(), 1)
    const one = [ach('fit.showing-up', 'fitness', ['fit.showing-up.bronze'], { title: 'Showing Up' })]
    expect(diffSeen(prev, one, cats(), 1, 'Rookie')).toEqual([
      { kind: 'achievement', title: 'Showing Up', tier: 'bronze', exp: TIER_EXP.bronze },
    ])
    const many = [ach('fit.showing-up', 'fitness', ['fit.showing-up.bronze', 'fit.showing-up.silver', 'fit.showing-up.gold', 'fit.showing-up.platinum'])]
    expect(diffSeen(prev, many, cats(), 1, 'Rookie')).toEqual([
      { kind: 'batch', count: 4, exp: TIER_EXP.bronze + TIER_EXP.silver + TIER_EXP.gold + TIER_EXP.platinum },
    ])
  })

  it('level up is announced, level down is not', () => {
    const prev = currentSeen(base, cats(), 3)
    expect(diffSeen(prev, base, cats(), 4, 'Rookie')).toEqual([{ kind: 'level', level: 4, tier: 'Rookie' }])
    expect(diffSeen(prev, base, cats(), 2, 'Rookie')).toEqual([])
  })
})

describe('format', () => {
  it('pace as m:ss, hours one decimal, ×BW two', () => {
    expect(formatAchValue(5.5, 'นาที/km')).toBe('5:30')
    expect(formatAchValue(12.345, 'ชม.')).toBe('12.3')
    expect(formatAchValue(4, '× BW')).toBe('4.00')
    expect(formatAchValue(1234, 'rep')).toBe('1,234')
  })

  it('progress to next, including lower-is-better pace', () => {
    expect(progressToNext(ach('fit.showing-up', 'fitness', [], { value: 5, nextTarget: 10 }))).toBe(0.5)
    expect(progressToNext(ach('hyb.pace-setter', 'hybrid', [], { value: 6.5, nextTarget: 6.5 }))).toBe(1)
    expect(progressToNext(ach('hyb.pace-setter', 'hybrid', [], { value: 0, nextTarget: 6 }))).toBe(0)
    expect(progressToNext(ach('x', 'fitness', [], { value: null }))).toBe(0)
  })
})
