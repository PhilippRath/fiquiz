/**
 * Einmal-Import: Quiz "CSS-Grundlagen" (10 Fragen: Selektoren, Box-Modell, Flexbox, Layout-Basics).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-css-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Wie bindest du eine externe Stylesheet-Datei styles.css korrekt in eine HTML-Seite ein?',
    hint: 'Externe CSS-Dateien gehören in den <head> – als <link> mit rel="stylesheet" und dem Pfad im href-Attribut.',
    answers: [
      '<style src="styles.css"></style>',
      '<link rel="stylesheet" href="styles.css">',
      '<script href="styles.css"></script>',
      '<css file="styles.css" />',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welcher Selektor spricht alle Elemente mit der CSS-Klasse "hinweis" an?',
    hint: 'Der Punkt vor dem Namen bedeutet „Klasse“, die Raute (#) bedeutet „ID“.',
    answers: [
      '#hinweis',
      '.hinweis',
      '*hinweis',
      'hinweis()',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was beschreibt das CSS-Box-Modell für jedes Element – von innen nach außen?',
    hint: 'Inhalt, dann Abstand innerhalb der Box, dann Umrandung, dann Abstand nach außen.',
    answers: [
      'margin → border → padding → content',
      'content → padding → border → margin',
      'content → border → padding → margin',
      'padding → content → margin → border',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wofür steht die Abkürzung px bei einem Wert wie font-size: 16px?',
    hint: 'Die kleinste Einheit am Bildschirm – Pixel. Andere CSS-Einheiten sind z. B. rem, %, em.',
    answers: ['Punkt (Printmaß)', 'Prozent', 'Pixel', 'Padding-Maß'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche CSS-Eigenschaft ändert die Textfarbe?',
    hint: 'Nicht zu verwechseln mit background-color (Hintergrund) oder color-Werten wie #FF0000 als Wert.',
    answers: ['text-color', 'color', 'font-color', 'foreground'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie zentriert du ein flexibles Element horizontal in einem Flex-Container?',
    hint: 'Auf dem CONTAINER werden justify-content (Hauptachse) und align-items (Querachse) gesetzt.',
    answers: [
      'display: flex; justify-content: center;',
      'display: flex; align-items: center; allein reicht immer',
      'text-align: middle; auf dem Kind-Element',
      'flex: center; auf dem Kind-Element',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welche Aussage zur Spezifität (Specificity) in CSS ist korrekt?',
    hint: 'ID schlägt Klasse, Klasse schlägt Element. Bei gleicher Spezifität gewinnt die später im Code stehende Regel.',
    answers: [
      'Ein Element-Selektor wie p ist stärker als eine Klasse wie .warnung',
      'Ein ID-Selektor wie #kopf ist stärker als eine Klasse wie .kopf',
      'Alle Selektoren haben exakt dieselbe Stärke, die Reihenfolge ist egal',
      'Inline-Styles haben die geringste Priorität',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt display: none; auf einem Element?',
    hint: '„none“ = komplett aus dem Layout entfernt – im Gegensatz zu visibility: hidden, wo der Platz erhalten bleibt.',
    answers: [
      'Das Element ist unsichtbar, belegt aber weiterhin Platz',
      'Das Element blinkt, bis es angeklickt wird',
      'Das Element wird komplett ausgeblendet und nimmt keinen Platz im Layout ein',
      'Das Element wird halbtransparent dargestellt',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wozu dienen Media Queries wie @media (max-width: 600px) { ... }?',
    hint: 'Sie machen Seiten „responsive“: Styles gelten nur unter bestimmten Bedingungen wie einer maximalen Bildschirmbreite.',
    answers: [
      'Sie spielen Videos nur auf großen Bildschirmen ab',
      'Sie wenden CSS-Regeln nur an, wenn bestimmte Geräte-Eigenschaften (z. B. Bildschirmbreite) erfüllt sind',
      'Sie beschleunigen das Laden von Bildern auf Mobilgeräten',
      'Sie blockieren Werbung auf kleinen Displays',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche CSS-Eigenschaft sorgt für abgerundete Ecken einer Box?',
    hint: 'Der Name bedeutet „Rand-Radius“ – z. B. border-radius: 8px; für sanft gerundete Ecken.',
    answers: ['corner-round', 'box-curve', 'border-radius', 'edge-smooth'],
    correct_index: 2,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'CSS-Grundlagen')
if (existing) {
  console.log(`Quiz "CSS-Grundlagen" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'CSS-Grundlagen',
      description: 'Selektoren, Box-Modell, Flexbox & Responsive Design – die Basis',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "CSS-Grundlagen" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
