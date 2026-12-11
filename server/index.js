import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { WebSocketServer } from 'ws'
import { config, oauthConfigured } from './config.js'
import { listQuizzes, getQuiz, saveQuiz, deleteQuiz, createGame, getGame, gameHistory } from './db.js'
import {
  readSession,
  setSessionCookie,
  clearSessionCookie,
  parseCookies,
  loginRedirect,
  oauthStateCookie,
  returnToCookie,
  safeReturnTo,
  exchangeCode,
} from './auth.js'
import { rooms, createRoom, roomByPin } from './game.js'

const app = express()
app.set('trust proxy', 1)
app.use(express.json())

// Sitzung an jeden Request hängen; Rolle live aus ADMIN_EMAILS ableiten,
// damit neue Fragensteller ohne erneute Anmeldung wirksam werden
app.use((req, _res, next) => {
  req.user = readSession(req)
  if (req.user && config.adminEmails.has(req.user.email)) req.user.role = 'host'
  next()
})

const api = express.Router()

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Nicht angemeldet.' })
  next()
}

function requireHost(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Nicht angemeldet.' })
  if (req.user.role !== 'host') return res.status(403).json({ message: 'Nur für Fragensteller (Ausbilder).' })
  next()
}

// ---------- Authentifizierung ----------

api.get('/auth/me', (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Nicht angemeldet.' })
  res.json(req.user)
})

