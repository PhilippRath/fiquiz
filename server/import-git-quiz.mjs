/**
 * Einmal-Import: Quiz "Git-Grundlagen" (5 Fragen: add, commit, status, log, Workflow).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-git-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Was passiert mit einer Datei, wenn du sie mit git add markierst?',
    hint: 'Es gibt den „Staging Area“-Zwischenschritt zwischen Arbeitsordner und Commit – hier entscheidest du, was in den nächsten Commit gehört.',
    answers: [
      'Sie wird sofort an das Remote-Repository (z. B. GitHub) hochgeladen',
      'Sie wird zum Löschen vorgemerkt',
      'Sie landet in der Staging Area und ist damit für den nächsten Commit vorgemerkt',
      'Sie wird unwiederbringlich überschrieben',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Was macht der Befehl git commit -m "Änderung an Feature X"?',
    hint: 'Ein Commit ist ein unveränderlicher Schnappschuss der Staging Area – die -m-Nachricht erklärt, warum es diesen Schnappschuss gibt.',
    answers: [
      'Er speichert den aktuellen Stand der Staging Area als Version mit Beschreibungstext in der lokalen Historie',
      'Er lädt alle Dateien ins Remote-Repository hoch',
      'Er verwirft alle nicht kommittierten Änderungen',
      'Er legt einen neuen Branch an',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Welchen Befehl nutzt du, um zu sehen, welche Dateien geändert, vorgemerkt oder neu (untracked) sind?',
    hint: 'Er zeigt den „Status“ der Arbeitskopie – grün = für den Commit vorgemerkt, rot = noch nicht vorgemerkt.',
    answers: ['git diff', 'git log', 'git status', 'git show'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Wozu dient der Befehl git log?',
    hint: 'Er listet die Commits – newest first – mit Hash, Autor, Datum und Nachricht. Mit q beendet man die Anzeige.',
    answers: [
      'Er zeigt nur den letzten Commit und bricht danach ab',
      'Er zeigt die Commit-Historie des aktuellen Branchs (Hash, Autor, Datum, Nachricht)',
      'Er schreibt die Historie in eine Logdatei auf dem Server',
      'Er listet alle Branches im Repository auf',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'In welcher Reihenfolge bringst du eine neue Änderung von deinem Rechner ins Remote-Repository?',
    hint: 'Zuerst auswählen, dann lokal festhalten, dann hochladen: add → commit → push.',
    answers: [
      'git commit → git add → git push',
      'git push → git add → git commit',
      'git add → git commit → git push',
      'git status → git push → git commit',
    ],
    correct_index: 2,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Git-Grundlagen')
if (existing) {
  console.log(`Quiz "Git-Grundlagen" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Git-Grundlagen',
      description: 'add, commit, status, log & Co. – der Basis-Workflow',
      category: 'Versionsverwaltung',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Git-Grundlagen" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
