/**
 * Einmal-Import: Quiz "Windows-Benutzerprofile" (5 Fragen).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-winprofile-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'In welchem Ordner liegt das Benutzerprofil eines Users unter Windows standardmäßig?',
    hint: 'Der Pfad beginnt mit C:\\Users\\ – dahinter folgt der Anmeldename des Benutzers.',
    answers: [
      'C:\\Windows\\Profiles\\<Benutzername>',
      'C:\\ProgramData\\<Benutzername>',
      'C:\\Benutzer\\Dokumente',
      'C:\\Users\\<Benutzername>',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was ist die NTUSER.DAT?',
    hint: 'Eine versteckte Datei im Profilordner – sie enthält den persönlichen Registry-Bereich des Benutzers und wird bei der Anmeldung geladen.',
    answers: [
      'Die Sicherungskopie des Betriebssystems',
      'Der Teil der Registry mit den Einstellungen des angemeldeten Benutzers',
      'Ein Virenschutz-Log des Verteidigers',
      'Die Datenträger-Verwaltungstabelle',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Was kennzeichnet ein Roaming-Profil?',
    hint: '„Roaming“ = umherwandern: Das Profil folgt dem Benutzer auf jeden Rechner der Domäne und wird auf dem Server gespeichert.',
    answers: [
      'Es wird beim Abmelden auf den Server geladen und steht dem Benutzer an jedem Domänen-PC wieder zur Verfügung',
      'Es existiert nur auf einem USB-Stick',
      'Es löscht sich automatisch nach 30 Tagen',
      'Es kann nur von Administratoren genutzt werden',
    ],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'Wozu dient der Ordner AppData im Benutzerprofil?',
    hint: 'Versteckter Ordner mit drei Unterordnern (Local, LocalLow, Roaming) – hier speichern Programme ihre Einstellungen und Daten.',
    answers: [
      'Zur Speicherung von Windows-Updates',
      'Als Papierkorb-Ersatz für gelöschte Dateien',
      'Für Treiberinstallationspakete des Herstellers',
      'Hier speichern Programme ihre benutzerspezifischen Einstellungen und Daten ab',
    ],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Was passiert beim ersten Login eines neuen Benutzers mit dem Default-Profil?',
    hint: 'Das Default-Profil ist eine Vorlage: Windows kopiert es als Grundlage für das neue persönliche Profil.',
    answers: [
      'Es wird gelöscht, damit niemand es mißbraucht',
      'Es dient als Vorlage, aus der das neue Benutzerprofil kopiert wird',
      'Es wird automatisch in die Cloud hochgeladen',
      'Es wird mit einem Passwort versehen',
    ],
    correct_index: 1,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Windows-Benutzerprofile')
if (existing) {
  console.log(`Quiz "Windows-Benutzerprofile" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Windows-Benutzerprofile',
      description: 'Profilordner, NTUSER.DAT, Roaming & AppData',
      category: 'Betriebssysteme',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Windows-Benutzerprofile" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
