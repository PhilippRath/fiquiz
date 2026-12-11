import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useSession } from '../session'
import { PlusIcon, TrashIcon, EditIcon, CheckIcon, PlayIcon, ZapIcon } from '../components/Icons'

const card = 'rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900'
const btn =
  'rounded-xl bg-sfz px-5 py-2.5 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 disabled:opacity-50'
const btnGhost =
  'rounded-xl border border-neutral-300 px-4 py-2.5 font-medium hover:bg-neutral-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:hover:bg-neutral-800'
const csvInput =
  'w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:bg-neutral-950'

const fmtDate = (s) => new Date(String(s).replace(' ', 'T') + 'Z').toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })

function CategoryFilter({ categories, value, onChange }) {
  return (
    <div role="group" aria-label="Nach Kategorie filtern" className="flex flex-wrap gap-2">
      {[{ label: 'Alle', key: '' }, ...categories.map((c) => ({ label: c, key: c }))].map(({ label, key }) => (
        <button
          key={key || 'alle'}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
            value === key
              ? 'bg-sfz text-anthracite'
              : 'bg-neutral-200/70 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default function Admin() {
  const { user, loading } = useSession()
  const [quizzes, setQuizzes] = useState(null)
  const [activeGames, setActiveGames] = useState([])
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [quickOpenId, setQuickOpenId] = useState(null)
  const [quickQuestions, setQuickQuestions] = useState(null)
  const [quickSel, setQuickSel] = useState(() => new Set())
  const [historyOpenId, setHistoryOpenId] = useState(null)
  const [history, setHistory] = useState({})
  const [csvOpen, setCsvOpen] = useState(false)
  const [csvStatus, setCsvStatus] = useState(null)
  const [csvMeta, setCsvMeta] = useState({ title: '', category: '', description: '' })
  const [importing, setImporting] = useState(false)
  const navigate = useNavigate()

  const load = () =>
    Promise.all([api('/quizzes'), api('/games/active')])
      .then(([qs, games]) => {
        setQuizzes(qs)
        setActiveGames(games.filter((g) => g.createdBy === user.email))
        setError('')
      })
      .catch((e) => setError(e.message))

  useEffect(() => {
    if (user?.role === 'host') {
      load()
      const t = setInterval(load, 5000)
      return () => clearInterval(t)
    }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <p className="mt-16 text-center opacity-70">Lade …</p>

  if (!user) {
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 text-center ${card}`}>
        <h1 className="mb-3 text-2xl font-bold">Anmeldung erforderlich</h1>
        <a href="/api/auth/login" className={btn}>
          Mit Microsoft anmelden
        </a>
      </div>
    )
  }

  if (user.role !== 'host') {
    return (
      <div className={`mx-auto mt-16 max-w-md p-6 text-center ${card}`}>
        <h1 className="mb-3 text-2xl font-bold">Kein Zugriff</h1>
        <p>
          Die Quiz-Verwaltung ist nur für Fragensteller (Ausbilder) freigegeben. Deine E-Mail-Adresse muss dazu in{' '}
          <code className="rounded bg-neutral-200 px-1.5 py-0.5 text-sm dark:bg-neutral-800">ADMIN_EMAILS</code> eingetragen sein.
        </p>
      </div>
    )
  }

  const startGame = async (quizId, questionIndices = null) => {
    setBusyId(quizId)
    setError('')
    try {
      const body = questionIndices ? { quizId, questionIndices: [...questionIndices] } : { quizId }
      const game = await api('/games', { method: 'POST', body })
      setQuickOpenId(null)
      setQuickQuestions(null)
      navigate(`/host/${game.id}`)
    } catch (e) {
      setError(e.message)
      setBusyId(null)
    }
  }

  const cancelGame = async (game) => {
    if (!window.confirm(`Runde mit PIN ${game.pin} wirklich abbrechen? Alle Teilnehmer werden aus der Runde entfernt.`)) return
    setError('')
    try {
      await api(`/games/${game.id}/cancel`, { method: 'POST' })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const openQuickByte = async (quizId) => {
    if (quickOpenId === quizId) {
      setQuickOpenId(null)
      setQuickQuestions(null)
      setQuickSel(new Set())
      return
    }
    setQuickOpenId(quizId)
    setQuickQuestions(null)
    setQuickSel(new Set())
    try {
      const { questions } = await api(`/quizzes/${quizId}`)
      setQuickQuestions(questions)
    } catch (e) {
      setError(e.message)
      setQuickOpenId(null)
    }
  }

  const openHistory = (quizId) => {
    if (historyOpenId === quizId) {
      setHistoryOpenId(null)
      return
    }
    setHistoryOpenId(quizId)
    api(`/quizzes/${quizId}/history`)
      .then((rows) => setHistory((prev) => ({ ...prev, [quizId]: rows })))
      .catch((e) => setError(e.message))
  }

  // ---------- CSV-Import ----------

  const csvParse = (text) => {
    const t = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
    const delim = (t.match(/;/g)?.length || 0) >= (t.match(/,/g)?.length || 0) ? ';' : ','
    const rows = []
    let row = []
    let field = ''
    let inQ = false
    for (let i = 0; i < t.length; i++) {
      const c = t[i]
      if (inQ) {
        if (c === '"' && t[i + 1] === '"') {
          field += '"'
          i++
        } else if (c === '"') inQ = false
        else field += c
      } else if (c === '"') inQ = true
      else if (c === delim) {
        row.push(field)
        field = ''
      } else if (c === '\n') {
        row.push(field)
        rows.push(row)
        row = []
        field = ''
      } else field += c
    }
    if (field !== '' || row.length) {
      row.push(field)
      rows.push(row)
    }
    return rows.filter((r) => r.some((f) => f.trim()))
  }

  const handleCsvFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const rows = csvParse(text)
    if (rows.length < 2) {
      setCsvStatus({ questions: [], errors: ['Die Datei enthält nur eine Kopfzeile bzw. keine Datenzeilen.'] })
      return
    }
    const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ')
    const header = rows[0].map(norm)
    const col = (names) => header.findIndex((h) => names.includes(h))
    const iText = col(['frage', 'fragetext', 'frage text'])
    const iA = col(['antwort a', 'a', 'antworta'])
    const iB = col(['antwort b', 'b', 'antwortb'])
    const iC = col(['antwort c', 'c', 'antwortc'])
    const iD = col(['antwort d', 'd', 'antwortd'])
    const iCorrect = col(['richtig', 'richtige antwort', 'korrekt', 'loesung', 'lösung'])
    const iHint = col(['hinweis', 'erklaerung', 'erklärung'])
    const iCode = col(['code', 'quellcode'])
    const questions = []
    const errors = []
    if (iText < 0 || iA < 0 || iB < 0 || iC < 0 || iD < 0 || iCorrect < 0) {
      setCsvStatus({
        questions: [],
        errors: [
          'Kopfzeile nicht erkannt. Erwartete Spalten: Frage; Antwort A; Antwort B; Antwort C; Antwort D; Richtig; Hinweis (optional); Code (optional).',
          `Gefunden: ${rows[0].join(' | ')}`,
        ],
      })
      return
    }
    rows.slice(1).forEach((r, n) => {
      const line = n + 2
      const text = (r[iText] || '').trim()
      const answers = [iA, iB, iC, iD].map((i) => (r[i] || '').trim())
      const correctRaw = (r[iCorrect] || '').trim().toUpperCase()
      let correct = 'ABCD'.indexOf(correctRaw)
      if (correct < 0 && /^[1-4]$/.test(correctRaw)) correct = Number(correctRaw) - 1
      if (!text) errors.push(`Zeile ${line}: Der Fragetext fehlt.`)
      answers.forEach((a, j) => {
        if (!a) errors.push(`Zeile ${line}: Antwort ${'ABCD'[j]} fehlt.`)
      })
      if (correct < 0) errors.push(`Zeile ${line}: „Richtig“ muss A, B, C oder D sein.`)
      if (text && answers.every(Boolean) && correct >= 0) {
        questions.push({ text, answers, correct_index: correct, hint: (iHint >= 0 ? (r[iHint] || '') : '').trim(), code: (iCode >= 0 ? (r[iCode] || '') : '').trim(), time_limit: 60 })
      }
    })
    setCsvStatus({ questions, errors })
  }

  const downloadCsvExample = () => {
    const csv = [
      'Frage;Antwort A;Antwort B;Antwort C;Antwort D;Richtig;Hinweis;Code',
      'Wie viele Beine hat eine Spinne?;6;8;10;12;B;Spinnen gehören zu den Gliederfüßern mit acht Beinen.;',
      'Welcher Planet ist der größte unseres Sonnensystems?;Erde;Mars;Jupiter;Venus;C;Jupiter ist ein Gasriese und mit Abstand der größte Planet.;',
      'Wann endet der Zweite Weltkrieg in Europa?;8. Mai 1945;1. September 1939;9. November 1989;3. Oktober 1990;A;Die bedingungslose Kapitulation trat am 8. Mai 1945 in Kraft.;',
      'Welche Programmiersprache läuft nativ im Browser?;Python;Java;JavaScript;C#;C;JavaScript ist die Sprache des Webs und läuft in jedem modernen Browser.;',
      'Was gibt dieser Code in der Konsole aus?;5;8;3;ReferenceError;B;+= addiert den rechten Wert und weist das Ergebnis zu.;"let x = 5\nx += 3\nconsole.log(x)"',
    ].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'beispiel-quiz.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importCsv = async () => {
    if (!csvStatus?.questions.length) return
    setImporting(true)
    setError('')
    try {
      await api('/quizzes', {
        method: 'POST',
        body: {
          title: csvMeta.title.trim(),
          description: csvMeta.description.trim(),
          category: csvMeta.category.trim(),
          questions: csvStatus.questions,
        },
      })
      setCsvOpen(false)
      setCsvStatus(null)
      setCsvMeta({ title: '', category: '', description: '' })
      load()
    } catch (e) {
      setError(e.message)
    } finally {
      setImporting(false)
    }
  }

  const remove = async (quiz) => {
    if (!window.confirm(`Quiz „${quiz.title}“ wirklich löschen?`)) return
    setBusyId(quiz.id)
    try {
      await api(`/quizzes/${quiz.id}`, { method: 'DELETE' })
      load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Quiz-Verwaltung</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-expanded={csvOpen}
            onClick={() => {
              setCsvOpen(!csvOpen)
              setCsvStatus(null)
            }}
            className={btnGhost}
          >
            CSV-Import
          </button>
          <Link to="/admin/neu" className={btn}>
            <PlusIcon className="mr-1 inline size-5 align-[-3px]" />
            Neues Quiz
          </Link>
        </div>
      </div>

      {csvOpen && (
        <fieldset className={`space-y-4 p-5 ${card}`}>
          <legend className="px-2 text-sm font-semibold uppercase tracking-wide opacity-60">Quiz per CSV importieren</legend>
          <p className="text-sm opacity-70">
            Eine CSV-Datei mit einer Frage pro Zeile hochladen. Spalten:{' '}
            <code className="rounded bg-neutral-200 px-1.5 py-0.5 text-xs dark:bg-neutral-800">
              Frage; Antwort A; Antwort B; Antwort C; Antwort D; Richtig (A–D); Hinweis (optional); Code (optional, mehrzeilig in Anführungszeichen)
            </code>
            . Zeitlimit: 60 s pro Frage. Semikolon oder Komma als Trennzeichen möglich.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="csv-title" className="mb-1 block font-medium">
                Titel *
              </label>
              <input
                id="csv-title"
                value={csvMeta.title}
                onChange={(e) => setCsvMeta({ ...csvMeta, title: e.target.value })}
                className={csvInput}
                maxLength={120}
              />
            </div>
            <div>
              <label htmlFor="csv-category" className="mb-1 block font-medium">
                Kategorie
              </label>
              <input
                id="csv-category"
                value={csvMeta.category}
                onChange={(e) => setCsvMeta({ ...csvMeta, category: e.target.value })}
                className={csvInput}
                maxLength={60}
                list="kategorien"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="csv-desc" className="mb-1 block font-medium">
                Beschreibung (optional)
              </label>
              <input
                id="csv-desc"
                value={csvMeta.description}
                onChange={(e) => setCsvMeta({ ...csvMeta, description: e.target.value })}
                className={csvInput}
                maxLength={200}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="csv-file" className="mb-1 block font-medium">
                CSV-Datei *
              </label>
              <input
                id="csv-file"
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFile}
                className="w-full rounded-xl border border-neutral-300 p-2.5 file:mr-3 file:rounded-lg file:border-0 file:bg-sfz file:px-3 file:py-2 file:font-semibold file:text-anthracite hover:file:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700"
              />
            </div>
          </div>

          {csvStatus && (
            <div role="status">
              {csvStatus.questions.length > 0 && (
                <p className="font-semibold text-green-700 dark:text-green-400">
                  {csvStatus.questions.length} gültige Frage(n) erkannt – bereit zum Importieren.
                </p>
              )}
              {csvStatus.errors.length > 0 && (
                <div className="mt-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                  <ul className="list-inside list-disc">
                    {csvStatus.errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={downloadCsvExample} className={btnGhost}>
              Beispiel-CSV herunterladen
            </button>
            <button
              type="button"
              onClick={importCsv}
              disabled={!csvStatus?.questions.length || importing || !csvMeta.title.trim()}
              className={`${btn} ml-auto`}
            >
              {importing ? 'Importiere …' : 'Importieren'}
            </button>
          </div>
        </fieldset>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </p>
      )}

      {quizzes === null ? (
        <p className="opacity-70">Lade …</p>
      ) : quizzes.length === 0 ? (
        <p className={`p-6 text-center ${card}`}>Noch kein Quiz vorhanden – lege dein erstes Quiz an.</p>
      ) : (
        <div className="space-y-4">
          {(() => {
            const categories = [...new Set(quizzes.map((q) => q.category).filter(Boolean))].sort()
            if (categories.length < 2) return null
            const visible = filter ? quizzes.filter((q) => q.category === filter) : quizzes
            return (
              <>
                <CategoryFilter categories={categories} value={filter} onChange={setFilter} />
                {visible.length === 0 && <p className={`p-6 text-center ${card}`}>Keine Quizze in dieser Kategorie.</p>}
              </>
            )
          })()}
          <ul className="space-y-3">
            {quizzes
              .filter((q) => !filter || q.category === filter)
              .map((q) => (
                <li key={q.id} className={`flex flex-wrap items-center gap-3 p-4 ${card}`}>
                  <div className="min-w-0 grow">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-lg font-bold">{q.title}</h2>
                      {q.category && (
                        <span className="rounded-full bg-callout px-2.5 py-0.5 text-xs font-semibold text-anthracite ring-1 ring-sfz-dark/60 dark:bg-neutral-800 dark:text-neutral-100">
                          {q.category}
                        </span>
                      )}
                    </div>
                    {q.description && <p className="truncate text-sm opacity-70">{q.description}</p>}
                    <p className="text-sm opacity-60">
                      {q.question_count} {q.question_count === 1 ? 'Frage' : 'Fragen'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const active = activeGames.find((g) => g.quizId === q.id)
                      if (active) {
                        return (
                          <>
                            <Link to={`/host/${active.id}`} className={btn}>
                              Zur Runde (PIN {active.pin})
                            </Link>
                            <button
                              type="button"
                              onClick={() => cancelGame(active)}
                              title="Runde abbrechen"
                              aria-label={`Runde mit PIN ${active.pin} abbrechen`}
                              className={btnGhost}
                            >
                              Abbrechen
                            </button>
                          </>
                        )
                      }
                      return (
                        <>
                          <button
                            type="button"
                            disabled={busyId === q.id || q.question_count === 0}
                            onClick={() => startGame(q.id)}
                            title="Runde starten"
                            aria-label={`Runde starten: „${q.title}“`}
                            className={`${btn} !px-2.5`}
                          >
                            <PlayIcon />
                            <span className="sr-only">Runde starten</span>
                          </button>
                          {q.question_count > 1 && (
                            <button
                              type="button"
                              aria-expanded={quickOpenId === q.id}
                              onClick={() => openQuickByte(q.id)}
                              title="Quick Byte: Fragen auswählen"
                              aria-label={`Quick Byte: Fragen auswählen für „${q.title}“`}
                              className={`${btnGhost} !px-2.5`}
                            >
                              <ZapIcon />
                              <span className="sr-only">Quick Byte</span>
                            </button>
                          )}
                          <button
                            type="button"
                            aria-expanded={historyOpenId === q.id}
                            onClick={() => openHistory(q.id)}
                            title="Historie: bisherige Runden"
                            aria-label={`Historie von „${q.title}“ anzeigen`}
                            className={`${btnGhost} !px-3 !py-2 text-sm font-semibold`}
                          >
                            Historie
                          </button>
                        </>
                      )
                    })()}
                    <Link
                      to={`/admin/quiz/${q.id}`}
                      title="Bearbeiten"
                      aria-label={`Quiz „${q.title}“ bearbeiten`}
                      className="rounded-xl border border-neutral-300 p-2.5 hover:bg-neutral-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:hover:bg-neutral-800"
                    >
                      <EditIcon />
                      <span className="sr-only">Bearbeiten</span>
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === q.id}
                      onClick={() => remove(q)}
                      title="Löschen"
                      aria-label={`Quiz „${q.title}“ löschen`}
                      className="rounded-xl border border-rose-300 p-2.5 text-rose-700 hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 disabled:opacity-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                    >
                      <TrashIcon />
                      <span className="sr-only">Löschen</span>
                    </button>
                  </div>
                  {quickOpenId === q.id && (
                    <div className="w-full">
                      <p className="mb-2 text-sm font-semibold opacity-70">
                        Fragen für den Quick Byte auswählen (anklicken zum Auswählen/Abwählen):
                      </p>
                      {!quickQuestions ? (
                        <p className="text-sm opacity-60">Lade …</p>
                      ) : (
                        <>
                          <ul className="space-y-1.5">
                            {quickQuestions.map((qq, i) => {
                              const sel = quickSel.has(i)
                              return (
                                <li key={qq.id}>
                                  <button
                                    type="button"
                                    aria-pressed={sel}
                                    onClick={() =>
                                      setQuickSel((prev) => {
                                        const next = new Set(prev)
                                        if (next.has(i)) next.delete(i)
                                        else next.add(i)
                                        return next
                                      })
                                    }
                                    className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
                                      sel
                                        ? 'border-sfz-dark bg-callout ring-2 ring-sfz-dark/60 dark:bg-neutral-800'
                                        : 'border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800'
                                    }`}
                                  >
                                    <span
                                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                        sel ? 'bg-sfz text-anthracite' : 'border-current opacity-40'
                                      }`}
                                      aria-hidden="true"
                                    >
                                      {sel && <CheckIcon className="h-3.5 w-3.5" />}
                                    </span>
                                    <span className="font-bold">Frage {i + 1}:</span> {qq.text}
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                          <button
                            type="button"
                            disabled={busyId === q.id || quickSel.size === 0}
                            onClick={() => startGame(q.id, quickSel)}
                            className={`${btn} mt-3`}
                          >
                            Runde starten ({quickSel.size} {quickSel.size === 1 ? 'Frage' : 'Fragen'})
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  {historyOpenId === q.id && (
                    <div className="w-full">
                      <p className="mb-2 text-sm font-semibold opacity-70">Bisherige Runden</p>
                      {!history[q.id] ? (
                        <p className="text-sm opacity-60">Lade …</p>
                      ) : history[q.id].length === 0 ? (
                        <p className="text-sm opacity-60">Noch keine Runden für dieses Quiz.</p>
                      ) : (
                        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-300 text-sm dark:divide-neutral-800 dark:border-neutral-700">
                          {history[q.id].map((r) => (
                            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-0.5 px-3 py-2">
                              <span>{fmtDate(r.created_at)}</span>
                              <span className="ml-auto opacity-70">{r.status === 'finished' ? 'beendet' : 'läuft gerade'}</span>
                              <span className="w-full">
                                {r.players.length === 0
                                  ? 'Keine Teilnehmer'
                                  : r.players.map((p) => `${p.nickname} (${p.score.toLocaleString('de-DE')} P.)`).join(', ')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  )
}
