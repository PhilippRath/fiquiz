/**
 * Einmal-Import: Quiz "JavaScript II" (10 Fragen: Schleifen, Funktionen, Strings, Typen, DOM).
 * Andere Themen als "JavaScript-Grundlagen" – existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-js-quiz-2.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche for-Schleife läuft genau 5-mal?',
    hint: 'Drei Teile: Start, Bedingung, Schritt. Bei i < 5 mit Start 0 läuft i durch 0, 1, 2, 3, 4 – also genau 5 Durchläufe.',
    answers: [
      'for (let i = 0; i < 5; i++) { ... }',
      'for (let i = 1; i < 5; i++) { ... }',
      'for (let i = 0; i <= 5; i++) { ... }',
      'for (let i = 0; i = 5; i++) { ... }',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was ist eine Pfeilfunktion (Arrow Function)?',
    hint: 'Die kurze Schreibweise für Funktionen mit => – z. B. als Parameter für Array-Methoden wie map oder filter.',
    answers: [
      'Eine Funktion ohne Rückgabewert',
      'Eine kürzere Schreibweise für Funktionen, z. B. (a, b) => a + b',
      'Ein Operator, der Werte vergleicht',
      'Eine Schleife für Arrays',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was gibt typeof "Hallo" zurück?',
    hint: 'typeof liefert den Datentyp als Zeichenkette – Zeichenketten haben den Typ „string“.',
    answers: ['"text"', '"String"', '"string"', '"character"'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wie baust du einen Satz mit dem Wert der Variable name am elegantesten zusammen?',
    hint: 'Template-Literals nutzen Backticks (`) und ${...} für Werte – sauberer als Text mit + verketten.',
    answers: [
      '`Hallo ${name}!`',
      '"Hallo {name}!"',
      "'Hallo $name!'",
      '`Hallo " + name + "!`',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie erfährst du, wie viele Elemente das Array zahlen enthält?',
    hint: 'Die length-Eigenschaft gehört zum Array selbst – ohne Klammern, da keine Methode.',
    answers: [
      'zahlen.length()',
      'zahlen.size',
      'length(zahlen)',
      'zahlen.length',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was ist das Ergebnis von Number("42") + 8?',
    hint: 'Number() wandelt die Zeichenkette in eine Zahl um – erst dann wird gerechnet statt verkettet.',
    answers: [
      '"428" – beide werden als Text zusammengefügt',
      'NaN – Zeichenketten können nicht gerechnet werden',
      '50 – die Zeichenkette wurde in die Zahl 42 umgewandelt',
      '42 – die Addition wird ignoriert',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was macht die Array-Methode map()?',
    hint: 'map ruft die Funktion für jedes Element auf und sammelt die Ergebnisse in einem NEUEN Array – das Original bleibt unverändert.',
    answers: [
      'Sie entfernt alle Elemente aus dem Array',
      'Sie sortiert das Array nach Größe',
      'Sie erstellt aus jedem Element einen neuen Wert und gibt ein neues Array zurück',
      'Sie zeichnet das Array als Karte auf die Seite',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wie greifst du im DOM auf das Element mit der ID "ausgabe" zu?',
    hint: 'Die klassische Methode des document-Objekts – der Name sagt getElementById.',
    answers: [
      'document.query("#ausgabe")',
      'document.getElementById("ausgabe")',
      'document.findId("ausgabe")',
      'DOM.get("ausgabe")',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie registrierst du eine Funktion, die bei einem Klick auf den Button btn ausgeführt wird?',
    hint: 'addEventListener("click", funktion) hängt einen Ereignis-Listener an – die Funktion wird bei jedem Klick aufgerufen.',
    answers: [
      'btn.onClick = funktion()',
      'btn.addEvent("klick", funktion)',
      'btn.addEventListener("click", meineFunktion)',
      'listen(btn, "click", meineFunktion)',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen undefined und null?',
    hint: 'undefined = „wurde nie gesetzt“ (JavaScript sagt das selbst), null = „bewusst leer“ (der Programmierer sagt das).',
    answers: [
      'undefined bedeutet: einer Variable wurde nie ein Wert zugewiesen; null ist eine bewusste „leere“ Zuweisung',
      'null existiert nur in Datenbanken, undefined nur in JavaScript',
      'Beide sind exakt dasselbe und können beliebig getauscht werden',
      'undefined ist ein Fehler, der das Programm abbricht',
    ],
    correct_index: 0,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'JavaScript II')
if (existing) {
  console.log(`Quiz "JavaScript II" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'JavaScript II',
      description: 'Schleifen, Funktionen, Strings, Typen & DOM – zweite Runde',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "JavaScript II" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
