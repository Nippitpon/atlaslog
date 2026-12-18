import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DayStatus, ProgramCompletion, ProgramProgressState, ProgramConfig, ProgramMeta, ProgramMetaState, StructuredExercise, StructuredProgram, ProgramStateSnapshot } from '@atlaslog/shared'
import { syncProgramUpsert, syncProgramDelete, syncProgramState } from '../lib/syncQueue.js'
import { isProgramComplete, resolveDayRef } from '../lib/programStatus.js'
import { makeCompletion, missingCompletions } from '../lib/programKind.js'
import { reconcileDayLayout, resolveDayExercises } from '../lib/dayLayout.js'
import { programEndDate } from '../lib/utils.js'
import { STRUCTURED_PROGRAMS } from '../lib/twelveWeekProgram.js'
import { useAppStore } from './useAppStore.js'

// Per-user override of a program day's exercise list. Historically accessories
// only; now it may also carry `main` rows so the whole day can be reordered.
// The persisted key stays `customAccessories` (localStorage + the
// `custom_accessories` cloud column) — see lib/dayLayout.ts for how it's read.
type CustomAccessories = {
  [programId: string]: {
    [weekId: string]: {
      [dayId: string]: StructuredExercise[]
    }
  }
}

interface ProgramStore {
  progress: ProgramProgressState
  configs: { [programId: string]: ProgramConfig }
  customAccessories: CustomAccessories
  customPrograms: StructuredProgram[]
  programMeta: ProgramMetaState
  // Append-only; never cleared by restart/delete (see ProgramCompletion).
  programCompletions: ProgramCompletion[]

  getDayStatus: (programId: string, weekId: string, dayId: string) => DayStatus
  setDayStatus: (programId: string, weekId: string, dayId: string, status: DayStatus) => void
  setRunDayStatus: (dayRef: string, logged: boolean) => void
  markDayStarted: (dayRef: string) => void
  restartProgram: (programId: string, config?: ProgramConfig) => void
  finishProgram: (programId: string) => void

  setConfig: (programId: string, config: ProgramConfig) => void
  clearConfig: (programId: string) => void
  getConfig: (programId: string) => ProgramConfig | null

  setDayLayout: (programId: string, weekId: string, dayId: string, exercises: StructuredExercise[]) => void
  getDayLayout: (programId: string, weekId: string, dayId: string) => StructuredExercise[] | null

  toggleFavorite: (programId: string) => void
  setProgramPaused: (programId: string, paused: boolean) => void

  addCustomProgram: (program: StructuredProgram) => void
  updateCustomProgram: (program: StructuredProgram) => void
  removeCustomProgram: (programId: string) => void
  setCustomPrograms: (programs: StructuredProgram[]) => void
  clearCustomPrograms: () => void
  setProgramState: (snapshot: ProgramStateSnapshot) => void
  syncSettings: () => void
  backfillCompletions: () => void
}

function findProgram(programId: string, customPrograms: StructuredProgram[]): StructuredProgram | undefined {
  return STRUCTURED_PROGRAMS.find(p => p.id === programId) ?? customPrograms.find(p => p.id === programId)
}

const completionKey = (c: ProgramCompletion) => `${c.programId}@${c.completedAt}`

export function mergeCompletions(a: ProgramCompletion[], b: ProgramCompletion[]): ProgramCompletion[] {
  const seen = new Set(a.map(completionKey))
  return [...a, ...b.filter(c => !seen.has(completionKey(c)))]
    .sort((x, y) => x.completedAt - y.completedAt)
}

function mergeMeta(current: ProgramMetaState, programId: string, patch: ProgramMeta): ProgramMetaState {
  return { ...current, [programId]: { ...current[programId], ...patch } }
}

// Debounce cloud sync of the full program-state blob; coalesces rapid edits
let stateSyncTimer: ReturnType<typeof setTimeout> | null = null
function sendStateSnapshot(get: () => ProgramStore) {
  const { progress, configs, customAccessories, programMeta, programCompletions } = get()
  // User settings (bio + 1RM) live in useAppStore but share this 1-row blob.
  const { bio, personalOneRMs } = useAppStore.getState()
  return syncProgramState({ progress, configs, customAccessories, programMeta, bio, personalOneRMs, programCompletions })
}
function queueStateSync(get: () => ProgramStore) {
  if (stateSyncTimer) clearTimeout(stateSyncTimer)
  stateSyncTimer = setTimeout(() => {
    stateSyncTimer = null
    void sendStateSnapshot(get)
  }, 800)
}

