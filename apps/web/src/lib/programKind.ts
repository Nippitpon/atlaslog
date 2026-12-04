import type { ProgramCompletion, ProgramProgressState, StructuredProgram } from '@atlaslog/shared'
import { SBD_IDS } from './rpeTable.js'
import { isProgramComplete } from './programStatus.js'

export type ProgramTag = 'powerlifting' | 'hybrid' | 'fitness'

export const PROGRAM_TAG_LABEL: Record<ProgramTag, string> = {
  powerlifting: 'POWERLIFTING',
  hybrid: 'HYBRID',
  fitness: 'FITNESS',
}

// Tags derive from what the program actually contains, so there is no field to
// keep in sync (docs/achievements-design.md §1.1):
//   powerlifting = programType powerlifting (or unset, i.e. built-in) AND at least
//                  one row of a competition lift (SBD_IDS — dataset db-* lifts
//                  don't count, they never read the app's 1RMs)
//   hybrid       = some single week holds both a running row and a lifting row
//   fitness      = neither
// A weekly routine has no end, so it can never be "completed" and gets no tag.
export function programTags(program: StructuredProgram): ProgramTag[] {
  if (program.weekly) return []
  const rows = program.weeks.flatMap(w => w.days.flatMap(d => d.exercises))
  const hasSBD = rows.some(e => e.type !== 'running' && SBD_IDS[e.exerciseId])
  const isPL = (program.programType ?? 'powerlifting') === 'powerlifting' && hasSBD
  const isHybrid = program.weeks.some(w => {
    const weekRows = w.days.flatMap(d => d.exercises)
    return weekRows.some(e => e.type === 'running') && weekRows.some(e => e.type !== 'running')
  })
  const tags: ProgramTag[] = []
  if (isPL) tags.push('powerlifting')
  if (isHybrid) tags.push('hybrid')
  if (!tags.length) tags.push('fitness')
  return tags
}

// Same tags as plain text for meta lines ("12W · 4 DAYS/WK · POWERLIFTING");
// '' for a weekly routine, which has none.
export function programTagText(program: StructuredProgram): string {
  return programTags(program).map(t => PROGRAM_TAG_LABEL[t]).join(' + ')
}

// The achievement categories a completed program unlocks.
export function completionKinds(program: StructuredProgram): ProgramCompletion['kinds'] {
  const tags = programTags(program)
  const kinds: ProgramCompletion['kinds'] = []
  if (tags.includes('powerlifting')) kinds.push('pl')
  if (tags.includes('hybrid')) kinds.push('hybrid')
  return kinds
}

export function makeCompletion(
  program: StructuredProgram,
  progress: ProgramProgressState,
  now: number = Date.now(),
): ProgramCompletion {
  const days = program.weeks.flatMap(w => w.days.map(d => progress[program.id]?.[w.id]?.[d.id]))
  const skipped = days.filter(s => s === 'skipped').length
  return {
    programId: program.id, name: program.name, kinds: completionKinds(program), completedAt: now,
    skipPct: days.length ? skipped / days.length : 0,
  }
}

// Programs that are complete today but have never been recorded — users who
// finished a program before completions were tracked. Only programs with no row
// at all: a program with a row was recorded on its false → true transition, and
// re-adding it here would double-count a single run.
export function missingCompletions(
  programs: StructuredProgram[],
  progress: ProgramProgressState,
  completions: ProgramCompletion[],
  now: number = Date.now(),
): ProgramCompletion[] {
  const recorded = new Set(completions.map(c => c.programId))
  return programs
    .filter(p => !p.weekly && !recorded.has(p.id) && isProgramComplete(p, progress))
    .map(p => makeCompletion(p, progress, now))
}
