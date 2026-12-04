import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAchievements } from '../../hooks/useAchievements.js'
import { useAuthStore } from '../../store/useAuthStore.js'
import { currentSeen, diffSeen, loadSeen, saveSeen, type Announcement } from '../../lib/achievementSeen.js'
import { CATEGORY_LABEL, TIER_COLOR, TIER_LABEL } from '../../lib/achievementFormat.js'
import { IconTrophy, IconX } from '../../components/icons/index.js'

const SHOW_MS = 4500

function text(a: Announcement): { title: string; sub: string; color: string } {
  switch (a.kind) {
    case 'category':
      return { title: `🔓 ปลดล็อกหมวด ${CATEGORY_LABEL[a.category]}`, sub: `ได้ ${a.count} achievements · +${a.exp.toLocaleString('en-US')} EXP`, color: '#ff2d55' }
    case 'achievement':
      return { title: a.title, sub: `${TIER_LABEL[a.tier]} · +${a.exp} EXP`, color: TIER_COLOR[a.tier] }
    case 'batch':
      return { title: `ได้ ${a.count} achievements ใหม่`, sub: `+${a.exp.toLocaleString('en-US')} EXP`, color: '#ff2d55' }
    case 'level':
      return { title: `Level up! Lv. ${a.level}`, sub: a.tier, color: '#ff2d55' }
    case 'first-run':
      return { title: '', sub: '', color: '#ff2d55' }
  }
}

// Diffs what the user has earned against what they were last shown and plays
// the difference: a one-time summary the first time, then toasts. Only runs
// once this user's cloud data has loaded — before that the stores can be empty
// or another account's.
export function AchievementToaster() {
  const navigate = useNavigate()
  const userId = useAuthStore(s => s.user?.id ?? null)
  const loaded = useAuthStore(s => s.dataLoadedFor)
  const { achievements, exp, categories } = useAchievements()
  const [queue, setQueue] = useState<Announcement[]>([])
  const [summary, setSummary] = useState<Extract<Announcement, { kind: 'first-run' }> | null>(null)
  const lastUser = useRef<string | null>(null)

  useEffect(() => {
    if (!userId || loaded !== userId) return
    if (lastUser.current !== userId) {
      lastUser.current = userId
      setQueue([])
    }
    const news = diffSeen(loadSeen(userId), achievements, categories, exp.level, exp.tier)
    saveSeen(userId, currentSeen(achievements, categories, exp.level))
    if (!news.length) return
    const first = news.find(n => n.kind === 'first-run')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- announcements come from an external diff, not render state
    if (first?.kind === 'first-run') setSummary(first)
    else setQueue(q => [...q, ...news])
  }, [userId, loaded, achievements, categories, exp.level, exp.tier])

  const current = queue[0]
  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => setQueue(q => q.slice(1)), SHOW_MS)
    return () => clearTimeout(t)
  }, [current])

  const open = () => {
    setQueue([])
    setSummary(null)
    navigate('/achievements')
  }

  if (summary) {
    return (
      <div className="sheet-backdrop" onClick={() => setSummary(null)}>
        <div className="sheet" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
          <div className="sheet-handle" />
          <div style={{ color: '#ff2d55', display: 'flex', justifyContent: 'center', marginTop: 4 }}><IconTrophy size={40} /></div>
          <h3 className="t-display" style={{ margin: '10px 0 6px', fontSize: 22 }}>Achievements มาแล้ว</h3>
          <div style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>
            จากประวัติการซ้อมของคุณ ได้ <b style={{ color: 'var(--text)' }}>Lv. {summary.level}</b> ({summary.tier})
            <br />ปลดล็อกแล้ว <b style={{ color: 'var(--text)' }}>{summary.count}</b> achievements
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSummary(null)}>ไว้ทีหลัง</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={open}>ดู Achievements</button>
          </div>
        </div>
      </div>
    )
  }

  if (!current) return null
  const { title, sub, color } = text(current)
  return (
    <div className="ach-toast" key={queue.length + title}>
      <div className="card card-tight" role="status" onClick={open}
        style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', borderColor: `${color}88`, boxShadow: `0 8px 30px rgba(0,0,0,0.45), 0 0 18px ${color}33` }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${color}22`, color,
        }}><IconTrophy size={18} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>{title}</div>
          <div className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{sub}</div>
        </div>
        <button className="btn-icon" aria-label="Close" onClick={e => { e.stopPropagation(); setQueue(q => q.slice(1)) }}>
          <IconX size={14} />
        </button>
      </div>
    </div>
  )
}
