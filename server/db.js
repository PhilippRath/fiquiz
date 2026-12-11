import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

const dataDir = path.join(import.meta.dirname, 'data')
fs.mkdirSync(dataDir, { recursive: true })
export const db = new Database(process.env.FIQUIZ_DB || path.join(dataDir, 'fiquiz.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'player',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  hint TEXT NOT NULL DEFAULT '',
  code TEXT NOT NULL DEFAULT '',
  answer_a TEXT NOT NULL,
  answer_b TEXT NOT NULL,
  answer_c TEXT NOT NULL,
  answer_d TEXT NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  time_limit INTEGER NOT NULL DEFAULT 20 CHECK (time_limit BETWEEN 5 AND 120)
);
CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  pin TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'lobby',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  cohort TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (game_id, email)
);
CREATE TABLE IF NOT EXISTS answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  participant_id INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  choice INTEGER NOT NULL CHECK (choice BETWEEN 0 AND 3),
  correct INTEGER NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  answered_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (participant_id, question_id)
);
`)

// Migrationen für bestehende Datenbanken
if (!db.prepare('PRAGMA table_info(questions)').all().some((c) => c.name === 'hint')) {
  db.prepare(`ALTER TABLE questions ADD COLUMN hint TEXT NOT NULL DEFAULT ''`).run()
}
if (!db.prepare('PRAGMA table_info(questions)').all().some((c) => c.name === 'code')) {
  db.prepare(`ALTER TABLE questions ADD COLUMN code TEXT NOT NULL DEFAULT ''`).run()
}
if (!db.prepare('PRAGMA table_info(quizzes)').all().some((c) => c.name === 'category')) {
  db.prepare(`ALTER TABLE quizzes ADD COLUMN category TEXT NOT NULL DEFAULT ''`).run()
}
if (!db.prepare('PRAGMA table_info(games)').all().some((c) => c.name === 'cohort')) {
  db.prepare(`ALTER TABLE games ADD COLUMN cohort TEXT NOT NULL DEFAULT ''`).run()
}

// Nach einem Server-Neustart sind laufende Runden weg -> sauber als beendet markieren
db.prepare(`UPDATE games SET status = 'finished' WHERE status != 'finished'`).run()

// ---------- Nutzer ----------

export function upsertUser(email, name, role) {
  db.prepare(
    `INSERT INTO users (email, name, role, last_login_at) VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT (email) DO UPDATE SET name = excluded.name, role = excluded.role, last_login_at = datetime('now')`
  ).run(email.toLowerCase(), name, role)
}

// ---------- Quizze ----------

export function listQuizzes() {
  return db
    .prepare(
      `SELECT q.id, q.title, q.description, q.category, q.created_at,
              (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) AS question_count
       FROM quizzes q ORDER BY q.created_at DESC, q.id DESC`
    )
    .all()
}

export function getQuiz(id) {
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(id)
  if (!quiz) return null
  const questions = db
    .prepare('SELECT * FROM questions WHERE quiz_id = ? ORDER BY position, id')
    .all(id)
  return { quiz, questions }
}

// Validierung an der Vertrauensgrenze
export function validateQuiz(body) {
  const errors = []
  const title = String(body?.title || '').trim()
  const description = String(body?.description || '').trim()
  const category = String(body?.category || '').trim().slice(0, 60)
  if (!title) errors.push('Der Titel fehlt.')
  const questions = []
  if (!Array.isArray(body?.questions) || body.questions.length === 0) {
    errors.push('Mindestens eine Frage wird benötigt.')
  } else {
    body.questions.forEach((q, i) => {
      const text = String(q?.text || '').trim()
      const hint = String(q?.hint || '').trim().slice(0, 300)
      const code = String(q?.code || '').trim().slice(0, 2000)
      const answers = [q?.answers?.[0], q?.answers?.[1], q?.answers?.[2], q?.answers?.[3]].map((a) => String(a || '').trim())
      const correct = Number(q?.correct_index)
      const timeLimit = Math.round(Number(q?.time_limit) || 20)
      if (!text) errors.push(`Frage ${i + 1}: Der Fragetext fehlt.`)
      answers.forEach((a, j) => {
        if (!a) errors.push(`Frage ${i + 1}: Antwort ${'ABCD'[j]} fehlt.`)
      })
      if (!Number.isInteger(correct) || correct < 0 || correct > 3) {
        errors.push(`Frage ${i + 1}: Es muss eine richtige Antwort markiert sein.`)
      }
      if (!Number.isInteger(timeLimit) || timeLimit < 5 || timeLimit > 120) {
        errors.push(`Frage ${i + 1}: Zeitlimit muss zwischen 5 und 120 Sekunden liegen.`)
      }
      questions.push({ text, hint, code, answers, correct_index: correct, time_limit: timeLimit })
    })
  }
  return { errors, value: { title, description, category, questions } }
}

export function saveQuiz(body, createdBy) {
  const { errors, value } = validateQuiz(body)
  if (errors.length) return { errors }
  const upsertQuiz = db.transaction(() => {
    let quizId = Number(body?.id) || 0
    if (quizId) {
      const info = db
        .prepare(`UPDATE quizzes SET title = ?, description = ?, category = ?, updated_at = datetime('now') WHERE id = ?`)
        .run(value.title, value.description, value.category, quizId)
      if (info.changes === 0) quizId = 0
    }
    if (!quizId) {
      quizId = db
        .prepare('INSERT INTO quizzes (title, description, created_by, category) VALUES (?, ?, ?, ?)')
        .run(value.title, value.description, createdBy, value.category).lastInsertRowid
    }
    db.prepare('DELETE FROM questions WHERE quiz_id = ?').run(quizId)
    const insert = db.prepare(
      `INSERT INTO questions (quiz_id, position, text, hint, code, answer_a, answer_b, answer_c, answer_d, correct_index, time_limit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    value.questions.forEach((q, i) => {
      insert.run(quizId, i, q.text, q.hint, q.code, q.answers[0], q.answers[1], q.answers[2], q.answers[3], q.correct_index, q.time_limit)
    })
    return quizId
  })
  return { id: upsertQuiz() }
}

