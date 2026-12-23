import { useEffect, useState, useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import type {
  Session, StructuredProgram, BodyMetricEntry, UserBio, ProgramOneRMs, RunEntry, OneRMEntry,
  ProgramProgressState, ProgramCompletion,
} from '@atlaslog/shared'
import { useAuthStore } from '../../store/useAuthStore.js'
import { useProgramStore } from '../../store/useProgramStore.js'
import {
  getAthleteSessions, getAthletePrograms, getAthleteBodyMetrics, getAthleteState, getAthleteRuns, getAthleteOneRMs,
  assignProgram,
} from '../../lib/coachApi.js'
import { programTagText } from '../../lib/programKind.js'
import { STRUCTURED_PROGRAMS } from '../../lib/twelveWeekProgram.js'
import { formatDate, formatNum2 } from '../../lib/utils.js'
import { liftedSetCount } from '../../lib/sessionStats.js'
import { fatMassKg } from '../../lib/bodyMetrics.js'
import { calcEnergy, ACTIVITY } from '../../lib/energy.js'
import { IconChevronLeft, IconPlus, IconCheck, IconX } from '../../components/icons/index.js'
import { MiniBars } from '../../components/charts/MiniBars.js'
import { buildAchievementsView } from '../../hooks/useAchievements.js'
import { AthleteAchievements } from './AthleteAchievements.js'

// Volume per calendar week (Sun-start) for the last `weeks` weeks, oldest→newest.
function weeklyBuckets(sessions: Session[], weeks = 6) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const weekStart = new Date(today); weekStart.setDate(weekStart.getDate() - today.getDay())
  const out: { volume: number; isCurrent: boolean }[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const s = new Date(weekStart); s.setDate(s.getDate() - i * 7)
    const e = new Date(s); e.setDate(e.getDate() + 7)
    const volume = sessions
      .filter(x => { const d = new Date(x.date); return d >= s && d < e })
      .reduce((a, x) => a + x.volume, 0)
    out.push({ volume, isCurrent: i === 0 })
  }
  return out
}

