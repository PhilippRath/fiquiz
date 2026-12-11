import { db, getQuiz, getParticipant, insertParticipant, renameParticipant, upsertAnswer, updateAnswerPoints, addScore, finishGame, leaderboard } from './db.js'

export function answersOf(q) {
  return [q.answer_a, q.answer_b, q.answer_c, q.answer_d]
}

// Kahoot-artige Punkte: richtige Antwort = 500 + bis zu 500 Bonus für Restzeit
export function computePoints(isCorrect, remainingMs, limitMs) {
  if (!isCorrect) return 0
  return Math.round(500 + (500 * Math.max(0, remainingMs)) / Math.max(1, limitMs))
}

export class GameRoom {
  constructor(gameRow) {
    this.id = gameRow.id
    this.pin = gameRow.pin
    this.createdBy = gameRow.created_by
    this.quickByte = false
    const { quiz, questions } = getQuiz(gameRow.quiz_id)
    this.quiz = quiz
    // Quick Byte: nur die ausgewählten Fragen spielen (volle Auswahl = normale Runde)
    const sel = Array.isArray(gameRow.questionIndices) ? gameRow.questionIndices : []
    if (sel.length > 0 && sel.length < questions.length) {
      this.questions = sel.map((i) => questions[i]).filter(Boolean)
      this.quickByte = true
    } else {
      this.questions = questions
    }
    this.phase = 'lobby' // lobby | question | results | finished
    this.qIndex = -1
    this.endsAt = 0
    this.timer = null
    this.counts = null
    this.answeredCount = 0
    this.autoEnd = false // Frage automatisch beenden, wenn alle geantwortet haben
    this.participants = new Map() // id -> { id, nickname, score, answeredChoice, answeredPoints, answeredCorrect, lastResult }
    this.sockets = new Set() // { ws, participantId, isHost }
  }

  get currentQuestion() {
    return this.questions[this.qIndex] || null
  }

  joinPlayer(email, nickname, role = 'player') {
    const isStaff = role === 'host'
    const existing = getParticipant(this.id, email)
    // Nach Rundenende nur bestehende Teilnehmer zulassen (z. B. für Seiten-Reload)
    if (this.phase === 'finished' && !existing) return null
    if (existing) {
      if (existing.nickname !== nickname) {
        renameParticipant(existing.id, nickname)
        existing.nickname = nickname
      }
      if (!this.participants.has(existing.id)) {
        this.participants.set(existing.id, {
          id: existing.id,
          nickname,
          score: existing.score ?? 0,
          isStaff,
          answeredChoice: null,
          answeredRemainingMs: 0,
          answeredPoints: 0,
          answeredCorrect: false,
          lastResult: null,
        })
      } else {
        this.participants.get(existing.id).nickname = nickname
        this.participants.get(existing.id).isStaff = isStaff
      }
      return this.participants.get(existing.id)
    }
    const created = insertParticipant(this.id, email, nickname)
    this.participants.set(created.id, {
      id: created.id,
      nickname,
      score: 0,
      isStaff,
      answeredChoice: null,
      answeredRemainingMs: 0,
      answeredPoints: 0,
      answeredCorrect: false,
      lastResult: null,
    })
    return this.participants.get(created.id)
  }

  addSocket(ws, { participantId = null, isHost = false } = {}) {
    const entry = { ws, participantId, isHost }
    this.sockets.add(entry)
    ws.on('close', () => this.sockets.delete(entry))
    this.broadcast()
  }

  broadcast() {
    for (const entry of this.sockets) {
      if (entry.ws.readyState === 1) this.sendSnapshot(entry)
    }
  }

