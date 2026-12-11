/**
 * Live-Rauchtest: komplette Runde mit Host + 2 Spielern über echte WebSockets.
 * Aufruf: node smoke.live.mjs  (startet selbst einen Server auf Port 3999, In-Memory-DB)
 * Demo-Quiz, Frage 1: richtige Antwort = Index 0, Frage 2: Index 2.
 */
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { WebSocket } from 'ws'

const PORT = 3999
const BASE = `http://localhost:${PORT}`

const server = spawn('node', ['index.js'], {
  cwd: import.meta.dirname,
  env: { ...process.env, DEV_LOGIN: '1', SESSION_SECRET: 'smoke', PORT: String(PORT), FIQUIZ_DB: ':memory:', FIQUIZ_READ_GRACE_MS: '0' },
  stdio: 'ignore',
})
await sleep(1500)

let failed = false
const check = (name, cond) => {
  console.log(`${cond ? '✓' : '✗'} ${name}`)
  if (!cond) failed = true
}

async function login(email, role = 'player') {
  const res = await fetch(`${BASE}/api/auth/dev-login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, name: email, role }),
  })
  return res.headers.get('set-cookie').split(';')[0]
}

const connect = (cookie) =>
  new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${PORT}/ws`, { headers: { cookie } })
    ws.once('open', () => resolve(ws))
    ws.once('error', reject)
  })

const send = (ws, msg) => ws.send(JSON.stringify(msg))

function waitFor(ws, pred, timeoutMs = 6000, label = 'Nachricht') {
  return new Promise((resolve, reject) => {
    const on = (data) => {
      let m
      try {
        m = JSON.parse(data.toString())
      } catch {
        return
      }
      if (m.type === 'error') {
        clearTimeout(timer)
        reject(new Error(`Server-Fehler: ${m.message}`))
        return
      }
      if (pred(m)) {
        clearTimeout(timer)
        resolve(m)
      }
    }
    const timer = setTimeout(() => {
      ws.off('message', on)
      reject(new Error(`Timeout beim Warten auf: ${label}`))
    }, timeoutMs)
    ws.on('message', on)
  })
}

