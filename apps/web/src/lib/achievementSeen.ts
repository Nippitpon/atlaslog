import type { AchievementCategory, AchievementProgress, AchievementTier } from '@atlaslog/shared'
import { TIER_EXP } from './achievementConfig.js'

// What the user has already been told about, per account, so toasts only
// announce what is new. Kept in localStorage only: losing it just replays the
// first-time summary, never a wrong EXP.
export interface SeenState { ids: string[]; categories: AchievementCategory[]; level: number }

export type Announcement =
  | { kind: 'first-run'; level: number; tier: string; count: number }
  | { kind: 'category'; category: AchievementCategory; count: number; exp: number }
  | { kind: 'achievement'; title: string; tier: AchievementTier; exp: number }
  | { kind: 'batch'; count: number; exp: number }
  | { kind: 'level'; level: number; tier: string }

// More single toasts than this in one go collapse into one.
const MAX_SINGLE = 3

export const tierOfId = (id: string): AchievementTier => id.slice(id.lastIndexOf('.') + 1) as AchievementTier

// Earned = reached in an open category. Locked-category steps are announced
// together when the category opens.
export function earnedIds(achievements: AchievementProgress[]): string[] {
  return achievements.filter(a => a.lock !== 'category').flatMap(a => a.unlockedIds)
}

export function currentSeen(
  achievements: AchievementProgress[], categories: Set<AchievementCategory>, level: number,
): SeenState {
  return { ids: earnedIds(achievements), categories: [...categories], level }
}

export function diffSeen(
  prev: SeenState | null,
  achievements: AchievementProgress[],
  categories: Set<AchievementCategory>,
  level: number,
  tier: string,
): Announcement[] {
  const now = currentSeen(achievements, categories, level)
  if (!prev) {
    return now.ids.length || level > 1 ? [{ kind: 'first-run', level, tier, count: now.ids.length }] : []
  }
  const out: Announcement[] = []
  const seenIds = new Set(prev.ids)
  const fresh = achievements.flatMap(a => a.lock === 'category' ? [] :
    a.unlockedIds.filter(id => !seenIds.has(id)).map(id => ({ a, id })))

  const newCats = now.categories.filter(c => !prev.categories.includes(c))
  for (const category of newCats) {
    const inCat = fresh.filter(f => f.a.category === category)
    out.push({ kind: 'category', category, count: inCat.length, exp: inCat.reduce((s, f) => s + TIER_EXP[tierOfId(f.id)], 0) })
  }
  const singles = fresh.filter(f => !newCats.includes(f.a.category))
  if (singles.length > MAX_SINGLE) {
    out.push({ kind: 'batch', count: singles.length, exp: singles.reduce((s, f) => s + TIER_EXP[tierOfId(f.id)], 0) })
  } else {
    for (const { a, id } of singles) out.push({ kind: 'achievement', title: a.title, tier: tierOfId(id), exp: TIER_EXP[tierOfId(id)] })
  }
  if (level > prev.level) out.push({ kind: 'level', level, tier })
  return out
}

const key = (userId: string) => `atlas:v1:seen-achievements:${userId}`

export function loadSeen(userId: string): SeenState | null {
  try {
    const raw = localStorage.getItem(key(userId))
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<SeenState>
    return { ids: s.ids ?? [], categories: s.categories ?? ['fitness'], level: s.level ?? 1 }
  } catch {
    return null
  }
}

export function saveSeen(userId: string, s: SeenState): void {
  try { localStorage.setItem(key(userId), JSON.stringify(s)) } catch { /* private mode: replays next time */ }
}
