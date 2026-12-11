/**
 * Einmal-Import: Quiz "Datenbankarten" (10 Fragen zu Flat-File, hierarchisch,
 * Netzwerk/Graph, objektorientiert, relational und NoSQL: dokumentenorientiert, Key-Value).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-dbarten-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was kennzeichnet eine Flat-File-Datenbank?',
    hint: 'Flat-File: Alle Daten liegen in einer einzigen Datei bzw. Tabelle, z. B. als CSV – ohne Verknüpfungen zu anderen Tabellen. Redundanz ist das typische Problem.',
    answers: [
      'Alle Daten liegen in einer einzigen Tabelle bzw. Datei, z. B. als CSV',
      'Daten liegen in mehreren über Schlüssel verknüpften Tabellen',
      'Daten werden als Baum mit genau einem Elternteil je Knoten gespeichert',
      'Daten werden als Objekte mit Methoden gespeichert',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was kennzeichnet eine relationale Datenbank?',
    hint: 'Relational: Tabellen mit Zeilen und Spalten. Verknüpft werden sie über Primärschlüssel (eindeutige Kennung) und Fremdschlüssel (Verweis). Abfragen laufen mit SQL.',
    answers: [
      'Flexibel strukturierte JSON-Dokumente ohne festes Schema',
      'Tabellen mit Zeilen und Spalten, verknüpft über Primär- und Fremdschlüssel',
      'Ein Schlüssel-Werte-Paar pro Datensatz',
      'Eine feste Baumhierarchie aus Eltern- und Kindknoten',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wozu dient ein Fremdschlüssel (Foreign Key) in einer relationalen Datenbank?',
    hint: 'Der Fremdschlüssel verweist auf den Primärschlüssel einer anderen Tabelle – so entstehen Beziehungen, z. B.Bestellung.kundenNr → Kunde.id.',
    answers: [
      'Er verschlüsselt die Tabelle',
      'Er vergibt eindeutige Namen an Spalten',
      'Er verknüpft eine Tabelle mit dem Primärschlüssel einer anderen Tabelle',
      'Er legt automatisch einen Index über alle Spalten an',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welches Datenmodell ordnet Datensätze in einer Baumstruktur an, in der jeder Kindknoten genau einen Elternknoten hat?',
    hint: 'Hierarchisch = Baum: Ein Wurzelknoten, darunter Kinder mit je genau einem Elternteil – wie ein Dateisystem oder LDAP-Verzeichnis.',
    answers: ['Netzwerkmodell', 'Relationales Modell', 'Key-Value-Modell', 'Hierarchisches Modell'],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was unterscheidet das Netzwerkdatenmodell vom hierarchischen Modell?',
    hint: 'Im Netzwerkmodell darf ein Datensatz über mehrere Verbindungen mehreren „Eltern“ zugeordnet sein – im hierarchischen Modell ist genau ein Elternteil Pflicht.',
    answers: [
      'Ein Datensatz kann über mehrere Verbindungen mehreren „Eltern“ zugeordnet sein',
      'Es erlaubt nur genau einen Elternteil pro Datensatz',
      'Es speichert Daten ausschließlich als Schlüssel-Werte-Paare',
      'Es legt alle Daten in einer einzigen Datei ab',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Für welche Aufgabe eignet sich eine Graphdatenbank am besten?',
    hint: 'Graphdatenbanken (z. B. Neo4j) speichern Knoten und Kanten – ideal für stark vernetzte Daten: soziale Netzwerke, Empfehlungen, Routen.',
    answers: [
      'Einfache Schlüssel-Werte-Paare im Cache',
      'CSV-Export einer monatlichen Abrechnung',
      'Stark vernetzte Daten mit vielen Beziehungen, z. B. soziale Netzwerke',
      'Reine Konfigurationslisten ohne Beziehungen',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was kennzeichnet eine objektorientierte Datenbank?',
    hint: 'Objektorientierte DBs speichern Objekte wie in OOP: Attribute + Methoden, Vererbung und Referenzen bleiben erhalten – direkt nutzbar aus objektorientierten Sprachen.',
    answers: [
      'Daten werden als Objekte mit Attributen, Methoden und Vererbung gespeichert',
      'Daten werden ausschließlich als Textzeilen in einer Datei gespeichert',
      'Daten werden als Paare aus eindeutigem Schlüssel und Wert gespeichert',
      'Daten werden in normalisierten Tabellen mit SQL abgelegt',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welche Datenbank ist ein Beispiel für dokumentenorientierte NoSQL-Datenbanken?',
    hint: 'MongoDB speichert JSON-ähnliche Dokumente (BSON) mit flexibler Struktur. Redis = Key-Value, Neo4j = Graph, Access = relationale Desktop-DB.',
    answers: ['Redis', 'Neo4j', 'MongoDB', 'Microsoft Access'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wofür werden Key-Value-Datenbanken wie Redis typischerweise eingesetzt?',
    hint: 'Key-Value: maximal schnelles Lesen/Schreiben einfacher Werte unter einem eindeutigen Schlüssel – perfekt für Cache und Sessions, ohne komplexe Abfragen.',
    answers: [
      'Für komplexe Verknüpfungen vieler Tabellen (Joins)',
      'Für sehr schnelles Speichern einfacher Werte unter eindeutigen Schlüsseln, z. B. Cache und Sitzungen',
      'Für Objekte mit Vererbungshierarchien',
      'Für strenge relationale Integritätsprüfungen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Aussage über NoSQL-Datenbanken ist richtig?',
    hint: 'NoSQL = „not only SQL“: Viele Systeme brauchen kein festes Schema und lassen sich flexibel erweitern – wichtig bei sich schnell ändernden Datenstrukturen.',
    answers: [
      'Sie setzen immer ein starres Tabellenschema voraus',
      'Sie unterstützen grundsätzlich alle SQL-Joins wie relationale Datenbanken',
      'Sie können keine großen Datenmengen verarbeiten',
      'Viele von ihnen kommen ohne festes Schema aus und sind flexibel erweiterbar',
    ],
    correct_index: 3,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Datenbankarten')
if (existing) {
  console.log(`Quiz "Datenbankarten" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Datenbankarten',
      description: 'Flat-File, hierarchisch, Netzwerk/Graph, objektorientiert, relational & NoSQL',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Datenbankarten" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
