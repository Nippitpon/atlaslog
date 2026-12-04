import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { UserBio } from '@atlaslog/shared'
import { useAppStore } from '../../store/useAppStore.js'
import { useProgramStore } from '../../store/useProgramStore.js'
import { useAuthStore } from '../../store/useAuthStore.js'
import { STRUCTURED_PROGRAMS } from '../../lib/twelveWeekProgram.js'
import { calcEnergy, ACTIVITY, ACTIVITY_ORDER, suggestActivityFromDays } from '../../lib/energy.js'
import { IconBolt, IconUsers, IconScale, IconX, IconBell, IconTrendingUp } from '../../components/icons/index.js'
import { DateField } from '../../components/DateField.js'
import { MetricChart } from '../../components/charts/MetricChart.js'
import { buildNormalizedSeries, measureDef, fatMassKg, fatPctFromKg } from '../../lib/bodyMetrics.js'
import { formatNum2 } from '../../lib/utils.js'
import { useAchievements } from '../../hooks/useAchievements.js'
import { ExpPillars } from '../achievements/ExpPillars.js'
import { TierRoadmap } from '../achievements/TierRoadmap.js'
import { validateUsername, normalizeUsername } from '../../lib/username.js'
import { isPushSupported, isIosNeedsInstall, getPermission, isSubscribed, subscribeToPush, unsubscribeFromPush } from '../../lib/pushApi.js'

const todayISO = new Date().toISOString().split('T')[0]

