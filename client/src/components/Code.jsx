/**
 * Mini-Syntax-Highlighter für Code-Fragmente in Quiz-Fragen (JS/HTML/CSS/Python/SQL-nah).
 * Ohne externe Abhängigkeit: escaped nie HTML, sondern liefert React-Spans.
 */

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case',
  'break', 'continue', 'class', 'extends', 'new', 'this', 'typeof', 'instanceof', 'in', 'of',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'import', 'export', 'from', 'default',
  'true', 'false', 'null', 'undefined', 'def', 'print', 'pass', 'elif', 'None', 'True', 'False',
  'lambda', 'self', 'public', 'private', 'protected', 'static', 'void', 'int', 'string', 'bool',
  'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'UPDATE', 'DELETE', 'VALUES', 'JOIN', 'ON',
  'GROUP', 'BY', 'ORDER', 'AND', 'OR', 'NOT', 'echo', 'function',
])

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$-]*)/g

const PALETTES = {
  // Für Code-Blöcke (dunkler Hintergrund in beiden Themes)
  block: {
    keyword: 'text-fuchsia-300',
    string: 'text-emerald-300',
    number: 'text-amber-300',
    comment: 'text-neutral-500 italic',
  },
  // Für Inline-Fragmente auf hellem/dunklem Seitengrund
  inline: {
    keyword: 'text-violet-700 dark:text-violet-300',
    string: 'text-emerald-700 dark:text-emerald-300',
    number: 'text-amber-700 dark:text-amber-300',
    comment: 'text-neutral-500 italic',
  },
}

function highlight(code, palette) {
  const parts = []
  let last = 0
  let key = 0
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) parts.push(code.slice(last, m.index))
    const token = m[0]
    let cls = ''
    if (/^(\/\/|\/\*|#)/.test(token)) cls = palette.comment
    else if (/^["'`]/.test(token)) cls = palette.string
    else if (/^\d/.test(token)) cls = palette.number
    else if (KEYWORDS.has(token)) cls = palette.keyword
    parts.push(cls ? <span key={key++} className={cls}>{token}</span> : token)
    last = m.index + token.length
  }
  if (last < code.length) parts.push(code.slice(last))
  return parts
}

/** Code-Block (dunkle Konsole in beiden Themes), z. B. unter dem Fragetext. */
export function CodeBlock({ code }) {
  if (!code) return null
  return (
    <pre
      className="overflow-x-auto rounded-xl bg-neutral-950 p-4 text-left font-mono text-sm leading-relaxed text-neutral-100 ring-1 ring-neutral-800"
      aria-label="Codebeispiel"
    >
      <code>{highlight(code, PALETTES.block)}</code>
    </pre>
  )
}

/** Code-Fragment inline (z. B. in Antwort-Buttons oder der Auswertung). */
export function CodeInline({ code, chip = false }) {
  if (chip) {
    return (
      <code className="inline-block rounded bg-neutral-950/90 px-1.5 py-0.5 font-mono text-[0.9em] text-neutral-100">
        {highlight(code, PALETTES.block)}
      </code>
    )
  }
  return <code className="font-mono text-[0.92em]">{highlight(code, PALETTES.inline)}</code>
}
