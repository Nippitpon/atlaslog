import type { ExpPillar, ExpSummary } from '@atlaslog/shared'
import type { ReactNode } from 'react'
import { IconBolt, IconDumbbell, IconFlame, IconTrophy } from '../../components/icons/index.js'

const PILLARS: { key: ExpPillar; label: string; hint: string; icon: ReactNode }[] = [
  { key: 'consistency', label: 'Consistency', hint: 'ซ้อมสม่ำเสมอ · ตามแผน · ชั่งน้ำหนัก', icon: <IconFlame size={16} /> },
  { key: 'volume', label: 'Volume & Effort', hint: 'session · set · ระยะวิ่ง', icon: <IconDumbbell size={16} /> },
  { key: 'mastery', label: 'Mastery & PRs', hint: 'PR · จบโปรแกรม', icon: <IconTrophy size={16} /> },
  { key: 'diversity', label: 'Diversity', hint: 'กลุ่มกล้ามเนื้อต่อสัปดาห์', icon: <IconBolt size={14} /> },
]

// Where the training EXP came from (achievement EXP is not split by pillar).
export function ExpPillars({ exp }: { exp: ExpSummary }) {
  const max = Math.max(1, ...PILLARS.map(p => exp.pillars[p.key]))
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
      {PILLARS.map(p => (
        <div key={p.key} className="card card-tight">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)' }}>
            {p.icon}
            <span className="t-eyebrow" style={{ fontSize: 9, color: 'var(--text-2)' }}>{p.label.toUpperCase()}</span>
          </div>
          <div className="stat-big tnum" style={{ fontSize: 26, marginTop: 6 }}>{exp.pillars[p.key].toLocaleString('en-US')}</div>
          <div className="micro-track" style={{ marginTop: 6 }}>
            <div className="micro-fill" style={{ width: `${(exp.pillars[p.key] / max) * 100}%` }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6, lineHeight: 1.4 }}>{p.hint}</div>
        </div>
      ))}
    </div>
  )
}