api.get('/auth/login', (req, res) => {
  try {
    const { url, state } = loginRedirect(req)
    res.append('Set-Cookie', oauthStateCookie(state))
    res.append('Set-Cookie', returnToCookie(safeReturnTo(req.query.returnTo) || '/'))
    res.redirect(url)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

api.get('/auth/callback', async (req, res) => {
  try {
    const { code, state } = req.query
    const expected = parseCookies(req.headers.cookie)['fq_oauth_state']
    if (!state || !expected || state !== expected) throw new Error('Ungültiger OAuth-State.')
    const user = await exchangeCode(code, req)
    setSessionCookie(res, user)
    const dest = safeReturnTo(parseCookies(req.headers.cookie)['fq_return_to']) || '/'
    res.append('Set-Cookie', 'fq_oauth_state=; Path=/api/auth/callback; HttpOnly; SameSite=Lax; Max-Age=0')
    res.append('Set-Cookie', 'fq_return_to=; Path=/api/auth/callback; HttpOnly; SameSite=Lax; Max-Age=0')
    res.redirect(dest)
  } catch (err) {
    console.error('[auth] Callback fehlgeschlagen:', err.message)
    res.redirect('/?loginError=1')
  }
})

api.post('/auth/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

// shortcut: nur mit DEV_LOGIN=1 aktiv – umgeht Microsoft für die lokale Entwicklung
if (config.devLogin) {
  console.warn('[auth] DEV_LOGIN ist aktiv – Anmeldung ohne Microsoft möglich!')
  api.post('/auth/dev-login', (req, res) => {
    const email = String(req.body?.email || 'dev@localhost').toLowerCase()
    const name = String(req.body?.name || 'Entwicklung').slice(0, 80)
    const user = { email, name, role: req.body?.role === 'player' ? 'player' : 'host' }
    setSessionCookie(res, user)
    res.json(user)
  })
}

// ---------- Quiz-Verwaltung (Fragensteller) ----------

api.get('/quizzes', requireHost, (_req, res) => {
  res.json(listQuizzes())
})

api.get('/quizzes/:id', requireHost, (req, res) => {
  const data = getQuiz(Number(req.params.id))
  if (!data) return res.status(404).json({ message: 'Quiz nicht gefunden.' })
  res.json(data)
})

api.post('/quizzes', requireHost, (req, res) => {
  const result = saveQuiz(req.body, req.user.email)
  if (result.errors) return res.status(400).json({ message: result.errors.join(' '), errors: result.errors })
  res.status(201).json(result)
})

api.put('/quizzes/:id', requireHost, (req, res) => {
  const result = saveQuiz({ ...req.body, id: Number(req.params.id) }, req.user.email)
  if (result.errors) return res.status(400).json({ message: result.errors.join(' '), errors: result.errors })
  res.json(result)
})

api.delete('/quizzes/:id', requireHost, (req, res) => {
  const id = Number(req.params.id)
  if (!getQuiz(id)) return res.status(404).json({ message: 'Quiz nicht gefunden.' })
  // Laufende Runden des Quiz sauber beenden, damit niemand in einer Geister-Runde hängen bleibt
  for (const room of rooms.values()) {
    if (room.quiz.id === id) {
      room.finish()
      rooms.delete(room.id)
    }
  }
  if (!deleteQuiz(id)) return res.status(404).json({ message: 'Quiz nicht gefunden.' })
  res.json({ ok: true })
})

// ---------- Runden starten (Fragensteller) ----------

api.post('/games', requireHost, (req, res) => {
  const game = createGame(Number(req.body?.quizId), req.user.email, req.body?.questionIndices)
  if (!game) return res.status(400).json({ message: 'Quiz existiert nicht oder hat keine Fragen.' })
  createRoom(game)
  res.status(201).json({ id: game.id, pin: game.pin })
})

// Laufende Runde abbrechen – nur durch den Ersteller, Quiz bleibt bestehen
api.post('/games/:id/cancel', requireHost, (req, res) => {
  const room = rooms.get(Number(req.params.id))
  if (!room || room.phase === 'finished') return res.status(404).json({ message: 'Runde nicht gefunden.' })
  if (room.createdBy !== req.user.email)
    return res.status(403).json({ message: 'Nur der Ersteller kann die Runde abbrechen.' })
  room.finish() // Teilnehmer sehen das Rundenende, Spiel wird in der DB beendet
  rooms.delete(room.id)
  res.json({ ok: true })
})

api.get('/quizzes/:id/history', requireHost, (req, res) => {
  res.json(gameHistory(Number(req.params.id)))
})

// Aktuell laufende Runden (für Startseite / QR-Codes / Fortsetzen durch den Host)
api.get('/games/active', requireAuth, (req, res) => {
  res.json(
    [...rooms.values()]
      .filter((r) => r.phase !== 'finished')
      .map((r) => ({
        id: r.id,
        quizId: r.quiz.id,
        createdBy: r.createdBy,
        quickByte: r.quickByte,
        pin: r.pin,
        title: r.quiz.title,
        category: r.quiz.category || '',
        status: r.phase,
        participants: r.participants.size,
        questionIndex: r.qIndex,
        total: r.questions.length,
      }))
  )
})

app.use('/api', api)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Unbekannter API-Endpunkt.' }))

// ---------- Produktions-Build des Clients ausliefern ----------

const distDir = path.join(import.meta.dirname, '..', 'client', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/ws')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// ---------- WebSocket für das Live-Spiel ----------

function sendError(ws, message) {
  if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'error', message }))
}

function handleGameMessage(ws, msg) {
  const user = ws.user

  if (msg.type === 'join') {
    const room = roomByPin(String(msg.pin || ''))
    if (!room) return sendError(ws, 'Keine laufende Runde mit dieser PIN gefunden.')
    const nickname = String(msg.nickname || '').trim().slice(0, 30) || 'Gast'
    const participant = room.joinPlayer(user.email, nickname, user.role)
    if (!participant) return sendError(ws, 'Diese Runde ist bereits beendet.')
    ws.room = room
    ws.participantId = participant.id
    ws.isHost = false
    room.addSocket(ws, { participantId: participant.id, isHost: false })
    return
  }

  if (msg.type === 'join-host') {
    if (user.role !== 'host') return sendError(ws, 'Nur für Fragensteller (Ausbilder).')
    const game = getGame(Number(msg.gameId))
    if (!game) return sendError(ws, 'Runde nicht gefunden.')
    if (game.created_by !== user.email) return sendError(ws, 'Diese Runde wurde von jemand anderem gestartet.')
    const room = rooms.get(game.id)
    if (!room) return sendError(ws, 'Diese Runde ist bereits beendet (Server-Neustart?).')
    ws.room = room
    ws.isHost = true
    room.addSocket(ws, { isHost: true })
    return
  }

  // Ab hier wird ein Raumkontext benötigt
  const room = ws.room
  if (!room) return sendError(ws, 'Bitte zuerst einer Runde beitreten.')

  if (msg.type === 'answer') {
    const participant = room.participants.get(ws.participantId)
    if (!participant) return sendError(ws, 'Du nimmst an dieser Runde nicht teil.')
    room.submitAnswer(participant, Number(msg.choice))
    return
  }

  if (msg.type === 'set-auto-end') {
    if (ws.isHost !== true) return
    room.setAutoEnd(msg.value)
    return
  }

  if (msg.type === 'host') {
    if (ws.isHost !== true) return
    if (msg.action === 'start') room.start()
    else if (msg.action === 'next') room.next()
    else if (msg.action === 'end-question') room.endQuestion()
    else if (msg.action === 'end') room.finish()
    return
  }
}

const server = app.listen(config.port, () => {
  console.log(`[server] FIQuiz läuft auf Port ${config.port}`)
  if (!oauthConfigured() && !config.devLogin) {
    console.warn('[server] Weder Microsoft-OAuth noch DEV_LOGIN konfiguriert – Anmeldung nicht möglich. Siehe server/.env.example')
  }
})

const wss = new WebSocketServer({ noServer: true })
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://x')
  if (url.pathname !== '/ws') return socket.destroy()
  const user = readSession(req)
  if (!user) return socket.destroy()
  wss.handleUpgrade(req, socket, head, (ws) => {
    ws.user = user
    wss.emit('connection', ws, req)
  })
})

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      return
    }
    handleGameMessage(ws, msg)
  })
})

app.use('/api', (err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ message: 'Ungültiger Anfrage-Body.' })
  }
  console.error('[server]', err)
  res.status(500).json({ message: 'Serverfehler.' })
})
