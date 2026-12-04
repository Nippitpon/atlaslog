import { describe, it, expect } from 'vitest'
import type { StructuredExercise, StructuredProgram } from '@atlaslog/shared'
import { completionKinds, missingCompletions, programTags } from './programKind.js'
import { TWELVE_WEEK_PROGRAM } from './twelveWeekProgram.js'

const lift = (exerciseId: string): StructuredExercise =>
  ({ exerciseId, name: exerciseId, type: 'main', sets: 3, reps: 5 })
const acc = (exerciseId: string): StructuredExercise =>
  ({ exerciseId, name: exerciseId, type: 'accessory', sets: 3, reps: 10 })
const runRow: StructuredExercise = { exerciseId: 'running', name: 'Run', type: 'running', distanceKm: 5 }

// weeks[w][d] = the rows of day d in week w
function prog(weeks: StructuredExercise[][][], over: Partial<StructuredProgram> = {}): StructuredProgram {
  return {
    id: 'p', name: 'P', description: '', totalWeeks: weeks.length, daysPerWeek: 3, focus: '',
    weeks: weeks.map((days, wi) => ({
      id: `w${wi + 1}`, weekNumber: wi + 1, phase: 'Accumulation' as const,
      days: days.map((exercises, di) => ({
        id: `d${di + 1}`, dayOfWeek: (['Mon', 'Wed', 'Fri'] as const)[di]!, focus: '', exercises,
      })),
    })),
    ...over,
  }
}

describe('programTags', () => {
  it('powerlifting = powerlifting type with a competition lift', () => {
    expect(programTags(prog([[[lift('squat')]]], { programType: 'powerlifting' }))).toEqual(['powerlifting'])
    // Unset type = built-in, read as powerlifting
    expect(programTags(prog([[[lift('bench')]]]))).toEqual(['powerlifting'])
  })

  it('powerlifting + hybrid when a week has both a run and a lift', () => {
    expect(programTags(prog([[[lift('deadlift')], [runRow]]]))).toEqual(['powerlifting', 'hybrid'])
  })

  it('general with run + lift in one week is hybrid only', () => {
    expect(programTags(prog([[[acc('row'), runRow]]], { programType: 'general' }))).toEqual(['hybrid'])
  })

  it('general without running is fitness', () => {
    expect(programTags(prog([[[acc('row')]]], { programType: 'general' }))).toEqual(['fitness'])
  })

  it('a powerlifting type with no SBD row falls back to the general rules', () => {
    expect(programTags(prog([[[acc('db-0043')]]], { programType: 'powerlifting' }))).toEqual(['fitness'])
    expect(programTags(prog([[[acc('db-0043')], [runRow]]], { programType: 'powerlifting' }))).toEqual(['hybrid'])
  })

  it('running only is not hybrid', () => {
    expect(programTags(prog([[[runRow]], [[runRow]]], { programType: 'general' }))).toEqual(['fitness'])
  })

  it('lifting and running in different weeks is not hybrid', () => {
    expect(programTags(prog([[[lift('squat')]], [[runRow]]]))).toEqual(['powerlifting'])
  })

  it('a weekly routine gets no tag', () => {
    expect(programTags(prog([[[lift('squat')]]], { weekly: true }))).toEqual([])
  })

  it('tags the built-in 12-week program as powerlifting', () => {
    expect(programTags(TWELVE_WEEK_PROGRAM)).toContain('powerlifting')
  })
})

describe('completionKinds', () => {
  it('maps tags to the categories they unlock; fitness unlocks none', () => {
    expect(completionKinds(prog([[[lift('squat')], [runRow]]]))).toEqual(['pl', 'hybrid'])
    expect(completionKinds(prog([[[acc('row')]]], { programType: 'general' }))).toEqual([])
  })
})

describe('missingCompletions', () => {
  const p = prog([[[lift('squat')]]])
  const done = { p: { w1: { d1: 'done' as const } } }

  it('records a complete program that has no row', () => {
    const rows = missingCompletions([p], done, [], 123)
    expect(rows).toEqual([{ programId: 'p', name: 'P', kinds: ['pl'], completedAt: 123, skipPct: 0 }])
  })

  it('leaves a program alone once it has any row', () => {
    expect(missingCompletions([p], done, [{ programId: 'p', name: 'P', kinds: ['pl'], completedAt: 1 }])).toEqual([])
  })

  it('ignores unfinished programs and weekly routines', () => {
    expect(missingCompletions([p], {}, [])).toEqual([])
    expect(missingCompletions([{ ...p, weekly: true }], done, [])).toEqual([])
  })
})
