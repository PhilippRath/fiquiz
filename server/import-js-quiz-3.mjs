/**
 * Einmal-Import: Quiz "JavaScript-Snippets" (3 Fragen mit Code-Mode: Ausgabe von Code lesen).
 * Erste Runde mit dem neuen Code-Feld – Code wird mit Syntax-Highlighting angezeigt.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-js-quiz-3.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was gibt dieser Code in der Konsole aus?',
    hint: '+= addiert den rechten Wert und weist das Ergebnis direkt zu – aus 5 wird 5 + 3.',
    code: 'let x = 5\nx += 3\nconsole.log(x)',
    answers: ['5', '8', '3', 'ReferenceError'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welchen Typ hat die Variable wert?',
    hint: 'typeof liefert den Datentyp als String. Anführungszeichen machen eine Zeichenkette – egal, was drinsteht.',
    code: 'const wert = "42"\nconsole.log(typeof wert)',
    answers: ['number', 'string', 'boolean', 'undefined'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie lang ist das Array am Ende?',
    hint: 'const verhindert nur Neuzuweisung des Namens – push verändert den Inhalt des Arrays trotzdem.',
    code: 'const liste = [1, 2, 3]\nliste.push(4)\nconsole.log(liste.length)',
    answers: ['3', '4', 'TypeError', '0'],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'JavaScript-Snippets')
if (existing) {
  console.log(`Quiz "JavaScript-Snippets" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'JavaScript-Snippets',
      description: 'Kurzer Code, eine Frage dazu: Was gibt die Konsole aus?',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "JavaScript-Snippets" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
