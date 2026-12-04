import { useState } from 'react'
import { weekRangeLabel, type WeekSummary } from '../../lib/historyCalendar.js'
import { formatNum2 } from '../../lib/utils.js'
import { PRMark } from './HistoryCalendar.js'

function WeekCard({ w }: { w: WeekSummary }) {
  const hasPlan = w.dueDays > 0
  const complete = hasPlan && w.doneDays === w.dueDays && w.missedDays === 0
  const empty = !hasPlan && !w.plannedAhead && !w.trainedDays
  const hasTopSet = Object.values(w.topSets).some(v => v != null)

  const activity: string[] = []
  if (w.sessionCount) activity.push(`${w.sessionCount} session${w.sessionCount > 1 ? 's' : ''}`)
  if (w.runCount) activity.push(`${w.runCount} run${w.runCount > 1 ? 's' : ''}`)

  return (
    <div className="card card-tight" style={{
      opacity: w.isFuture || empty ? 0.55 : 1,
      // Same marker as today's calendar cell.
      boxShadow: w.isCurrent ? 'inset 0 0 0 1.5px var(--accent)' : undefined,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <div className="t-eyebrow" style={{ color: 'var(--text)' }}>
          {weekRangeLabel(w.startYmd, w.endYmd)}
        </div>
        {w.isCurrent && (
          <span className="t-mono" style={{ fontSize: 10, color: 'var(--accent)' }}>สัปดาห์นี้</span>
        )}
      </div>

      {empty ? (
        <div className="t-mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>—</div>
      ) : (
        <>
          {(hasPlan || w.plannedAhead > 0) && (
            <div className="t-mono tnum" style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 8 }}>
              {hasPlan && (
                <>
                  ตามแผน{' '}
                  <span style={{ color: complete ? 'var(--accent)' : 'var(--text)', fontWeight: 600 }}>
                    {w.doneDays}/{w.dueDays}
                  </span>
                </>
              )}
              {w.missedDays > 0 && (
                <span style={{ color: 'var(--danger)' }}> · พลาด {w.missedDays}</span>
              )}
              {w.plannedAhead > 0 && (
                <span style={{ color: 'var(--muted)' }}>
                  {hasPlan ? ' · ' : ''}ตามแผน {w.plannedAhead} วัน
                </span>
              )}
            </div>
          )}

          {(activity.length > 0 || w.runKm > 0 || w.prCount > 0) && (
            <div className="t-mono tnum" style={{
              fontSize: 11, color: 'var(--muted)', marginTop: 6,
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 6px',
            }}>
              {activity.length > 0 && <span>{activity.join(' · ')}</span>}
              {w.runKm > 0 && <span style={{ color: '#60a5fa' }}>· {formatNum2(w.runKm)} km</span>}
              {w.prCount > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent)' }}>
                  {activity.length > 0 || w.runKm > 0 ? '· ' : ''}<PRMark inline /> {w.prCount} PR
                </span>
              )}
            </div>
          )}

          {hasTopSet && (
            <div style={{
              borderTop: '1px solid var(--border)', marginTop: 10, paddingTop: 10,
              display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8,
            }}>
              <div>
                <div className="t-mono" style={{ fontSize: 9, color: 'var(--muted)' }}>TOP SET TOTAL</div>
                <div className="t-mono tnum" style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4 }}>
                  {TOP_SET_LIFTS.map(([lift, letter], i) => (
                    <span key={lift}>
                      {i > 0 && ' · '}{letter} {w.topSets[lift] != null ? formatNum2(w.topSets[lift]!) : '—'}
                    </span>
                  ))}
                </div>
              </div>
              <div className="t-display tnum" style={{ fontSize: 18, lineHeight: 1, color: 'var(--text)' }}>
                {w.topSetTotal != null ? `${formatNum2(w.topSetTotal)} kg` : '—'}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

const TOP_SET_LIFTS = [['squat', 'S'], ['bench', 'B'], ['deadlift', 'D']] as const

// One card for one week, picked from a row of pills — a card per calendar row
// was too busy. Opens on the current week when it is in view, else the first.
// The parent keys this by month so the pick resets when the month changes.
export function WeekSummaryList({ weeks }: { weeks: WeekSummary[] }) {
  const [picked, setPicked] = useState(() => Math.max(0, weeks.findIndex(w => w.isCurrent)))
  const week = weeks[Math.min(picked, weeks.length - 1)]
  if (!week) return null

  return (
    <div style={{ padding: '0 20px', marginTop: 22 }}>
      <div className="t-eyebrow" style={{ marginBottom: 10 }}>สรุปรายสัปดาห์</div>
      <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
        {weeks.map((w, i) => (
          <button
            key={w.startYmd}
            className={`pill ${w === week ? 'pill-active' : ''}`}
            onClick={() => setPicked(i)}
            aria-label={`Week ${weekRangeLabel(w.startYmd, w.endYmd)}`}
            aria-pressed={w === week}
            // Six weeks must fit 390px without scrolling, so the pills share the row.
            style={{ flex: '1 1 0', minWidth: 0, padding: '0 2px', fontSize: 11, justifyContent: 'center' }}
          >
            <span className="tnum">{Number(w.startYmd.slice(8))}–{Number(w.endYmd.slice(8))}</span>
          </button>
        ))}
      </div>
      <WeekCard w={week} />
    </div>
  )
}