export function ProfilePage() {
  const navigate = useNavigate()
  const { history, theme, setTheme, personalOneRMs, clearHistory, bodyMetrics, addBodyMetric, clearMetrics, bio, setBio, oneRMHistory } = useAppStore()
  const { clearCustomPrograms, setProgramState, configs, customPrograms } = useProgramStore()
  const { user, isAdmin, isCoach, signOut, username, setUsername } = useAuthStore()

  const [showUsername, setShowUsername] = useState(false)
  const [usernameDraft, setUsernameDraft] = useState('')
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [usernameBusy, setUsernameBusy] = useState(false)
  const displayName = username ?? user?.email ?? 'Athlete'
  const { exp } = useAchievements()

  const openUsername = () => {
    setUsernameDraft(username ?? '')
    setUsernameError(null)
    setShowUsername(true)
  }
  const handleSaveUsername = async () => {
    const bad = validateUsername(usernameDraft)
    if (bad) { setUsernameError(bad); return }
    if (normalizeUsername(usernameDraft) === username) { setShowUsername(false); return }
    setUsernameBusy(true)
    const err = await setUsername(normalizeUsername(usernameDraft))
    setUsernameBusy(false)
    if (err) { setUsernameError(err); return }
    setShowUsername(false)
  }

  const handleSignOut = async () => {
    await signOut()
    clearHistory()
    clearCustomPrograms()
    clearMetrics()
    setProgramState({ progress: {}, configs: {}, customAccessories: {} })
    navigate('/login')
  }
  const totalVol = history.reduce((s, h) => s + h.volume, 0)
  const totalSessions = history.length
  const totalMin = history.reduce((s, h) => s + h.duration, 0)

  // Push notifications
  // On iOS the push APIs are absent until the PWA is installed, so detect the
  // "needs install" case independently of isPushSupported (else iOS Safari would
  // fall through to the generic "unsupported" message instead of the hint).
  const iosNeedsInstall = isIosNeedsInstall()
  const pushSupported = !iosNeedsInstall && isPushSupported()
  const [pushOn, setPushOn] = useState(false)
  const [pushBusy, setPushBusy] = useState(false)
  const [permDenied, setPermDenied] = useState(pushSupported && getPermission() === 'denied')
  useEffect(() => { if (pushSupported) isSubscribed().then(setPushOn) }, [pushSupported])

  const togglePush = async () => {
    if (!user || pushBusy) return
    setPushBusy(true)
    if (pushOn) {
      await unsubscribeFromPush(user.id)
      setPushOn(false)
    } else {
      const err = await subscribeToPush(user.id)
      if (!err) setPushOn(true)
      else if (err === 'permission-denied') setPermDenied(true)
    }
    setPushBusy(false)
  }

  const [showVer, setShowVer] = useState(false)

  const sbdTotal = personalOneRMs.squat + personalOneRMs.bench + personalOneRMs.deadlift
  const hasAnyOneRM = oneRMHistory.length > 0 || sbdTotal > 0

  // Body composition
  const sortedMetrics = useMemo(
    () => [...bodyMetrics].sort((a, b) => b.date.localeCompare(a.date)),
    [bodyMetrics]
  )
  const latestBody = sortedMetrics[0]
  const [bw, setBw] = useState('')
  const [smm, setSmm] = useState('')
  const [bf, setBf] = useState('')
  const [bodySaved, setBodySaved] = useState(false)

  const handleSaveBody = () => {
    const weightKg = Number(bw)
    if (!weightKg) return
    addBodyMetric({
      id: 'bm' + Date.now(),
      date: new Date().toISOString(),
      weightKg,
      skeletalMuscleKg: smm ? Number(smm) : undefined,
      bodyFatPct: fatPctFromKg(bf ? Number(bf) : undefined, weightKg),
    })
    setBw(''); setSmm(''); setBf('')
    setBodySaved(true); setTimeout(() => setBodySaved(false), 1500)
  }

  const trendSeries = useMemo(() => buildNormalizedSeries(bodyMetrics), [bodyMetrics])

  // Bio & Energy (BMR / TDEE)
  const energy = useMemo(() => calcEnergy(bio, latestBody), [bio, latestBody])
  // Suggested activity from the highest days/week among set-up programs
  const suggestedActivity = useMemo(() => {
    const all = [...STRUCTURED_PROGRAMS, ...customPrograms]
    let days = 0
    for (const pid of Object.keys(configs)) {
      const p = all.find(x => x.id === pid)
      if (p) days = Math.max(days, p.daysPerWeek)
    }
    return suggestActivityFromDays(days)
  }, [configs, customPrograms])
  const [showBio, setShowBio] = useState(false)
  const [bioDraft, setBioDraft] = useState<UserBio>(bio)
  const [bioSaved, setBioSaved] = useState(false)

  const openBio = () => {
    setBioDraft({ ...bio, activityLevel: bio.activityLevel ?? suggestedActivity })
    setShowBio(true)
  }
  const handleBioSave = () => {
    setBio(bioDraft)
    setBioSaved(true)
    setTimeout(() => { setBioSaved(false); setShowBio(false) }, 900)
  }
  const hasBio = !!(bio.sex || bio.heightCm || bio.birthDate)

  return (
    <div className="atlas-screen screen-enter screen-wide">
      <div className="scr-header">
        <div>
          <div className="sub">ATHLETE</div>
          <h1>Profile</h1>
        </div>
      </div>

      <div className="r-cols">
        <div>
          {/* Avatar card */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div className="avatar" style={{ border: '2px solid #ff2d55' }}>{displayName[0]?.toUpperCase() ?? 'A'}</div>
                <span className="t-mono tnum" style={{
                  position: 'absolute', left: '50%', bottom: -8, transform: 'translateX(-50%)', whiteSpace: 'nowrap',
                  background: 'var(--accent-grad, var(--accent))', color: '#fff', fontSize: 10, fontWeight: 700,
                  padding: '2px 7px', borderRadius: 999,
                }}>Lv. {exp.level}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </div>
                <div className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {username ? user?.email : 'POWERLIFTER'}
                </div>
                <button
                  onClick={openUsername}
                  style={{ all: 'unset', cursor: 'pointer', marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}
                >
                  {username ? 'แก้ Username' : '+ ตั้ง Username'}
                </button>
              </div>
              <button className="btn btn-secondary" style={{ height: 34, fontSize: 11, padding: '0 12px', flexShrink: 0 }} onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          </div>

          {/* Admin panel entry */}
          {isAdmin && (
            <div style={{ padding: '0 20px 20px' }}>
              <button
                className="card card-tight"
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left' }}
                onClick={() => navigate('/admin')}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 11, color: 'var(--accent)',
                }}>★</div>
                <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
                  Admin Panel
                </div>
                <span className="t-mono" style={{ fontSize: 11, color: 'var(--muted)' }}>MANAGE USERS →</span>
              </button>
            </div>
          )}

          {/* Coach panel entry — coaches and admins */}
          {(isCoach || isAdmin) && (
            <div style={{ padding: '0 20px 20px' }}>
              <button
                className="card card-tight"
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left' }}
                onClick={() => navigate('/coach')}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent)',
                }}><IconUsers size={16} /></div>
                <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
                  Coaching
                </div>
                <span className="t-mono" style={{ fontSize: 11, color: 'var(--muted)' }}>MY ATHLETES →</span>
              </button>
            </div>
          )}

          {/* Level: where the EXP came from + tier roadmap */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="t-eyebrow">EXP · {exp.tier.toUpperCase()}</div>
              <button onClick={() => navigate('/achievements')}
                style={{ all: 'unset', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>
                ACHIEVEMENTS →
              </button>
            </div>
            <ExpPillars exp={exp} />
            <div style={{ marginTop: 8 }}>
              <TierRoadmap level={exp.level} />
            </div>
          </div>

          {/* Lifetime stats */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>LIFETIME</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div className="card card-tight" style={{ textAlign: 'center' }}>
                <div className="stat-big tnum" style={{ fontSize: 32 }}>{totalSessions}</div>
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

          {/* 1RM — menu button → dedicated page (chart + history live there, not here) */}
          <div style={{ padding: '0 20px 20px' }}>
            <button
              className="card card-tight"
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left' }}
              onClick={() => navigate('/one-rm')}
            >
              <div style={{
                width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--accent)',
              }}><IconTrendingUp size={16} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
                  Personal 1RM
                </div>
                {hasAnyOneRM && (
                  <div className="t-mono tnum" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                    {personalOneRMs.squat}/{personalOneRMs.bench}/{personalOneRMs.deadlift} kg
                    {sbdTotal > 0 && <span style={{ marginLeft: 6 }}>· TOTAL {sbdTotal}</span>}
                  </div>
                )}
              </div>
              <span className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', flexShrink: 0 }}>
                {hasAnyOneRM ? 'PROGRESSION →' : 'Set →'}
              </span>
            </button>
          </div>
        </div>

        <div>
          {/* Body composition */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <IconScale size={14} style={{ color: 'var(--muted)' }} />
              <div className="t-eyebrow">BODY COMPOSITION</div>
              {/* The inputs below stay: weighing in is a daily action and must not
                  cost four taps. This is the way out to the table + chart. */}
              <button
                onClick={() => navigate('/body')}
                className="t-mono"
                style={{ all: 'unset', cursor: 'pointer', marginLeft: 'auto', fontSize: 10, color: 'var(--muted)' }}
              >
                HISTORY →
              </button>
            </div>
            <div className="card">
              {/* Latest summary */}
              {latestBody && (
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  background: 'var(--surface-2)', borderRadius: 10, padding: '10px 14px', marginBottom: 14,
                }}>
                  {[
                    { label: 'WEIGHT', val: latestBody.weightKg, unit: 'kg', color: measureDef('weight').color },
                    { label: 'SMM', val: latestBody.skeletalMuscleKg, unit: 'kg', color: measureDef('muscle').color },
                    { label: 'BODY FAT MASS', val: fatMassKg(latestBody), unit: 'kg', color: measureDef('fat').color, sub: latestBody.bodyFatPct != null ? `${formatNum2(latestBody.bodyFatPct)}%` : '' },
                  ].map(({ label, val, unit, color, sub }: { label: string; val?: number; unit: string; color: string; sub?: string }) => (
                    <div key={label} style={{ textAlign: 'center', flex: 1 }}>
                      <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3, color }}>{label}</div>
                      <div className="t-mono tnum" style={{ fontSize: 16, fontWeight: 700, color: val != null ? 'var(--text)' : 'var(--muted)' }}>
                        {val != null ? formatNum2(val) : '—'}
                        {val != null && <span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: 1 }}>{unit}</span>}
                      </div>
                      <div className="t-mono tnum" style={{ fontSize: 9, minHeight: 11, color: 'var(--muted)' }}>{val != null ? sub : ''}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Weight trend */}
              {bodyMetrics.length >= 2 && (
                <div style={{ marginBottom: 14 }}>
                  <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6 }}>
                    TREND · % เทียบค่าแรกของแต่ละค่า
                  </div>
                  <MetricChart series={trendSeries} unit="%Δ" height={120} />
                </div>
              )}

              {/* Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { ph: 'Weight', unit: 'kg', val: bw, set: setBw, min: 0, max: 500 },
                  { ph: 'SMM', unit: 'kg', val: smm, set: setSmm, min: 0, max: 200 },
                  { ph: 'Body Fat Mass', unit: 'kg', val: bf, set: setBf, min: 0, max: 200 },
                ].map(({ ph, unit, val, set, min, max }) => (
                  <div key={ph}>
                    <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 4 }}>{ph.toUpperCase()} ({unit})</div>
                    <input
                      className="input-num tnum"
                      type="number" inputMode="decimal" min={min} max={max}
                      value={val} placeholder="0"
                      onChange={e => set(e.target.value)}
                      onFocus={e => e.target.select()}
                      style={{ width: '100%', textAlign: 'center' }}
                    />
                  </div>
                ))}
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 14, height: 44, fontSize: 13,
                  opacity: bw || bodySaved ? 1 : 0.4,
                  background: bodySaved ? '#4ade80' : undefined,
                  color: bodySaved ? '#000' : undefined,
                }}
                disabled={!bw && !bodySaved}
                onClick={handleSaveBody}
              >
                {bodySaved ? 'Logged!' : 'Log today'}
              </button>
            </div>
          </div>

          {/* Energy — BMR / TDEE */}
          <div style={{ padding: '0 20px 20px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>ENERGY (BMR / TDEE)</div>
            <div className="card">
              {energy ? (
                <>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <div style={{ flex: 1, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 10, padding: '12px 8px' }}>
                      <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>BMR</div>
                      <div className="t-mono tnum" style={{ fontSize: 20, fontWeight: 700 }}>
                        {energy.bmr}<span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: 2 }}>kcal</span>
                      </div>
                    </div>
                    <div style={{ flex: 1, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 10, padding: '12px 8px' }}>
                      <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 3 }}>TDEE</div>
                      <div className="t-mono tnum" style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>
                        {energy.tdee}<span style={{ fontSize: 9, color: 'var(--muted)', marginLeft: 2 }}>kcal</span>
                      </div>
                    </div>
                  </div>
                  <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 12 }}>
                    {energy.method === 'katch' ? 'Katch-McArdle · จาก % ไขมัน' : 'Mifflin-St Jeor'} · {ACTIVITY[bio.activityLevel ?? 'sedentary'].label}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[{ l: 'CUT', v: energy.tdee - 500 }, { l: 'MAINTAIN', v: energy.tdee }, { l: 'BULK', v: energy.tdee + 500 }].map(g => (
                      <div key={g.l} style={{ flex: 1, textAlign: 'center' }}>
                        <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 2 }}>{g.l}</div>
                        <div className="t-mono tnum" style={{ fontSize: 14, fontWeight: 600 }}>{g.v}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="t-mono" style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
                  กรอก Bio (เพศ / ส่วนสูง / วันเกิด) หรือ log % ไขมันใน Body Composition เพื่อคำนวณ BMR / TDEE
                </div>
              )}
              <button
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: 14, height: 40, fontSize: 12 }}
                onClick={openBio}
              >
                {hasBio ? 'Edit bio' : 'Set up bio'}
              </button>
            </div>
          </div>

          {/* Theme */}
          <div style={{ padding: '0 20px 32px' }}>
            <div className="t-eyebrow" style={{ marginBottom: 10 }}>PREFERENCES</div>
            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <IconBolt size={20} style={{ color: 'var(--muted)' }} />
                <div style={{ flex: 1, fontSize: 15 }}>Theme</div>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  style={{ display: 'flex', background: 'var(--surface-2)', borderRadius: 8, padding: 2, border: '1px solid var(--border)', cursor: 'pointer' }}
                >
                  {(['dark', 'light'] as const).map(t => (
                    <span key={t} style={{
                      padding: '6px 10px', borderRadius: 6,
                      fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600,
                      textTransform: 'uppercase',
                      background: t === theme ? 'var(--accent)' : 'transparent',
                      color: t === theme ? 'var(--accent-ink)' : 'var(--text-2)',
                    }}>{t}</span>
                  ))}
                </button>
              </div>

              {/* Push reminders */}
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid var(--border)' }}>
                <IconBell size={20} style={{ color: 'var(--muted)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15 }}>Push reminders</div>
                  {!pushSupported && !iosNeedsInstall && (
                    <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                      เบราว์เซอร์นี้ไม่รองรับ
                    </div>
                  )}
                  {iosNeedsInstall && (
                    <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 }}>
                      iPhone/iPad: แตะ Share → Add to Home Screen แล้วเปิดจากไอคอน
                    </div>
                  )}
                  {pushSupported && !iosNeedsInstall && permDenied && (
                    <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
                      ถูกบล็อก — เปิดสิทธิ์แจ้งเตือนใน browser settings
                    </div>
                  )}
                </div>
                {pushSupported && !iosNeedsInstall && !permDenied && (
                  <button
                    onClick={togglePush}
                    disabled={pushBusy}
                    style={{
                      width: 46, height: 28, borderRadius: 999, border: '1px solid var(--border)',
                      background: pushOn ? 'var(--accent)' : 'var(--surface-2)',
                      position: 'relative', cursor: pushBusy ? 'default' : 'pointer',
                      opacity: pushBusy ? 0.6 : 1, flexShrink: 0, transition: 'background 0.15s',
                    }}
                    aria-pressed={pushOn}
                  >
                    <span style={{
                      position: 'absolute', top: 2, left: pushOn ? 20 : 2,
                      width: 22, height: 22, borderRadius: '50%',
                      background: pushOn ? 'var(--accent-ink)' : 'var(--muted)',
                      transition: 'left 0.15s',
                    }} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Version — tap the mark to reveal */}
      <div style={{ padding: '0 20px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => setShowVer(v => !v)}
          aria-label="App version"
          style={{
            width: 26, height: 26, borderRadius: 8, cursor: 'pointer',
            background: 'transparent', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--muted)', opacity: 0.5,
          }}
        >
          <IconBolt size={13} />
        </button>
        {showVer && (
          <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.5 }}>
            Atlaslog v{__APP_VERSION__}<br />
            {__APP_COMMIT__} · {__APP_BUILD_DATE__}
          </div>
        )}
      </div>


      {/* Username popup */}
      {showUsername && (
        <div className="sheet-backdrop" onClick={() => setShowUsername(false)} style={{ zIndex: 100 }}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <h3 className="t-display" style={{ margin: 0, fontSize: 20 }}>Username</h3>
              <button className="btn-icon" onClick={() => setShowUsername(false)}><IconX size={18} /></button>
            </div>
            <p className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
              ใช้ login แทน email ได้ · 3–20 ตัว · a–z 0–9 _ .
            </p>
            <input
              type="text"
              value={usernameDraft}
              onChange={e => { setUsernameDraft(e.target.value); setUsernameError(null) }}
              placeholder="john_doe"
              autoCapitalize="none"
              autoCorrect="off"
              autoFocus
              style={{
                width: '100%', height: 48, background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 12, color: 'var(--text)', fontFamily: 'var(--font-mono)', fontSize: 14,
                padding: '0 14px', outline: 'none', boxSizing: 'border-box',
              }}
            />
            {usernameError && (
              <div className="t-mono" style={{ fontSize: 11, color: '#ef4444', marginTop: 8 }}>{usernameError}</div>
            )}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 16 }}
              disabled={usernameBusy} onClick={() => void handleSaveUsername()}>
              {usernameBusy ? '...' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {/* Bio & Energy popup */}
      {showBio && (
        <div className="sheet-backdrop" onClick={() => setShowBio(false)} style={{ zIndex: 100 }}>
          <div className="sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '92%', overflowY: 'auto' }}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <h3 className="t-display" style={{ margin: 0, fontSize: 20 }}>Bio & Energy</h3>
              <button className="btn-icon" onClick={() => setShowBio(false)}><IconX size={18} /></button>
            </div>
            <p className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
              ใช้คำนวณ BMR / TDEE · น้ำหนัก & % ไขมัน ดึงจาก Body Composition อัตโนมัติ
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Sex */}
              <div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 6 }}>SEX</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['male', 'female'] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => setBioDraft(d => ({ ...d, sex: s }))}
                      className="btn"
                      style={{ flex: 1, height: 40, fontSize: 12, textTransform: 'capitalize',
                        background: bioDraft.sex === s ? 'var(--accent)' : 'var(--surface-2)',
                        color: bioDraft.sex === s ? 'var(--accent-ink)' : 'var(--text-2)' }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {/* Height */}
              <div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 6 }}>HEIGHT (cm)</div>
                <input className="input-num tnum" type="number" inputMode="decimal" min={0} max={300}
                  value={bioDraft.heightCm ?? ''} placeholder="0"
                  onChange={e => setBioDraft(d => ({ ...d, heightCm: Number(e.target.value) || undefined }))}
                  onFocus={e => e.target.select()}
                  style={{ width: '100%', textAlign: 'center' }} />
              </div>
              {/* Birth date */}
              <div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 6 }}>BIRTH DATE</div>
                <DateField value={bioDraft.birthDate ?? ''} max={todayISO}
                  onChange={iso => setBioDraft(d => ({ ...d, birthDate: iso || undefined }))} />
              </div>
              {/* Activity level */}
              <div>
                <div className="t-eyebrow" style={{ fontSize: 9, marginBottom: 6 }}>ACTIVITY LEVEL</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {ACTIVITY_ORDER.map(lvl => {
                    const active = (bioDraft.activityLevel ?? suggestedActivity) === lvl
                    return (
                      <button
                        key={lvl}
                        onClick={() => setBioDraft(d => ({ ...d, activityLevel: lvl }))}
                        style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                          border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                          background: active ? 'rgba(var(--accent-rgb),0.10)' : 'var(--surface-2)' }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 600, color: active ? 'var(--accent)' : 'var(--text)' }}>
                          {ACTIVITY[lvl].label}
                        </div>
                        <div className="t-mono" style={{ fontSize: 9, color: 'var(--muted)', marginTop: 2 }}>×{ACTIVITY[lvl].multiplier}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 18, height: 44, fontSize: 13,
                background: bioSaved ? '#4ade80' : undefined, color: bioSaved ? '#000' : undefined }}
              onClick={handleBioSave}
            >
              {bioSaved ? 'Saved!' : 'Save bio'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