  leaderboardEntries() {
    const rows = leaderboard(this.id)
    const isStaff = (id) => this.participants.get(id)?.isStaff === true
    // Ausbilder anhängen (ohne Rang), Spieler werden 1..n gerangt
    const players = rows.filter((r) => !isStaff(r.id))
    const staff = rows.filter((r) => isStaff(r.id))
    const ordered = [...players.map((r) => ({ ...r, isStaff: false })), ...staff.map((r) => ({ ...r, isStaff: true, rank: null }))]
    // Antworten aller Teilnehmer je Frage (Reihenfolge = Fragenfolge) für die Nachbesprechung
    const order = new Map(this.questions.map((q, i) => [q.id, i]))
    const byParticipant = new Map(rows.map((r) => [r.id, []]))
    const all = db
      .prepare(
        `SELECT a.participant_id, a.question_id, a.choice, a.correct
         FROM answers a JOIN participants p ON p.id = a.participant_id
         WHERE p.game_id = ?`
      )
      .all(this.id)
    for (const a of all) {
      const idx = order.get(a.question_id)
      const list = byParticipant.get(a.participant_id)
      if (idx !== undefined && list) list[idx] = { choice: a.choice, correct: a.correct === 1 }
    }
    return ordered.map((r, i) => ({
      rank: r.isStaff ? null : i + 1,
      pid: r.id,
      nickname: r.nickname,
      score: r.score,
      isStaff: r.isStaff,
      answers: byParticipant.get(r.id) || [],
    }))
  }

  gameInfo() {
    const q = this.currentQuestion
    const showAnswers = this.phase === 'question' || this.phase === 'results'
    const reveal = this.phase === 'results' || this.phase === 'finished'
    return {
      pin: this.pin,
      title: this.quiz.title,
      phase: this.phase,
      questionIndex: this.qIndex,
      total: this.questions.length,
      question: showAnswers && q ? { text: q.text, hint: q.hint || '', code: q.code || '', answers: answersOf(q) } : null,
      timeLimit: q?.time_limit ?? null,
      endsAt: this.phase === 'question' ? this.endsAt : null,
      reading: this.phase === 'question' && Date.now() < this.readingUntil,
      correctIndex: reveal && q ? q.correct_index : null,
      counts: this.phase === 'results' ? this.counts : null,
      answeredCount: this.answeredCount,
      autoEnd: this.autoEnd,
      participants: [...this.participants.values()].map((p) => p.nickname),
      leaderboard: this.phase === 'results' || this.phase === 'finished' ? this.leaderboardEntries() : null,
      // Nachbesprechung: alle Fragen mit Lösung + Hinweis, erst nach Rundenende
      review: this.phase === 'finished'
        ? this.questions.map((q) => ({ text: q.text, hint: q.hint || '', code: q.code || '', answers: answersOf(q), correctIndex: q.correct_index }))
        : null,
    }
  }

  sendSnapshot(entry) {
    if (entry.isHost) {
      entry.ws.send(JSON.stringify({ type: 'snapshot', you: null, game: this.gameInfo() }))
      return
    }
    const p = this.participants.get(entry.participantId)
    if (!p) return
    const game = this.gameInfo()
    if (game.leaderboard) {
      game.leaderboard = game.leaderboard.map((e) => ({ rank: e.rank, nickname: e.nickname, score: e.score, isYou: e.pid === p.id, isStaff: e.isStaff }))
    }
    // Nachbesprechung: eigene Antwort pro Frage ergänzen (nur für den Spieler selbst)
    if (game.review) {
      const rows = db.prepare('SELECT question_id, choice FROM answers WHERE participant_id = ?').all(p.id)
      const choiceByQuestion = new Map(rows.map((r) => [r.question_id, r.choice]))
      game.review = game.review.map((entry, i) => ({
        ...entry,
        yourChoice: choiceByQuestion.get(this.questions[i].id) ?? null,
      }))
    }
    entry.ws.send(
      JSON.stringify({
        type: 'snapshot',
        game,
        you: {
          nickname: p.nickname,
          score: p.score,
          answeredChoice: p.answeredChoice,
          lastResult: p.lastResult,
        },
      })
    )
  }

