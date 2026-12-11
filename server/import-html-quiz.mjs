/**
 * Einmal-Import: Quiz "HTML" (10 Fragen, Erklärungen als Hinweis).
 * Idempotent – existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-html-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche primäre technische Aufgabe hat die Deklaration <!DOCTYPE html> zu Beginn eines Dokuments?',
    hint: 'Der Doctype teilt modernen Browsern mit, dass das Dokument nach aktuellen Webstandards gerendert werden soll, um den veralteten Quirks-Modus zu verhindern.',
    answers: [
      'Sie bindet die Standard-CSS-Regeln des W3C ein.',
      'Sie versetzt den Browser in den Standard-Modus (Standards Mode) statt in den Quirks-Modus.',
      'Sie definiert serverseitig die Programmiersprache für den Parser.',
      'Sie erzwingt die Validierung des Dokuments gegen ein externes XML-Schema.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welches der folgenden HTML-Elemente gehört semantisch zwingend in den <head>-Bereich und darf NICHT im <body> stehen?',
    hint: 'Das <title>-Element ist Metadaten vorbehalten und darf ausschließlich im <head> vorkommen. <header> ist ein Struktur-Element für den <body>; <script> und <style> können theoretisch auch im Body platziert werden.',
    answers: ['<title>', '<header>', '<script>', '<style>'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wann sollte nach HTML5-Spezifikation das <article>-Element anstelle eines <section>-Elements verwendet werden?',
    hint: '<article> repräsentiert eine eigenständige Sinneinheit, die auch isoliert (z. B. via RSS-Feed) Sinn ergibt. <section> fasst hingegen thematisch zusammenhängende Abschnitte eines Dokuments zusammen.',
    answers: [
      'Ausschließlich für redaktionelle Blogbeiträge und Zeitungsartikel.',
      'Wenn der Inhalt styling-technisch von einem Rahmen umgeben werden soll.',
      'Wenn der Inhalt in sich geschlossen, eigenständig verteilbar und unabhängig wiederverwendbar ist (z. B. Forenbeitrag, Widget).',
      'Wenn der Abschnitt zwingend eine Seitenleiste (Sidebar) darstellt.',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welcher Unterschied besteht zwischen den Elementen <b> und <strong> in HTML5?',
    hint: 'In HTML5 ist <b> rein stilistisch (Stylistic Offset), während <strong> eine semantische Bedeutung (Wichtigkeit, Ernsthaftigkeit) transportiert und von Assistenztechnologien hervorgehoben wird.',
    answers: [
      '<b> ist rein typografisch/visuell (fett), während <strong> eine inhaltliche Wichtigkeit/Dringlichkeit ausdrückt.',
      '<strong> wird von Screenreadern ignoriert, <b> wird betont vorgelesen.',
      '<b> ist in HTML5 als veraltet (deprecated) deklariert und darf nicht mehr genutzt werden.',
      'Es gibt keinen Unterschied, beide Elemente sind semantisch und funktional identisch.',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie wird ein <label>-Element semantisch und barrierefrei korrekt mit einem zugehörigen <input>-Feld verknüpft?',
    hint: 'Das for-Attribut referenziert explizit die eindeutige ID des Formularfelds (<label for="email"> und <input id="email">).',
    answers: [
      'Durch denselben Wert im name-Attribut des Inputs und des Labels.',
      'Das for-Attribut des Labels muss dem id-Attribut des Inputs entsprechen.',
      'Über ein data-target-Attribut im Label, das auf den name-Wert verweist.',
      'Eine Verknüpfung entsteht automatisch, wenn beide Elemente innerhalb desselben <div> liegen.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welches Tag repräsentiert Inhalte, die nur indirekt mit dem Hauptinhalt zusammenhängen (z. B. Seitenleisten, Glossare, Verwandte Links)?',
    hint: 'Das <aside>-Element kennzeichnet tangentiale Inhalte, die vom Hauptfluss der Seite abweichen oder ergänzend sind.',
    answers: ['<nav>', '<aside>', '<footer>', '<details>'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche semantische Bedeutung hat das alt-Attribut beim <img>-Element?',
    hint: 'Das alt-Attribut stellt die barrierefreie Textäquivalenz dar. Für reine Tooltips wird das globale title-Attribut verwendet.',
    answers: [
      'Es definiert den Tooltip-Text beim Mouseover (Hover).',
      'Es dient als technischer Fallback-Pfad zu einer alternativen Bild-URL.',
      'Es liefert eine funktionale Textalternative für Screenreader und bei Ladefehlern.',
      'Es steuert die responsive Bildskalierung auf hochauflösenden Displays.',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was ist der semantische Zweck des <th>-Elements innerhalb einer HTML-Tabelle (<table>)?',
    hint: '<th> kennzeichnet Tabellenkopfzellen und unterstützt Attribute wie scope="col" oder scope="row" für semantische Bezüge.',
    answers: [
      'Es erzwingt die horizontale Ausrichtung aller Folgezeilen.',
      'Es markiert eine Kopf- oder Überschriftenzelle (Header Cell) einer Spalte oder Zeile.',
      'Es fasst alle Tabellenzeilen des Tabellenkörpers zusammen.',
      'Es dient ausschließlich der typografischen Zentrierung von Zellinhalten.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Eigenschaft zeichnet ein klassisches Block-Element (z. B. <div>, <p>, <section>) im Gegensatz zu Inline-Elementen (z. B. <span>, <a>) standardmäßig aus?',
    hint: 'Block-Elemente erzeugen im Standard-Flow einen Zeilenumbruch vor und nach sich und dehnen sich auf 100 % der Elternbreite aus.',
    answers: [
      'Es nimmt standardmäßig nur so viel Breite ein, wie sein Inhalt benötigt.',
      'Es kann keine margin- oder padding-Werte in vertikaler Richtung annehmen.',
      'Es beginnt auf einer neuen Zeile und nimmt die volle verfügbare Breite des Elternelements ein.',
      'Es darf im DOM niemals Kind-Elemente enthalten.',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welches ist der semantisch korrekte Weg, um ein Bild zusammen mit einer sichtbaren Bildunterschrift auszuzeichnen?',
    hint: 'Die Kombination aus <figure> und <figcaption> verknüpft eine Medieneinheit semantisch mit ihrer sichtbaren Beschriftung.',
    answers: [
      '<div><img src="..."><p class="caption">...</p></div>',
      '<figure><img src="..."><figcaption>...</figcaption></figure>',
      '<picture><img src="..."><summary>...</summary></picture>',
      '<section><img src="..." title="..."></section>',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'HTML')
if (existing) {
  // Bestehendes Quiz vollständig mit der Liste ersetzen (einheitliche Fragen + Hinweise)
  const result = saveQuiz({ id: existing.id, title: 'HTML', description: 'Semantik, Struktur und Barrierefreiheit in HTML5', questions }, 'import')
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "HTML" (ID ${existing.id}) ersetzt: ${questions.length} Fragen.`)
} else {
  const result = saveQuiz(
    { title: 'HTML', description: 'Semantik, Struktur und Barrierefreiheit in HTML5', questions },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "HTML" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
