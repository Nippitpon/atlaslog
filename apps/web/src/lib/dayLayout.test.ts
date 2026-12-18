import { describe, it, expect } from 'vitest'
import type { StructuredDay, StructuredExercise } from '@atlaslog/shared'
import { reconcileDayLayout, resolveDayExercises } from './dayLayout.js'

const ex = (exerciseId: string, name: string, type: 'main' | 'accessory', sets: number, id?: string): StructuredExercise =>
  ({ exerciseId, name, type, sets, reps: 5, pct: 0.7, rpe: 7, id })

const day = (exercises: StructuredExercise[]): StructuredDay =>
  ({ id: 'day-1', dayOfWeek: 'Mon', focus: 'x', exercises })

describe('resolveDayExercises', () => {
  it('re-reads a saved program accessory from the live program', () => {
    const live = day([ex('squat', 'Squat', 'main', 1), ex('bench', 'Speed Bench', 'accessory', 3)])
    const stored = [
      { ...ex('squat', 'Squat', 'main', 1), id: 'squat|Squat|0' },
      { ...ex('bench', 'Speed Bench', 'accessory', 8), id: 'bench|Speed Bench|1' },
    ]
    const out = resolveDayExercises(live, stored)
    expect(out.map(e => e.sets)).toEqual([1, 3])
  })

  it('drops a saved program accessory the program no longer has', () => {
    const live = day([ex('squat', 'Squat', 'main', 1)])
    const stored = [
      { ...ex('squat', 'Squat', 'main', 1), id: 'squat|Squat|0' },
      { ...ex('squat', 'Squat Volume', 'accessory', 4), id: 'squat|Squat Volume|1' },
    ]
    expect(resolveDayExercises(live, stored).map(e => e.name)).toEqual(['Squat'])
  })

  it('keeps user-added accessories as stored, in order', () => {
    const live = day([ex('squat', 'Squat', 'main', 1), ex('bench', 'Speed Bench', 'accessory', 3)])
    const stored = [
      { ...ex('curl', 'Curl', 'accessory', 4), id: 'ax123' },
      { ...ex('squat', 'Squat', 'main', 1), id: 'squat|Squat|0' },
      { ...ex('bench', 'Speed Bench', 'accessory', 8), id: 'bench|Speed Bench|1' },
    ]
    const out = resolveDayExercises(live, stored)
    expect(out.map(e => [e.name, e.sets])).toEqual([['Curl', 4], ['Squat', 1], ['Speed Bench', 3]])
  })
})

describe('reconcileDayLayout', () => {
  const SQ = ex('squat', 'Squat', 'main', 1, 'w5-Mon-e0')
  const ROW = ex('rdl', 'RDL', 'accessory', 3, 'w5-Mon-e1')
  const PULL = ex('pullup', 'Pull Up', 'accessory', 3, 'w5-Mon-e2')
  const USER = { ...ex('curl', 'Curl', 'accessory', 4), id: 'ax1' }
  const oldDay = day([SQ, ROW, PULL])
  // user moved Pull Up first and added a Curl at the end
  const stored = [PULL, SQ, ROW, USER]
  const names = (rows: StructuredExercise[] | null) => rows!.map(e => e.name)

  it('returns null when nothing was saved', () => {
    expect(reconcileDayLayout(oldDay, oldDay, null)).toBeNull()
  })

  it('shows an accessory the editor added, after its program neighbour', () => {
    const added = ex('dip', 'Dip', 'accessory', 3)
    const newDay = day([SQ, ROW, added, PULL])
    const out = reconcileDayLayout(oldDay, newDay, stored)
    expect(names(out)).toEqual(['Pull Up', 'Squat', 'RDL', 'Dip', 'Curl'])
    expect(names(resolveDayExercises(newDay, out))).toEqual(['Pull Up', 'Squat', 'RDL', 'Dip', 'Curl'])
  })

  it('drops an accessory the editor removed, keeping the user row', () => {
    const newDay = day([SQ, PULL])
    const out = reconcileDayLayout(oldDay, newDay, stored)
    expect(names(resolveDayExercises(newDay, out))).toEqual(['Pull Up', 'Squat', 'Curl'])
  })

  it('shows the new lift when the editor swaps an accessory in place', () => {
    const swapped = { ...ex('gm', 'Good Morning', 'accessory', 4), id: ROW.id }
    const newDay = day([SQ, swapped, PULL])
    const out = reconcileDayLayout(oldDay, newDay, stored)
    expect(resolveDayExercises(newDay, out).map(e => [e.name, e.sets]))
      .toEqual([['Pull Up', 3], ['Squat', 1], ['Good Morning', 4], ['Curl', 4]])
  })

  it('keeps main edits live', () => {
    const newDay = day([{ ...SQ, sets: 5 }, ROW, PULL])
    const out = reconcileDayLayout(oldDay, newDay, stored)
    expect(resolveDayExercises(newDay, out).find(e => e.name === 'Squat')!.sets).toBe(5)
  })

  it('matches id-less rows across an index shift', () => {
    const a = ex('squat', 'Squat', 'main', 1)
    const b = ex('rdl', 'RDL', 'accessory', 3)
    const old = day([a, b])
    const saved = resolveDayExercises(old, null).reverse()
    const newDay = day([ex('dip', 'Dip', 'accessory', 2), a, { ...b, sets: 6 }])
    const out = reconcileDayLayout(old, newDay, saved)
    expect(resolveDayExercises(newDay, out).map(e => [e.name, e.sets]))
      .toEqual([['Dip', 2], ['RDL', 6], ['Squat', 1]])
  })

  it('does not bring back a program row the user removed from the day', () => {
    const newDay = day([SQ, { ...ROW, sets: 5 }, PULL])
    const out = reconcileDayLayout(oldDay, newDay, [PULL, SQ, USER])
    expect(names(resolveDayExercises(newDay, out))).toEqual(['Pull Up', 'Squat', 'Curl'])
  })

  it('upgrades a legacy accessories-only payload', () => {
    const newDay = day([SQ, ROW, PULL, ex('dip', 'Dip', 'accessory', 3)])
    const out = reconcileDayLayout(oldDay, newDay, [PULL, USER])
    expect(names(resolveDayExercises(newDay, out))).toEqual(['Squat', 'Pull Up', 'Dip', 'Curl'])
  })
})