  setAutoEnd(value) {
    this.autoEnd = Boolean(value)
    this.broadcast()
  }

  start() {
    if (this.phase !== 'lobby' || this.questions.length === 0) return
    this.startQuestion(0)
  }

  startQuestion(i) {
    this.phase = 'question'
    this.qIndex = i
    this.counts = null
    this.answeredCount = 0
    for (const p of this.participants.values()) {
      p.answeredChoice = null
      p.answeredRemainingMs = 0
      p.answeredPoints = 0
      p.answeredCorrect = false
      p.lastResult = null
    }
    const q = this.questions[i]
    // Lesezeit: Die Punktejagd startet erst nach der Lesezeit, damit alle die Antworten lesen können
    const graceMs = Math.max(0, Number(process.env.FIQUIZ_READ_GRACE_MS ?? 5000))
    this.readingUntil = Date.now() + graceMs
    this.endsAt = this.readingUntil + q.time_limit * 1000
    clearTimeout(this.timer)
    clearTimeout(this.readingTimer)
    if (graceMs > 0) this.readingTimer = setTimeout(() => this.broadcast(), graceMs + 20)
    this.timer = setTimeout(() => this.endQuestion(), graceMs + q.time_limit * 1000 + 80)
    this.broadcast()
  }

  // Antwort abgeben oder ändern – zählt der letzte Stand bis zum Fragenende
  submitAnswer(p, choice) {
    if (this.phase !== 'question') return null
    if (Date.now() < this.readingUntil) return null
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) return null
    const q = this.currentQuestion
    if (!q) return null
    const remainingMs = Math.max(0, this.endsAt - Date.now())
    const correct = choice === q.correct_index
    upsertAnswer(p.id, q.id, choice, correct)
    p.answeredChoice = choice
    p.answeredRemainingMs = remainingMs
    p.answeredCorrect = correct
    this.answeredCount = [...this.participants.values()].filter((x) => x.answeredChoice !== null).length
    this.broadcast()
    if (this.autoEnd && this.answeredCount >= this.participants.size && this.participants.size > 0) {
      this.endQuestion()
    }
    return correct
  }

  endQuestion() {
    if (this.phase !== 'question') return
    clearTimeout(this.timer)
    clearTimeout(this.readingTimer)
    this.timer = null
    this.phase = 'results'
    const q = this.currentQuestion
    this.counts = [0, 0, 0, 0]
    // Punkte erst jetzt vergeben: Der Zeitpunkt der letzten (geänderten) Antwort zählt
    for (const p of this.participants.values()) {
      if (p.answeredChoice !== null) this.counts[p.answeredChoice]++
      const correct = p.answeredChoice !== null && p.answeredCorrect === true
      const points = correct ? computePoints(true, p.answeredRemainingMs, q.time_limit * 1000) : 0
      p.answeredPoints = points
      if (points > 0) {
        p.score += points
        addScore(p.id, points)
        updateAnswerPoints(p.id, q.id, points)
      }
      p.lastResult = { correct, points }
    }
    this.broadcast()
  }

  next() {
    if (this.phase !== 'results') return
    if (this.qIndex + 1 < this.questions.length) this.startQuestion(this.qIndex + 1)
    else this.finish()
  }

  finish() {
    if (this.phase === 'finished') return
    clearTimeout(this.timer)
    clearTimeout(this.readingTimer)
    this.timer = null
    this.phase = 'finished'
    finishGame(this.id)
    this.broadcast()
  }
}

// Aktive Räume im Speicher (Neustart beendet laufende Runden, siehe db.js)
export const rooms = new Map()

export function createRoom(gameRow) {
  const room = new GameRoom(gameRow)
  rooms.set(room.id, room)
  return room
}

export function roomByPin(pin) {
  for (const room of rooms.values()) {
    if (room.pin === String(pin)) return room
  }
  return null
}
