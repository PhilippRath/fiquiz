import { CheckIcon, XIcon } from './Icons'
import { CodeBlock, CodeInline } from './Code'

/** Fragen-Übersicht am Rundenende: Frage, richtige Lösung, Hinweis. */
export default function Review({ questions }) {
  return (
    <ol className="space-y-3">
      {questions.map((q, i) => (
        <li
          key={i}
          className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <p className="font-bold">
            <span className="sr-only">Frage {i + 1}: </span>
            <span aria-hidden="true" className="mr-1 text-neutral-500">
              {i + 1}.
            </span>
            {q.text}
          </p>
          <div className="mt-2">
            <CodeBlock code={q.code} />
          </div>
          {q.yourChoice != null && q.yourChoice !== q.correctIndex && (
            <p className="mt-2 flex items-start gap-2 font-semibold text-rose-800 dark:text-rose-300">
              <span className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true">
                <XIcon className="size-4" />
              </span>
              <span>
                <span className="sr-only">Deine falsche Antwort: </span>
                Deine Antwort: {'ABCD'[q.yourChoice]}. {q.code ? <CodeInline code={q.answers[q.yourChoice]} /> : q.answers[q.yourChoice]}
              </span>
            </p>
          )}
          {q.yourChoice === null && (
            <p className="mt-2 text-sm font-medium opacity-60">
              <span className="sr-only">Keine Antwort abgegeben.</span>Nicht beantwortet
            </p>
          )}
          <p className="mt-2 flex items-start gap-2 font-semibold text-green-800 dark:text-green-300">
            <span className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" aria-hidden="true">
              <CheckIcon className="size-4" />
            </span>
            <span>
              <span className="sr-only">Richtige Antwort: </span>
              {'ABCD'[q.correctIndex]}. {q.code ? <CodeInline code={q.answers[q.correctIndex]} /> : q.answers[q.correctIndex]}
            </span>
          </p>
          {q.hint && (
            <p className="mt-2 rounded-lg border border-sfz-dark bg-callout p-2.5 text-sm text-anthracite dark:border-sfz-dark dark:bg-neutral-800 dark:text-neutral-100">
              <span aria-hidden="true">💡 </span>
              <span className="sr-only">Hinweis: </span>
              {q.hint}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
