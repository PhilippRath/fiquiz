import { TriangleIcon, DiamondIcon, CircleIcon, SquareIcon, CheckIcon, XIcon } from './Icons'
import { CodeInline } from './Code'

const LETTERS = ['A', 'B', 'C', 'D']
const SHAPES = [TriangleIcon, DiamondIcon, CircleIcon, SquareIcon]
// Farben auch für Sehbehinderte unterscheidbar: Form + Buchstabe tragen die Information
const STYLES = [
  'bg-rose-700 hover:bg-rose-600 text-white focus-visible:ring-rose-300',
  'bg-blue-700 hover:bg-blue-600 text-white focus-visible:ring-blue-300',
  'bg-amber-400 hover:bg-amber-300 text-neutral-900 focus-visible:ring-amber-300',
  'bg-green-700 hover:bg-green-600 text-white focus-visible:ring-green-300',
]

/**
 * Antwort-Buttons im Kahoot-Stil.
 * selected: eigene Wahl während der Frage; correctIndex + revealed: Auflösung danach.
 */
export default function Answers({ answers, selected = null, correctIndex = null, revealed = false, locked = false, onPick, code = false }) {
  const pick = (i) => {
    if (!locked && !revealed && onPick) onPick(i)
  }
  const handleKey = (e) => {
    if (locked || revealed) return
    const n = Number(e.key)
    if (n >= 1 && n <= 4) {
      e.preventDefault()
      pick(n - 1)
    }
  }

  return (
    <div
      role="group"
      aria-label="Antwortmöglichkeiten (Tasten 1 bis 4)"
      onKeyDown={handleKey}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {answers.map((answer, i) => {
        const Shape = SHAPES[i]
        const isSelected = selected === i
        const isCorrect = revealed && correctIndex === i
        const isWrongPick = revealed && isSelected && correctIndex !== i
        return (
          <button
            key={i}
            type="button"
            disabled={locked || revealed}
            onClick={() => pick(i)}
            className={`flex min-h-16 items-center gap-3 rounded-xl px-4 py-4 text-left font-medium shadow-sm transition
              focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed
              ${STYLES[i]}
              ${isSelected ? 'ring-4 ring-white/80' : ''}
              ${revealed && !isCorrect ? 'opacity-50' : ''}
              ${revealed && isCorrect ? 'ring-4 ring-white/80' : ''}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-black/20" aria-hidden="true">
              <Shape className="size-4" />
            </span>
            <span className="grow text-base sm:text-lg">
              <span className="sr-only">Antwort {LETTERS[i]}: </span>
              {code ? <CodeInline code={answer} chip /> : answer}
            </span>
            {isCorrect && (
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/25 text-white">
                <CheckIcon className="size-5" />
                <span className="sr-only">Richtige Antwort</span>
              </span>
            )}
            {isWrongPick && (
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/25 text-white">
                <XIcon className="size-5" />
                <span className="sr-only">Deine falsche Antwort</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
