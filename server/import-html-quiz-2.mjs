/**
 * Einmal-Import: Quiz "HTML II" (10 Fragen, Hinweise als Denkanstöße).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-html-quiz-2.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche primäre semantische Funktion erfüllt das <main>-Element in einem HTML5-Dokument?',
    hint: 'Überlege, welche Teile einer Website auf jeder Unterseite gleich bleiben (z. B. Header, Footer, Sidebar) und was genau dieses Element davon abgrenzen soll.',
    answers: [
      'Es umschließt alle Navigationsleisten und das Logo der Webseite.',
      'Es kennzeichnet den zentralen, themenspezifischen Inhalt des Dokuments, der sich von anderen Seiten unterscheidet.',
      'Es fungiert als technischer Wrapper, um alle CSS-Klassen zentral auf den Body zu vererben.',
      'Es dient der Gruppierung von Impressum, Datenschutz und Kontaktinformationen.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welches <meta>-Tag ist zwingend erforderlich, damit eine Webseite auf mobilen Endgeräten korrekt skaliert und nicht im verkleinerten Desktop-Modus dargestellt wird?',
    hint: 'Achte auf den englischen Fachbegriff für den sichtbaren Anzeigebereich eines Browserfensters auf mobilen Displays.',
    answers: [
      '<meta name="robots" content="index, follow">',
      '<meta http-equiv="X-UA-Compatible" content="IE=edge">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '<meta name="screen-size" content="responsive">',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Überschriften-Hierarchie entspricht den Best Practices für Barrierefreiheit und Suchmaschinenoptimierung (SEO)?',
    hint: 'Denke an das Inhaltsverzeichnis eines Fachbuchs: Welcher Aufbau hilft Screenreadern und Lesern, die Gliederung der Themen logisch nachzuvollziehen?',
    answers: [
      'Mehrere <h1>-Tags pro logischem Textabsatz ohne weitere Unterebenen.',
      'Eine logisch verschachtelte Struktur (h1 gefolgt von h2, h3 etc.) ohne das Überspringen von Hierarchieebenen.',
      'Die Wahl der Tags rein nach visueller Größe (z. B. <h4> wählen, wenn die Überschrift klein wirken soll).',
      'Überschriften durchnummerieren nach dem Schema: <h1-1>, <h1-2>, <h2-1>.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welcher Unterschied besteht zwischen einer geordneten Liste (<ol>) und einer ungeordneten Liste (<ul>)?',
    hint: 'Frage dich, was passiert, wenn du die Punkte eines Kochrezepts vertauschst im Vergleich zu einer Aufzählung deiner Lieblingsfarben.',
    answers: [
      '<ol> ordnet die Listenelemente alphabetisch anhand des Textinhalts automatisch um.',
      'Bei <ol> ist die Reihenfolge der Elemente für den Sinn des Inhalts entscheidend (z. B. Arbeitsschritte), bei <ul> beliebig.',
      '<ul> darf nur Text enthalten, während <ol> auch Hyperlinks umschließen darf.',
      '<ol> darf ausschließlich numerische Werte enthalten.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wann sollte aus semantischer Sicht ein <button>-Element anstelle eines Hyperlinks (<a>) verwendet werden?',
    hint: 'Trenne die Navigation (Wohin führt der Klick?) von Funktionalität und Zustandsänderungen (Was passiert auf der aktuellen Seite?).',
    answers: [
      'Wenn das Element mit CSS wie eine rechteckige Schaltfläche gestylt werden soll.',
      'Wenn das Anklicken eine client- oder serverseitige Aktion auslöst, anstatt zu einer neuen URL bzw. Dokumentposition zu navigieren.',
      'Ausschließlich dann, wenn der Klick ein JavaScript-Prompt-Fenster öffnet.',
      'Hyperlinks sind veraltet; moderne Web-Apps dürfen nur noch <button> nutzen.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie wird ein Dropdown-Auswahlmenü in einem HTML-Formular semantisch korrekt zusammengesetzt?',
    hint: 'Suche nach dem Elementnamen, der das englische Wort für „auswählen“ nutzt und dessen Optionen als Kind-Elemente kapselt.',
    answers: [
      '<dropdown><item>...</item></dropdown>',
      '<menu><option>...</option></menu>',
      '<select><option>...</option></select>',
      '<input type="dropdown" values="...">',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Auswirkung hat die Verwendung eines reinen <div>-Elements anstelle eines semantischen Elements wie <header> oder <nav>?',
    hint: 'Erinnere dich an die Definition von „Semantik“ – welche Bedeutung hat ein bloßes „Division“-Tag für unterstützende Technologien?',
    answers: [
      'Der Browser verweigert das Rendering und wirft einen DOM-Validierungsfehler.',
      'Es transportiert keinerlei inhaltliche Bedeutung für Screenreader oder Parser und dient rein als generischer Container.',
      'Es erzwingt zwingend serverseitiges Caching.',
      'Suchmaschinen schließen die Webseite vollständig aus dem Index aus.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welcher Unterschied besteht in HTML5 zwischen dem <em>-Element und dem <i>-Element?',
    hint: 'Überlege, welches Kürzel für sprachliche „Emphasis“ (Betonung) steht und was die HTML5-Spezifikation bei rein stilistischer Abgrenzung vorsieht.',
    answers: [
      '<i> ist für Zitate gedacht, <em> für Programmcode.',
      '<em> drückt eine betonte Sprechweise (emphatische Betonung) aus, während <i> Text in einem abweichenden Tonfall/Stil (z. B. Fachbegriff, Taxonomie) darstellt.',
      '<em> ist ein Block-Element, <i> ist ein Inline-Element.',
      'Es gibt keinen Bedeutungsunterschied; <em> existiert nur zur Rückwärtskompatibilität.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Kind-Elemente sind die semantisch korrekten direkten Bestandteile einer Definitions-/Beschreibungsliste (<dl>)?',
    hint: 'Suche nach der Abkürzung für „Definition Term“ und „Definition Description“.',
    answers: [
      '<li> und <ld>',
      '<dt> (Terminus/Begriff) und <dd> (Definition/Beschreibung)',
      '<dh> (Data Header) und <db> (Data Body)',
      '<key> und <val>',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Warum sollte die Standard-Zeichenkodierung utf-8 im <head> als eine der allerersten Deklarationen stehen?',
    hint: 'Berücksichtige die Leserichtung des Parsers (von oben nach unten): Wann muss die Information vorliegen, wie Umlaute oder Sonderzeichen im Quelltext zu interpretieren sind?',
    answers: [
      'Um sicherzustellen, dass externe JavaScript-Dateien automatisch asynchron geladen werden.',
      'Damit der Browser den Zeichensatz kennt, bevor er zeichenbasierte Metadaten (wie <title>) oder Text parst.',
      'Weil HTML5 das Dokument ohne diese Angabe an erster Stelle als ungültig ablehnt.',
      'Um dem Webserver mitzuteilen, welche Komprimierungsmethode (GZIP/Brotli) gewählt werden muss.',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'HTML II')
if (existing) {
  console.log(`Quiz "HTML II" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    { title: 'HTML II', description: 'Semantik, Formulare und Best Practices – zweite Runde', questions },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "HTML II" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
