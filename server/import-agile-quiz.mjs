/**
 * Einmal-Import: Quiz "Agile Methoden" (Kanban, Agilität, Mob Programming, Scrum).
 * FI-Fachinformatiker, 1. Lehrjahr, 10 Fragen à 60 Sekunden.
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-agile-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Welche drei Rollen gibt es in Scrum?',
    hint: 'Product Owner (Inhalt/Wirtschaftlichkeit), Scrum Master (Prozess/Hindernisse) und das Entwicklungsteam – mehr gibt es in Scrum nicht.',
    answers: [
      'Product Owner, Scrum Master und Entwicklungsteam',
      'Projektleiter, Tester und Entwickler',
      'Kunde, Auftragnehmer und Qualitätsmanager',
      'Teamlead, Human Resources und Product Owner',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wie heißt das Scrum-Ereignis, bei dem sich das Team täglich kurz auf ca. 15 Minuten abstimmt?',
    hint: 'Es findet „täglich“ (daily) statt und dient der Abstimmung auf dem Weg zum Sprintziel – nicht dem Bericht an den Chef.',
    answers: [
      'Sprint Review',
      'Daily Scrum (Daily)',
      'Retrospektive',
      'Backlog Refinement',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ist der Unterschied zwischen Sprint Review und Retrospektive?',
    hint: 'Denk an „Produkt“ vs. „Prozess“: Die Review zeigt das Ergebnis dem Kunden, die Retrospektive schaut auf die Zusammenarbeit des Teams.',
    answers: [
      'Die Review ist für Gehälter, die Retrospektive für Urlaub',
      'Beide finden gleichzeitig statt und behandeln dasselbe Thema',
      'In der Review wird das Produktinkrement besprochen, in der Retrospektive die Zusammenarbeit und der Prozess',
      'Die Retrospektive ist ein Termin nur mit dem Kunden, die Review nur mit dem Team',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Welche Aussage über das Product Backlog ist korrekt?',
    hint: 'Das Product Backlog ist die einzige, geordnete Anforderungsliste eines Produkts – der Product Owner entscheidet über die Reihenfolge.',
    answers: [
      'Es wird zu Sprintbeginn eingefroren und darf danach nicht mehr geändert werden',
      'Es enthält nur die Aufgaben des aktuellen Sprints',
      'Es führt nur erledigte Arbeit zur Dokumentation auf',
      'Es ist eine geordnete Liste aller bekannten Anforderungen an das Produkt, ständig gepflegt und neu sortiert',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Wozu dient eine WIP-Grenze (Work in Progress Limit) auf einem Kanban-Board?',
    hint: 'Weniger gleichzeitige Aufgaben = kürzere Durchlaufzeiten. „Stop starting, start finishing“.',
    answers: [
      'Sie begrenzt, wie viele Aufgaben gleichzeitig in einer Spalte bearbeitet werden, um Engpässe und Halbfertig-Arbeit zu vermeiden',
      'Sie legt fest, wie viel Urlaub ein Teammitglied nehmen darf',
      'Sie schreibt vor, wann ein Sprint abgebrochen wird',
      'Sie begrenzt die Anzahl der Kundenanfragen pro Tag',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wer holt sich beim Kanban-Prinzip die nächste Aufgabe – und von wo?',
    hint: 'Kanban ist ein „Pull“-System: Die Arbeit wird gezogen, wenn Kapazität frei ist – nicht von oben zugeschoben.',
    answers: [
      'Der Product Owner schiebt die Aufgabe der Spalte „Fertig“ zu',
      'Jedes Teammitglied zieht die oberste Aufgabe der nächsten Spalte, sobald es Kapazität hat',
      'Der Scrum Master verteilt Aufgaben per Los',
      'Der Kunde ruft im Team an und vergibt die Aufgabe',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was ist ein wesentlicher Unterschied zwischen Scrum und Kanban?',
    hint: 'Scrum arbeitet mit festen Zyklen (Sprints) und Rollen; Kanban ist ein Fließsystem mit unbegrenzter Dauer und fokussiert auf den Arbeitsfluss.',
    answers: [
      'Kanban kennt feste Sprints mit Zeitboxen, Scrum arbeitet kontinuierlich ohne Zeitabstände',
      'Scrum ist nur für Hardware, Kanban nur für Webseiten',
      'Beide Methoden sind bis auf den Namen identisch',
      'Kanban ist ein kontinuierliches Fließsystem ohne feste Sprints, Scrum arbeitet in zeitlich festen Iterationen',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was bedeutet Mob Programming (auch „Mob“ oder „Ensemble Programming“)?',
    hint: 'Es gibt genau einen Rechner und zwei Rollen: den Driver (tippt) und die Navigatorinnen (denken und lenken) – das ganze Team, eine Aufgabe.',
    answers: [
      'Jeder Entwickler arbeitet allein an seiner eigenen Aufgabe, am Ende wird gemerged',
      'Das ganze Team arbeitet gemeinsam an einer Aufgabe an einem Bildschirm – eine Person tippt (Driver), die anderen steuern (Navigator)',
      'Ein Zoom-Meeting, in dem alle stumm zuhören',
      'Programmieren nach Feierabend in der Freizeit',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welche der vier Werte des Agilen Manifests lautet wörtlich richtig?',
    hint: 'Es heißt immer „X und Y“ statt „entweder oder“ – aber der X-Teil wird höher bewertet.',
    answers: [
      'Prozesse und Werkzeuge werden höher bewertet als Individuen und Interaktionen',
      'Verträge mit Kunden sind wichtiger als deren Zusammenarbeit',
      'Individuen und Interaktionen werden höher bewertet als Prozesse und Werkzeuge',
      'Ein umfassendes Dokumentieren hat Vorrang vor funktionierender Software',
    ],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Nach welchem Schema formuliert man typischerweise eine User Story?',
    hint: 'Rolle – Wunsch – Nutzen: „Als … möchte ich …, damit …“. Das „damit“ begründet den Geschäftswert.',
    answers: [
      'Als Team möchten wir überstunden, damit das Projekt fertig wird',
      'Als <Rolle> möchte ich <Funktion>, damit <Nutzen/Wert entsteht>',
      'Als Entwickler möchte ich Frameworks, damit der Code modern ist',
      'Als Kunde möchte ich Rechnungen, damit ich zahlen kann',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Agile Methoden')
if (existing) {
  console.log(`Quiz "Agile Methoden" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Agile Methoden',
      description: 'Kanban, Agilität, Mob Programming & Scrum – FI 1. Lehrjahr',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Agile Methoden" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
