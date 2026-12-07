import type {
  AthleteSummary, Session, StructuredProgram, BodyMetricEntry, UserBio, ProgramOneRMs, RunEntry, OneRMEntry,
  ProgramProgressState, ProgramCompletion,
} from '@atlaslog/shared'
import { supabase } from './supabase.js'

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('coach', { body })
  if (error) throw new Error(error.message)
  if (data?.error) throw new Error(data.error)
  return data as T
}

export function linkCoach(code: string): Promise<string> {
  return call<{ ok: true; coachEmail: string }>({ action: 'resolve-link', code })
    .then(r => r.coachEmail)
}

export function addAthlete(athlete: string): Promise<{ athleteEmail: string; status: string }> {
  return call<{ ok: true; athleteEmail: string; status: string }>({ action: 'add-athlete', athlete })
    .then(r => ({ athleteEmail: r.athleteEmail, status: r.status }))
}

export function respondCoachRequest(coachId: string, accept: boolean): Promise<void> {
  return call<{ ok: true }>({ action: 'respond-link', coachId, accept }).then(() => undefined)
}

export function listAthletes(): Promise<AthleteSummary[]> {
  return call<{ athletes: AthleteSummary[] }>({ action: 'list-athletes' }).then(r => r.athletes)
}

export function assignProgram(athleteId: string, program: StructuredProgram): Promise<void> {
  return call<{ ok: true }>({ action: 'assign-program', athleteId, program }).then(() => undefined)
}

export async function unlinkAthlete(athleteId: string): Promise<void> {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Not signed in')
  const { error } = await supabase
    .from('coach_athlete')
    .delete()
    .eq('coach_id', data.user.id)
    .eq('athlete_id', athleteId)
  if (error) throw new Error(error.message)
}

// Read athlete data via RLS (coach reads policy). No edge function needed.
export async function getAthleteSessions(athleteId: string): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', athleteId)
    .order('date', { ascending: false })
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(r => ({
    id: r.id,
    programId: r.program_id,
    name: r.name,
    date: r.date,
    duration: r.duration,
    volume: r.volume,
    setCount: r.set_count,
    exercises: r.exercises,
  }))
}

export async function getAthletePrograms(athleteId: string): Promise<StructuredProgram[]> {
  const { data, error } = await supabase
    .from('custom_programs')
    .select('*')
    .eq('user_id', athleteId)
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(r => r.program)
}

export async function getAthleteBodyMetrics(athleteId: string): Promise<BodyMetricEntry[]> {
  const { data, error } = await supabase
    .from('body_metrics')
    .select('*')
    .eq('user_id', athleteId)
    .order('date', { ascending: false })
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(r => ({
    id: r.id,
    date: r.date,
    weightKg: r.weight_kg,
    skeletalMuscleKg: r.skeletal_muscle_kg ?? undefined,
    bodyFatPct: r.body_fat_pct ?? undefined,
  }))
}

export async function getAthleteRuns(athleteId: string): Promise<RunEntry[]> {
  const { data, error } = await supabase
    .from('runs')
    .select('*')
    .eq('user_id', athleteId)
    .order('date', { ascending: false })
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(r => ({
    id: r.id,
    date: r.date,
    distanceKm: r.distance_km,
    durationMin: r.duration_min,
    note: r.note ?? undefined,
    dayRef: r.day_ref ?? undefined,
  }))
}

export async function getAthleteOneRMs(athleteId: string): Promise<OneRMEntry[]> {
  const { data, error } = await supabase
    .from('one_rm_records')
    .select('*')
    .eq('user_id', athleteId)
    .order('date', { ascending: false })
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map(r => ({
    id: r.id,
    date: r.date,
    lift: r.lift,
    weightKg: r.weight_kg,
    source: r.source ?? undefined,
    note: r.note ?? undefined,
  }))
}

export interface AthleteState {
  bio: UserBio
  personalOneRMs: ProgramOneRMs | null
  progress: ProgramProgressState
  completions: ProgramCompletion[]
}

// Athlete's program_state row (coach-read via RLS): bio, 1RM, and what the
// achievements engine needs — day progress and the program completion log.
export async function getAthleteState(athleteId: string): Promise<AthleteState> {
  const { data, error } = await supabase
    .from('program_state')
    .select('bio, personal_one_rms, progress, program_completions')
    .eq('user_id', athleteId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const s = data as any
  return {
    bio: s?.bio ?? {},
    personalOneRMs: s?.personal_one_rms ?? null,
    progress: s?.progress ?? {},
    completions: s?.program_completions ?? [],
  }
}
