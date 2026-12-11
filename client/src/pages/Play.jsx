import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSession } from '../session'
import { useGameSocket } from '../ws'
import Answers from '../components/Answers'
import { CodeBlock } from '../components/Code'
import Timer from '../components/Timer'
import Leaderboard from '../components/Leaderboard'
import Review from '../components/Review'

const card = 'rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900'

export default function Play() {
  const { user, loading } = useSession()
  const [params] = useSearchParams()
  const [pin, setPin] = useState(params.get('pin') || '')
  const [nickname, setNickname] = useState('')
  const [joined, setJoined] = useState(false)
  const [snap, setSnap] = useState(null)
  const [error, setError] = useState('')
  const [announce, setAnnounce] = useState('')
  const prevQuestion = useRef(null)
  const nicknameTouched = useRef(false)

  useEffect(() => {
    if (user && !nicknameTouched.current) setNickname(user.name)
  }, [user])

  const { connect, send, stop, connected } = useGameSocket((msg) => {
    if (msg.type === 'snapshot') {
      setSnap(msg)
      setError('')
      const g = msg.game
      if (g.phase === 'question' && prevQuestion.current !== g.questionIndex) {
        prevQuestion.current = g.questionIndex
        setAnnounce(`Frage ${g.questionIndex + 1} von ${g.total}. ${g.question?.text || ''}`)
      }
      if (g.phase === 'results' && msg.you?.lastResult) {
        const r = msg.you.lastResult
        setAnnounce(r.correct ? `Richtig! Plus ${r.points} Punkte.` : 'Leider falsch oder keine Antwort abgegeben.')
      }
      if (g.phase === 'finished') {
        const you = g.leaderboard?.find((e) => e.isYou)
        setAnnounce(you ? `Runde beendet. Du bist Platz ${you.rank} mit ${you.score} Punkten.` : 'Runde beendet.')
      }
    } else if (msg.type === 'error') {
      setError(msg.message)
      if (msg.message.includes('bereits beendet') || msg.message.includes('nicht gefunden')) {
        stop()
        setJoined(false)
        prevQuestion.current = null
      }
    }
  })

  // Nach Rundenende keine Wiederverbindungsversuche mehr
  useEffect(() => {
    if (snap?.game.phase === 'finished') stop()
  }, [snap, stop])

  // ---------- Anmeldung / Beitritt ----------

  if (loading) return <p className="mt-16 text-center opacity-70">Lade …</p>

  if (!user) {
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 text-center ${card}`}>
        <h1 className="mb-3 text-2xl font-bold">Anmeldung erforderlich</h1>
        <p className="mb-5">Um an einer Runde teilzunehmen, melde dich mit deinem Firmenkonto an.</p>
        <a
          href={`/api/auth/login?returnTo=${encodeURIComponent(pin ? `/play?pin=${pin}` : '/play')}`}
          className="inline-block rounded-xl bg-sfz px-6 py-3 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70"
        >
          Mit Microsoft anmelden
        </a>
      </div>
    )
  }

  if (!joined) {
    const submitJoin = (e) => {
      e.preventDefault()
      if (!/^\d{4,6}$/.test(pin) || !nickname.trim()) return
      setJoined(true)
      setError('')
      prevQuestion.current = null
      connect({ type: 'join', pin, nickname: nickname.trim() })
    }
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 ${card}`}>
        <h1 className="mb-5 text-2xl font-bold">An Runde teilnehmen</h1>
        <form onSubmit={submitJoin} className="space-y-4">
          <div>
            <label htmlFor="join-pin" className="mb-1 block font-medium">
              Spiel-PIN
            </label>
            <input
              id="join-pin"
              inputMode="numeric"
              autoComplete="off"
              placeholder="6-stellige PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-lg font-bold tabular-nums focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:bg-neutral-950"
            />
          </div>
          <div>
            <label htmlFor="join-nick" className="mb-1 block font-medium">
              Anzeigename
            </label>
            <input
              id="join-nick"
              maxLength={30}
              value={nickname}
              onChange={(e) => {
                nicknameTouched.current = true
                setNickname(e.target.value)
              }}
              className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:bg-neutral-950"
            />
            <p className="mt-1 text-sm opacity-70">Unter diesem Namen erschest du in der Rangliste.</p>
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!/^\d{4,6}$/.test(pin) || !nickname.trim()}
            className="w-full rounded-xl bg-sfz px-6 py-3 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 disabled:opacity-50"
          >
            Runde beitreten
          </button>
        </form>
      </div>
    )
  }

  // ---------- Spiel läuft ----------

  const g = snap?.game
  const you = snap?.you

  if (!g) {
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 text-center ${card}`}>
        <p className="mb-2 font-medium">{error || 'Verbinde mit der Runde …'}</p>
        {!connected && (
          <button
            type="button"
            onClick={() => connect({ type: 'join', pin, nickname: nickname.trim() })}
            className="rounded-xl bg-sfz px-5 py-2.5 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70"
          >
            Erneut versuchen
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>

      {joined && !connected && g.phase !== 'finished' && (
        <p role="alert" className="rounded-xl border border-sfz-dark bg-callout p-3 text-anthracite dark:border-sfz-dark dark:bg-neutral-800 dark:text-neutral-100">
          Verbindung verloren – verbinde automatisch erneut …
        </p>
      )}

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="rounded-lg bg-neutral-200 px-3 py-1.5 font-medium dark:bg-neutral-800">
          PIN <span className="font-bold tabular-nums">{g.pin}</span>
        </span>
        <span className="truncate font-semibold opacity-80">{g.title}</span>
        <span className="rounded-lg bg-neutral-200 px-3 py-1.5 font-medium tabular-nums dark:bg-neutral-800">
          {Math.min(g.questionIndex + 1, g.total)}/{g.total} Fragen
        </span>
      </div>

      {g.phase === 'lobby' && (
        <div className={`p-8 text-center ${card}`}>
          <h1 className="text-2xl font-bold">Du bist dabei!</h1>
          <p className="mt-2 opacity-80">
            Angemeldet als <strong>{you?.nickname}</strong>. Warte auf den Start der Runde.
          </p>
          <p className="mt-4 text-4xl" aria-hidden="true">
            ⏳
          </p>
          <p className="mt-4 text-sm opacity-70">{g.participants.length} Teilnehmer in der Lobby</p>
        </div>
      )}

      {g.phase === 'question' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <Timer endsAt={g.endsAt} limit={g.timeLimit} reading={g.reading} />
          <h1 className="text-center text-2xl font-bold sm:text-3xl" tabIndex={-1}>
            {g.question?.text}
          </h1>
          <CodeBlock code={g.question?.code} />
          <Answers
            answers={g.question?.answers || []}
            selected={you?.answeredChoice}
            locked={g.reading}
            onPick={(choice) => send({ type: 'answer', choice })}
            code={!!g.question?.code}
          />
          <p className="text-center font-medium opacity-80" role="status">
            {g.reading
              ? 'Lesezeit: Lies die Antworten in Ruhe – das Punktezählen startet gleich.'
              : you?.answeredChoice != null
                ? 'Antwort gespeichert – du kannst sie bis zum Ende der Frage noch ändern.'
                : 'Wähle eine Antwort – du kannst sie bis zum Ende der Frage noch ändern.'}
          </p>
        </div>
      )}

      {g.phase === 'results' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <h1 className="text-center text-xl font-semibold opacity-90">{g.question?.text}</h1>
          <CodeBlock code={g.question?.code} />
          {you?.lastResult && (
            <p
              role="status"
              className={`rounded-xl p-4 text-center text-lg font-bold ${
                you.lastResult.correct
                  ? 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200'
                  : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
              }`}
            >
              {you.lastResult.correct ? `Richtig! +${you.lastResult.points} Punkte` : 'Leider falsch'}
            </p>
          )}
          <Answers
            answers={g.question?.answers || []}
            selected={you?.answeredChoice}
            correctIndex={g.correctIndex}
            revealed
            code={!!g.question?.code}
          />
          {g.question?.hint && (
            <p className="mx-auto max-w-lg rounded-xl border border-sfz-dark bg-callout p-3 text-center text-sm font-medium text-anthracite dark:border-sfz-dark dark:bg-neutral-800 dark:text-neutral-100">
              <span aria-hidden="true">💡 </span>
              <span className="sr-only">Hinweis: </span>
              {g.question.hint}
            </p>
          )}
          <p className="text-center font-semibold">
            Dein Punktestand: <span className="tabular-nums">{you?.score ?? 0}</span>
          </p>
          {g.leaderboard && (
            <div>
              <h2 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide opacity-60">Zwischenrangliste</h2>
              <Leaderboard entries={g.leaderboard} max={5} />
            </div>
          )}
        </div>
      )}

      {g.phase === 'finished' && (
        <div className={`space-y-6 p-6 sm:p-8 ${card}`}>
          <h1 className="text-center text-3xl font-extrabold">Runde beendet!</h1>
          {(() => {
            const me = g.leaderboard?.find((e) => e.isYou)
            if (!me) return null
            return (
              <div className="mx-auto max-w-xs rounded-xl bg-sfz p-5 text-center text-anthracite">
                <p className="text-sm opacity-80">Dein Ergebnis</p>
                <p className="text-3xl font-extrabold">Platz {me.rank}</p>
                <p className="text-lg font-semibold tabular-nums">{me.score} Punkte</p>
              </div>
            )
          })()}
          {g.leaderboard && (
            <div>
              <h2 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide opacity-60">Endrangliste</h2>
              <Leaderboard entries={g.leaderboard} />
            </div>
          )}
          {g.review && (
            <div>
              <h2 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide opacity-60">
                Fragen im Überblick
              </h2>
              <Review questions={g.review} />
            </div>
          )}
          <div className="text-center">
            <Link
              to="/"
              className="inline-block rounded-xl bg-sfz px-6 py-3 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70"
            >
              Zurück zum Start
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
