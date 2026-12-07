import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { ProgramStateSnapshot } from '@atlaslog/shared'

const syncProgramState = vi.hoisted(() => vi.fn<(s: ProgramStateSnapshot) => Promise<void>>(async () => {}))
vi.mock('../lib/syncQueue.js', async importOriginal => ({
  ...(await importOriginal<typeof import('../lib/syncQueue.js')>()),
  syncProgramState,
}))

import { useProgramStore, cancelStateSync, flushStateSync } from './useProgramStore.js'

const ps = () => useProgramStore.getState()

beforeEach(() => {
  vi.useFakeTimers()
  syncProgramState.mockClear()
  cancelStateSync()
  useProgramStore.setState({ progress: {}, configs: {}, customAccessories: {}, programMeta: {}, programCompletions: [] })
})
afterEach(() => vi.useRealTimers())

describe('debounced program-state sync (c)', () => {
  it('fires once after the debounce', () => {
    ps().syncSettings()
    ps().syncSettings()
    vi.advanceTimersByTime(800)
    expect(syncProgramState).toHaveBeenCalledTimes(1)
  })

  it('a cancelled sync never fires (sign-out within the debounce)', () => {
    ps().syncSettings()
    cancelStateSync()
    vi.advanceTimersByTime(5000)
    expect(syncProgramState).not.toHaveBeenCalled()
  })

  it('flushStateSync sends the pending snapshot now, and only once', async () => {
    useProgramStore.setState({ programMeta: { p1: { paused: true } } })
    ps().syncSettings()
    await flushStateSync()
    expect(syncProgramState).toHaveBeenCalledTimes(1)
    expect(syncProgramState.mock.calls[0][0]).toMatchObject({ programMeta: { p1: { paused: true } } })
    vi.advanceTimersByTime(5000)
    expect(syncProgramState).toHaveBeenCalledTimes(1)
  })

  it('flushStateSync with nothing pending sends nothing', async () => {
    await flushStateSync()
    expect(syncProgramState).not.toHaveBeenCalled()
  })
})
