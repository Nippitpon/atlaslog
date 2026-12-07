import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { Session } from '@atlaslog/shared'

type Result = { error: unknown }
const h = vi.hoisted(() => ({
  user: null as { id: string } | null,
  // Every write (upsert/delete) goes through here, so a test can make it fail or hang.
  write: (() => Promise.resolve({ error: null })) as (table: string) => Promise<Result>,
  calls: [] as string[],
}))

vi.mock('./supabase.js', () => {
  const record = (table: string) => {
    h.calls.push(table)
    return h.write(table)
  }
  return {
    supabase: {
      auth: { getUser: async () => ({ data: { user: h.user } }) },
      from: (table: string) => ({
        upsert: () => record(table),
        delete: () => ({ eq: () => record(table) }),
      }),
    },
  }
})

import { flushQueue, rememberUser, syncSession, syncRun, pendingOps, applyPending } from './syncQueue.js'

const QUEUE_KEY = 'atlas:v1:sync-queue'
const LAST_USER_KEY = 'atlas:v1:last-user'

// src/test/setup.ts provides an in-memory localStorage.
const store = {
  get: (k: string) => localStorage.getItem(k) ?? undefined,
  set: (k: string, v: string) => localStorage.setItem(k, v),
  clear: () => localStorage.clear(),
}

type Entry = { qid: string; userId: string | null; op: { kind: string; payload: { id: string } } }
const queue = (): Entry[] => JSON.parse(store.get(QUEUE_KEY) ?? '[]')
const session = (id: string, date = '2026-12-01T10:00:00.000Z'): Session => ({
  id, programId: 'p', name: 'Day', date, duration: 60, volume: 1000, setCount: 3, exercises: [],
})
const ok = () => Promise.resolve({ error: null })
const fail = () => Promise.resolve({ error: new Error('offline') })

beforeEach(() => {
  store.clear()
  h.user = null
  h.write = ok
  h.calls = []
})

describe('flushQueue (a) — ops queued mid-flush survive', () => {
  it('keeps an op enqueued while the flush is still sending', async () => {
    rememberUser('u1')
    h.write = fail
    h.user = { id: 'u1' }
    await syncSession(session('s1'))
    expect(queue().map(e => e.op.payload.id)).toEqual(['s1'])

    let release!: (r: Result) => void
    h.write = () => new Promise(res => { release = res })
    const flushing = flushQueue()
    await vi.waitFor(() => expect(h.calls).toHaveLength(2))

    // A new set logged while s1 is in flight, and its own send fails.
    h.write = fail
    await syncSession(session('s2'))

    release({ error: null })
    await flushing
    expect(queue().map(e => e.op.payload.id)).toEqual(['s2'])
  })

  it('removes what was sent and keeps what failed', async () => {
    rememberUser('u1')
    h.user = { id: 'u1' }
    h.write = fail
    await syncSession(session('s1'))
    await syncRun({ id: 'r1', date: '2026-12-01', distanceKm: 5, durationMin: 30 })

    h.write = table => (table === 'runs' ? fail() : ok())
    await flushQueue()
    expect(queue().map(e => e.op.payload.id)).toEqual(['r1'])
  })
})

describe('ownership (b) — signed-out ops never land on the next account', () => {
  it('attributes an op queued with no session to the last signed-in user', async () => {
    rememberUser('u1')
    await syncSession(session('s1'))
    expect(queue()[0].userId).toBe('u1')
  })

  it("doesn't send another user's ops, and does once their owner signs in", async () => {
    rememberUser('u1')
    await syncSession(session('s1'))

    h.user = { id: 'u2' }
    await flushQueue()
    expect(h.calls).toEqual([])
    expect(queue()).toHaveLength(1)

    h.user = { id: 'u1' }
    await flushQueue()
    expect(h.calls).toEqual(['sessions'])
    expect(queue()).toEqual([])
  })

  it('hands legacy unowned entries to the previous user, not the one signing in', async () => {
    store.set(LAST_USER_KEY, 'u1')
    store.set(QUEUE_KEY, JSON.stringify([{ userId: null, op: { kind: 'session-upsert', payload: session('old') } }]))

    h.user = { id: 'u2' }
    await flushQueue()
    expect(h.calls).toEqual([])
    expect(queue()[0].userId).toBe('u1')
  })

  it('lets the first user claim unowned entries when nobody was ever recorded', async () => {
    store.set(QUEUE_KEY, JSON.stringify([{ kind: 'session-upsert', payload: session('bare') }]))

    h.user = { id: 'u1' }
    await flushQueue()
    expect(h.calls).toEqual(['sessions'])
    expect(queue()).toEqual([])
    expect(store.get(LAST_USER_KEY)).toBe('u1')
  })

  it('mints stable ids for legacy entries', () => {
    rememberUser('u1')
    store.set(QUEUE_KEY, JSON.stringify([{ userId: 'u1', op: { kind: 'run-delete', payload: { id: 'r1' } } }]))
    pendingOps('u1')
    const first = queue()[0].qid
    pendingOps('u1')
    expect(first).toBeTruthy()
    expect(queue()[0].qid).toBe(first)
  })
})

describe('pending overlay (d)', () => {
  const kinds = { upsert: 'run-upsert', del: 'run-delete' } as const
  const run = (id: string, km: number) => ({ id, date: '2026-12-01', distanceKm: km, durationMin: 30 })

  it('replaces by id, adds new rows and drops deleted ones, in queue order', () => {
    const cloud = [run('a', 5), run('b', 3), run('c', 1)]
    const out = applyPending(cloud, [
      { kind: 'run-upsert', payload: run('b', 10) },
      { kind: 'run-upsert', payload: run('d', 2) },
      { kind: 'run-delete', payload: { id: 'c' } },
      { kind: 'session-upsert', payload: session('ignored') },
    ], kinds)
    expect(out.map(r => [r.id, r.distanceKm])).toEqual([['d', 2], ['a', 5], ['b', 10]])
  })

  it('a delete after an upsert of the same row wins', () => {
    const out = applyPending([], [
      { kind: 'run-upsert', payload: run('x', 4) },
      { kind: 'run-delete', payload: { id: 'x' } },
    ], kinds)
    expect(out).toEqual([])
  })

  it('no pending ops = the cloud list untouched', () => {
    const cloud = [run('a', 5)]
    expect(applyPending(cloud, [], kinds)).toBe(cloud)
  })

  it('pendingOps returns only this user\'s ops', async () => {
    rememberUser('u1')
    await syncSession(session('mine'))
    store.set(QUEUE_KEY, JSON.stringify([...queue(), { qid: 'z', userId: 'u2', op: { kind: 'run-delete', payload: { id: 'r' } } }]))
    expect(pendingOps('u1').map(op => op.kind)).toEqual(['session-upsert'])
  })
})
