/**
 * Einmal-Import: Quiz "JavaScript-Grundlagen" (5 Fragen: Variablen, Konsole, Vergleiche, Arrays, Funktionen).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-js-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was ist der Unterschied zwischen const und let in JavaScript?',
    hint: 'const bindet den Namen fest – das Objekt selbst kann sich trotzdem innerlich ändern (z. B. ein Array mit push). Neu zuweisen geht nicht.',
    answers: [
      'const-Variablen gelten nur innerhalb einer Zeile',
      'Eine const-Variable kann nach der Zuweisung nicht neu zugewiesen werden, eine let-Variable schon',
      'let funktioniert nur in Schleifen, const überall sonst',
      'Es gibt keinen Unterschied, beide sind identisch',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie gibst du den Wert der Variable x in der Entwicklerkonsole des Browsers aus?',
    hint: 'Das „log“ gehört zum console-Objekt – dein bester Freund beim Fehlersuchen.',
    answers: [
      'print(x)',
      'echo x',
      'System.out.println(x)',
      'console.log(x)',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was ergibt der Ausdruck 5 === "5" in JavaScript – und warum?',
    hint: 'Drei Gleichheitszeichen prüfen Wert UND Datentyp. „5“ mit Anführungszeichen ist eine Zeichenkette, keine Zahl.',
    answers: [
      'false – der strikte Vergleich prüft auch den Datentyp, und number ist nicht string',
      'true – Zahlen und Zeichenketten sind in JavaScript dasselbe',
      'Einen Syntaxfehler, === existiert nicht',
      'undefined – der Ausdruck ist nicht erlaubt',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie fügst du das Element "Banane" ans Ende des Arrays obst hinzu?',
    hint: 'Die Methode heißt wie das englische Wort für „schieben“ – sie hängt hinten an und liefert die neue Länge zurück.',
    answers: [
      'obst.add("Banane")',
      'obst.push("Banane")',
      'obst.insert("Banane")',
      'push(obst, "Banane")',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welcher Codeblock läuft bei einer echten Bedingung in einer if-Anweisung?',
    hint: 'Klammer enthält die Bedingung, geschweifte Klammern den Block, der nur bei true ausgeführt wird.',
    answers: [
      'if alter >= 18 then { ... }',
      'if (alter >= 18) do { ... }',
      'if { alter >= 18 } ( ... )',
      'if (alter >= 18) { ... }',
    ],
    correct_index: 3,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'JavaScript-Grundlagen')
if (existing) {
  console.log(`Quiz "JavaScript-Grundlagen" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'JavaScript-Grundlagen',
      description: 'Variablen, Konsole, Vergleiche, Arrays & Kontrollstrukturen',
      category: 'Programmierung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "JavaScript-Grundlagen" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
