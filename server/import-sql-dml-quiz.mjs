/**
 * Einmal-Import: Quiz "SQL-DML" (10 Fragen zu INSERT/UPDATE/DELETE/SELECT,
 * WHERE, ORDER BY, DISTINCT, COUNT, JOIN, LIKE). SQL-Snippets im Code-Mode.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-sql-dml-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche Befehlsgruppe gehört zur Data Manipulation Language (DML)?',
    hint: 'DML manipuliert Daten: INSERT, UPDATE, DELETE. CREATE/ALTER/DROP sind DDL (Struktur), SELECT ist DQL (Abfrage).',
    answers: ['CREATE, ALTER, DROP', 'INSERT, UPDATE, DELETE', 'GRANT, REVOKE', 'COMMIT, ROLLBACK'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was macht dieser Befehl?',
    code: "INSERT INTO kunde (name, ort)\nVALUES ('Müller', 'Berlin')",
    hint: 'INSERT fügt eine neue Zeile ein: In die Spalten name und ort werden die angegebenen Werte geschrieben – alle anderen Spalten bleiben leer (NULL bzw. DEFAULT).',
    answers: [
      'Er aktualisiert bestehende Zeilen in kunde',
      'Er legt die Tabelle kunde neu an',
      'Er fügt eine neue Zeile mit name und ort in kunde ein',
      'Er löscht alle Zeilen ohne name',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was passiert bei diesem Befehl?',
    code: "UPDATE kunde SET ort = 'Berlin'",
    hint: 'Achtung, klassische Falle: Ohne WHERE werden ALLE Zeilen geändert. Vor jedem UPDATE ohne WHERE dreimal nachdenken!',
    answers: [
      "Alle Zeilen der Tabelle bekommen ort = 'Berlin'",
      'Nur die erste Zeile wird geändert',
      'Der Befehl bricht mit Fehler ab',
      "Ohne WHERE ändert der Befehl nichts",
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: "SELECT name FROM kunde\nWHERE ort = 'Berlin'",
    hint: 'SELECT wählt die Spalte(n), WHERE filtert die Zeilen: Heraus kommen die Namen aller Kunden mit Wohnort Berlin.',
    answers: [
      'Alle Spalten aller Kunden',
      'Nur Kunden mit dem Namen „Berlin“',
      'Die Tabelle kunde wird nach ort benannt',
      "Die Namen aller Kunden mit ort = 'Berlin'",
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Wie ist das Ergebnis sortiert?',
    code: 'SELECT * FROM kunde\nORDER BY name DESC',
    hint: 'ORDER BY sortiert, DESC = descending = absteigend (Z–A). Ohne DESC/ASC gilt standardmäßig ASC (aufsteigend).',
    answers: [
      'Aufsteigend nach name (A–Z)',
      'Absteigend nach name (Z–A)',
      'Nach der Spalte id aufsteigend',
      'Nur die Zeile mit dem höchsten name',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was löscht dieser Befehl?',
    code: 'DELETE FROM kunde WHERE id = 5',
    hint: 'DELETE löscht Zeilen, hier nur die mit id = 5. Die Struktur der Tabelle bleibt – anders als bei DROP TABLE.',
    answers: [
      'Nur die Zeile mit id = 5',
      'Die komplette Tabelle kunde inklusive Struktur',
      'Nur die Spalte id',
      'Alle Zeilen der Tabelle',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: 'SELECT COUNT(*) FROM kunde',
    hint: 'COUNT(*) zählt die Zeilen. COUNT(spalte) zählt nur Zeilen, in denen diese Spalte nicht NULL ist.',
    answers: [
      'Die Summe aller id-Werte',
      'Den höchsten Wert der Tabelle',
      'Die Anzahl der Zeilen in kunde',
      'Den Durchschnitt aller Werte',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was verknüpft dieser JOIN?',
    code: 'SELECT k.name, b.datum\nFROM kunde k\nJOIN bestellung b ON k.id = b.kunde_id',
    hint: 'Der JOIN verbindet kunde und bestellung über die Schlüssel-Beziehung k.id = b.kunde_id – pro Bestellung kommt der Name des zugehörigen Kunden.',
    answers: [
      'Nur wenn beide Tabellen gleich viele Zeilen haben',
      'Die Tabellen werden dauerhaft zu einer einzigen gespeichert',
      'Alle Kombinationen beider Tabellen (Kreuzprodukt)',
      'Zeilen beider Tabellen dort, wo k.id = b.kunde_id ist',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt DISTINCT in dieser Abfrage?',
    code: 'SELECT DISTINCT ort FROM kunde',
    hint: 'DISTINCT entfernt Dubletten: Jede Stadt erscheint nur einmal – sortiert wird dadurch aber nicht.',
    answers: [
      'Alle Zeilen in Originalreihenfolge',
      'Jede Stadt nur einmal – Duplikate werden ausgefiltert',
      'Die Zeilen werden alphabetisch sortiert',
      'Nur Städte, die mehrfach vorkommen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Kunden liefert diese Abfrage?',
    code: "SELECT * FROM kunde\nWHERE name LIKE 'M%'",
    hint: "LIKE mit Muster: % = beliebig viele Zeichen. 'M%' = beginnt mit M, '%M' = endet auf M, '%M%' = enthält M.",
    answers: [
      'Alle Kunden, deren Name mit M beginnt',
      'Alle Kunden, deren Name ein M enthält',
      "Nur den Kunden mit dem Namen „M%“",
      'Alle Kunden, deren Name mit M endet',
    ],
    correct_index: 0,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'SQL-DML')
if (existing) {
  console.log(`Quiz "SQL-DML" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'SQL-DML',
      description: 'INSERT, UPDATE, DELETE, SELECT: Daten lesen und ändern – inkl. WHERE-Fallen',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "SQL-DML" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
