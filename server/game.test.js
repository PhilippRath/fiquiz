import assert from 'node:assert/strict'
import { test } from 'node:test'

// In-Memory-Datenbank für den Test, muss vor dem Import von db.js gesetzt werden
process.env.FIQUIZ_DB = ':memory:'
process.env.FIQUIZ_READ_GRACE_MS = '0'

const { saveQuiz, createGame, getParticipant, leaderboard, getQuiz, gameHistory } = await import('./db.js')
const { GameRoom, createRoom, computePoints } = await import('./game.js')

test('computePoints: schnell richtig > langsam richtig > falsch', () => {
  const limit = 20_000
  const fast = computePoints(true, limit, limit)
  const slow = computePoints(true, 1_000, limit)
  const wrong = computePoints(false, limit, limit)
  assert.equal(fast, 1000)
  assert.ok(slow >= 500 && slow < 600, `slow=${slow}`)
  assert.equal(wrong, 0)
})

test('Engine: Ablauf einer kompletten Runde mit zwei Spielern', () => {
  const { id: quizId } = saveQuiz(
    {
      title: 'Testquiz',
      description: '',
      category: 'Testkategorie',
      questions: [
        { text: '1+1?', hint: 'Grundschulmathe', code: 'let summe = 1 + 1;', answers: ['1', '2', '3', '4'], correct_index: 1, time_limit: 5 },
        { text: 'Hauptstadt?', answers: ['Bonn', 'Wien', 'Berlin', 'Zürich'], correct_index: 2, time_limit: 5 },
      ],
    },
    'test@example.org'
  )
  assert.ok(quizId > 0)

  const game = createGame(quizId, 'test@example.org')
  assert.ok(/^\d{6}$/.test(game.pin), 'PIN ist sechs Ziffern')

  const { quiz, questions: qs } = getQuiz(game.quiz_id)
  assert.equal(quiz.category, 'Testkategorie', 'Kategorie wird gespeichert und gelesen')
  assert.equal(qs[0].code, 'let summe = 1 + 1;', 'Code wird gespeichert und gelesen')

  const room = createRoom(game)
  const anna = room.joinPlayer('anna@example.org', 'Anna')
  const ben = room.joinPlayer('ben@example.org', 'Ben')
  const chef = room.joinPlayer('chef@example.org', 'Chef', 'host') // Ausbilder spielt mit
  assert.equal(room.participants.size, 3)

  // Lobby -> Frage 1 (Auto-Ende standardmäßig aus)
  room.start()
  assert.equal(room.phase, 'question')
  assert.equal(room.qIndex, 0)
  assert.equal(room.gameInfo().question.hint, 'Grundschulmathe')
  assert.equal(room.gameInfo().autoEnd, false)

  // Antworten abgeben und bis zum Fragenende ändern – der letzte Stand zählt
  assert.equal(room.submitAnswer(anna, 0), false) // erst falsch
  assert.equal(room.submitAnswer(anna, 1), true) // geändert: richtig
  assert.equal(room.submitAnswer(ben, 1), true) // erst richtig
  assert.equal(room.submitAnswer(ben, 0), false) // geändert: jetzt falsch
  assert.equal(room.submitAnswer(anna, 4), null) // ungültige Wahl
  assert.equal(room.phase, 'question') // ohne Auto-Ende: Timer entscheidet

  // Auto-Ende einschalten und in Frage 2 wirksam werden lassen
  room.setAutoEnd(true)
  assert.equal(room.gameInfo().autoEnd, true)

  room.endQuestion() // simuliert Timer-Ende
  assert.equal(room.phase, 'results')
  assert.deepEqual(room.counts, [1, 1, 0, 0])
  const annaRow = getParticipant(game.id, 'anna@example.org')
  const benRow = getParticipant(game.id, 'ben@example.org')
  assert.ok(annaRow.score >= 500)
  assert.equal(benRow.score, 0)

  // Nach dem Fragenende keine Antwort mehr möglich
  assert.equal(room.submitAnswer(anna, 1), null)

  // Frage 2: Auto-Ende greift, sobald alle (drei) Teilnehmer geantwortet haben
  room.next()
  assert.equal(room.qIndex, 1)
  assert.equal(room.submitAnswer(anna, 2), true)
  assert.equal(room.phase, 'question') // noch nicht alle
  assert.equal(room.submitAnswer(ben, 3), false)
  assert.equal(room.submitAnswer(chef, 3), false)
  assert.equal(room.phase, 'results') // alle haben geantwortet -> automatisch beendet

  // Letzte Frage -> finish
  room.next()
  assert.equal(room.phase, 'finished')

  // Nachbesprechung: Übersicht mit Lösungen erst nach Rundenende
  const review = room.gameInfo().review
  assert.equal(review.length, 2)
  assert.equal(review[0].correctIndex, 1)
  assert.equal(review[0].hint, 'Grundschulmathe')

  // Rangliste: Spieler gerangt, Ausbilder separat ohne Rang
  const entries = room.leaderboardEntries()
  assert.equal(entries[0].nickname, 'Anna')
  assert.equal(entries[0].rank, 1)
  assert.equal(entries[1].nickname, 'Ben')
  assert.equal(entries[1].rank, 2)
  assert.equal(entries[1].answers.length, 2)
  assert.equal(entries[1].answers[0].choice, 0)
  assert.equal(entries[1].answers[0].correct, false)
  assert.equal(entries[1].answers[1].choice, 3)
  assert.equal(entries[2].nickname, 'Chef')
  assert.equal(entries[2].isStaff, true)
  assert.equal(entries[2].rank, null)

  // Spieler-Snapshot enthält die eigene Wahl (auch "nicht beantwortet")
  const sent = []
  const fakeWs = { readyState: 1, send: (m) => sent.push(JSON.parse(m)) }
  room.sendSnapshot({ ws: fakeWs, participantId: ben.id, isHost: false })
  const benReview = sent.at(-1).game.review
  assert.equal(benReview[0].yourChoice, 0) // Frage 1: zuletzt auf die richtige geändert
  assert.equal(benReview[1].yourChoice, 3) // Frage 2: falsch gewählt (Auto-Ende-Test)
  room.sendSnapshot({ ws: fakeWs, participantId: anna.id, isHost: false })
  assert.equal(sent.at(-1).game.review[1].yourChoice, 2) // Anna: richtig gewählt

  const board = leaderboard(game.id)
  assert.equal(board[0].nickname, 'Anna')
  assert.ok(board[0].score > board[1].score)
  assert.ok(board[0].score > 0)
})

