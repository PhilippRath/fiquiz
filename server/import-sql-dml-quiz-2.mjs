/**
 * Einmal-Import: Quiz "SQL-DML II" (10 fortgeschrittene Fragen: GROUP BY/HAVING,
 * Aggregate, Subqueries, NULL-Falle, BETWEEN, IN, LEFT JOIN, LIMIT). Code-Mode.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-sql-dml-quiz-2.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was liefert diese Abfrage?',
    code: 'SELECT ort, COUNT(*)\nFROM kunde\nGROUP BY ort',
    hint: 'GROUP BY bildet Gruppen je Stadt; COUNT(*) zählt die Zeilen pro Gruppe – also: wie viele Kunden wohnen in jeder Stadt.',
    answers: [
      'Die Gesamtzahl aller Kunden',
      'Je Stadt die Anzahl der Kunden',
      'Nur die Städte mit genau einem Kunden',
      'Die Zeilen alphabetisch sortiert nach ort',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Warum steht hier HAVING statt WHERE?',
    code: 'SELECT ort, COUNT(*)\nFROM kunde\nGROUP BY ort\nHAVING COUNT(*) > 2',
    hint: 'WHERE filtert einzelne Zeilen VOR der Gruppierung; HAVING filtert ganze Gruppen NACH der Aggregation – COUNT(*) ist deshalb nur in HAVING möglich.',
    answers: [
      'Beide sind identisch, HAVING ist nur ein Synonym',
      'WHERE kommt nach GROUP BY, HAVING davor',
      'WHERE filtert einzelne Zeilen vor der Gruppierung, HAVING filtert Gruppen nach der Aggregation',
      'HAVING ersetzt ORDER BY bei Aggregatefunktionen',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: "SELECT AVG(preis)\nFROM artikel\nWHERE kategorie = 'Büro'",
    hint: 'AVG ist die Durchschnitts-Funktion; WHERE begrenzt vorher die Zeilen auf die Kategorie Büro.',
    answers: [
      "Den durchschnittlichen Preis aller Artikel der Kategorie 'Büro'",
      'Den höchsten Preis aller Artikel',
      'Die Anzahl der Büro-Artikel',
      'Den Durchschnittspreis über alle Kategorien',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: "SELECT name FROM kunde\nWHERE id IN (\n  SELECT kunde_id FROM bestellung\n  WHERE datum > '2024-01-01'\n)",
    hint: 'Die Subquery liefert alle kunde_id aus Bestellungen nach dem Datum; IN prüft, ob die Kunden-id darin enthalten ist.',
    answers: [
      'Alle Kunden der Tabelle',
      'Nur Kunden ohne Bestellungen',
      'Eine leere Liste – Subqueries sind in IN nicht erlaubt',
      'Alle Kunden, die nach dem 01.01.2024 eine Bestellung haben',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Welche Artikel erscheinen im Ergebnis?',
    code: 'SELECT name, preis FROM artikel\nWHERE preis = (\n  SELECT MAX(preis) FROM artikel\n)',
    hint: 'Die skalare Subquery liefert genau einen Wert: den höchsten Preis. Verglichen wird dagegen jede Zeile – heraus kommen die teuersten Artikel.',
    answers: [
      'Alle Artikel mit überdurchschnittlichem Preis',
      'Den Artikel bzw. die Artikel mit dem höchsten Preis',
      'Den Artikel mit dem niedrigsten Preis',
      'Alle Artikel, sortiert nach Preis',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was gibt diese Abfrage zurück?',
    code: 'SELECT * FROM kunde\nWHERE telefon = NULL',
    hint: 'Falle! NULL ist „unbekannt“ – der Vergleich mit = liefert nie WAHR. Auf NULL prüft man mit IS NULL bzw. IS NOT NULL.',
    answers: [
      'Immer eine leere Ergebnisliste – NULL vergleicht man mit IS NULL',
      'Alle Kunden ohne Telefonnummer',
      'Einen Syntaxfehler',
      "Alle Kunden, in denen der Text 'NULL' steht",
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welche Artikel liefert diese Abfrage?',
    code: 'SELECT * FROM artikel\nWHERE preis BETWEEN 10 AND 20',
    hint: 'BETWEEN schließt beide Grenzen ein: alle Artikel mit Preis von 10 bis 20 (inklusive 10 und 20).',
    answers: [
      'Nur Artikel mit Preis genau 10 oder 20',
      'Artikel mit Preis unter 10 und über 20',
      'Artikel mit Preis von 10 bis 20 – beide Grenzen eingeschlossen',
      'Artikel mit Preis zwischen 10 und 20, Grenzen ausgeschlossen',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Kunden liefert diese Abfrage?',
    code: "SELECT * FROM kunde\nWHERE ort IN ('Berlin', 'Hamburg')",
    hint: 'IN prüft, ob der Wert in der Liste vorkommt – hier: alle Kunden aus Berlin oder Hamburg (ODER-Verknüpfung).',
    answers: [
      'Nur Kunden, die in beiden Städten gemeldet sind',
      'Alle Kunden aus Berlin oder Hamburg',
      "Nur den Kunden mit ort = 'Berlin, Hamburg'",
      'Alle Städte außer Berlin und Hamburg',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zum INNER JOIN?',
    code: 'SELECT k.name, b.id\nFROM kunde k\nLEFT JOIN bestellung b ON k.id = b.kunde_id',
    hint: 'LEFT JOIN behält alle Zeilen der linken Tabelle: Kunden ohne Bestellung erscheinen ebenfalls – ihre Bestellungs-Spalten sind dann NULL.',
    answers: [
      'Er liefert nur Kunden mit mindestens einer Bestellung',
      'Er liefert nur Bestellungen ohne Kundendaten',
      'Das Ergebnis wird automatisch nach name sortiert',
      'Auch Kunden ohne Bestellung erscheinen – die Bestellungs-Spalten sind dann NULL',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was liefert diese Abfrage?',
    code: 'SELECT * FROM artikel\nORDER BY preis DESC\nLIMIT 3',
    hint: 'Erst wird absteigend nach Preis sortiert, dann schneidet LIMIT 3 die ersten drei Zeilen ab – die drei teuersten Artikel.',
    answers: [
      'Die drei teuersten Artikel',
      'Die drei billigsten Artikel',
      'Die Artikel mit den ids 1 bis 3',
      'Einen Fehler – LIMIT braucht zusätzlich TOP',
    ],
    correct_index: 0,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'SQL-DML II')
if (existing) {
  console.log(`Quiz "SQL-DML II" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'SQL-DML II',
      description: 'Fortgeschritten: GROUP BY & HAVING, Subqueries, NULL, LEFT JOIN, BETWEEN/IN/LIMIT',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "SQL-DML II" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
