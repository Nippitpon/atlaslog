import { useState } from 'react'
import type { AchievementCategory, AchievementProgress, AchievementTier } from '@atlaslog/shared'
import type { AchievementsView } from '../../hooks/useAchievements.js'
import { CATEGORY_LABEL, categoryCount } from '../../lib/achievementFormat.js'
import { IconLock } from '../../components/icons/index.js'
import { LevelHeroCard } from '../achievements/LevelHeroCard.js'
import { AchievementCard } from '../achievements/AchievementsPage.js'

const CATEGORIES: AchievementCategory[] = ['fitness', 'powerlifting', 'hybrid']
const RANK: Record<AchievementTier, number> = { special: 5, platinum: 4, gold: 3, silver: 2, bronze: 1 }
const PREVIEW = 6

// Read-only: no toasts, no links into the athlete's own pages.
export function AthleteAchievements({ view }: { view: AchievementsView }) {
  const { achievements, exp, categories } = view
  const [showAll, setShowAll] = useState(false)

  // Steps in a still-locked category don't count yet, so they aren't shown as earned.
  const earned = achievements
    .filter((a): a is AchievementProgress & { tier: AchievementTier } => a.tier != null && a.lock !== 'category')
    .sort((a, b) => RANK[b.tier] - RANK[a.tier])
  const shown = showAll ? earned : earned.slice(0, PREVIEW)

  return (
    <div style={{ padding: '0 20px 20px' }}>
      <div className="t-eyebrow" style={{ marginBottom: 10 }}>LEVEL &amp; ACHIEVEMENTS</div>
      <LevelHeroCard exp={exp} name="Athlete" />
      <div className="t-mono tnum" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 8 }}>
        ซ้อม {exp.trainingExp.toLocaleString('en-US')} EXP · ACHIEVEMENTS {exp.achievementExp.toLocaleString('en-US')} EXP
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, margin: '12px 0', maxWidth: 520 }}>
        {CATEGORIES.map(c => {
          const { got, all } = categoryCount(achievements, c)
          const open = categories.has(c)
          return (
            <div key={c} className="pill" style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 'auto',
              padding: '7px 4px', minWidth: 0, letterSpacing: '0.03em', cursor: 'default', opacity: open ? 1 : 0.6,
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                {!open && <IconLock size={10} />}
                {CATEGORY_LABEL[c]}
              </span>
              <span className="tnum" style={{ opacity: 0.7, fontSize: 10 }}>{open ? `${got}/${all}` : 'ล็อก'}</span>
            </div>
          )
        })}
      </div>

      {earned.length === 0 ? (
        <div className="card card-tight" style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>
          ยังไม่มี achievement ที่ปลดล็อก
        </div>
      ) : (
        <>
          <div className="r-grid" style={{ gap: 8 }}>
            {shown.map(a => <AchievementCard key={a.id} a={a} />)}
          </div>
          {earned.length > PREVIEW && (
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8, height: 36, fontSize: 12 }}
              onClick={() => setShowAll(v => !v)}>
              {showAll ? 'ย่อ' : `ดูทั้งหมด (${earned.length})`}
            </button>
          )}
        </>
      )}
    </div>
  )
}
