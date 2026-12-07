interface Props {
  level: number
  onOpen: () => void
}

// Home's compact Level entry point — the full hero lives on /achievements.
export function LevelPill({ level, onOpen }: Props) {
  return (
    <button
      onClick={onOpen}
      aria-label={`Level ${level} · Achievements`}
      className="t-mono tnum"
      style={{
        height: 44, padding: '0 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
        background: 'var(--accent-grad)', color: '#fff', fontSize: 13, fontWeight: 700,
        letterSpacing: '0.04em', whiteSpace: 'nowrap', flexShrink: 0,
      }}
    >
      LV {level}
    </button>
  )
}
