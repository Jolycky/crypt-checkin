export interface Guest {
  id: string
  name: string
  email: string
  ticket: string
  risenAt: string | null
}

export type ParseResult =
  | { ok: true; guests: Guest[]; skipped: number }
  | { ok: false; error: 'empty' | 'no-name-column' | 'no-rows' }

/** Split one CSV line, honouring double quotes. */
export function splitLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"'
        i++
      } else if (c === '"') q = false
      else cur += c
    } else if (c === '"') q = true
    else if (c === ',') {
      out.push(cur.trim())
      cur = ''
    } else cur += c
  }
  out.push(cur.trim())
  return out
}

export function parseCsv(text: string): ParseResult {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim() !== '')
  if (lines.length === 0) return { ok: false, error: 'empty' }
  const head = splitLine(lines[0]).map((h) => h.toLowerCase())
  const nameIdx = head.indexOf('name')
  if (nameIdx === -1) return { ok: false, error: 'no-name-column' }
  const emailIdx = head.indexOf('email')
  const ticketIdx = head.indexOf('ticket')
  const guests: Guest[] = []
  let skipped = 0
  lines.slice(1).forEach((line, i) => {
    const cells = splitLine(line)
    const name = cells[nameIdx] ?? ''
    if (!name) {
      skipped++
      return
    }
    guests.push({
      id: `g${i}-${name.toLowerCase().replace(/\W+/g, '-')}`,
      name,
      email: emailIdx >= 0 ? (cells[emailIdx] ?? '') : '',
      ticket: ticketIdx >= 0 ? (cells[ticketIdx] ?? '') : '',
      risenAt: null,
    })
  })
  if (guests.length === 0) return { ok: false, error: 'no-rows' }
  return { ok: true, guests, skipped }
}

export function checkIn(guests: Guest[], id: string, now = new Date()): Guest[] {
  return guests.map((g) => (g.id === id && !g.risenAt ? { ...g, risenAt: now.toISOString() } : g))
}

export function undoCheckIn(guests: Guest[], id: string): Guest[] {
  return guests.map((g) => (g.id === id ? { ...g, risenAt: null } : g))
}

export function stats(guests: Guest[]) {
  const risen = guests.filter((g) => g.risenAt).length
  const total = guests.length
  return { risen, buried: total - risen, total, percent: total ? Math.round((risen / total) * 100) : 0 }
}

export function search(guests: Guest[], q: string): Guest[] {
  const s = q.trim().toLowerCase()
  if (!s) return guests
  return guests.filter((g) => `${g.name} ${g.email}`.toLowerCase().includes(s))
}

const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

export function toAttendanceCsv(guests: Guest[]): string {
  const rows = guests.map((g) =>
    [g.name, g.email, g.ticket, g.risenAt ? 'risen' : 'buried', g.risenAt ?? ''].map(esc).join(','),
  )
  return ['name,email,ticket,status,risen_at', ...rows].join('\n') + '\n'
}

export const DEMO_CSV = `name,email,ticket
Morticia Addams,morticia@crypt.example,VIP
Dracula Vlad,vlad@crypt.example,VIP
Frankie Stein,frankie@crypt.example,General
Wednesday Gloom,wednesday@crypt.example,General
Boris Karloff-Jones,boris@crypt.example,General
Elvira Nightshade,elvira@crypt.example,VIP
Casper Whitesheet,casper@crypt.example,General
Lenore Raven,lenore@crypt.example,General
Igor Hunchback,igor@crypt.example,Volunteer
Salem Blackcat,salem@crypt.example,General
Bonnie Bones,bonnie@crypt.example,General
Count Von Count,count@crypt.example,Speaker
Ghoulia Yelps,ghoulia@crypt.example,Speaker
Hexa Moonbeam,hexa@crypt.example,General
Barnaby Grave,barnaby@crypt.example,General
Poe Quoth,poe@crypt.example,Speaker
Cassandra Cobweb,cassandra@crypt.example,General
Mortimer Mold,mortimer@crypt.example,General
Zelda Zombie,zelda@crypt.example,Volunteer
Vlad Jr. Fangsworth,vladjr@crypt.example,General
Ophelia Mist,ophelia@crypt.example,General
Rattles McBones,rattles@crypt.example,General
Banshee Keening,banshee@crypt.example,VIP
Gus the Ghoul,gus@crypt.example,General
Luna Lycan,luna@crypt.example,General
Phantom Phil,phil@crypt.example,Volunteer
Marrow Mallory,mallory@crypt.example,General
Tombstone Tilly,tilly@crypt.example,General
Wraith Wanda,wanda@crypt.example,General
Skelly Bones,skelly@crypt.example,General
`
