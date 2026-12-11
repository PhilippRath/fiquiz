import { CheckIcon, XIcon } from './Icons'

/**
 * Rangliste. Mit `questions` (Review-Liste) werden die Einträge ausklappbar und
 * zeigen pro Teilnehmer die Antwort je Frage – für die Nachbesprechung im Host-Screen.
 * Einträge mit isStaff (Ausbilder) werden separat ohne Rang gelistet.
 */
export default function Leaderboard({ entries, questions = null, max = null }) {
  if (!entries.length) return <p className="text-sm opacity-70">Noch keine Teilnehmer.</p>
  const players = entries.filter((e) => !e.isStaff)
  const staff = entries.filter((e) => e.isStaff)
  const list = max ? players.slice(0, max) : players

  const AnswerRow = ({ q, i, entry }) => {
    const a = entry.answers?.[i]
    return (
      <li className="flex items-start gap-2 text-sm">
        {a ? (
          a.correct ? (
            <span className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" aria-hidden="true">
              <CheckIcon className="size-4" />
            </span>
          ) : (
            <span className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true">
              <XIcon className="size-4" />
            </span>
          )
        ) : (
          <span className="w-4 shrink-0 text-center opacity-50" aria-hidden="true">
            –
          </span>
        )}
        <span>
          <span className="sr-only">Frage {i + 1}: </span>
          <span className="font-semibold">
            {i + 1}.{' '}
            {a ? (
              <>
                {'ABCD'[a.choice]}. {q.answers[a.choice]}
                <span className={`ml-1 ${a.correct ? 'text-green-700 dark:text-green-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  ({a.correct ? 'richtig' : 'falsch'})
                </span>
              </>
            ) : (
              <span className="opacity-60">nicht beantwortet</span>
            )}
          </span>
        </span>
      </li>
    )
  }

  const Row = ({ e }) => {
    const expandable = Boolean(questions && e.answers)
    const content = (
      <>
        <span className="flex min-w-0 items-center gap-3">
          <span className="w-8 shrink-0 text-right tabular-nums opacity-70" aria-hidden="true">
            {e.rank ?? '–'}
          </span>
          <span className="truncate">
            <span className="sr-only">{e.rank ? `Platz ${e.rank}: ` : 'Ausbilder: '}</span>
            {e.nickname}
            {e.isYou && <span className="sr-only"> (du)</span>}
            {e.isStaff && (
              <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                Ausbilder
              </span>
            )}
          </span>
          {expandable && (
            <span aria-hidden="true" className="shrink-0 text-xs opacity-50 transition-transform group-open:rotate-90">
              ▸
            </span>
          )}
        </span>
        <span className="shrink-0 tabular-nums">
          {e.score} <span className="sr-only">Punkte</span>Punkte
        </span>
      </>
    )
    return (
      <li
        className={`px-3 py-2.5 ${
          e.isYou
            ? 'rounded-lg bg-callout font-bold text-anthracite ring-1 ring-sfz-dark/60 dark:bg-neutral-800 dark:text-neutral-100'
            : ''
        }`}
      >
        {expandable ? (
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              {content}
            </summary>
            <ol className="mt-2 space-y-1.5 border-t border-neutral-200 pt-2 dark:border-neutral-700">
              {questions.map((q, i) => (
                <AnswerRow key={i} q={q} i={i} entry={e} />
              ))}
            </ol>
          </details>
        ) : (
          <div className="flex items-center justify-between gap-3">{content}</div>
        )}
      </li>
    )
  }

  return (
    <>
      <ol className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {list.map((e) => (
          <Row key={e.pid ?? e.rank} e={e} />
        ))}
      </ol>
      {staff.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide opacity-60">Ausbilder</h3>
          <ol className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {staff.map((e) => (
              <Row key={e.pid} e={e} />
            ))}
          </ol>
        </div>
      )}
    </>
  )
}
