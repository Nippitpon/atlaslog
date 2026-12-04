import { ATHLETE_TIERS } from '../../lib/achievementConfig.js'
import { IconCheck, IconLock } from '../../components/icons/index.js'

// Vertical spine of athlete tiers: reached = solid + check, current = pulsing
// ring, ahead = dim padlock (DESIGN.md §6).
export function TierRoadmap({ level }: { level: number }) {
  const currentIdx = ATHLETE_TIERS.reduce((cur, t, i) => (level >= t.fromLevel ? i : cur), 0)
  return (
    <div className="card" style={{ position: 'relative', padding: '16px 16px 16px 18px' }}>
      <div style={{ position: 'absolute', left: 31, top: 28, bottom: 28, width: 2, background: 'var(--border)' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {ATHLETE_TIERS.map((t, i) => {
          const state = i < currentIdx ? 'done' : i === currentIdx ? 'current' : 'locked'
          return (
            <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
              <div className={state === 'current' ? 'ring-pulse' : undefined} style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: state === 'locked' ? 'var(--surface-2)' : '#ff2d55',
                border: state === 'locked' ? '1px solid #334155' : '2px solid #ff2d55',
                color: state === 'locked' ? 'var(--muted)' : '#fff',
              }}>
                {state === 'done' && <IconCheck size={13} />}
                {state === 'current' && <span className="t-mono" style={{ fontSize: 10, fontWeight: 700 }}>{level}</span>}
                {state === 'locked' && <IconLock size={12} />}
              </div>
              <div style={{ flex: 1, opacity: state === 'locked' ? 0.5 : 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{t.name}</div>
                <div className="t-mono" style={{ fontSize: 10, color: 'var(--muted)' }}>
                  {state === 'current' ? `ตอนนี้ · Lv. ${level}` : `Lv. ${t.fromLevel}+`}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
