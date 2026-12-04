import { useEffect, useMemo, useRef, useState } from 'react'
import {
  checkIn,
  DEMO_CSV,
  Guest,
  parseCsv,
  search,
  stats,
  toAttendanceCsv,
  undoCheckIn,
} from './lib'

const KEY = 'crypt-checkin:guests:v1'

type Note = { kind: 'ok' | 'warn' | 'error'; title: string; text: string } | null

function load(): Guest[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Guest[]) : []
  } catch {
    return []
  }
}

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Coffin({ open }: { open: boolean }) {
  return (
    <svg className={`coffin ${open ? 'is-open' : ''}`} viewBox="0 0 120 200" aria-hidden="true">
      <g className="ghost">
        <path d="M60 20c-18 0-28 14-28 32v40c0 6 5 6 8 2s6-6 10 0 8 6 10 0 6-6 10 0 8 6 10 0 6-2 8-2V52c0-18-10-32-28-32z" fill="#f3f0ff" />
        <circle cx="50" cy="48" r="5" fill="#16101f" />
        <circle cx="70" cy="48" r="5" fill="#16101f" />
        <ellipse cx="60" cy="64" rx="6" ry="8" fill="#16101f" />
      </g>
      <path d="M40 90h40l20 20-10 80H30L20 110z" fill="#3b2a24" stroke="#8a6a58" strokeWidth="3" />
      <path className="lid" d="M40 90h40l20 20-10 80H30L20 110z" fill="#5a3f33" stroke="#b08a74" strokeWidth="3" />
      <path className="cross" d="M60 118v44M48 130h24" stroke="#d9c3b0" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export default function App() {
  const [guests, setGuests] = useState<Guest[]>(load)
  const [query, setQuery] = useState('')
  const [note, setNote] = useState<Note>(null)
  const [rising, setRising] = useState<Guest | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(guests))
  }, [guests])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'Escape') setRising(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const s = stats(guests)
  const matches = useMemo(() => search(guests, query), [guests, query])

  function rise(g: Guest) {
    if (g.risenAt) {
      setNote({
        kind: 'warn',
        title: `${g.name} already rose at ${time(g.risenAt)}.`,
        text: 'One haunting per guest. If this is a mistake, press Undo on their card.',
      })
      return
    }
    setGuests((cur) => checkIn(cur, g.id))
    setRising(g)
    setNote({ kind: 'ok', title: `${g.name} has risen!`, text: 'Welcome to the party. Search the next guest.' })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setRising(null), 2200)
    setQuery('')
    searchRef.current?.focus()
  }

  function onEnter() {
    if (!query.trim()) return
    if (matches.length === 0) {
      setNote({
        kind: 'error',
        title: `Nobody named "${query.trim()}" is buried here.`,
        text: 'Check the spelling, try just the first name, or import a fresh guest list.',
      })
    } else if (matches.length === 1) rise(matches[0])
    else
      setNote({
        kind: 'warn',
        title: `${matches.length} souls match. The crypt is crowded.`,
        text: 'Type more of the name until one remains, then press Enter. Or click the right card.',
      })
  }

  function importText(text: string) {
    const r = parseCsv(text)
    if (!r.ok) {
      const msg = {
        empty: ['This file is emptier than a haunted house on Monday.', 'Pick a CSV with a header row: name,email,ticket.'],
        'no-name-column': ['These bones have no "name" column.', 'Add a header row like name,email,ticket and try again.'],
        'no-rows': ['The header is there, but no guests came.', 'Add at least one row under the header and try again.'],
      }[r.error]
      setNote({ kind: 'error', title: msg[0], text: msg[1] })
      return
    }
    setGuests(r.guests)
    setNote({
      kind: 'ok',
      title: `${r.guests.length} guests dug up.`,
      text: r.skipped ? `${r.skipped} rows had no name and stayed underground.` : 'Everyone is buried and waiting.',
    })
  }

  function exportCsv() {
    const blob = new Blob([toAttendanceCsv(guests)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'attendance.csv'
    a.click()
    URL.revokeObjectURL(a.href)
    setNote({ kind: 'ok', title: 'Attendance scroll saved.', text: 'Look for attendance.csv in your downloads.' })
  }

  return (
    <div className="app">
      <div className="moon" aria-hidden="true" />
      <header className="top">
        <h1>
          <span aria-hidden="true">⚰️ </span>Crypt Check-in
        </h1>
        <p className="tag">Every guest rises. Nobody stays buried at the door.</p>
      </header>

      <section className="counter" aria-label="Attendance">
        <div className="count">
          <strong>{s.risen}</strong>
          <span>risen</span>
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={s.total} aria-valuenow={s.risen} aria-label="Guests risen">
          <div className="fill" style={{ width: `${s.percent}%` }} />
          <span>{s.percent}%</span>
        </div>
        <div className="count">
          <strong>{s.buried}</strong>
          <span>still buried</span>
        </div>
      </section>

      <div className="live" role="status" aria-live="polite">
        {note && (
          <div className={`note ${note.kind}`}>
            <span aria-hidden="true">{note.kind === 'ok' ? '👻' : note.kind === 'warn' ? '🦇' : '💀'}</span>
            <div>
              <b>{note.title}</b> {note.text}
            </div>
          </div>
        )}
      </div>

      <section className="tools" aria-label="Guest list tools">
        <button className="btn" onClick={() => fileRef.current?.click()}>
          Import CSV
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) importText(await f.text())
            e.target.value = ''
          }}
        />
        <button className="btn" onClick={() => importText(DEMO_CSV)}>
          Load demo guests
        </button>
        <button className="btn" onClick={exportCsv} disabled={!guests.length}>
          Export attendance CSV
        </button>
      </section>

      {guests.length === 0 ? (
        <section className="empty">
          <Coffin open={false} />
          <h2>The crypt is empty.</h2>
          <p>
            Import a CSV with <code>name,email,ticket</code> columns, or load the demo guests to try it.
          </p>
          <button className="btn primary" onClick={() => importText(DEMO_CSV)}>
            Load demo guests
          </button>
        </section>
      ) : (
        <>
          <section aria-label="Find a guest">
            <label htmlFor="q" className="sr">
              Search guests by name
            </label>
            <input
              id="q"
              ref={searchRef}
              className="search"
              type="search"
              autoComplete="off"
              placeholder="Whisper a name… (press / to focus, Enter to raise)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onEnter()}
            />
            <ul className="list">
              {matches.map((g) => (
                <li key={g.id} className={g.risenAt ? 'risen' : ''}>
                  <div className="who">
                    <b>{g.name}</b>
                    <span>
                      {g.ticket || 'No ticket'}
                      {g.risenAt ? ` · rose at ${time(g.risenAt)}` : ' · buried'}
                    </span>
                  </div>
                  {g.risenAt ? (
                    <button className="btn ghosty" onClick={() => setGuests((c) => undoCheckIn(c, g.id))} aria-label={`Undo check-in for ${g.name}`}>
                      Undo
                    </button>
                  ) : (
                    <button className="btn primary" onClick={() => rise(g)} aria-label={`Raise ${g.name} from the coffin`}>
                      Raise
                    </button>
                  )}
                </li>
              ))}
              {matches.length === 0 && <li className="none">No souls match. Try fewer letters.</li>}
            </ul>
          </section>

          <section aria-label="Graveyard">
            <h2>Graveyard</h2>
            <div className="yard">
              {guests.map((g) => (
                <div key={g.id} className={`stone ${g.risenAt ? 'up' : ''}`} title={g.name}>
                  <span aria-hidden="true">{g.risenAt ? '👻' : '🪦'}</span>
                  <small>{g.name.split(' ')[0]}</small>
                  <span className="sr">{g.risenAt ? 'risen' : 'buried'}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {rising && (
        <div className="stage" role="presentation" onClick={() => setRising(null)}>
          <div className="stage-card">
            <Coffin open />
            <p>{rising.name} rises…</p>
          </div>
        </div>
      )}

      <footer>
        Works offline. Your guest list never leaves this browser. Built with Kiro for Kiroween 2026.
      </footer>
    </div>
  )
}