try {
  const hostCookie = await login('host@test.de', 'host')
  const aCookie = await login('a@test.de')
  const bCookie = await login('b@test.de')

  const quizzes = await (await fetch(`${BASE}/api/quizzes`, { headers: { cookie: hostCookie } })).json()
  check('Quizliste enthält Demo-Quiz mit 5 Fragen', quizzes.length >= 1 && quizzes[0].question_count === 5)

  const game = await (
    await fetch(`${BASE}/api/games`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: hostCookie },
      body: JSON.stringify({ quizId: quizzes[0].id }),
    })
  ).json()
  check('Runde mit 6-stelliger PIN erstellt', /^\d{6}$/.test(game.pin))
  const activeMeta = await (await fetch(`${BASE}/api/games/active`, { headers: { cookie: hostCookie } })).json()
  check(
    'games/active liefert ID, quizId und createdBy',
    activeMeta[0]?.id === game.id && activeMeta[0]?.quizId === quizzes[0].id && activeMeta[0]?.createdBy === 'host@test.de'
  )

  const host = await connect(hostCookie)
  const a = await connect(aCookie)
  const b = await connect(bCookie)

  // Lobby: Host sieht beide Teilnehmer
  const lobbyP = waitFor(host, (m) => m.game?.phase === 'lobby' && m.game.participants.length === 2, 6000, 'Lobby mit 2 Teilnehmern')
  send(host, { type: 'join-host', gameId: game.id })
  send(a, { type: 'join', pin: game.pin, nickname: 'Anna' })
  send(b, { type: 'join', pin: game.pin, nickname: 'Ben' })
  await lobbyP
  check('Host sieht beide Teilnehmer in der Lobby', true)

  // Frage 1: Anna richtig (Index 0), Ben falsch -> Frage endet automatisch
  const aQ1P = waitFor(a, (m) => m.game?.phase === 'question', 6000, 'Frage 1')
  send(host, { type: 'host', action: 'start' })
  const aQ1 = await aQ1P
  check('Spieler erhält Frage mit 4 Antworten, ohne Auflösung', aQ1.game.question?.answers?.length === 4 && aQ1.game.correctIndex === null)

  const bEnd1P = waitFor(b, (m) => m.game?.phase === 'results' && m.game.questionIndex === 0, 6000, 'Ergebnis Frage 1')
  const aEnd1P = waitFor(a, (m) => m.game?.phase === 'results' && m.game.questionIndex === 0, 6000, 'Ergebnis Frage 1')
  send(a, { type: 'answer', choice: 0 })
  send(b, { type: 'answer', choice: 1 })
  // Antwort ändern: Ben korrigiert auf die richtige Antwort – der letzte Stand zählt
  send(b, { type: 'answer', choice: 0 })
  await sleep(100)
  send(host, { type: 'host', action: 'end-question' })
  const aEnd1 = await aEnd1P
  const bEnd1 = await bEnd1P
  check('Anna: richtig mit Punkten', aEnd1.you.lastResult.correct === true && aEnd1.you.lastResult.points >= 500)
  check('Ben: geändert auf richtig, bekommt Punkte', bEnd1.you.lastResult.correct === true && bEnd1.you.lastResult.points >= 500)
  check('Auflösung + Verteilung vorhanden', aEnd1.game.correctIndex === 0 && Array.isArray(aEnd1.game.counts))

  // Frage 2: beide falsch (richtig wäre Index 2)
  const aQ2P = waitFor(a, (m) => m.game?.phase === 'question' && m.game.questionIndex === 1, 6000, 'Frage 2')
  send(host, { type: 'host', action: 'next' })
  await aQ2P
  const aEnd2P = waitFor(a, (m) => m.game?.phase === 'results' && m.game.questionIndex === 1, 6000, 'Ergebnis Frage 2')
  send(a, { type: 'answer', choice: 3 })
  send(b, { type: 'answer', choice: 3 })
  await sleep(100)
  send(host, { type: 'host', action: 'end-question' })
  await aEnd2P
  check('Frage 2 gespielt, beide ohne Punkte', true)

  // Frage 3 starten und Runde vorzeitig beenden
  const hostQ3P = waitFor(host, (m) => m.game?.phase === 'question' && m.game.questionIndex === 2, 6000, 'Frage 3')
  send(host, { type: 'host', action: 'next' })
  await hostQ3P
  const aFinalP = waitFor(a, (m) => m.game?.phase === 'finished', 6000, 'Ende')
  send(host, { type: 'host', action: 'end' })
  const aFinal = await aFinalP
  check('Endrangliste: Anna Platz 1', aFinal.game.leaderboard?.[0]?.nickname === 'Anna' && aFinal.game.leaderboard[0].isYou === true)

  // Reload nach Rundenende: bestehender Spieler darf wieder zuschauen
  const aReloadP = waitFor(a, (m) => m.game?.phase === 'finished', 6000, 'Reload nach Ende')
  send(a, { type: 'join', pin: game.pin, nickname: 'Anna' })
  await aReloadP
  check('Spieler-Reload nach Rundenende zeigt Endstand', true)

  // Runde abbrechen: beendet die Runde für alle, das Quiz bleibt bestehen
  const g3 = await (
    await fetch(`${BASE}/api/games`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: hostCookie },
      body: JSON.stringify({ quizId: quizzes[0].id }),
    })
  ).json()
  const aCancelP = waitFor(a, (m) => m.game?.phase === 'finished' && m.game.pin === g3.pin, 6000, 'Abbruch-Ende')
  send(a, { type: 'join', pin: g3.pin, nickname: 'Anna' })
  await sleep(100)
  const cancelForbidden = await fetch(`${BASE}/api/games/${g3.id}/cancel`, { method: 'POST', headers: { cookie: aCookie } })
  check('Fremde Runde darf nicht abgebrochen werden', cancelForbidden.status === 403)
  const cancelRes = await fetch(`${BASE}/api/games/${g3.id}/cancel`, { method: 'POST', headers: { cookie: hostCookie } })
  check('Runde abgebrochen', cancelRes.ok)
  const activeAfterCancel = await (await fetch(`${BASE}/api/games/active`, { headers: { cookie: hostCookie } })).json()
  check('Abgebrochene Runde nicht mehr aktiv', Array.isArray(activeAfterCancel) && !activeAfterCancel.some((r) => r.id === g3.id))
  const aCancel = await aCancelP
  check('Spieler sieht Rundenende nach Abbruch', aCancel.game.phase === 'finished')

  // Historie: Runde ist pro Quiz mit Teilnehmernamen und Punkten gelistet
  const hist = await (await fetch(`${BASE}/api/quizzes/${quizzes[0].id}/history`, { headers: { cookie: hostCookie } })).json()
  check('Historie listet Teilnehmer mit Punkten', hist.some((r) => r.players.length >= 2 && r.players.some((p) => p.nickname === 'Anna' && p.score > 0)))

  // Quiz mit laufender Runde löschen -> Runde wird beendet und aus der Liste genommen
  const g2 = await (
    await fetch(`${BASE}/api/games`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: hostCookie },
      body: JSON.stringify({ quizId: quizzes[0].id }),
    })
  ).json()
  const aGhostP = waitFor(a, (m) => m.game?.phase === 'finished' && m.game.pin === g2.pin, 6000, 'Geister-Runden-Ende')
  send(a, { type: 'join', pin: g2.pin, nickname: 'Anna' }) // Spieler tritt der zweiten Runde bei
  await sleep(100)
  const del = await fetch(`${BASE}/api/quizzes/${quizzes[0].id}`, { method: 'DELETE', headers: { cookie: hostCookie } })
  check('Quiz mit laufender Runde gelöscht', del.ok)
  const activeAfter = await (await fetch(`${BASE}/api/games/active`, { headers: { cookie: hostCookie } })).json()
  check('Keine aktiven Runden mehr', Array.isArray(activeAfter) && activeAfter.length === 0)
  const aGhost = await aGhostP
  check('Spieler sieht Rundenende nach Löschung', aGhost.game.phase === 'finished')

  ;[host, a, b].forEach((ws) => ws.close())
} catch (err) {
  console.error('✗ Abbruch:', err.message)
  failed = true
} finally {
  server.kill()
  process.exit(failed ? 1 : 0)
}
