/**
 * Einmal-Import: Quiz "SQL-DDL" (10 Fragen zu CREATE/ALTER/DROP, Constraints,
 * Datentypen, DELETE vs. DROP vs. TRUNCATE). SQL-Snippets im Code-Mode.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-sql-ddl-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche Befehlsgruppe gehört zur Data Definition Language (DDL)?',
    hint: 'DDL definiert die Struktur: CREATE, ALTER, DROP. INSERT/UPDATE/DELETE sind DML (Daten), SELECT ist DQL (Abfrage).',
    answers: ['INSERT, UPDATE, DELETE', 'CREATE, ALTER, DROP', 'SELECT, JOIN, GROUP BY', 'COMMIT, ROLLBACK'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche Aussage zur Definition der Spalte id stimmt?',
    code: 'CREATE TABLE kunde (\n  id INT PRIMARY KEY,\n  name VARCHAR(50)\n)',
    hint: 'PRIMARY KEY identifiziert jede Zeile eindeutig: Der Wert darf nicht NULL sein und nicht doppelt vorkommen.',
    answers: [
      'id darf mehrfach vorkommen',
      'id wird automatisch auf 50 Zeichen begrenzt',
      'id identifiziert jede Zeile eindeutig und darf weder NULL noch doppelt sein',
      'id ist ein Fremdschlüssel auf eine andere Tabelle',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt dieser Befehl?',
    code: 'ALTER TABLE kunde ADD email VARCHAR(100)',
    hint: 'ALTER TABLE ändert die Struktur einer bestehenden Tabelle – ADD ergänzt eine neue Spalte, ohne die vorhandenen Daten anzufassen.',
    answers: [
      'Er fügt der Tabelle kunde eine neue Spalte email hinzu',
      'Er fügt eine neue Zeile in die Tabelle kunde ein',
      'Er löscht die Spalte email aus der Tabelle kunde',
      'Er benennt die Tabelle kunde in email um',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welcher Befehl entfernt die Spalte email aus der bestehenden Tabelle kunde?',
    hint: 'Spalten entfernen geht nur über ALTER TABLE … DROP COLUMN. DROP TABLE kunde würde die ganze Tabelle löschen!',
    answers: [
      'DELETE COLUMN email FROM kunde',
      'ALTER TABLE kunde DROP COLUMN email',
      'REMOVE email TABLE kunde',
      'DROP TABLE kunde',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen DELETE FROM kunde und DROP TABLE kunde?',
    hint: 'DELETE (DML) löscht Zeilen, die Struktur bleibt. DROP TABLE (DDL) entfernt die komplette Tabelle inklusive Struktur.',
    answers: [
      'Beide löschen die komplette Tabelle mit Struktur',
      'DELETE löscht die Struktur, DROP nur die Daten',
      'DELETE löscht nur die Zeilen, DROP entfernt Tabelle samt Struktur',
      'DELETE kann nur mit WHERE verwendet werden, DROP immer',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Wirkung hat der FOREIGN KEY auf die Spalte kunde_id?',
    code: 'CREATE TABLE bestellung (\n  id INT PRIMARY KEY,\n  kunde_id INT,\n  FOREIGN KEY (kunde_id) REFERENCES kunde(id)\n)',
    hint: 'Der Fremdschlüssel erzwingt referentielle Integrität: kunde_id darf nur Werte enthalten, die als kunde.id existieren.',
    answers: [
      'Die Spalte darf nur Zahlen unter 100 enthalten',
      'Die Spalte wird automatisch eindeutig',
      'NULL-Werte werden automatisch ersetzt',
      'In kunde_id darf nur eine Kundennummer stehen, die in kunde.id existiert',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was bedeuten diese Spaltendefinitionen?',
    code: "name VARCHAR(50) NOT NULL,\nstatus VARCHAR(20) DEFAULT 'neu'",
    hint: 'NOT NULL = Pflichtfeld (INSERT ohne name wird abgelehnt). DEFAULT = Standardwert, der eingetragen wird, wenn keine Angabe erfolgt.',
    answers: [
      "name ist Pflichtfeld; fehlt status, wird automatisch 'neu' eingetragen",
      "name und status müssen beide den Wert 'neu' enthalten",
      'name darf maximal 50 Zeilen lang sein',
      "status darf nie den Wert 'neu' annehmen",
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Was bedeutet der Datentyp VARCHAR(50)?',
    hint: 'VARCHAR = variable Zeichenkette mit Maximal-Länge. CHAR(50) wäre die feste Länge mit Auffüll- Leerzeichen.',
    answers: [
      'Eine Zahl mit bis zu 50 Stellen',
      'Eine Zeichenkette variabler Länge mit maximal 50 Zeichen',
      'Genau 50 Zeichen – kürzere Werte werden mit Leerzeichen aufgefüllt',
      'Ein Binärfeld fester Größe von 50 Byte',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was bewirkt der Constraint UNIQUE auf einer Spalte?',
    hint: 'UNIQUE verbietet doppelte Werte in der Spalte. Anders als ein PRIMARY KEY kann eine Tabelle mehrere UNIQUE-Spalten haben.',
    answers: [
      'Die Spalte kann nicht gelöscht werden',
      'In der Spalte darf nur NULL stehen',
      'Zwei Zeilen dürfen in dieser Spalte nicht denselben Wert haben',
      'Die Spalte wird automatisch zum Primärschlüssel der Tabelle',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was macht dieser Befehl?',
    code: 'TRUNCATE TABLE kunde',
    hint: 'TRUNCATE leert die Tabelle (alle Zeilen weg, schnell), die Struktur bleibt bestehen – im Gegensatz zu DROP TABLE, das alles löscht.',
    answers: [
      'Er löscht die Tabelle kunde mitsamt ihrer Struktur',
      'Er löscht nur die erste Zeile der Tabelle',
      'Er entfernt alle Fremdschlüssel der Tabelle',
      'Er löscht alle Zeilen – die Tabelle mit ihrer Struktur bleibt bestehen',
    ],
    correct_index: 3,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'SQL-DDL')
if (existing) {
  console.log(`Quiz "SQL-DDL" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'SQL-DDL',
      description: 'CREATE, ALTER, DROP: Tabellen anlegen, ändern, Constraints & Datentypen',
      category: 'Datenbanken',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "SQL-DDL" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
