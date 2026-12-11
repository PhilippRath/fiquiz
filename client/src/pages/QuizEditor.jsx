import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { PlusIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon } from '../components/Icons'

const card = 'rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900'
const input =
  'w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:bg-neutral-950'
const btn =
  'rounded-xl bg-sfz px-5 py-2.5 font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 disabled:opacity-50'
const btnGhost =
  'rounded-xl border border-neutral-300 px-3 py-2 font-medium hover:bg-neutral-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:border-neutral-700 dark:hover:bg-neutral-800'

const emptyQuestion = () => ({
  key: crypto.randomUUID(),
  text: '',
  hint: '',
  code: '',
  codeOpen: false,
  answers: ['', '', '', ''],
  correct_index: 0,
  time_limit: 20,
})

export default function QuizEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [questions, setQuestions] = useState([emptyQuestion()])
  const [errors, setErrors] = useState([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(!isNew)

  useEffect(() => {
    if (isNew) return
    api(`/quizzes/${id}`)
      .then(({ quiz, questions: qs }) => {
        setTitle(quiz.title)
        setDescription(quiz.description || '')
        setCategory(quiz.category || '')
        setQuestions(
          qs.map((q) => ({
            key: crypto.randomUUID(),
            text: q.text,
            hint: q.hint || '',
            code: q.code || '',
            codeOpen: !!q.code,
            answers: [q.answer_a, q.answer_b, q.answer_c, q.answer_d],
            correct_index: q.correct_index,
            time_limit: q.time_limit,
          }))
        )
      })
      .catch((e) => setErrors([e.message]))
      .finally(() => setLoading(false))
  }, [id, isNew])

  const patch = (i, changes) =>
    setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, ...changes } : q)))

  const addQuestion = () => setQuestions((qs) => [...qs, emptyQuestion()])

  const removeQuestion = (i) =>
    setQuestions((qs) => {
      if (qs.length <= 1) return [emptyQuestion()]
      return qs.filter((_, j) => j !== i)
    })

  const move = (i, dir) =>
    setQuestions((qs) => {
      const j = i + dir
      if (j < 0 || j >= qs.length) return qs
      const copy = [...qs]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })

  const save = async (e) => {
    e.preventDefault()
    const errs = []
    if (!title.trim()) errs.push('Der Titel fehlt.')
    questions.forEach((q, i) => {
      if (!q.text.trim()) errs.push(`Frage ${i + 1}: Der Fragetext fehlt.`)
      q.answers.forEach((a, j) => {
        if (!a.trim()) errs.push(`Frage ${i + 1}: Antwort ${'ABCD'[j]} fehlt.`)
      })
    })
    setErrors(errs)
    if (errs.length) return
    setSaving(true)
    try {
      const body = {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        questions: questions.map((q) => ({
          text: q.text.trim(),
          hint: q.hint.trim(),
          code: q.code.trim(),
          answers: q.answers.map((a) => a.trim()),
          correct_index: q.correct_index,
          time_limit: q.time_limit,
        })),
      }
      if (isNew) await api('/quizzes', { method: 'POST', body })
      else await api(`/quizzes/${id}`, { method: 'PUT', body })
      navigate('/admin')
    } catch (err) {
      setErrors([err.message])
      setSaving(false)
    }
  }

  if (loading) return <p className="mt-16 text-center opacity-70">Lade …</p>

  return (
    <form className="mx-auto max-w-3xl space-y-5" onSubmit={save} noValidate>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{isNew ? 'Neues Quiz' : 'Quiz bearbeiten'}</h1>
        <Link to="/admin" className={btnGhost}>
          Abbrechen
        </Link>
      </div>

      <fieldset className={`space-y-4 p-5 ${card}`}>
        <legend className="px-2 text-sm font-semibold uppercase tracking-wide opacity-60">Allgemein</legend>
        <div>
          <label htmlFor="quiz-title" className="mb-1 block font-medium">
            Titel <span aria-hidden="true">*</span>
          </label>
          <input id="quiz-title" required value={title} onChange={(e) => setTitle(e.target.value)} className={input} maxLength={120} />
        </div>
        <div>
          <label htmlFor="quiz-desc" className="mb-1 block font-medium">
            Beschreibung <span className="text-sm opacity-60">(optional)</span>
          </label>
          <input id="quiz-desc" value={description} onChange={(e) => setDescription(e.target.value)} className={input} maxLength={200} />
        </div>
        <div>
          <label htmlFor="quiz-category" className="mb-1 block font-medium">
            Kategorie <span className="text-sm opacity-60">(optional, z. B. Webentwicklung, Agile Methoden)</span>
          </label>
          <input
            id="quiz-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={input}
            maxLength={60}
            list="kategorien"
          />
          <datalist id="kategorien">
            <option value="Webentwicklung" />
            <option value="Agile Methoden" />
            <option value="Netzwerk" />
            <option value="Sicherheit" />
            <option value="Betriebssysteme" />
            <option value="Games" />
            <option value="Datenbanken" />
            <option value="Programmierung" />
          </datalist>
        </div>
      </fieldset>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
          <p className="mb-1 font-bold">Bitte prüfen:</p>
          <ul className="list-inside list-disc text-sm">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {questions.map((q, i) => (
        <fieldset key={q.key} className={`space-y-4 p-5 ${card}`}>
          <legend className="px-2 text-sm font-semibold uppercase tracking-wide opacity-60">Frage {i + 1}</legend>
          <div className="flex items-start gap-2">
            <div className="min-w-0 grow space-y-4">
              <div>
                <label htmlFor={`q-${i}-text`} className="mb-1 block font-medium">
                  Fragetext <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id={`q-${i}-text`}
                  value={q.text}
                  onChange={(e) => patch(i, { text: e.target.value })}
                  className={input}
                  rows={2}
                  maxLength={500}
                />
              </div>
              <div>
                <label htmlFor={`q-${i}-hint`} className="mb-1 block text-sm font-medium">
                  Hinweis <span className="opacity-60">(optional, wird während der Frage angezeigt)</span>
                </label>
                <input
                  id={`q-${i}-hint`}
                  value={q.hint}
                  onChange={(e) => patch(i, { hint: e.target.value })}
                  className={input}
                  maxLength={300}
                />
              </div>
              {q.codeOpen ? (
                <div>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={`q-${i}-code`} className="block text-sm font-medium">
                      Code <span className="opacity-60">(optional, mit Syntax-Highlighting – Antworten werden dann ebenfalls als Code dargestellt)</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => patch(i, { codeOpen: false })}
                      className={`${btnGhost} !px-2.5 !py-1.5 text-xs`}
                      aria-expanded="true"
                    >
                      Einklappen
                    </button>
                  </div>
                  <textarea
                    id={`q-${i}-code`}
                    value={q.code}
                    onChange={(e) => patch(i, { code: e.target.value })}
                    className={`${input} font-mono text-sm`}
                    rows={4}
                    maxLength={2000}
                    spellCheck={false}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => patch(i, { codeOpen: true })}
                  className={`${btnGhost} !px-2.5 !py-1.5 text-xs`}
                  aria-expanded="false"
                >
                  <PlusIcon className="mr-1 inline size-4 align-[-2px]" />
                  {q.code ? `Code anzeigen (${q.code.length} Zeichen vorhanden)` : 'Code hinzufügen'}
                </button>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {q.answers.map((a, j) => (
                  <div key={j} className="flex items-start gap-2">
                    <div className="grow">
                      <label htmlFor={`q-${i}-a${j}`} className="mb-1 block text-sm font-medium">
                        Antwort {'ABCD'[j]} <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={`q-${i}-a${j}`}
                        value={a}
                        onChange={(e) => patch(i, { answers: q.answers.map((x, k) => (k === j ? e.target.value : x)) })}
                        className={input}
                        maxLength={200}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <fieldset className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-700">
                <legend className="px-1.5 text-sm font-medium">Richtige Antwort</legend>
                <div className="flex flex-wrap gap-4">
                  {q.answers.map((_, j) => (
                    <label key={j} className="flex items-center gap-2 rounded-lg px-2 py-1 font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800">
                      <input
                        type="radio"
                        name={`correct-${i}`}
                        checked={q.correct_index === j}
                        onChange={() => patch(i, { correct_index: j })}
                        className="size-5 accent-sfz"
                      />
                      {'ABCD'[j]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="max-w-48">
                <label htmlFor={`q-${i}-time`} className="mb-1 block text-sm font-medium">
                  Zeitlimit (Sekunden)
                </label>
                <input
                  id={`q-${i}-time`}
                  type="number"
                  min={5}
                  max={120}
                  step={5}
                  value={q.time_limit}
                  onChange={(e) => patch(i, { time_limit: Number(e.target.value) || 20 })}
                  className={input}
                />
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={`${btnGhost} !px-2.5 !py-2`} aria-label={`Frage ${i + 1} nach oben verschieben`}>
                <ArrowUpIcon />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === questions.length - 1} className={`${btnGhost} !px-2.5 !py-2`} aria-label={`Frage ${i + 1} nach unten verschieben`}>
                <ArrowDownIcon />
              </button>
              <button
                type="button"
                onClick={() => removeQuestion(i)}
                className="rounded-xl border border-rose-300 px-2.5 py-2 text-rose-700 hover:bg-rose-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                aria-label={`Frage ${i + 1} löschen`}
              >
                <TrashIcon />
              </button>
            </div>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={addQuestion} className={btnGhost}>
          <PlusIcon className="mr-1 inline size-5 align-[-3px]" />
          Frage hinzufügen
        </button>
        <button type="submit" disabled={saving} className={`${btn} ml-auto`}>
          {saving ? 'Speichere …' : 'Quiz speichern'}
        </button>
      </div>
    </form>
  )
}
