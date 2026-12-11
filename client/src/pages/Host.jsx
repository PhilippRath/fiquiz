import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useGameSocket } from '../ws'
import Answers from '../components/Answers'
import { CodeBlock } from '../components/Code'
import Timer from '../components/Timer'
import Leaderboard from '../components/Leaderboard'
import Review from '../components/Review'

const card = 'rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900'
const btn =
  'rounded-xl bg-sfz px-6 py-3 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 disabled:opacity-50'
const btnGhost =
  'rounded-xl border border-neutral-300 px-4 py-2.5 font-medium hover:bg-neutral-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:hover:bg-neutral-800'

export default function Host() {
  const { id } = useParams()
  const [snap, setSnap] = useState(null)
  const [error, setError] = useState('')
  const [announce, setAnnounce] = useState('')

  const { connect, send, connected } = useGameSocket((msg) => {
    if (msg.type === 'snapshot') {
      setSnap(msg)
      setError('')
      const g = msg.game
      if (g.phase === 'question') setAnnounce(`Frage ${g.questionIndex + 1} von ${g.total}. ${g.question?.text || ''}`)
      if (g.phase === 'finished') setAnnounce('Runde beendet.')
    } else if (msg.type === 'error') {
      setError(msg.message)
    }
  })

  // Verbindung beim Laden aufbauen
  const started = useRef(false)
  useEffect(() => {
    if (!started.current) {
      started.current = true
      connect({ type: 'join-host', gameId: Number(id) })
    }
  }, [connect, id])

  const g = snap?.game

  if (!g) {
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 text-center ${card}`}>
        <p role="alert" className="mb-4 font-medium">
          {error || 'Verbinde mit der Runde …'}
        </p>
        {error ? (
          <Link to="/admin" className={btn}>
            Zurück zur Verwaltung
          </Link>
        ) : (
          !connected && (
            <button type="button" onClick={() => connect({ type: 'join-host', gameId: Number(id) })} className={btn}>
              Erneut versuchen
            </button>
          )
        )}
      </div>
    )
  }

  const start = () => send({ type: 'host', action: 'start' })
  const next = () => send({ type: 'host', action: 'next' })
  const isLast = g.questionIndex + 1 >= g.total

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>

      {g.phase === 'lobby' && (
        <div className={`p-8 text-center ${card}`}>
          <h1 className="text-xl font-semibold opacity-80">{g.title}</h1>
          <p className="mt-3 text-sm font-medium uppercase tracking-widest opacity-60">Spiel-PIN</p>
          <p className="text-6xl font-extrabold tabular-nums tracking-widest text-sfz-deep dark:text-sfz">{g.pin}</p>
          <p className="mt-2 text-sm opacity-70">Teilnehmer geben diese PIN auf der Startseite ein.</p>
          <div className="mt-4 flex flex-col items-center">
            <div
              className="rounded-xl bg-white p-3 shadow-sm"
              role="img"
              aria-label={`QR-Code zum Beitreten der Runde ${g.title} mit der PIN ${g.pin}`}
            >
              <QRCodeSVG value={`${location.origin}/play?pin=${g.pin}`} size={140} bgColor="#ffffff" fgColor="#000000" marginSize={1} />
            </div>
            <p className="mt-1 text-xs opacity-60">Zum direkten Beitritt scannen</p>
          </div>
          <div className="mt-6 space-y-2 text-left">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-300 px-4 py-3 font-medium dark:border-neutral-700">
              <input
                type="checkbox"
                checked={g.autoEnd}
                onChange={(e) => send({ type: 'set-auto-end', value: e.target.checked })}
                className="size-5 accent-sfz"
              />
              Frage automatisch beenden, sobald alle geantwortet haben
              <span className="sr-only">– sonst läuft die Zeit ab oder du beendest vorzeitig</span>
            </label>
            <p className="px-1 text-xs opacity-60">
              Hinweise erscheinen automatisch in der Auswertung. Ausbilder werden immer separat unter der Topliste geführt.
            </p>
          </div>
          <p className="mt-6 text-lg font-semibold" role="status">
            {g.participants.length} {g.participants.length === 1 ? 'Teilnehmer' : 'Teilnehmer'} in der Lobby
          </p>
          <ul className="mx-auto mt-3 flex max-w-lg flex-wrap justify-center gap-2" aria-label="Teilnehmer">
            {g.participants.map((n, i) => (
              <li key={i} className="rounded-lg bg-neutral-200 px-3 py-1.5 text-sm font-medium dark:bg-neutral-800">
                {n}
              </li>
            ))}
          </ul>
          <button type="button" onClick={start} disabled={g.participants.length === 0} className={`${btn} mt-8 text-lg`}>
            Runde starten
          </button>
          {g.participants.length === 0 && <p className="mt-2 text-sm opacity-60">Warte auf mindestens einen Teilnehmer.</p>}
        </div>
      )}

      {g.phase === 'question' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <Timer endsAt={g.endsAt} limit={g.timeLimit} reading={g.reading} />
          <h1 className="text-center text-2xl font-bold sm:text-3xl">{g.question?.text}</h1>
          <CodeBlock code={g.question?.code} />
          <Answers answers={g.question?.answers || []} locked code={!!g.question?.code} />
          <p className="text-center font-semibold" role="status">
            {g.answeredCount} von {g.participants.length} haben geantwortet
          </p>
          <div className="text-center">
            <button type="button" onClick={() => send({ type: 'host', action: 'end-question' })} className={btnGhost}>
              Frage vorzeitig beenden
            </button>
          </div>
        </div>
      )}

      {g.phase === 'results' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <h1 className="text-center text-xl font-semibold opacity-90">{g.question?.text}</h1>
          <CodeBlock code={g.question?.code} />
          <p className="-mt-3 text-center font-semibold text-sfz-deep dark:text-sfz">
            Richtige Antwort: {'ABCD'[g.correctIndex] ?? '–'}
          </p>
          {g.question?.hint && (
            <p className="mx-auto max-w-lg rounded-xl border border-sfz-dark bg-callout p-3 text-center text-sm font-medium text-anthracite dark:border-sfz-dark dark:bg-neutral-800 dark:text-neutral-100">
              <span aria-hidden="true">💡 </span>
              <span className="sr-only">Hinweis: </span>
              {g.question.hint}
            </p>
          )}
          <Answers answers={g.question?.answers || []} correctIndex={g.correctIndex} revealed code={!!g.question?.code} />
          {g.counts && (
            <div>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide opacity-60">Verteilung der Antworten</h2>
              <ul className="space-y-1.5">
                {g.counts.map((c, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-5 font-bold" aria-hidden="true">
                      {'ABCD'[i]}
                    </span>
                    <span className="w-10 shrink-0 tabular-nums">{c}</span>
                    <span className="h-3 rounded-full bg-sfz" style={{ width: `${g.participants.length ? (c / g.participants.length) * 100 : 0}%` }} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {g.leaderboard && (
            <div>
              <h2 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide opacity-60">Zwischenrangliste</h2>
              <Leaderboard entries={g.leaderboard} max={5} />
            </div>
          )}
          <div className="text-center">
            <button type="button" onClick={next} className={`${btn} text-lg`}>
              {isLast ? 'Endergebnis anzeigen' : 'Nächste Frage'}
            </button>
          </div>
        </div>
      )}

      {g.phase === 'finished' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <h1 className="text-center text-3xl font-extrabold">Endergebnis</h1>
          {g.leaderboard && <Leaderboard entries={g.leaderboard} questions={g.review} />}
          {g.review && (
            <div>
              <h2 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide opacity-60">
                Fragen im Überblick
              </h2>
              <Review questions={g.review} />
            </div>
          )}
          <p className="text-center">
            <Link to="/admin" className={btn}>
              Zurück zur Verwaltung
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
