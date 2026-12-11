/**
 * Einmal-Import: Quiz "Responsive Design" (10 Fragen: Mobile-First, Media Queries,
 * relative Einheiten, fluides Layout, Responsive Images).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-responsive-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was bedeutet der „Mobile-First“-Ansatz in CSS?',
    hint: 'Zuerst für den kleinsten Bildschirm gestalten – dann mit min-width-Media-Queries für größere Geräte erweitern.',
    answers: [
      'Man schreibt zuerst die Desktop-Ansicht und blendet Elemente für Handys aus',
      'Apps müssen zuerst im App Store erscheinen',
      'Man gestaltet zuerst für kleine Bildschirme und erweitert mit min-width-Queries für größere',
      'Handys bekommen ein eigenes zusätzliches Stylesheet mit !important',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Media-Query ist syntaktisch korrekt?',
    hint: 'Sie beginnt mit @media, nennt optional das Medium (screen) und die Bedingung in runden Klammern mit einem „and“ verbunden.',
    answers: [
      '@media screen and (min-width: 768px) { ... }',
      '(min-width: 768px) @media screen { ... }',
      '@query screen min-width=768 { ... }',
      '<media screen min-width="768px"> { ... }',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Für welche Bildschirme gilt die Regel @media (max-width: 600px) { ... }?',
    hint: '„max-width“ = maximal 600 Pixel: Die Regel gilt also für alles BIS 600 px – also schmale Geräte.',
    answers: [
      'Nur für Bildschirme, die schmaler oder genau 600 px sind',
      'Nur für Bildschirme ab 600 px aufwärts',
      'Für alle Bildschirme, unabhängig von der Breite',
      'Nur für Drucker',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie breit ist ein Element mit width: 50vw?',
    hint: 'vw = viewport width – 1vw entspricht 1 % der Breite des sichtbaren Browserfensters.',
    answers: [
      'Die halbe Breite des Elternelements',
      'Exakt 50 Pixel',
      'Die halbe Breite des sichtbaren Browserfensters (Viewports)',
      '50 % der Bildschirmhöhe',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was macht font-size: clamp(1rem, 2.5vw, 2rem);?',
    hint: 'clamp = „klemmen“: Der Wert bleibt zwischen Minimum (1rem) und Maximum (2rem) und folgt dazwischen dem Viewport.',
    answers: [
      'Sie ist immer exakt 2,5vw groß',
      'Sie wächst/fließt mit der Viewport-Breite, bleibt aber zwischen 1rem (Minimum) und 2rem (Maximum)',
      'Sie legt die Schriftgröße fest und sperrt die Seite gegen Änderungen',
      'Sie blendet Text unter 2rem aus',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Warum setzt man bei Bildern häufig img { max-width: 100%; }?',
    hint: 'Damit Bilder nie breiter werden als ihr Container – sie verkleinern sich mit und „laufen“ nicht über den Rand.',
    answers: [
      'Damit Bilder immer das ganze Fenster füllen',
      'Damit Bilder niemals breiter als ihr umgebender Container werden und nicht überlaufen',
      'Damit Bilder mit 100 % Deckkraft angezeigt werden',
      'Damit die Bilder schneller laden',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wozu dient das srcset-Attribut beim <img>-Element?',
    hint: 'Der Browser wählt selbst die passende Datei – kleine Dateien für kleine Handys, scharfe große Bilder für große Displays.',
    answers: [
      'Der Browser kann je nach Bildschirmbreite und Pixeldichte automatisch die passende Bildgröße auswählen',
      'Es blendet Bilder bei langsamer Verbindung automatisch aus',
      'Es beschneidet Bilder automatisch auf Quadrat',
      'Es ersetzt alt-Texte durch Bilder',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen der Einheit rem und em?',
    hint: 'r wie root: rem bezieht sich IMMER auf die Schriftgröße des html-Elements, em auf die des Elternelements.',
    answers: [
      'rem funktioniert nur in Media Queries, em nur im Text',
      'em bezieht sich immer auf die Schriftgröße des html-Elements, rem auf die des Elternelements',
      'rem bezieht sich auf die Schriftgröße des html-Elements, em auf die des Elternelements',
      'Beide sind gleich – rem ist nur der alte Name',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Eigenschaft sorgt dafür, dass Flex-Elemente bei Platzmangel in eine neue Zeile umbrechen?',
    hint: '„wrap“ = umbrechen/wickeln – gesetzt auf dem Flex-Container, damit Kinder mehrzeilig werden statt zu schrumpfen.',
    answers: [
      'flex-flow: row nowrap;',
      'flex-wrap: wrap;',
      'overflow: flex;',
      'break: auto;',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was können CSS Container Queries (@container), die Media Queries erweitern?',
    hint: 'Statt „Wie breit ist das FENSTER?“ fragt man „Wie breit ist mein CONTAINER?“ – Komponenten reagieren auf ihren eigenen Platz.',
    answers: [
      'Sie laden Styles nur aus Containern im Rechenzentrum',
      'Sie gelten nur für <div>-Container mit ID',
      'Sie verschlüsseln Container-Inhalte',
      'Sie wenden Styles an, je nach Größe des umgebenden Containers statt des gesamten Viewports',
    ],
    correct_index: 3,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Responsive Design')
if (existing) {
  console.log(`Quiz "Responsive Design" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Responsive Design',
      description: 'Mobile-First, Media Queries, Einheiten (vw/vh/rem/clamp) & fluides Layout',
      category: 'Webentwicklung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Responsive Design" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
