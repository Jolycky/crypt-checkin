import { describe, expect, it } from 'vitest'
import { checkIn, DEMO_CSV, parseCsv, search, splitLine, stats, toAttendanceCsv, undoCheckIn } from './lib'

const load = () => {
  const r = parseCsv(DEMO_CSV)
  if (!r.ok) throw new Error('demo csv must parse')
  return r.guests
}

describe('csv parsing', () => {
  it('handles quoted commas', () => {
    expect(splitLine('"Doe, Jane",j@x.io,VIP')).toEqual(['Doe, Jane', 'j@x.io', 'VIP'])
  })
  it('parses the demo guests', () => {
    expect(load().length).toBe(30)
  })
  it('rejects empty, headerless and rowless files', () => {
    expect(parseCsv('')).toEqual({ ok: false, error: 'empty' })
    expect(parseCsv('foo,bar\n1,2')).toEqual({ ok: false, error: 'no-name-column' })
    expect(parseCsv('name,email')).toEqual({ ok: false, error: 'no-rows' })
  })
  it('skips rows without a name', () => {
    const r = parseCsv('name,ticket\nAnn,VIP\n,General')
    expect(r.ok && r.skipped).toBe(1)
  })
})

describe('check-in state', () => {
  it('checks in and undoes', () => {
    const g = load()
    const id = g[0].id
    const a = checkIn(g, id, new Date('2026-10-31T20:00:00Z'))
    expect(a[0].risenAt).toBe('2026-10-31T20:00:00.000Z')
    expect(stats(a)).toMatchObject({ risen: 1, buried: 29, percent: 3 })
    expect(undoCheckIn(a, id)[0].risenAt).toBeNull()
  })
  it('does not overwrite an earlier check-in time', () => {
    const g = load()
    const a = checkIn(g, g[0].id, new Date('2026-10-31T20:00:00Z'))
    const b = checkIn(a, g[0].id, new Date('2026-10-31T21:00:00Z'))
    expect(b[0].risenAt).toBe(a[0].risenAt)
  })
  it('searches by name and exports csv', () => {
    const base = load()
    const g = checkIn(base, base[1].id)
    expect(search(g, 'dracu').map((x) => x.name)).toEqual(['Dracula Vlad'])
    const csv = toAttendanceCsv(g).split('\n')
    expect(csv[0]).toBe('name,email,ticket,status,risen_at')
    expect(csv[2]).toMatch(/^Dracula Vlad,.*,VIP,risen,20/)
  })
})
