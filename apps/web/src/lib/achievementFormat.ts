import type { AchievementCategory, AchievementProgress, AchievementTier } from '@atlaslog/shared'
import { ACHIEVEMENT_SPECS } from './achievementConfig.js'

export const CATEGORY_LABEL: Record<AchievementCategory, string> = {
  fitness: 'Fitness', powerlifting: 'Powerlifting', hybrid: 'Hybrid',
}

export const CATEGORY_UNLOCK_HINT: Record<AchievementCategory, string> = {
  fitness: '',
  powerlifting: 'จบโปรแกรม Powerlifting 1 โปรแกรมเพื่อปลดล็อก',
  hybrid: 'จบโปรแกรมที่มีทั้งยกและวิ่ง 1 โปรแกรมเพื่อปลดล็อก',
}

export const TIER_COLOR: Record<AchievementTier, string> = {
  bronze: '#cd7f32', silver: '#c9d1d9', gold: '#ffd166', platinum: '#9be7ff', special: '#ff2d55',
}

export const TIER_LABEL: Record<AchievementTier, string> = {
  bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', special: 'Special',
}

const trim = (n: number, dp: number) => String(Number(n.toFixed(dp)))

export function formatPace(minPerKm: number): string {
  const total = Math.round(minPerKm * 60)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function formatAchValue(value: number, unit: string): string {
  switch (unit) {
    case 'นาที/km': return formatPace(value)
    case 'ชม.': case 'ตัน': case 'km': case 'kg': return trim(value, 1)
    case '× BW': return value.toFixed(2)
    default: return Math.round(value).toLocaleString('en-US')
  }
}

export const specOf = (id: string) => ACHIEVEMENT_SPECS.find(s => s.id === id)

// 0–1 toward the next step (1 when every step is reached).
export function progressToNext(a: AchievementProgress): number {
  if (a.value == null) return 0
  if (a.nextTarget == null) return a.tier ? 1 : 0
  if (specOf(a.id)?.lowerIsBetter) return a.value > 0 ? Math.min(1, a.nextTarget / a.value) : 0
  return Math.max(0, Math.min(1, a.value / a.nextTarget))
}

const stepsOf = (id: string): number => {
  const t = specOf(id)?.tiers
  return t === 'special' || !t ? 1 : t.length
}

// Steps reached / steps available in one category ("3/40" on the tabs).
export function categoryCount(achievements: AchievementProgress[], c: AchievementCategory): { got: number; all: number } {
  const items = achievements.filter(a => a.category === c)
  return { got: items.reduce((s, a) => s + a.unlockedIds.length, 0), all: items.reduce((s, a) => s + stepsOf(a.id), 0) }
}
