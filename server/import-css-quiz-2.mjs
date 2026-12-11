/**
 * Einmal-Import: Quiz "CSS II" (10 Fragen: Kommentare, Inline-Styles, Pseudo-Klassen,
 * Einheiten, !important, Positionierung, Stapelung).
 * Andere Themen als "CSS-Grundlagen" – existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-css-quiz-2.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Wie schreibt man einen Kommentar in CSS?',
    hint: 'CSS kennt genau eine Kommentarform – Schrägstrich-Sternchen. HTML-Kommentare <!-- --> funktionieren in CSS nicht.',
    answers: [
      '// Das ist ein Kommentar',
      '<!-- Das ist ein Kommentar -->',
      '# Das ist ein Kommentar',
      '/* Das ist ein Kommentar */',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Wie weist man einem einzelnen HTML-Element direkt (inline) einen Stil zu?',
    hint: 'Direkt im HTML-Tag über das globale style-Attribut – hat die höchste Spezifität (außer !important).',
    answers: [
      '<p style="color: red;">Text</p>',
      '<p css="color: red;">Text</p>',
      '<p style-file="red">Text</p>',
      '<style p { color: red; }></style>',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welcher Selektor spricht das Element mit der ID "kopf" an?',
    hint: 'Die Raute/Hecteken steht für eine ID – diese darf pro Seite nur einmal vorkommen.',
    answers: [
      '.kopf',
      '*kopf',
      '#kopf',
      '@kopf',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen padding und margin?',
    hint: 'padding liegt INNEN (zwischen Inhalt und Rahmen), margin AUSSSEN (Abstand zu Nachbarn).',
    answers: [
      'padding ist der Abstand nach außen, margin der Abstand innerhalb der Box',
      'padding ist der Innenabstand (Inhalt ↔ Rahmen), margin der Außenabstand zur Umgebung',
      'Beide machen exakt dasselbe',
      'margin funktioniert nur bei Text, padding nur bei Bildern',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt die Pseudo-Klasse a:hover { color: red; }?',
    hint: '„hover“ = darüber schweben: Die Regel gilt nur, solange die Maus über dem Element steht.',
    answers: [
      'Der Link ist dauerhaft rot',
      'Der Link wird rot, sobald man ihn angeklickt hat',
      'Der Link wird rot, solange man mit der Maus darüber fährt',
      'Der Link kann nicht mehr angeklickt werden',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Eigenschaft macht Schrift fett?',
    hint: '„Gewicht der Schrift“ – Werte von 100 (dünn) bis 900 (extra fett), oder das Schlüsselwort bold.',
    answers: [
      'font-weight: bold;',
      'text-bold: true;',
      'font-style: fat;',
      'weight: 700px;',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was ist der Vorteil der Einheit rem gegenüber px?',
    hint: 'rem bezieht sich auf die Wurzel-Schriftgröße (html) – Nutzer mit größerer Schrift-Einstellung skaliert das Layout gleich mit.',
    answers: [
      'rem skaliert mit der eingestellten Schriftgröße des Nutzers und macht Seiten barrierefreier',
      'rem funktioniert nur im Internet Explorer',
      'rem ist immer exakt 1 Pixel',
      'px wird in modernen Browsern nicht mehr unterstützt',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt der Zusatz !important hinter einem CSS-Wert?',
    hint: 'Er drückt die Regel über alle anderen durch – Notfall-Werkzeug, das man sparsam einsetzt, weil es die Cascading-Logik kaputt macht.',
    answers: [
      'Die Regel wird vor allen anderen Regeln bevorzugt, egal wie die Spezifität ist',
      'Die Regel wird nur einmal pro Seite angewendet',
      'Der Browser warnt den Nutzer vor dieser Regel',
      'Die Regel wird nur auf Mobilgeräten aktiv',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Worauf bezieht sich position: absolute; bei einem Element?',
    hint: 'Absolut positioniert sich zum nächsten Vorfahren mit position: relative/absolute/fixed – fehlt der, zum Seitenrand.',
    answers: [
      'Zum nächsten positionierten Vorfahrenelement (sonst zum Seitenanfang)',
      'Immer zum übergeordneten Element, egal wie es positioniert ist',
      'Zur Mauszeiger-Position',
      'Zum Bildschirmrand, und es scrollt immer mit',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wozu dient die Eigenschaft z-index?',
    hint: 'Elemente mit höherem z-index liegen „oben auf“ – wie Ebenen übereinander. Wirkt nur bei positionierten Elementen.',
    answers: [
      'Er legt fest, wie stark ein Element abgerundet ist',
      'Er steuert die Reihenfolge überlappender Elemente (wer liegt vorne)',
      'Er zählt die Besucher einer Seite',
      'Er zoomt den Seiteninhalt',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'CSS II')
if (existing) {
  console.log(`Quiz "CSS II" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'CSS II',
      description: 'Kommentare, Inline-Styles, Hover, Einheiten, Positionierung & Stapelung',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "CSS II" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
