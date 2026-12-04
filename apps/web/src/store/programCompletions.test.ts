import { describe, it, expect, beforeEach } from 'vitest'
import type { StructuredProgram } from '@atlaslog/shared'
import { mergeCompletions, useProgramStore } from './useProgramStore.js'
import { useAppStore } from './useAppStore.js'

const ps = () => useProgramStore.getState()

// Two days, so completion needs both of them settled.
const PROGRAM: StructuredProgram = {
  id: 'custom-done', name: 'Done Me', description: '', totalWeeks: 1, daysPerWeek: 2, focus: '',
  programType: 'powerlifting',
  weeks: [{
    id: 'w1', weekNumber: 1, phase: 'Accumulation',
    days: [
      { id: 'd1', dayOfWeek: 'Mon', focus: '', exercises: [{ exerciseId: 'squat', name: 'Squat', type: 'main', sets: 3, reps: 5 }] },
      { id: 'd2', dayOfWeek: 'Wed', focus: '', exercises: [{ exerciseId: 'running', name: 'Run', type: 'running' }] },
    ],
  }],
}

const finish = () => {
  ps().setDayStatus(PROGRAM.id, 'w1', 'd1', 'done')
  ps().setDayStatus(PROGRAM.id, 'w1', 'd2', 'skipped')
}

beforeEach(() => {
  useProgramStore.setState({
    progress: {}, configs: {}, customAccessories: {}, customPrograms: [], programMeta: {}, programCompletions: [],
  })
  useAppStore.setState({ runs: [], history: [], workout: null })
  ps().addCustomProgram(PROGRAM)
})

describe('programCompletions', () => {
  it('records once when the last day settles (skip counts), with the program kinds', () => {
    ps().setDayStatus(PROGRAM.id, 'w1', 'd1', 'done')
    expect(ps().programCompletions).toHaveLength(0)
    ps().setDayStatus(PROGRAM.id, 'w1', 'd2', 'skipped')
    expect(ps().programCompletions).toHaveLength(1)
    expect(ps().programCompletions[0]).toMatchObject({ programId: PROGRAM.id, name: 'Done Me', kinds: ['pl', 'hybrid'], skipPct: 0.5 })
  })

  it('does not record again when a finished program is touched', () => {
    finish()
    ps().setDayStatus(PROGRAM.id, 'w1', 'd2', 'done')
    expect(ps().programCompletions).toHaveLength(1)
  })

  it('survives restart and delete, and a second run after restart adds a row', () => {
    finish()
    ps().restartProgram(PROGRAM.id)
    expect(ps().programCompletions).toHaveLength(1)
    finish()
    expect(ps().programCompletions).toHaveLength(2)
    ps().removeCustomProgram(PROGRAM.id)
    expect(ps().programCompletions).toHaveLength(2)
  })

  it('backfills a program that was already complete, once', () => {
    useProgramStore.setState({ progress: { [PROGRAM.id]: { w1: { d1: 'done', d2: 'done' } } } })
    ps().backfillCompletions()
    ps().backfillCompletions()
    expect(ps().programCompletions).toHaveLength(1)
  })

  it('a cloud load merges rows instead of replacing them, then backfills', () => {
    const local = { programId: 'a', name: 'A', kinds: ['pl' as const], completedAt: 2 }
    const cloud = { programId: 'b', name: 'B', kinds: [], completedAt: 1 }
    useProgramStore.setState({ programCompletions: [local] })
    ps().setProgramState({
      progress: { [PROGRAM.id]: { w1: { d1: 'done', d2: 'done' } } }, configs: {}, customAccessories: {},
      programCompletions: [cloud, local],
    })
    expect(ps().programCompletions.map(c => c.programId)).toEqual(['b', 'a', PROGRAM.id])
  })
})

describe('mergeCompletions', () => {
  it('dedupes by program + time and sorts oldest first', () => {
    const a = { programId: 'x', name: 'X', kinds: [], completedAt: 5 }
    const b = { programId: 'x', name: 'X', kinds: [], completedAt: 9 }
    expect(mergeCompletions([b], [a, b])).toEqual([a, b])
  })
})