export function AthleteDetailPage() {
  const navigate = useNavigate()
  const { athleteId } = useParams()
  const { isCoach, isAdmin, roleLoaded } = useAuthStore()
  const canCoach = isCoach || isAdmin

  const [sessions, setSessions] = useState<Session[]>([])
  const [programs, setPrograms] = useState<StructuredProgram[]>([])
  const [metrics, setMetrics] = useState<BodyMetricEntry[]>([])
  const [bio, setBioState] = useState<UserBio>({})
  const [oneRMs, setOneRMs] = useState<ProgramOneRMs | null>(null)
  const [runs, setRuns] = useState<RunEntry[]>([])
  const [oneRMHistory, setOneRMHistory] = useState<OneRMEntry[]>([])
  const [progress, setProgress] = useState<ProgramProgressState>({})
  const [completions, setCompletions] = useState<ProgramCompletion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAssign, setShowAssign] = useState(false)
  const [assignError, setAssignError] = useState<string | null>(null)

  const refetchPrograms = () => { if (athleteId) void getAthletePrograms(athleteId).then(setPrograms).catch(() => {}) }

  useEffect(() => {
    if (!canCoach || !athleteId) return
    let active = true
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    setLoading(true)
    Promise.all([
      getAthleteSessions(athleteId),
      getAthletePrograms(athleteId),
      getAthleteBodyMetrics(athleteId),
      getAthleteState(athleteId),
      getAthleteRuns(athleteId),
      getAthleteOneRMs(athleteId),
    ])
      .then(([s, p, m, st, r, o]) => {
        if (!active) return
        setSessions(s); setPrograms(p); setMetrics(m)
        setBioState(st.bio); setOneRMs(st.personalOneRMs)
        setProgress(st.progress); setCompletions(st.completions)
        setRuns(r); setOneRMHistory(o)
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : String(e)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [canCoach, athleteId])

  const totalVol = sessions.reduce((s, h) => s + h.volume, 0)
  const totalMin = sessions.reduce((s, h) => s + h.duration, 0)

  // Same engine as the athlete's own /achievements, fed from their synced rows.
  const achievementsView = useMemo(() => buildAchievementsView({
    history: sessions, runs, oneRMHistory, bodyMetrics: metrics, progress, completions,
    programs: [...STRUCTURED_PROGRAMS, ...programs],
  }), [sessions, runs, oneRMHistory, metrics, progress, completions, programs])

  // Strength card visibility: hide only when athlete runs exclusively general programs.
  const isPowerlifting = useMemo(() => {
    const oneRMset = !!(oneRMs && (oneRMs.squat || oneRMs.bench || oneRMs.deadlift))
    if (oneRMset) return true
    if (programs.length === 0) return true
    return programs.some(p => (p.programType ?? 'powerlifting') === 'powerlifting')
  }, [programs, oneRMs])

  // Adherence (this calendar week) + weekly volume chart
  const buckets = useMemo(() => weeklyBuckets(sessions), [sessions])
  const maxBucket = Math.max(1, ...buckets.map(b => b.volume))
  const plannedDays = useMemo(
    () => programs.reduce((m, p) => Math.max(m, p.daysPerWeek), 0),
    [programs]
  )
  const sessionsThisWeek = buckets[buckets.length - 1]
  const doneThisWeek = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const ws = new Date(today); ws.setDate(ws.getDate() - today.getDay())
    const we = new Date(ws); we.setDate(we.getDate() + 7)
    return sessions.filter(x => { const d = new Date(x.date); return d >= ws && d < we }).length
  }, [sessions])

  // Body + energy
  const sortedMetrics = useMemo(
    () => [...metrics].sort((a, b) => b.date.localeCompare(a.date)),
    [metrics]
  )
  const latestBody = sortedMetrics[0]
  const energy = useMemo(() => calcEnergy(bio, latestBody), [bio, latestBody])
  const trend = useMemo(() => sortedMetrics.slice(0, 10).reverse(), [sortedMetrics])
  const trendMin = trend.length ? Math.min(...trend.map(e => e.weightKg)) : 0
  const trendMax = trend.length ? Math.max(...trend.map(e => e.weightKg)) : 0

  if (!roleLoaded) return null
  if (!canCoach) return <Navigate to="/" replace />

  const sbdTotal = oneRMs ? oneRMs.squat + oneRMs.bench + oneRMs.deadlift : 0

  return (
    <div className="atlas-screen screen-enter screen-wide">
      <div className="scr-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-icon" onClick={() => navigate('/coach')} aria-label="Back to athletes">
            <IconChevronLeft size={20} />
          </button>
          <div>
            <div className="sub">COACH VIEW</div>
            <h1>Athlete</h1>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '10px 14px',
            color: '#ef4444', fontFamily: 'var(--font-mono)', fontSize: 12,
          }}>
            {error}
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
          Loading…
        </div>
      ) : (
        <>
          {/* Lifetime stats */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>LIFETIME</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div className="card card-tight" style={{ textAlign: 'center' }}>
                <div className="stat-big tnum" style={{ fontSize: 32 }}>{sessions.length}</div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginTop: 4 }}>WORKOUTS</div>
              </div>
              <div className="card card-tight" style={{ textAlign: 'center' }}>
                <div className="stat-big tnum" style={{ fontSize: 32 }}>{(totalVol / 1000).toFixed(0)}k</div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginTop: 4 }}>KG LIFTED</div>
              </div>
              <div className="card card-tight" style={{ textAlign: 'center' }}>
                <div className="stat-big tnum" style={{ fontSize: 32 }}>{Math.round(totalMin / 60)}h</div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginTop: 4 }}>TRAINED</div>
              </div>
            </div>
          </div>

          <AthleteAchievements view={achievementsView} />

          {/* Adherence + weekly volume */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>ADHERENCE</div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>THIS WEEK</div>
                <div className="t-mono tnum" style={{ fontSize: 15, fontWeight: 700 }}>
                  {doneThisWeek}{plannedDays ? <span style={{ color: 'var(--muted)' }}>/{plannedDays}</span> : ''}
                  <span style={{ fontSize: 10, color: 'var(--muted)', marginLeft: 4 }}>workouts</span>
                </div>
              </div>
              <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6 }}>
                WEEKLY VOLUME · last 6 weeks
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 56 }}>
                {buckets.map((b, i) => {
                  const h = b.volume > 0 ? 12 + (b.volume / maxBucket) * 88 : 4
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                      <div style={{
                        width: '100%', maxWidth: 26, height: `${h}%`, borderRadius: 3,
                        background: b.isCurrent ? 'var(--accent)' : 'var(--surface-2)',
                        opacity: b.isCurrent ? 0.9 : 1,
                        border: b.isCurrent ? 'none' : '1px solid var(--border)',
                      }} />
                    </div>
                  )
                })}
              </div>
              <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 8, textAlign: 'right' }}>
                this week: {(sessionsThisWeek.volume / 1000).toFixed(1)}k kg
              </div>
            </div>
          </div>

          {/* Body & Energy */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>BODY &amp; ENERGY</div>
            <div className="card">
              {latestBody ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--surface-2)', borderRadius: 10, padding: '10px 14px', marginBottom: trend.length >= 2 ? 14 : 0 }}>
                    {[
                      { label: 'WEIGHT', val: latestBody.weightKg, unit: 'kg' },
                      { label: 'SMM', val: latestBody.skeletalMuscleKg, unit: 'kg' },
                      { label: 'BODY FAT MASS', val: fatMassKg(latestBody), unit: 'kg', sub: latestBody.bodyFatPct != null ? `${formatNum2(latestBody.bodyFatPct)}%` : '' },
                    ].map(({ label, val, unit, sub }: { label: string; val?: number; unit: string; sub?: string }) => (
                      <div key={label} style={{ textAlign: 'center', flex: 1 }}>
                        <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>{label}</div>
                        <div className="t-mono tnum" style={{ fontSize: 16, fontWeight: 700, color: val != null ? 'var(--text)' : 'var(--muted)' }}>
                          {val != null ? formatNum2(val) : '—'}
                          {val != null && <span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: 1 }}>{unit}</span>}
                        </div>
                        <div className="t-mono tnum" style={{ fontSize: 9, minHeight: 11, color: 'var(--muted)' }}>{val != null ? sub : ''}</div>
                      </div>
                    ))}
                  </div>
                  {trend.length >= 2 && (
                    <div style={{ marginBottom: energy ? 14 : 0 }}>
                      <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6 }}>
                        WEIGHT TREND · {trendMin}–{trendMax} kg
                      </div>
                      <MiniBars values={trend.map(e => e.weightKg)} height={48} />
                    </div>
                  )}
                </>
              ) : (
                <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>No body data logged yet</div>
              )}

              {energy && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ flex: 1, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 10, padding: '10px 8px' }}>
                    <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>BMR</div>
                    <div className="t-mono tnum" style={{ fontSize: 17, fontWeight: 700 }}>{energy.bmr}</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 10, padding: '10px 8px' }}>
                    <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>TDEE</div>
                    <div className="t-mono tnum" style={{ fontSize: 17, fontWeight: 700, color: 'var(--accent)' }}>{energy.tdee}</div>
                  </div>
                </div>
              )}
              {energy && (
                <div className="t-mono" style={{ fontSize: 9, color: 'var(--muted)', marginTop: 8 }}>
                  {energy.method === 'katch' ? 'Katch-McArdle' : 'Mifflin-St Jeor'} · {ACTIVITY[bio.activityLevel ?? 'sedentary'].label}
                </div>
              )}
            </div>
          </div>

          {/* Strength — powerlifting only */}
          {isPowerlifting && (
            <div style={{ padding: '0 20px 20px' }}>
              <div className="t-eyebrow" style={{ marginBottom: 10 }}>STRENGTH</div>
              <div className="card">
                {oneRMs && sbdTotal > 0 ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      {[
                        { l: 'SQUAT', v: oneRMs.squat },
                        { l: 'BENCH', v: oneRMs.bench },
                        { l: 'DEADLIFT', v: oneRMs.deadlift },
                      ].map(x => (
                        <div key={x.l} style={{ textAlign: 'center', flex: 1 }}>
                          <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>{x.l}</div>
                          <div className="t-mono tnum" style={{ fontSize: 16, fontWeight: 700 }}>
                            {x.v}<span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: 1 }}>kg</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ textAlign: 'center', background: 'var(--surface-2)', borderRadius: 10, padding: '10px' }}>
                      <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>SBD TOTAL</div>
                      <div className="t-mono tnum" style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>
                        {sbdTotal}<span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 2 }}>kg</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>Athlete hasn't set their 1RM yet</div>
                )}
              </div>
            </div>
          )}

          {/* Programs */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="t-eyebrow">PROGRAMS ({programs.length})</div>
              <button onClick={() => { setAssignError(null); setShowAssign(true) }} style={{
                display: 'flex', alignItems: 'center', gap: 4, background: 'transparent',
                border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px',
                color: 'var(--accent)', cursor: 'pointer', fontFamily: 'var(--font-mono)',
                fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase',
              }}>
                <IconPlus size={13} stroke={2.5} /> Assign
              </button>
            </div>
            {programs.length > 0 ? (
              <div className="r-grid" style={{ gap: 8 }}>
                {programs.map(p => (
                  <div key={p.id} className="card card-tight">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>{p.name}</div>
                      {p.source === 'coach' && <span className="pill" style={{ fontSize: 8, background: 'rgba(167,139,250,0.15)', borderColor: 'rgba(167,139,250,0.4)', color: '#a78bfa' }}>ASSIGNED</span>}
                    </div>
                    <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                      {[`${p.totalWeeks}W`, `${p.daysPerWeek} DAYS/WK`, programTagText(p)].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>No programs yet — assign one</div>
            )}
          </div>

          {/* Recent sessions */}
          <div style={{ padding: '0 20px 32px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>RECENT WORKOUTS</div>
            {sessions.length === 0 ? (
              <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>No workouts logged yet</div>
            ) : (
              <div className="r-grid" style={{ gap: 8 }}>
                {sessions.slice(0, 30).map(s => (
                  <div key={s.id} className="card card-tight" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.name}
                      </div>
                      <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                        {formatDate(s.date)} · {liftedSetCount(s)} SETS · {s.duration}m
                      </div>
                    </div>
                    <div className="t-mono tnum" style={{ fontSize: 13, color: 'var(--accent)', flexShrink: 0 }}>
                      {(s.volume / 1000).toFixed(1)}k
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {showAssign && athleteId && (
        <AssignProgramSheet
          assignedError={assignError}
          onClose={() => setShowAssign(false)}
          onAssign={async (program) => {
            setAssignError(null)
            try {
              await assignProgram(athleteId, program)
              setShowAssign(false)
              refetchPrograms()
            } catch (e) {
              setAssignError(e instanceof Error ? e.message : String(e))
            }
          }}
        />
      )}
    </div>
  )
}

function AssignProgramSheet({ onAssign, onClose, assignedError }: {
  onAssign: (program: StructuredProgram) => Promise<void>
  onClose: () => void
  assignedError: string | null
}) {
  const customPrograms = useProgramStore(s => s.customPrograms)
  // Coach's assignable library: built-in structured programs + their own custom ones.
  const options = useMemo(() => [...STRUCTURED_PROGRAMS, ...customPrograms], [customPrograms])
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    const program = options.find(p => p.id === pickedId)
    if (!program || busy) return
    setBusy(true)
    await onAssign(program)
    setBusy(false)
  }

  return (
    <div className="sheet-backdrop" onClick={onClose} style={{ zIndex: 100 }}>
      <div className="sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div className="sheet-handle" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 className="t-display" style={{ margin: 0, fontSize: 20 }}>Assign program</h3>
          <button className="btn-icon" onClick={onClose}><IconX size={18} /></button>
        </div>

        <div style={{ overflowY: 'auto', flex: 1, margin: '0 -20px', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {options.map(p => (
            <button key={p.id} onClick={() => setPickedId(p.id)} style={{
              all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
              padding: 12, borderRadius: 12, boxSizing: 'border-box',
              border: `1px solid ${pickedId === p.id ? 'var(--accent)' : 'var(--border)'}`,
              background: pickedId === p.id ? 'rgba(var(--accent-rgb),0.08)' : 'var(--surface-1)',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>{p.name}</div>
                <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                  {[`${p.totalWeeks}W`, `${p.daysPerWeek} DAYS/WK`, programTagText(p)].filter(Boolean).join(' · ')}
                </div>
              </div>
              {pickedId === p.id && <IconCheck size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />}
            </button>
          ))}
        </div>

        {assignedError && (
          <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 10 }}>{assignedError}</div>
        )}
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 12, opacity: pickedId && !busy ? 1 : 0.4 }}
          disabled={!pickedId || busy} onClick={confirm}>
          {busy ? 'Assigning…' : 'Assign to athlete'}
        </button>
      </div>
    </div>
  )
}
