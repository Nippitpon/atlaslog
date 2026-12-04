import type { ExpSummary } from '@atlaslog/shared'
import { IconChevronRight } from '../../components/icons/index.js'

interface Props {
  exp: ExpSummary
  name: string
  onOpen?: () => void
}

// Avatar + Lv pill + Tier + EXP bar (DESIGN.md §6 Hero).
export function LevelHeroCard({ exp, name, onOpen }: Props) {
  const pct = exp.levelNeed ? (exp.levelExp / exp.levelNeed) * 100 : 100
  const body = (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div className="avatar" style={{ border: '2px solid #ff2d55' }}>{name[0]?.toUpperCase() ?? 'A'}</div>
        <span className="t-mono tnum" style={{
          position: 'absolute', left: '50%', bottom: -8, transform: 'translateX(-50%)', whiteSpace: 'nowrap',
          background: 'var(--accent-grad, var(--accent))', color: '#fff', fontSize: 10, fontWeight: 700,
          padding: '2px 7px', borderRadius: 999,
        }}>Lv. {exp.level}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>
            {exp.tier}
          </div>
          <div className="t-mono tnum" style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
            {exp.levelNeed ? `${exp.levelExp.toLocaleString('en-US')} / ${exp.levelNeed.toLocaleString('en-US')} EXP` : 'MAX LEVEL'}
          </div>
        </div>
        <div className="exp-track" style={{ marginTop: 10 }}>
          <div className="exp-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="t-mono tnum" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 8 }}>
          TOTAL {exp.total.toLocaleString('en-US')} EXP
        </div>
      </div>
      {onOpen && <IconChevronRight size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />}
    </div>
  )
  if (!onOpen) return body
  return (
    <button onClick={onOpen} aria-label="Achievements" style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%' }}>
      {body}
    </button>
  )
}
