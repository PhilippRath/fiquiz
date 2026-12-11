/**
 * Einmal-Import: Quiz "Rockstar & GTA" (10 lockere Fragen rund um GTA & Rockstar Games).
 * Existiert der Titel bereits, wird nichts gespeichert.
 * Aufruf im Container: docker exec fiquiz-fiquiz-1 node /app/server/import-gta-quiz.mjs
 */
import { saveQuiz, listQuizzes } from './db.js'

const questions = [
  {
    text: 'Wofür steht die Abkürzung GTA?',
    hint: 'Übersetzt: „Großer Auto-Diebstahl“ – genau das, was man im Spiel so treibt.',
    answers: [
      'Great Time Adventure',
      'Grand Theft Auto',
      'Global Traffic Agency',
      'German Tuning Association',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welches Entwicklerstudio steckt hinter der GTA-Reihe?',
    hint: 'Der Name passt zum Rockstar-Lebensgefühl der Spiele – „R STAR“. Außerdem dahinter: Red Dead Redemption.',
    answers: ['Epic Games', 'Mojang', 'Rockstar Games', 'Valve'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'In welcher fiktiven Stadt spielt GTA V (hauptsächlich)?',
    hint: 'Eine Satire auf Los Angeles – der Name klingt sehr ähnlich und hat mit Heiligen zu tun.',
    answers: ['New Bordeaux', 'Liberty City', 'Vice City', 'Los Santos'],
    correct_index: 3,
    time_limit: 60,
  },
  {
    text: 'Wie heißen die drei spielbaren Hauptfiguren von GTA V?',
    hint: 'Ein Bankräuber im Zeugenschutz, ein Straßenjunge aus South Los Santos und ein verwirrter Wahnsinniger vom Land.',
    answers: [
      'Carl, Sweet und Big Smoke',
      'Michael, Franklin und Trevor',
      'Niko, Johnny und Luis',
      'Tommy, Lance und Sonny',
    ],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Wie heißt der Hund von Franklin in GTA V?',
    hint: 'Ein Rottweiler mit einem kurzen, harten Namen – klingt wie „ chop“. Er hat sogar seinen eigenen Instagram-Kanal im Spiel.',
    answers: ['Rex', 'Chop', 'Buddy', 'Rocky'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Woran erkennt man in GTA den Fahndungslevel der Polizei?',
    hint: 'Oben rechts im HUD – je mehr davon leuchten, desto mehr Sirenen. Maximal fünf.',
    answers: ['Sterne', 'Herzen', 'Kreuze', 'Ausrufezeichen'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'In welcher Stadt wird GTA VI (angekündigt) spielen?',
    hint: 'Die neongrelle Satire auf Miami aus GTA: Vice City – jetzt in moderner Grafik, im Bundesstaat Leonida.',
    answers: ['Vice City', 'Las Venturas', 'San Fierro', 'Liberty City'],
    correct_index: 0,
    time_limit: 60,
  },
  {
    text: 'In welchem Jahr erschien GTA V erstmals?',
    hint: 'Kurz nach der PS4-Ankündigung – das Spiel erschien zunächst für PS3/Xbox 360 und gehört zu den meistverkauften Spielen aller Zeiten.',
    answers: ['2008', '2011', '2013', '2015'],
    correct_index: 2,
    time_limit: 60,
  },
  {
    text: 'Mit welcher Währung bezahlt man in GTA V (fiktiv in den USA)?',
    hint: 'Das Spiel spielt in einem satirischen Kalifornien – entsprechend US-Währung mit dem bekannten Zeichen $.',
    answers: ['Euro (€)', 'US-Dollar ($)', 'GTA-Coins', 'Pfund (£)'],
    correct_index: 1,
    time_limit: 60,
  },
  {
    text: 'Welcher legendäre Cheatcode gibt in GTA San Andreas volle Gesundheit, Schutzweste und Geld?',
    hint: 'Klingt wie „Hej Soham!“ – bestimmt der meistgetippte Cheatcode der Videospielgeschichte.',
    answers: ['ROSEBUD', 'IDDQD', 'HESOYAM', 'MOTHERLODE'],
    correct_index: 2,
    time_limit: 60,
  },
]

const existing = listQuizzes().find((q) => q.title === 'Rockstar & GTA')
if (existing) {
  console.log(`Quiz "Rockstar & GTA" existiert bereits (ID ${existing.id}) – kein Import.`)
} else {
  const result = saveQuiz(
    {
      title: 'Rockstar & GTA',
      description: 'Lockeres Quiz rund um GTA & Rockstar Games – auch ohne Controller gut ratbar',
      category: 'Games',
      questions,
    },
    'import'
  )
  if (result.errors) {
    console.error('Fehler:', result.errors)
    process.exit(1)
  }
  console.log(`Quiz "Rockstar & GTA" gespeichert (ID ${result.id}, ${questions.length} Fragen).`)
}
