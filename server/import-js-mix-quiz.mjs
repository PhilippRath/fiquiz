/**
 * Einmal-Import: Quiz "JavaScript Mix" (10 gemischte Fragen: Arrays, Strings, Mathe,
 * Ternary, localStorage, setTimeout, for...of, Logik, JSON).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-js-mix-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was gibt let tiere = ["Hund", "Katze"]; console.log(tiere[0]); aus?',
    hint: 'Arrays starten bei Index 0 – das erste Element hat also die Position 0, nicht 1.',
    answers: ['"Katze"', '0', '"Hund"', 'undefined'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welchen Wert hat "FIQuiz".length?',
    hint: 'length zählt bei Zeichenketten die Buchstaben – jedes Zeichen zählt, auch Großbuchstaben.',
    answers: [5, 6, 7, '"FIQuiz"'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ergibt Math.floor(7.9)?',
    hint: 'floor = „abrunden auf die nächste ganze Zahl“ – egal wie nah an der nächsten Stufe.',
    answers: [8, '8.0', 7, -7],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was gibt let wahl = alter >= 18 ? "Ja" : "Nein"; aus, wenn alter = 21 ist?',
    hint: 'Der Ternary-Operator: Bedingung vor dem ?, Ergebnis bei true nach dem ?, bei false nach dem :.',
    answers: ['"Nein"', '"Ja"', '21', 'undefined'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ergibt [3, 5, 8].includes(5)?',
    hint: 'includes prüft, ob ein Wert im Array vorkommt – die Antwort ist immer true oder false.',
    answers: ['5', 'true', 'false', '1'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was macht localStorage.setItem("name", "Anna");?',
    hint: 'localStorage speichert kleine Daten dauerhaft im Browser des Nutzers – sie überleben auch das Schließen des Tabs.',
    answers: [
      'Es speichert den Wert dauerhaft im Browser des Nutzers (überlebt auch einen Neustart des Browsers)',
      'Es speichert den Wert auf dem Webserver',
      'Es erzeugt eine Variable im JavaScript-Code',
      'Es öffnet einen Speichern-Dialog',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wann wird die Funktion in setTimeout(meineFunktion, 2000); ausgeführt?',
    hint: 'Der zweite Parameter sind Millisekunden – die Funktion läuft einmalig nach der angegebenen Zeit.',
    answers: [
      'Alle 2 Sekunden, immer wieder',
      'Nach etwa 2 Sekunden, genau einmal',
      'Sofort, und danach alle 2 Sekunden',
      'Nach 2000 Durchläufen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was gibt die Schleife for (const farbe of ["rot", "blau"]) { ... } bei jedem Durchlauf in farbe?',
    hint: 'for...of läuft über die WERTE des Arrays – nicht über die Indizes.',
    answers: ['Den Index (0, 1)', 'Ein Array mit beiden Farben', 'Die Länge des Arrays', 'Nacheinander "rot" und dann "blau"'],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was bedeutet let name = eingabe || "Gast";?',
    hint: '|| liefert den rechten Wert, wenn der linke „falsy“ ist (z. B. leerer String) – ein eleganter Standardwert.',
    answers: [
      'Beide Werte werden addiert',
      'Wenn eingabe leer/falsy ist, wird der Standardwert "Gast" verwendet',
      'eingabe wird mit "Gast" verglichen und das Ergebnis true/false gespeichert',
      'Es wirft einen Fehler, wenn eingabe fehlt',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ergibt JSON.parse(\'{"a": 1}\');?',
    hint: 'parse wandelt einen JSON-Text in ein echtes JavaScript-Objekt um – stringify macht das Gegenteil.',
    answers: [
      'Den Text {"a": 1} unverändert',
      'Ein JavaScript-Objekt mit der Eigenschaft a und dem Wert 1',
      'Ein Array [1]',
      'Einen Fehler, JSON muss double quotes enthalten',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'JavaScript Mix')
if (existing) {
  console.log(`Quiz "JavaScript Mix" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'JavaScript Mix',
      description: 'Gemischte Fragen: Arrays, Strings, Zeitsteuerung, Speicherung & Logik',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "JavaScript Mix" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
