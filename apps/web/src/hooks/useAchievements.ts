import { useMemo } from 'react'
import type { AchievementCategory, AchievementProgress, ExpSummary } from '@atlaslog/shared'
import { useAppStore } from '../store/useAppStore.js'
import { useProgramStore } from '../store/useProgramStore.js'
import { useAuthStore } from '../store/useAuthStore.js'
import { STRUCTURED_PROGRAMS } from '../lib/twelveWeekProgram.js'
import { evaluateAchievements, unlockedCategories, type AchievementData } from '../lib/achievements.js'
import { computeExp } from '../lib/exp.js'

export interface AchievementsView {
  achievements: AchievementProgress[]
  exp: ExpSummary
  categories: Set<AchievementCategory>
}

// Pure: the same scoring for the signed-in user and for a coach viewing an
// athlete's synced rows. `programs` must include the built-ins.
export function buildAchievementsView(data: AchievementData): AchievementsView {
  const achievements = evaluateAchievements(data)
  return { achievements, exp: computeExp(data, achievements), categories: unlockedCategories(data.completions) }
}

// Everything is derived from the stores on the fly (nothing is stored but the
// completion log), so this is the one place pages and the toaster read from.
export function useAchievements(): AchievementsView {
  const history = useAppStore(s => s.history)
  const runs = useAppStore(s => s.runs)
  const oneRMHistory = useAppStore(s => s.oneRMHistory)
  const bodyMetrics = useAppStore(s => s.bodyMetrics)
  const customPrograms = useProgramStore(s => s.customPrograms)
  const progress = useProgramStore(s => s.progress)
  const completions = useProgramStore(s => s.programCompletions)
  // Muscle groups of db-* exercises resolve through a registry that fills during
  // the cloud load, so re-score once it has finished.
  const dataLoadedFor = useAuthStore(s => s.dataLoadedFor)

  return useMemo(() => {
    return buildAchievementsView({
      history, runs, oneRMHistory, bodyMetrics, progress, completions,
      programs: [...STRUCTURED_PROGRAMS, ...customPrograms],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, runs, oneRMHistory, bodyMetrics, customPrograms, progress, completions, dataLoadedFor])
}