test('Quick Byte: ausgewählte Fragen als eigene Runde', () => {
  const { id: quizId } = saveQuiz(
    {
      title: 'QB',
      description: '',
      questions: [
        { text: 'Frage A', answers: ['a', 'b', 'c', 'd'], correct_index: 0, time_limit: 60 },
        { text: 'Frage B', answers: ['a', 'b', 'c', 'd'], correct_index: 1, time_limit: 60 },
        { text: 'Frage C', answers: ['a', 'b', 'c', 'd'], correct_index: 2, time_limit: 60 },
      ],
    },
    'test@example.org'
  )
  const game = createGame(quizId, 'test@example.org', [1])
  assert.deepEqual(game.questionIndices, [1])
  const room = createRoom(game)
  assert.equal(room.quickByte, true)
  assert.equal(room.questions.length, 1)
  assert.equal(room.questions[0].text, 'Frage B')
  assert.equal(room.gameInfo().total, 1)

  room.start()
  assert.equal(room.phase, 'question')
  room.endQuestion()
  assert.equal(room.phase, 'results')
  room.next()
  assert.equal(room.phase, 'finished') // direkt nach der letzten Frage zu Ende
  assert.equal(room.gameInfo().review.length, 1) // nur die eine Frage in der Auswertung

  // Mehrere Fragen: Auswahl wird normalisiert (duplikatfrei, aufsteigend)
  const multiGame = createGame(quizId, 'test@example.org', [2, 0, 2])
  assert.deepEqual(multiGame.questionIndices, [0, 2])
  const multiRoom = createRoom(multiGame)
  assert.equal(multiRoom.quickByte, true)
  assert.equal(multiRoom.questions.length, 2)
  assert.equal(multiRoom.questions[0].text, 'Frage A')
  assert.equal(multiRoom.questions[1].text, 'Frage C')
  assert.equal(multiRoom.gameInfo().total, 2)

  // Ungültige Indizes fallen auf das volle Quiz zurück
  const fallback = createGame(quizId, 'test@example.org', [99, -1])
  assert.deepEqual(fallback.questionIndices, [])
  const fallbackRoom = createRoom(fallback)
  assert.equal(fallbackRoom.questions.length, 3)
})

test('Lesezeit: Antworten während der Lesezeit werden abgelehnt', () => {
  const { id: quizId } = saveQuiz(
    {
      title: 'Lesezeit',
      description: '',
      questions: [{ text: 'Frage X', answers: ['a', 'b', 'c', 'd'], correct_index: 0, time_limit: 60 }],
    },
    'test@example.org'
  )
  const player = (room) => room.joinPlayer('leser@example.org', 'Leser')

  process.env.FIQUIZ_READ_GRACE_MS = '60000'
  const room = createRoom(createGame(quizId, 'test@example.org'))
  room.start()
  assert.equal(room.gameInfo().reading, true)
  assert.equal(room.submitAnswer(player(room), 0), null) // während der Lesezeit abgelehnt
  assert.equal(room.answeredCount, 0)
  room.finish() // Timer räumen, sonst hängt der Test-Prozess an readingTimer

  process.env.FIQUIZ_READ_GRACE_MS = '0'
  const room2 = createRoom(createGame(quizId, 'test@example.org'))
  room2.start()
  assert.equal(room2.gameInfo().reading, false)
  assert.equal(room2.submitAnswer(player(room2), 0), true) // ohne Lesezeit sofort möglich
  room2.finish()
})

test('Engine: Rejoin nach Reload behält Punktestand', () => {
  const { id: quizId } = saveQuiz(
    { title: 'Q2', description: '', questions: [{ text: '?', answers: ['a', 'b', 'c', 'd'], correct_index: 0, time_limit: 5 }] },
    'test@example.org'
  )
  const game = createGame(quizId, 'test@example.org')
  const room = createRoom(game)
  room.joinPlayer('x@example.org', 'X')
  room.start()
  const again = room.joinPlayer('x@example.org', 'X')
  assert.equal(room.participants.size, 1)
  assert.equal(again.nickname, 'X')
})

test('Historie führt Teilnehmernamen mit Punkten', () => {
  const { id: quizId } = saveQuiz(
    { title: 'Q3', description: '', questions: [{ text: '?', answers: ['a', 'b', 'c', 'd'], correct_index: 0, time_limit: 5 }] },
    'test@example.org'
  )
  const room = createRoom(createGame(quizId, 'test@example.org'))
  const a = room.joinPlayer('a@example.org', 'Anna')
  room.joinPlayer('b@example.org', 'Ben')
  room.start()
  room.submitAnswer(a, 0) // Anna richtig
  room.endQuestion()
  room.next()
  const hist = gameHistory(quizId)
  assert.deepEqual(hist[0].players, [
    { nickname: 'Anna', score: hist[0].players[0].score },
    { nickname: 'Ben', score: 0 },
  ])
  assert.ok(hist[0].players[0].score > 0)
})
