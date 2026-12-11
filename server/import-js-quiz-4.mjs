/**
 * Einmal-Import: Quiz "JavaScript vertieft" (10 anspruchsvolle Fragen: Typen, Hoisting,
 * Typumwandlung, Referenzen, Closures, Event Loop, Array-Methoden, Destrukturierung).
 * Alle Fragen im Code-Mode. Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-js-quiz-4.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was gibt dieser Code aus?',
    hint: 'null ist kein eigener Datentyp: typeof meldet dafür historisch "object". null zu prüfen geht mit value === null.',
    code: 'const wert = null\nconsole.log(typeof wert)',
    answers: ['"null"', '"undefined"', '"object"', '"none"'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was gibt die erste console.log-Ausgabe aus?',
    hint: 'var-Deklarationen werden gehoisted: Die Variable existiert schon, ist aber noch nicht zugewiesen – also undefined. Mit let gäbe es stattdessen einen ReferenceError.',
    code: 'console.log(a)\nvar a = 5',
    answers: ['5', 'ReferenceError', 'undefined', 'null'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche beiden Ausgaben erscheinen in der Konsole?',
    hint: '+ verbindet, wenn ein Operand ein String ist ("5" + 3 → "53"). - existiert nur für Zahlen, darum wandelt JS "5" in 5 um ("5" - 3 → 2).',
    code: 'console.log("5" + 3)\nconsole.log("5" - 3)',
    answers: ['53 und 2', '8 und 2', '53 und NaN', '8 und NaN'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was gibt dieser Code aus?',
    hint: 'Gleitkommazahlen sind binär nicht exakt darstellbar – 0.1 + 0.2 ist minimal größer als 0.3. Für Geld rechnet man deshalb in Cent (ganze Zahlen).',
    code: 'console.log(0.1 + 0.2 === 0.3)\nconsole.log(0.1 + 0.2)',
    answers: ['false und 0.30000000000000004', 'true und 0.3', 'false und 0.3', 'true und 0.30000000000000004'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie lang ist das Array a am Ende?',
    hint: 'b = a kopiert nur die Referenz, nicht das Array – beide Namen zeigen auf dasselbe Array im Speicher. push auf b ändert also auch a.',
    code: 'const a = [1, 2, 3]\nconst b = a\nb.push(4)\nconsole.log(a.length)',
    answers: ['TypeError', '0', '3', '4'],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Wie lang ist das Array a am Ende?',
    hint: 'Der Spread-Operator [...] erzeugt eine echte (flache) Kopie mit neuem Array im Speicher – push auf die Kopie ändert das Original nicht.',
    code: 'const a = [1, 2, 3]\nconst b = [...a]\nb.push(4)\nconsole.log(a.length)',
    answers: ['0', 'TypeError', '3', '4'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was gibt die letzte console.log-Ausgabe aus?',
    hint: 'Die innere Funktion merkt sich ihr umgebendes n (Closure). Jeder Aufruf erhöht denselben Zähler: Zwei Aufrufe vorher, der dritte gibt 3 aus.',
    code: 'function zaehler() {\n  let n = 0\n  return () => ++n\n}\nconst c = zaehler()\nc()\nc()\nconsole.log(c())',
    answers: ['0', '3', '1', '2'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'In welcher Reihenfolge erscheinen A, B und C in der Konsole?',
    hint: 'setTimeout legt den Callback in die Warteschlange: Erst läuft der komplette synchroner Code (A, C) fertig, danach erst kommt B dran – auch bei 0 Millisekunden.',
    code: 'console.log("A")\nsetTimeout(() => console.log("B"), 0)\nconsole.log("C")',
    answers: ['A B C', 'A C B', 'B A C', 'C A B'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was gibt dieser Code aus?',
    hint: 'find liefert das erste passende Element selbst (hier 20). filter würde ein neues Array mit allen Treffern liefern.',
    code: 'const zahlen = [10, 20, 30]\nconsole.log(zahlen.find((z) => z > 15))',
    answers: ['[20, 30]', 'undefined', '20', '10'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was gibt dieser Code aus?',
    hint: 'Beim Destrukturieren mit Rest-Operator sammelt ...rest alle übrigen Elemente in einem neuen Array: 2, 3 und 4 – also Länge 3.',
    code: 'const [erst, ...rest] = [1, 2, 3, 4]\nconsole.log(rest.length)',
    answers: ['4', '1', '3', '2'],
    correct_index: 3,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'JavaScript vertieft')
if (existing) {
  console.log(`Quiz "JavaScript vertieft" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'JavaScript vertieft',
      description: 'Schwer: Typen, Hoisting, Referenzen, Closures, Event Loop & Array-Methoden',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "JavaScript vertieft" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
