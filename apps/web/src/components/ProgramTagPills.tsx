import type { StructuredProgram } from '@atlaslog/shared'
import { PROGRAM_TAG_LABEL, programTags, type ProgramTag } from '../lib/programKind.js'

// Run blue is the one the History calendar and run stats already use.
const TAG_COLOR: Record<ProgramTag, string> = {
  powerlifting: 'var(--accent)',
  hybrid: '#60a5fa',
  fitness: 'var(--status-done)',
}

export function ProgramTagPills({ program, fontSize = 9 }: { program: StructuredProgram; fontSize?: number }) {
  return (
    <>
      {programTags(program).map(tag => (
        <span key={tag} className="pill" style={{
          fontSize, color: TAG_COLOR[tag], borderColor: TAG_COLOR[tag], whiteSpace: 'nowrap',
        }}>
          {PROGRAM_TAG_LABEL[tag]}
        </span>
      ))}
    </>
  )
}