export function deleteQuiz(id) {
  return db.prepare('DELETE FROM quizzes WHERE id = ?').run(id).changes
}

// ---------- Runden (Games) ----------

export function getGame(id) {
  return db.prepare('SELECT * FROM games WHERE id = ?').get(id)
}

export function createGame(quizId, createdBy, questionIndices = null) {
  const quiz = getQuiz(quizId)
  if (!quiz || quiz.questions.length === 0) return null
  // Quick Byte: ausgewählte Fragen (Indizes) spielen; leer/ungültig → das ganze Quiz
  const sel = Array.isArray(questionIndices)
    ? [...new Set(questionIndices.map(Number))]
        .filter((n) => Number.isInteger(n) && n >= 0 && n < quiz.questions.length)
        .sort((a, b) => a - b)
    : []
  const activePins = new Set(
    db.prepare(`SELECT pin FROM games WHERE status != 'finished'`).all().map((r) => r.pin)
  )
  let pin
  do {
    pin = String(Math.floor(100000 + Math.random() * 900000))
  } while (activePins.has(pin))
  const id = db
    .prepare('INSERT INTO games (quiz_id, pin, created_by) VALUES (?, ?, ?)')
    .run(quizId, pin, createdBy).lastInsertRowid
  return { id, pin, quiz_id: quizId, created_by: createdBy, questionIndices: sel }
}

// Historie: frühere Runden eines Quiz inkl. Teilnehmernamen und Punkten (für die Verwaltung)
export function gameHistory(quizId) {
  return db
    .prepare(
      `SELECT g.id, g.pin, g.status, g.created_at,
              (SELECT json_group_array(json_object('nickname', p.nickname, 'score', p.score))
               FROM participants p WHERE p.game_id = g.id) AS players
       FROM games g WHERE g.quiz_id = ? ORDER BY g.id DESC LIMIT 50`
    )
    .all(quizId)
    .map((r) => ({ ...r, players: JSON.parse(r.players).sort((a, b) => b.score - a.score) }))
}