// A debounced sync must never outlive the session it belongs to: fired after
// sign-out it has no user, gets queued, and lands on the next account.
export function cancelStateSync() {
  if (stateSyncTimer) clearTimeout(stateSyncTimer)
  stateSyncTimer = null
}

// Send a still-pending debounced sync now, while the session is alive.
export async function flushStateSync() {
  if (!stateSyncTimer) return
  cancelStateSync()
  await sendStateSnapshot(useProgramStore.getState)
}

export const useProgramStore = create<ProgramStore>()(
  persist(
    (set, get) => ({
      progress: {},
      configs: {},
      customAccessories: {},
      customPrograms: [],
      programMeta: {},
      programCompletions: [],

      getDayStatus: (programId, weekId, dayId) => {
        return get().progress[programId]?.[weekId]?.[dayId] ?? 'not_started'
      },

      setDayStatus: (programId, weekId, dayId, status) => {
        set(state => {
          const progress = {
            ...state.progress,
            [programId]: {
              ...state.progress[programId],
              [weekId]: {
                ...state.progress[programId]?.[weekId],
                [dayId]: status,
              },
            },
          }
          // Record the run the moment the program flips to complete. Only the
          // false → true edge: re-ticking a day of a finished program, or undoing
          // and redoing its last day, must not log a second completion.
          const program = findProgram(programId, state.customPrograms)
          const justCompleted = !!program && !program.weekly
            && !isProgramComplete(program, state.progress) && isProgramComplete(program, progress)
          return justCompleted
            ? { progress, programCompletions: [...state.programCompletions, makeCompletion(program, progress)] }
            : { progress }
        })
        queueStateSync(get)
      },

      // First set ticked in the logger. Only lifts a day that hasn't been trained
      // yet: redoing a day that is already 'done' must keep saying done until the
      // redo is actually finished, or abandoning it halfway demotes the day (and
      // with it a week that had been complete).
      markDayStarted: (dayRef) => {
        const [programId, weekId, dayId] = dayRef.split('/')
        // Quick sessions carry a single-segment id and belong to no program day
        if (!programId || !weekId || !dayId) return
        const { getDayStatus, setDayStatus } = get()
        if (getDayStatus(programId, weekId, dayId) === 'not_started') {
          setDayStatus(programId, weekId, dayId, 'in_progress')
        }
      },

      // A run logged against a program day. Running rows never reach the set
      // logger, so finishWorkout's setDayStatus(...'done') can't fire for them —
      // this is the equivalent write, and it lives here so week/program
      // aggregation keeps reading one source of truth (progress).
      setRunDayStatus: (dayRef, logged) => {
        const target = resolveDayRef(dayRef, [...STRUCTURED_PROGRAMS, ...get().customPrograms])
        if (!target) return
        const { program, week, day } = target
        const { getDayStatus, setDayStatus, getDayLayout } = get()
        // Same lift list DayCard shows, so an accessory added to a run day via
        // Edit hands 'done' back to the logger instead of the run.
        const lifts = resolveDayExercises(day, getDayLayout(program.id, week.id, day.id))
        if (lifts.length === 0 && day.exercises.some(e => e.type === 'running')) {
          setDayStatus(program.id, week.id, day.id, logged ? 'done' : 'not_started')
          return
        }
        // Mixed day: the lifts own 'done'. A run only nudges an untouched day
        // off not_started, and un-logging it never rewinds the lifts.
        if (logged && getDayStatus(program.id, week.id, day.id) === 'not_started') {
          setDayStatus(program.id, week.id, day.id, 'in_progress')
        }
      },

      // Run the same program again from Week 1. Clearing progress is what actually
      // rewinds it: pickActiveWeek floors the current week at the first unfinished
      // one, so a fresh startDate alone leaves the card sitting where it was.
      // The day layouts go too — a restart returns the program to as-imported.
      // What survives on purpose: the program itself, the favourite star, and every
      // Session/RunEntry ever logged against it (those live in useAppStore and are
      // a training record, not progress).
      restartProgram: (programId, config) => {
        set(state => {
          const progress = { ...state.progress }
          delete progress[programId]
          const customAccessories = { ...state.customAccessories }
          delete customAccessories[programId]
          return {
            progress,
            customAccessories,
            // Weekly routines have no config to write
            configs: config ? { ...state.configs, [programId]: config } : state.configs,
            // Same stamp setConfig makes — a restart is the newest activation, and
            // a paused program must come back active rather than stay parked.
            programMeta: mergeMeta(state.programMeta, programId,
              { activatedAt: Date.now(), paused: false, finishedAt: undefined }),
          }
        })
        const app = useAppStore.getState()
        // An unfinished workout of this program would write setDayStatus(...'done')
        // back into the progress we just cleared the moment it is finished.
        if (app.workout?.programId.split('/')[0] === programId) app.cancelWorkout()
        app.unlinkProgramRuns(programId)
        queueStateSync(get)
      },

      finishProgram: (programId) => {
        set(state => ({
          programMeta: mergeMeta(state.programMeta, programId, { finishedAt: Date.now(), paused: false }),
        }))
        queueStateSync(get)
      },

      // Setting up a program IS starting it: stamp it as the newest activation
      // and clear any pause, so the Dashboard switches to it.
      setConfig: (programId, config) => {
        set(state => ({
          configs: { ...state.configs, [programId]: config },
          programMeta: mergeMeta(state.programMeta, programId, { activatedAt: Date.now(), paused: false }),
        }))
        queueStateSync(get)
      },

      // Back to NOT STARTED: getProgramStatus reads "no config" as not_setup. Progress
      // and sessions stay — only the schedule is withdrawn.
      clearConfig: (programId) => {
        set(state => {
          const configs = { ...state.configs }
          delete configs[programId]
          return {
            configs,
            programMeta: mergeMeta(state.programMeta, programId, { paused: false }),
          }
        })
        queueStateSync(get)
      },

      getConfig: (programId) => {
        return get().configs[programId] ?? null
      },

      setDayLayout: (programId, weekId, dayId, exercises) => {
        set(state => ({
          customAccessories: {
            ...state.customAccessories,
            [programId]: {
              ...state.customAccessories[programId],
              [weekId]: {
                ...state.customAccessories[programId]?.[weekId],
                [dayId]: exercises,
              },
            },
          },
        }))
        queueStateSync(get)
      },

      getDayLayout: (programId, weekId, dayId) => {
        return get().customAccessories[programId]?.[weekId]?.[dayId] ?? null
      },

      toggleFavorite: (programId) => {
        set(state => ({
          programMeta: mergeMeta(state.programMeta, programId, {
            favorite: !state.programMeta[programId]?.favorite,
          }),
        }))
        queueStateSync(get)
      },

      // Resuming re-stamps activatedAt so the resumed program becomes the
      // Dashboard's current one again.
      setProgramPaused: (programId, paused) => {
        set(state => ({
          programMeta: mergeMeta(state.programMeta, programId,
            paused ? { paused: true } : { paused: false, activatedAt: Date.now() }),
        }))
        queueStateSync(get)
      },

      addCustomProgram: (program) => {
        set(state => ({
          customPrograms: [...state.customPrograms.filter(p => p.id !== program.id), program],
          programMeta: mergeMeta(state.programMeta, program.id, { updatedAt: Date.now() }),
        }))
        void syncProgramUpsert(program)
        queueStateSync(get)
      },

      // Edit an existing program in place (same id): upsert + prune progress/
      // accessories for weeks/days that no longer exist + recompute config.endDate.
      updateCustomProgram: (program) => {
        set(state => {
          // Valid week ids → set of valid day ids in the new structure
          const validDays: Record<string, Set<string>> = {}
          program.weeks.forEach(w => { validDays[w.id] = new Set(w.days.map(d => d.id)) })

          const pruneNested = <T,>(byWeek: Record<string, Record<string, T>> | undefined) => {
            if (!byWeek) return byWeek
            const next: Record<string, Record<string, T>> = {}
            for (const [weekId, byDay] of Object.entries(byWeek)) {
              const days = validDays[weekId]
              if (!days) continue // week removed → drop
              const keptDays: Record<string, T> = {}
              for (const [dayId, val] of Object.entries(byDay)) {
                if (days.has(dayId)) keptDays[dayId] = val
              }
              if (Object.keys(keptDays).length) next[weekId] = keptDays
            }
            return next
          }

          const progress = { ...state.progress }
          if (progress[program.id]) progress[program.id] = pruneNested(progress[program.id])!
          const customAccessories = { ...state.customAccessories }
          if (customAccessories[program.id]) customAccessories[program.id] = pruneNested(customAccessories[program.id])!

          // A day the user re-laid-out on the week page keeps a full stored list that
          // overrides the program — merge the edit into it or the edit never shows.
          const oldProgram = state.customPrograms.find(p => p.id === program.id)
          const layouts = customAccessories[program.id]
          if (oldProgram && layouts) {
            const nextLayouts: typeof layouts = {}
            for (const [weekId, byDay] of Object.entries(layouts)) {
              const oldWeek = oldProgram.weeks.find(w => w.id === weekId)
              const newWeek = program.weeks.find(w => w.id === weekId)
              nextLayouts[weekId] = { ...byDay }
              for (const [dayId, stored] of Object.entries(byDay)) {
                const oldDay = oldWeek?.days.find(d => d.id === dayId)
                const newDay = newWeek?.days.find(d => d.id === dayId)
                if (!oldDay || !newDay) continue
                if (JSON.stringify(oldDay.exercises) === JSON.stringify(newDay.exercises)) continue
                nextLayouts[weekId][dayId] = reconcileDayLayout(oldDay, newDay, stored) ?? stored
              }
            }
            customAccessories[program.id] = nextLayouts
          }

          // Recompute endDate from the new week count (keep startDate + 1RM);
          // drop config entirely if the program became a weekly routine.
          const configs = { ...state.configs }
          const cfg = configs[program.id]
          if (cfg) {
            if (program.weekly) {
              delete configs[program.id]
            } else {
              configs[program.id] = { ...cfg, endDate: programEndDate(cfg.startDate, program.totalWeeks) }
            }
          }

          return {
            customPrograms: [...state.customPrograms.filter(p => p.id !== program.id), program],
            progress,
            customAccessories,
            configs,
            programMeta: mergeMeta(state.programMeta, program.id, { updatedAt: Date.now() }),
          }
        })
        void syncProgramUpsert(program)
        queueStateSync(get)
      },

      removeCustomProgram: (programId) => {
        set(state => {
          const nextProgress = { ...state.progress }
          delete nextProgress[programId]
          const nextConfigs = { ...state.configs }
          delete nextConfigs[programId]
          const nextCustom = { ...state.customAccessories }
          delete nextCustom[programId]
          const nextMeta = { ...state.programMeta }
          delete nextMeta[programId]
          return {
            customPrograms: state.customPrograms.filter(p => p.id !== programId),
            progress: nextProgress,
            configs: nextConfigs,
            customAccessories: nextCustom,
            programMeta: nextMeta,
          }
        })
        void syncProgramDelete(programId)
        queueStateSync(get)
      },

      setCustomPrograms: (programs) => set({ customPrograms: programs }),
      clearCustomPrograms: () => set({ customPrograms: [] }),

      // Load cloud snapshot on login — does NOT re-trigger sync (the backfill
      // after it does, but only when it actually adds a row).
      setProgramState: (snapshot) => {
        set(state => ({
          progress: snapshot.progress ?? {},
          configs: snapshot.configs ?? {},
          customAccessories: snapshot.customAccessories ?? {},
          programMeta: snapshot.programMeta ?? {},
          // Union, not overwrite: the log is append-only, and a completion made
          // offline may not have reached the cloud row yet.
          programCompletions: mergeCompletions(state.programCompletions, snapshot.programCompletions ?? []),
        }))
        get().backfillCompletions()
      },

      // Programs finished before completions were tracked get recorded once.
      // Runs after the cloud load only — on local rehydrate it would upsert the
      // whole local blob before the cloud copy arrives and could clobber it.
      backfillCompletions: () => {
        const { customPrograms, progress, programCompletions } = get()
        const missing = missingCompletions([...STRUCTURED_PROGRAMS, ...customPrograms], progress, programCompletions)
        if (!missing.length) return
        set({ programCompletions: [...programCompletions, ...missing] })
        queueStateSync(get)
      },

      // Trigger a debounced cloud sync when user settings (bio/1RM) change
      syncSettings: () => queueStateSync(get),
    }),
    {
      name: 'atlas:v1:program-progress',
    }
  )
)
