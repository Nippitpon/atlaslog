import { describe, it, expect, beforeEach } from 'vitest'
import type { StructuredExercise, StructuredProgram } from '@atlaslog/shared'
import { useProgramStore } from './useProgramStore.js'
import { resolveDayExercises } from '../lib/dayLayout.js'

const row = (id: string, exerciseId: string, name: string, type: 'main' | 'accessory'): StructuredExercise =>
  ({ id, exerciseId, name, type, sets: 3, reps: 5 })

const SQ = row('w1-Mon-e0', 'squat', 'Squat', 'main')
const RDL = row('w1-Mon-e1', 'rdl', 'RDL', 'accessory')
const BP = row('w1-Wed-e0', 'bench', 'Bench', 'main')

const program = (mon: StructuredExercise[], wed: StructuredExercise[]): StructuredProgram => ({
  id: 'custom-1', name: 'P', description: '', totalWeeks: 1, daysPerWeek: 2, focus: 'x', isCustom: true,
  weeks: [{ id: 'w1', weekNumber: 1, phase: 'Accumulation', days: [
    { id: 'd-mon', dayOfWeek: 'Mon', focus: 'x', exercises: mon },
    { id: 'd-wed', dayOfWeek: 'Wed', focus: 'x', exercises: wed },
  ] }],
} as StructuredProgram)

const ps = () => useProgramStore.getState()

describe('updateCustomProgram with saved day layouts', () => {
  beforeEach(() => {
    useProgramStore.setState({
      progress: {}, configs: {}, customAccessories: {}, customPrograms: [program([SQ, RDL], [BP])], programMeta: {},
    })
  })

  it('merges the edit into the edited day and leaves other days alone', () => {
    const curl = { ...row('ax1', 'curl', 'Curl', 'accessory') }
    ps().setDayLayout('custom-1', 'w1', 'd-mon', [RDL, SQ, curl])
    const wedLayout = [BP, row('ax2', 'dip', 'Dip', 'accessory')]
    ps().setDayLayout('custom-1', 'w1', 'd-wed', wedLayout)

    const next = program([SQ, RDL, row('new', 'gm', 'Good Morning', 'accessory')], [BP])
    ps().updateCustomProgram(next)

    const mon = next.weeks[0].days[0]
    const shown = resolveDayExercises(mon, ps().getDayLayout('custom-1', 'w1', 'd-mon'))
    expect(shown.map(e => e.name)).toEqual(['RDL', 'Good Morning', 'Squat', 'Curl'])
    expect(ps().getDayLayout('custom-1', 'w1', 'd-wed')).toEqual(wedLayout)
  })
})
