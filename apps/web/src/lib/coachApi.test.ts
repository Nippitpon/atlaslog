import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({
  rows: {} as Record<string, unknown>,
  selects: [] as string[],
}))

vi.mock('./supabase.js', () => {
  const query = (table: string) => {
    const result = () => {
      const data = h.rows[table]
      return { data: Array.isArray(data) ? data : data ?? null, error: null }
    }
    const q = {
      select: (cols: string) => { h.selects.push(`${table}:${cols}`); return q },
      eq: () => q,
      order: () => Promise.resolve(result()),
      maybeSingle: () => Promise.resolve(result()),
    }
    return q
  }
  return { supabase: { from: query } }
})

import { getAthleteRuns, getAthleteOneRMs, getAthleteState } from './coachApi.js'

beforeEach(() => {
  h.rows = {}
  h.selects = []
})

describe('coach reads athlete data', () => {
  it('maps runs rows (nulls → undefined)', async () => {
    h.rows.runs = [{ id: 'r1', date: '2026-12-01T07:00:00Z', distance_km: 5.2, duration_min: 29, note: null, day_ref: 'p/w1/d2' }]
    expect(await getAthleteRuns('a')).toEqual([
      { id: 'r1', date: '2026-12-01T07:00:00Z', distanceKm: 5.2, durationMin: 29, note: undefined, dayRef: 'p/w1/d2' },
    ])
  })

  it('maps one_rm_records rows', async () => {
    h.rows.one_rm_records = [{ id: 'o1', date: '2026-11-01', lift: 'squat', weight_kg: 180, source: null, note: 'meet' }]
    expect(await getAthleteOneRMs('a')).toEqual([
      { id: 'o1', date: '2026-11-01', lift: 'squat', weightKg: 180, source: undefined, note: 'meet' },
    ])
  })

  it('reads progress + completions from program_state for the achievements engine', async () => {
    const completions = [{ programId: 'sbd-12w', name: 'SBD', kinds: ['pl'], completedAt: 1 }]
    h.rows.program_state = { bio: { sex: 'male' }, personal_one_rms: null, progress: { 'sbd-12w': {} }, program_completions: completions }
    const st = await getAthleteState('a')
    expect(h.selects).toContain('program_state:bio, personal_one_rms, progress, program_completions')
    expect(st).toEqual({ bio: { sex: 'male' }, personalOneRMs: null, progress: { 'sbd-12w': {} }, completions })
  })

  it('athlete with no program_state row → empty defaults, not a crash', async () => {
    expect(await getAthleteState('a')).toEqual({ bio: {}, personalOneRMs: null, progress: {}, completions: [] })
  })
})
