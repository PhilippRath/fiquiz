import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * WebSocket mit automatischem Reconnect. Beim Verbindungsaufbau wird die
 * Join-Nachricht erneut gesendet, damit Spieler/Host nach einem Abbruch
 * wieder den aktuellen Spielstand (Snapshot) erhalten.
 */
export function useGameSocket(onMessage) {
  const cb = useRef(onMessage)
  cb.current = onMessage
  const wsRef = useRef(null)
  const retryRef = useRef(null)
  const joinRef = useRef(null)
  const [connected, setConnected] = useState(false)

  const connect = useCallback((joinMessage) => {
    joinRef.current = joinMessage
    clearTimeout(retryRef.current)
    wsRef.current?.close()
    const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`
    const ws = new WebSocket(url)
    wsRef.current = ws
    ws.onopen = () => {
      setConnected(true)
      if (joinRef.current) ws.send(JSON.stringify(joinRef.current))
    }
    ws.onmessage = (e) => {
      try {
        cb.current(JSON.parse(e.data))
      } catch {
        /* ungültige Nachricht ignorieren */
      }
    }
    ws.onclose = () => {
      setConnected(false)
      if (joinRef.current) {
        retryRef.current = setTimeout(() => connect(joinRef.current), 2000)
      }
    }
  }, [])

  const send = useCallback((msg) => {
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
  }, [])

  // stop: Reconnect beenden (z. B. wenn die Runde vorbei ist)
  const stop = useCallback(() => {
    joinRef.current = null
    clearTimeout(retryRef.current)
    wsRef.current?.close()
  }, [])

  useEffect(() => () => stop(), [stop])

  return { connect, send, stop, connected }
}
