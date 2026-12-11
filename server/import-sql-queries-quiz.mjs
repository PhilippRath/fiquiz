/**
 * Einmal-Import: Quiz "SQL-Queries" (10 fortgeschrittene Abfragen: UNION vs. UNION ALL,
 * RIGHT JOIN, EXISTS, COUNT(DISTINCT), CASE, UPPER, mehrstufiges ORDER BY,
 * GROUP BY mit zwei Spalten, EXTRACT, ältere Join-Schreibweise). Code-Mode.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-sql-queries-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was ist der Unterschied zwischen UNION und UNION ALL?',
    code: 'SELECT ort FROM kunde\nUNION\nSELECT ort FROM lieferant',
    hint: 'UNION fasst beide Ergebnismengen zusammen und entfernt Duplikate; UNION ALL behält jede Zeile – auch doppelt. UNION ALL ist deshalb schneller.',
    answers: [
      'UNION ALL entfernt Duplikate, UNION behält alle Zeilen',
      'UNION entfernt Duplikate, UNION ALL liefert alle Zeilen',
      'Beide liefern identische Ergebnisse',
      'UNION verknüpft Spalten nebeneinander statt Zeilen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Zeilen sind im Ergebnis garantiert enthalten?',
    code: 'SELECT k.name, b.id\nFROM bestellung b\nRIGHT JOIN kunde k ON k.id = b.kunde_id',
    hint: 'RIGHT JOIN behält alle Zeilen der rechten Tabelle (kunde): Auch Kunden ohne Bestellung erscheinen – ihre Bestellungs-Spalten sind NULL.',
    answers: [
      'Nur Kunden mit mindestens einer Bestellung',
      'Alle Bestellungen, auch ohne passenden Kunden',
      'Alle Kunden – auch die ohne Bestellung',
      'Nur die Kreuzprodukt-Kombinationen',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was macht EXISTS in dieser Abfrage?',
    code: 'SELECT name FROM kunde k\nWHERE EXISTS (\n  SELECT 1 FROM bestellung b\n  WHERE b.kunde_id = k.id\n)',
    hint: 'EXISTS liefert true, sobald die Subquery mindestens eine Zeile findet – hier: alle Kunden, für die eine Bestellung existiert.',
    answers: [
      'Es liefert true, wenn die Subquery mindestens eine Zeile findet – hier: Kunden mit Bestellung',
      'Es prüft, ob die Tabelle bestellung existiert',
      'Es nimmt Werte aus bestellung mit ins Ergebnis',
      'Es zählt die Bestellungen je Kunde',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: 'SELECT COUNT(DISTINCT ort) FROM kunde',
    hint: 'COUNT(spalte) zählt Zeilen, COUNT(DISTINCT spalte) zählt verschiedene Werte – jede Stadt zählt nur einmal.',
    answers: [
      'Die Anzahl aller Kunden',
      "Die Anzahl der Zeilen mit ort = 'DISTINCT'",
      'Die Anzahl der leeren Städte',
      'Die Anzahl verschiedener Städte – Dubletten zählen nur einmal',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was steht in der Spalte einordnung?',
    code: "SELECT name,\n  CASE WHEN preis > 100 THEN 'teuer'\n       ELSE 'ok'\n  END AS einordnung\nFROM artikel",
    hint: 'CASE wertet Bedingungen zeilenweise aus: Bei Preis über 100 steht „teuer“ in der Ausgabespalte, sonst „ok“. Die Daten selbst bleiben unverändert.',
    answers: [
      'Der Originalpreis plus Hinweistext',
      "'teuer' bei Preis über 100, sonst 'ok'",
      'Die Zahl 100 oder 0',
      "Immer 'ok', weil CASE nur Zahlen vergleicht",
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt UPPER(name)?',
    code: 'SELECT UPPER(name) FROM kunde',
    hint: 'UPPER ist eine Ausgabefunktion: Der Wert wird nur im Ergebnis in Großbuchstaben umgewandelt – in der Tabelle ändert sich nichts. Gegenstück: LOWER.',
    answers: [
      'Die Namen werden dauerhaft in der Tabelle großgeschrieben',
      'Namen mit Sonderzeichen werden gefiltert',
      'Die Namen werden nur in der Ausgabe in Großbuchstaben umgewandelt',
      'Es wird nach Großbuchstaben sortiert',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wie ist das Ergebnis sortiert?',
    code: 'SELECT * FROM kunde\nORDER BY ort ASC, name DESC',
    hint: 'Bei mehreren ORDER-BY-Spalten gilt die Reihenfolge von links nach rechts: erst ort aufsteigend, innerhalb gleicher Städte name absteigend.',
    answers: [
      'Erst nach ort aufsteigend, innerhalb gleicher ort absteigend nach name',
      'Nur nach ort – die zweite Spalte wird ignoriert',
      'Erst nach name absteigend, dann nach ort',
      'Sortierung mit zwei Spalten ist nicht möglich',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: 'SELECT kategorie, ort, COUNT(*)\nFROM artikel\nGROUP BY kategorie, ort',
    hint: 'GROUP BY darf mehrere Spalten haben: Je Kombination aus Kategorie und Ort entsteht eine Gruppe mit eigener Zählung.',
    answers: [
      'Die Gesamtzahl aller Artikel',
      'Die Anzahl je Kategorie über alle Orte hinweg',
      'Einen Fehler – GROUP BY erlaubt nur eine Spalte',
      'Je Kombination aus Kategorie und Ort die Anzahl der Artikel',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Welche Bestellungen liefert die Abfrage? (EXTRACT ist SQL-Standard)',
    code: 'SELECT * FROM bestellung\nWHERE EXTRACT(YEAR FROM datum) = 2024',
    hint: 'EXTRACT(YEAR FROM datum) zieht aus dem Datum die Jahreszahl heraus – gefiltert werden alle Bestellungen aus dem Jahr 2024.',
    answers: [
      'Die ersten 2024 Zeilen',
      'Alle Bestellungen aus dem Jahr 2024',
      'Bestellungen genau am 01.01.2024',
      'Bestellungen, deren id größer als 2024 ist',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welchem modernen JOIN entspricht diese ältere Schreibweise?',
    code: 'SELECT k.name, b.datum\nFROM kunde k, bestellung b\nWHERE k.id = b.kunde_id',
    hint: 'Die alte Komma-Schreibweise mit Join-Bedingung im WHERE entspricht einem INNER JOIN … ON – funktional gleichwertig, heute unüblich.',
    answers: [
      'Einem CROSS JOIN ohne Bedingung',
      'Einem LEFT JOIN mit zusätzlicher WHERE-Bedingung',
      'Einem INNER JOIN mit der Bedingung k.id = b.kunde_id',
      'Einem UNION der beiden Tabellen',
    ],
    correct_index: 2,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'SQL-Queries')
if (existing) {
  console.log(`Quiz "SQL-Queries" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'SQL-Queries',
      description: 'UNION, RIGHT JOIN, EXISTS, CASE, Zeichenfunktionen, mehrstufig sortieren & gruppieren',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "SQL-Queries" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
