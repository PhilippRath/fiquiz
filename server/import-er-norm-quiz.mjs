/**
 * Einmal-Import: Quiz "ER-Modell & Normalisierung" (10 Fragen: Entitäten, Attribute,
 * Kardinalitäten, m:n-Auflösung, Normalformen 1NF–3NF, Anomalie-Arten).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-er-norm-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was ist eine Entität im ER-Modell?',
    hint: 'Eine Entität ist ein Objekt der realen Welt, über das Daten gespeichert werden (z. B. Kunde, Bestellung) – im relationalen Modell wird daraus eine Tabelle.',
    answers: [
      'Eine Grafikdatei des Datenbankdesigns',
      'Ein Objekt der realen Welt, über das Daten gespeichert werden, z. B. Kunde',
      'Eine einzelne Tabellenspalte',
      'Eine Abfrage über mehrere Tabellen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Aufgabe hat ein Schlüsselattribut (Schlüsselkandidat) im ER-Modell?',
    hint: 'Der Schlüssel identifiziert jede einzelne Entitätsausprägung eindeutig – z. B. die Kundennummer, die es nur einmal gibt.',
    answers: [
      'Er verschlüsselt die Entität',
      'Er sortiert die Attribute',
      'Er identifiziert jede Entitätsinstanz eindeutig',
      'Er verbindet zwei Entitäten miteinander',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Ein Kunde kann mehrere Bestellungen auslösen, jede Bestellung gehört zu genau einem Kunden. Welche Kardinalität hat die Beziehung?',
    hint: 'Ein Kunde → viele Bestellungen (n), eine Bestellung → genau ein Kunde (1): Das ist eine 1:n-Beziehung.',
    answers: ['1:n', '1:1', 'n:m', 'Kardinalität ist hier nicht angegebbar'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Schüler belegen Kurse: Jeder Schüler besucht mehrere Kurse, jeder Kurs mehrere Schüler. Wie setzt man das relational um?',
    hint: 'n:m-Beziehungen löst man relational immer über eine Zwischentabelle (Verbindungstabelle) auf, die zwei Fremdschlüssel enthält.',
    answers: [
      'Eine Spalte „Kurs“ in der Schülertabelle',
      'Beide Tabellen bekommen dieselbe id-Spalte',
      'Das lässt sich relational nicht abbilden',
      'Eine Zwischentabelle mit beiden Fremdschlüsseln, z. B. belegung(schüler_id, kurs_id)',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen ER-Modell und relationalem Modell?',
    hint: 'ER-Modell = konzeptioneller Entwurf (Planung, Entitäten + Beziehungen). Relationales Modell = die technische Umsetzung als Tabellen mit Schlüsseln.',
    answers: [
      'Beide beschreiben dieselben Tabellen',
      'ER-Modell = konzeptioneller Entwurf, relationales Modell = Umsetzung als Tabellen',
      'ER-Modelle werden nur für NoSQL-Datenbanken verwendet',
      'Das relationale Modell entsteht vor dem ER-Modell',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was verlangt die 1. Normalform (1NF)?',
    hint: '1NF: Alle Attributwerte sind atomar – keine Listen, keine Mehrfachfelder, keine Wiederholungsgruppen in einer Spalte.',
    answers: [
      'Alle Attributwerte sind atomar – keine Listen oder Mehrfachfelder',
      'Jede Tabelle braucht mindestens einen Fremdschlüssel',
      'Alle Attribute hängen vom vollen Primärschlüssel ab',
      'Es gibt keine transitiven Abhängigkeiten',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Primärschlüssel = (BestellNr, ArtikelNr). Die Spalte ArtikelName hängt aber nur von ArtikelNr ab. Welche Normalform ist verletzt?',
    hint: '2NF verlangt volle funktionale Abhängigkeit: Kein Nichtschlüsselattribut darf nur von einem Teil eines zusammengesetzten Primärschlüssels abhängen.',
    answers: [
      'Die 3. Normalform',
      'Keine – das ist zulässig',
      'Die 2. Normalform – Teilabhängigkeit vom zusammengesetzten Schlüssel',
      'Die 1. Normalform – der Wert ist nicht atomar',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Tabelle kunde(id, plz, ort): ort hängt nicht von id, sondern von plz ab. Was liegt vor?',
    hint: 'Transitive Abhängigkeit: id → plz → ort. Ein Nichtschlüsselattribut hängt über ein anderes vom Primärschlüssel ab – verletzt die 3NF.',
    answers: [
      'Eine Teilabhängigkeit – verletzt die 2NF',
      'Eine rekursive Beziehung',
      'Einen Fremdschlüssel auf die Tabelle plz',
      'Eine transitive Abhängigkeit – verletzt die 3NF',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Welches ist das Hauptziel der Normalisierung?',
    hint: 'Normalisierung entfernt Redundanzen – jede Information steht nur einmal. Dadurch entstehen keine Widersprüche und keine Einfüge-, Änderungs- oder Löschanomalien.',
    answers: [
      'Schnellere Lesezugriffe durch weniger Tabellen',
      'Redundanzen vermeiden und Anomalien (Einfüge-, Änderungs-, Löschanomalien) verhindern',
      'Mehr Speicherplatz nutzen',
      'SQL-Abfragen kürzer schreiben',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Beim Löschen der letzten Bestellung eines Kunden verschwindet versehentlich auch seine Adresse aus der Datenbank. Wie nennt man das?',
    hint: 'Löschanomalie: Durch das Löschen eines Datensatzes gehen unbeteiligte Informationen verloren – typische Folge mangelnder Normalisierung.',
    answers: [
      'Eine Löschanomalie',
      'Eine Einfügeanomalie',
      'Eine Änderungsanomalie',
      'Ein Kaskadieren',
    ],
    correct_index: 0,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'ER-Modell & Normalisierung')
if (existing) {
  console.log(`Quiz "ER-Modell & Normalisierung" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'ER-Modell & Normalisierung',
      description: 'Entitäten, Beziehungen & Kardinalitäten, Normalformen 1NF–3NF, Anomalien',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "ER-Modell & Normalisierung" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
