import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { AchievementCategory, AchievementProgress } from '@atlaslog/shared'
import { useAchievements } from '../../hooks/useAchievements.js'
import { useAuthStore } from '../../store/useAuthStore.js'
import { ACHIEVEMENT_SPECS, TIER_EXP } from '../../lib/achievementConfig.js'
import {
  CATEGORY_LABEL, CATEGORY_UNLOCK_HINT, TIER_COLOR, TIER_LABEL, formatAchValue, progressToNext, specOf,
} from '../../lib/achievementFormat.js'
import { tierOfId } from '../../lib/achievementSeen.js'
import { IconCheck, IconChevronLeft, IconLock } from '../../components/icons/index.js'
import { LevelHeroCard } from './LevelHeroCard.js'

const CATEGORIES: AchievementCategory[] = ['fitness', 'powerlifting', 'hybrid']
const LADDER = ['bronze', 'silver', 'gold', 'platinum'] as const

const stepsOf = (id: string): number => {
  const t = specOf(id)?.tiers
  return t === 'special' || !t ? 1 : t.length
}

export function AchievementsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { achievements, exp, categories } = useAchievements()
  const username = useAuthStore(s => s.username)
  const email = useAuthStore(s => s.user?.email)
  const fromUrl = params.get('tab') as AchievementCategory | null
  const [tab, setTabState] = useState<AchievementCategory>(fromUrl && CATEGORIES.includes(fromUrl) ? fromUrl : 'fitness')
  const setTab = (c: AchievementCategory) => {
    setTabState(c)
    setParams({ tab: c }, { replace: true })
  }

  const list = achievements.filter(a => a.category === tab)
  const locked = !categories.has(tab)
  const countFor = (c: AchievementCategory) => {
    const items = achievements.filter(a => a.category === c)
    return { got: items.reduce((s, a) => s + a.unlockedIds.length, 0), all: items.reduce((s, a) => s + stepsOf(a.id), 0) }
  }

  return (
    <div className="atlas-screen screen-enter screen-wide">
      <div className="scr-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate(-1)} aria-label="Back">
          <IconChevronLeft size={20} />
        </button>
        <div>
          <div className="sub">ATHLETE</div>
          <h1>Achievements</h1>
        </div>
      </div>

      <div style={{ padding: '0 20px 16px' }}>
        <LevelHeroCard exp={exp} name={username ?? email ?? 'Athlete'} />
        <div className="t-mono tnum" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 8 }}>
          ซ้อม {exp.trainingExp.toLocaleString('en-US')} EXP · ACHIEVEMENTS {exp.achievementExp.toLocaleString('en-US')} EXP
        </div>
      </div>

      <div style={{ padding: '0 20px 14px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, maxWidth: 520 }}>
        {CATEGORIES.map(c => {
          const { got, all } = countFor(c)
          return (
            <button key={c} className={`pill${tab === c ? ' pill-active' : ''}`} onClick={() => setTab(c)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 'auto', padding: '7px 4px', minWidth: 0, letterSpacing: '0.03em' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                {!categories.has(c) && <IconLock size={10} />}
                {CATEGORY_LABEL[c]}
              </span>
              <span className="tnum" style={{ opacity: 0.7, fontSize: 10 }}>{got}/{all}</span>
            </button>
          )
        })}
      </div>

      {locked && (
        <div style={{ padding: '0 20px 14px' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', borderColor: '#334155' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0, background: 'var(--surface-2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)',
            }}><IconLock size={18} /></div>
            <div style={{ flex: '1 1 200px', minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>หมวด {CATEGORY_LABEL[tab]} ยังล็อกอยู่</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2, lineHeight: 1.5 }}>
                {CATEGORY_UNLOCK_HINT[tab]} · ที่ทำไว้แล้วจะได้ EXP ย้อนหลังทันทีที่ปลดล็อก
              </div>
            </div>
            <button className="btn btn-primary" style={{ height: 36, fontSize: 12, padding: '0 16px', flex: '0 0 auto', marginLeft: 'auto' }}
              onClick={() => navigate('/programs')}>
              ไปที่ Programs
            </button>
          </div>
        </div>
      )}

      <div className={`r-grid${locked ? ' ach-locked' : ''}`} style={{ padding: '0 20px 24px', gap: 8 }}>
        {list.map(a => <AchievementCard key={a.id} a={a} onWeigh={() => navigate('/body')} />)}
      </div>

      <div className="t-mono" style={{ padding: '0 20px 28px', fontSize: 10, color: 'var(--muted)', lineHeight: 1.6 }}>
        EXP ต่อขั้น: {LADDER.map(t => `${TIER_LABEL[t]} ${TIER_EXP[t]}`).join(' · ')} · Special {TIER_EXP.special}
        {' · '}ทั้งหมด {ACHIEVEMENT_SPECS.length} รายการ
      </div>
    </div>
  )
}

function AchievementCard({ a, onWeigh }: { a: AchievementProgress; onWeigh: () => void }) {
  const spec = specOf(a.id)
  const special = spec?.tiers === 'special'
  const reached = new Set(a.unlockedIds.map(tierOfId))
  const color = a.tier ? TIER_COLOR[a.tier] : '#334155'
  const pct = progressToNext(a) * 100

  let status: string
  if (a.lock === 'needs-bodyweight') status = 'ล็อก · ชั่งน้ำหนักใน Body เพื่อปลดล็อก'
  else if (special) status = a.tier ? 'ปลดล็อกแล้ว' : 'ยังไม่ปลดล็อก'
  else if (a.value == null) status = '—'
  else if (spec?.lowerIsBetter && a.value === 0) status = `ยังไม่มีการวิ่ง ≥ 5 km · เป้า ${formatAchValue(a.nextTarget ?? 0, a.unit)} ${a.unit}`
  else if (a.nextTarget == null) status = `${formatAchValue(a.value, a.unit)} ${a.unit} · ครบทุกขั้นแล้ว`
  else status = `${formatAchValue(a.value, a.unit)} / ${formatAchValue(a.nextTarget, a.unit)} ${a.unit}`

  return (
    <div className="card card-tight" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', borderColor: a.tier ? `${color}66` : undefined }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: a.tier ? `${color}22` : 'var(--surface-2)',
        border: `1.5px solid ${color}`, color: a.tier ? color : 'var(--muted)',
      }}>
        {a.lock === 'needs-bodyweight' ? <IconLock size={15} /> : a.tier ? <IconCheck size={15} /> : <IconLock size={15} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {a.title}
          </div>
          {a.tier && (
            <span className="t-mono" style={{ fontSize: 9, fontWeight: 700, color, letterSpacing: '0.06em', flexShrink: 0 }}>
              {TIER_LABEL[a.tier].toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2, lineHeight: 1.45 }}>{a.condition}</div>
        {!special && Array.isArray(spec?.tiers) && (
          <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
            {LADDER.map((t, i) => (
              <div key={t} title={`${TIER_LABEL[t]} · ${formatAchValue((spec.tiers as readonly number[])[i]!, a.unit)} ${a.unit}`}
                style={{ flex: 1, height: 4, borderRadius: 2, background: reached.has(t) ? TIER_COLOR[t] : 'var(--surface-2)' }} />
            ))}
          </div>
        )}
        {!special && a.value != null && a.nextTarget != null && (
          <div className="micro-track" style={{ marginTop: 6 }}>
            <div className="micro-fill" style={{ width: `${pct}%`, background: '#ff9f1c' }} />
          </div>
        )}
        {a.lock === 'needs-bodyweight' ? (
          <button onClick={onWeigh} style={{ all: 'unset', cursor: 'pointer', marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>
            {status} →
          </button>
        ) : (
          <div className="t-mono tnum" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>{status}</div>
        )}
      </div>
    </div>
  )
}