export function finishGame(gameId) {
  db.prepare(`UPDATE games SET status = 'finished' WHERE id = ?`).run(gameId)
}

// ---------- Teilnehmer & Antworten ----------

export function getParticipant(gameId, email) {
  return db
    .prepare('SELECT * FROM participants WHERE game_id = ? AND email = ?')
    .get(gameId, email.toLowerCase())
}

export function insertParticipant(gameId, email, nickname) {
  const id = db
    .prepare('INSERT INTO participants (game_id, email, nickname) VALUES (?, ?, ?)')
    .run(gameId, email.toLowerCase(), nickname).lastInsertRowid
  return { id, nickname, score: 0 }
}

export function renameParticipant(participantId, nickname) {
  db.prepare('UPDATE participants SET nickname = ? WHERE id = ?').run(nickname, participantId)
}

// Antwort speichern oder überschreiben – Teilnehmer darf bis zum Fragenende umschalten
export function upsertAnswer(participantId, questionId, choice, correct) {
  db.prepare(
    `INSERT INTO answers (participant_id, question_id, choice, correct, points) VALUES (?, ?, ?, ?, 0)
     ON CONFLICT (participant_id, question_id) DO UPDATE SET choice = excluded.choice, correct = excluded.correct, answered_at = datetime('now')`
  ).run(participantId, questionId, choice, correct ? 1 : 0)
}

export function updateAnswerPoints(participantId, questionId, points) {
  db.prepare('UPDATE answers SET points = ? WHERE participant_id = ? AND question_id = ?').run(points, participantId, questionId)
}

export function addScore(participantId, points) {
  db.prepare('UPDATE participants SET score = score + ? WHERE id = ?').run(points, participantId)
}

export function leaderboard(gameId) {
  return db
    .prepare('SELECT id, nickname, score FROM participants WHERE game_id = ? ORDER BY score DESC, joined_at ASC')
    .all(gameId)
}

// ---------- Demo-Daten ----------

if (listQuizzes().length === 0) {
  saveQuiz(
    {
      title: 'Demo-Quiz',
      description: 'Beispiel-Quiz zum Ausprobieren – kann bearbeitet oder gelöscht werden.',
      questions: [
        {
          text: 'Was bedeutet die Abkürzung „FI“ in deiner Ausbildung?',
          answers: ['Fachinformatiker/in', 'Finanzierung', 'Ferninstitut', 'Fachkraft für IT-Service'],
          correct_index: 0,
          time_limit: 20,
        },
        {
          text: 'Wie viele Antwortmöglichkeiten hat jede Frage in FIQuiz?',
          answers: ['2', '3', '4', '6'],
          correct_index: 2,
          time_limit: 15,
        },
        {
          text: 'Wofür steht „Daily“ bei FIQuiz?',
          answers: ['Tägliches Kurzquiz', 'Wöchentliches Meeting', 'Monatlicher Bericht', 'Jährliche Prüfung'],
          correct_index: 0,
          time_limit: 15,
        },
        {
          text: 'Mit welchem Git-Befehl lädt man Commits ins Remote-Repository hoch?',
          answers: ['git pull', 'git push', 'git clone', 'git fetch'],
          correct_index: 1,
          time_limit: 25,
        },
        {
          text: 'Was beschreibt „Barrierefreiheit“ bei Software?',
          answers: ['Nur Farben mit Kontrast', 'Nutzbarkeit für alle, z. B. mit Tastatur und Screenreader', 'Ein spezieller Dark Mode', 'Schnellere Ladezeiten'],
          correct_index: 1,
          time_limit: 25,
        },
      ],
    },
    'system'
  )
  console.log('[db] Demo-Quiz angelegt.')
}
