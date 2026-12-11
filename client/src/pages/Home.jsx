import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api'
import { useSession } from '../session'

const card = 'rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900'
const btn =
  'rounded-xl bg-sfz px-6 py-3 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 disabled:opacity-50'

const loginHref = (returnTo) => `/api/auth/login?returnTo=${encodeURIComponent(returnTo || '/')}`

const statusLabel = (g) => {
  if (g.status === 'lobby') return 'Lobby – wartet auf Start'
  if (g.status === 'results') return `Läuft – Frage ${g.questionIndex + 1} von ${g.total} (Auflösung)`
  return `Läuft – Frage ${Math.min(g.questionIndex + 1, g.total)} von ${g.total}`
}

function JoinCard() {
  const { user } = useSession()
  const [pin, setPin] = useState('')
  const navigate = useNavigate()

  if (!user) {
    return (
      <div className={`p-6 text-center ${card}`}>
        <p className="mb-4 font-medium">Melde dich mit deinem Firmenkonto an, um an einer Runde teilzunehmen.</p>
        <a href={loginHref('/')} className={`${btn} inline-block`}>
          Mit Microsoft anmelden
        </a>
      </div>
    )
  }

  return (
    <div className={`p-6 ${card}`}>
      <h2 className="mb-2 text-xl font-bold">An Runde teilnehmen</h2>
      <p className="mb-4 text-sm opacity-70">Die 6-stellige PIN erhältst du von deinem Fragensteller – oder scanne den QR-Code unter „Aktuelle Runden“.</p>
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (/^\d{4,6}$/.test(pin)) navigate(`/play?pin=${pin}`)
        }}
      >
        <label htmlFor="pin" className="sr-only">
          Spiel-PIN
        </label>
        <input
          id="pin"
          name="pin"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Spiel-PIN, z. B. 123456"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className="w-56 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-lg font-bold tabular-nums focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:bg-neutral-950"
        />
        <button type="submit" disabled={!/^\d{4,6}$/.test(pin)} className={btn}>
          Beitreten
        </button>
      </form>
      {user.role === 'host' && (
        <p className="mt-6 border-t border-neutral-200 pt-4 text-sm dark:border-neutral-800">
          Du bist Fragensteller:{' '}
          <Link
            to="/admin"
            className="font-semibold text-sfz-deep underline focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:text-sfz"
          >
            Quiz-Verwaltung öffnen
          </Link>
        </p>
      )}
    </div>
  )
}

function ActiveGames() {
  const { user } = useSession()
  const [games, setGames] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let stopped = false
    const load = () =>
      api('/games/active')
        .then((g) => {
          if (!stopped) {
            setGames(g)
            setError('')
          }
        })
        .catch((e) => !stopped && setError(e.message))
    load()
    const t = setInterval(load, 5000)
    return () => {
      stopped = true
      clearInterval(t)
    }
  }, [user])

  if (!user) {
    return (
      <div className={`p-6 text-center ${card}`}>
        <p className="mb-4 font-medium">Melde dich an, um die laufenden Runden zu sehen.</p>
        <a href={loginHref('/')} className={`${btn} inline-block`}>
          Mit Microsoft anmelden
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </p>
      )}
      {!games ? (
        <p className={`p-6 text-center ${card}`}>Lade …</p>
      ) : games.length === 0 ? (
        <p className={`p-6 text-center ${card}`}>Aktuell läuft keine Runde. Warte auf deinen Fragensteller.</p>
      ) : (
        games.map((g) => (
          <div key={g.pin} className={`flex flex-wrap items-center gap-5 p-5 ${card}`}>
            <div
              className="shrink-0 rounded-xl bg-white p-2.5 shadow-sm"
              role="img"
              aria-label={`QR-Code zum Beitreten der Runde ${g.title} mit der PIN ${g.pin}`}
            >
              <QRCodeSVG value={`${location.origin}/play?pin=${g.pin}`} size={112} bgColor="#ffffff" fgColor="#000000" marginSize={1} />
            </div>
            <div className="min-w-0 grow">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold">{g.title}</h3>
                {g.quickByte && (
                  <span className="rounded-full bg-sfz px-2.5 py-0.5 text-xs font-bold text-anthracite">Quick Byte</span>
                )}
                {g.category && (
                  <span className="rounded-full bg-callout px-2.5 py-0.5 text-xs font-semibold text-anthracite ring-1 ring-sfz-dark/60 dark:bg-neutral-800 dark:text-neutral-100">
                    {g.category}
                  </span>
                )}
              </div>
              <p className="text-sm opacity-70">{statusLabel(g)}</p>
              <p className="mt-1 text-sm">
                PIN: <span className="font-bold tabular-nums tracking-wider">{g.pin}</span>
                <span className="opacity-60"> · {g.participants} {g.participants === 1 ? 'Teilnehmer' : 'Teilnehmer'}</span>
              </p>
              <Link to={`/play?pin=${g.pin}`} className={`${btn} mt-3 inline-block !px-5 !py-2 text-sm`}>
                Diese Runde beitreten
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default function Home() {
  const [params] = useSearchParams()
  const loginError = params.get('loginError') === '1'
  const [tab, setTab] = useState('join')

  const switchTab = (next) => {
    if (next !== tab) {
      setTab(next)
      // Fokus für Screenreader auf das neue Tab verschieben
      document.getElementById(`tab-${next}`)?.focus()
    }
  }

  return (
    <div className="mx-auto mt-8 max-w-2xl space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Daily Quiz <span className="text-sfz-deep dark:text-sfz">live spielen</span>
        </h1>
        <p className="mt-3 text-lg opacity-80">Azubis und Teilnehmer beantworten Fragen in Echtzeit – Ausbilder stellen die Fragen.</p>
      </div>

      {loginError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
        >
          Anmeldung fehlgeschlagen. Bitte erneut versuchen.
        </p>
      )}

      <div
        role="tablist"
        aria-label="Startseite"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-neutral-200 bg-neutral-200/60 p-1 dark:border-neutral-800 dark:bg-neutral-900"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') switchTab(tab === 'join' ? 'active' : 'join')
          if (e.key === 'ArrowLeft') switchTab(tab === 'join' ? 'active' : 'join')
        }}
      >
        <button
          type="button"
          id="tab-join"
          role="tab"
          aria-selected={tab === 'join'}
          aria-controls="panel-start"
          tabIndex={tab === 'join' ? 0 : -1}
          onClick={() => setTab('join')}
          className={`rounded-xl px-4 py-2.5 font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
            tab === 'join' ? 'bg-white shadow-sm dark:bg-neutral-800' : 'hover:bg-white/60 dark:hover:bg-neutral-800/60'
          }`}
        >
          Teilnehmen
        </button>
        <button
          type="button"
          id="tab-active"
          role="tab"
          aria-selected={tab === 'active'}
          aria-controls="panel-start"
          tabIndex={tab === 'active' ? 0 : -1}
          onClick={() => setTab('active')}
          className={`rounded-xl px-4 py-2.5 font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
            tab === 'active' ? 'bg-white shadow-sm dark:bg-neutral-800' : 'hover:bg-white/60 dark:hover:bg-neutral-800/60'
          }`}
        >
          Aktuelle Runden
        </button>
      </div>

      <div id="panel-start" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'join' ? <JoinCard /> : <ActiveGames />}
      </div>
    </div>
  )
}
