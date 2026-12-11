import crypto from 'node:crypto'
import { config, oauthConfigured } from './config.js'
import { upsertUser } from './db.js'

const SESSION_COOKIE = 'fq_session'
const STATE_COOKIE = 'fq_oauth_state'
const RETURN_COOKIE = 'fq_return_to'
const SESSION_MAX_AGE = 7 * 24 * 3600 // Sekunden

function cookieAttrs(extra = '') {
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${config.cookieSecure ? '; Secure' : ''}${extra}`
}

export function parseCookies(header) {
  const out = {}
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

export function signSession(payload) {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + SESSION_MAX_AGE * 1000 })
  ).toString('base64url')
  const mac = crypto.createHmac('sha256', config.sessionSecret).update(body).digest('base64url')
  return `${body}.${mac}`
}

export function readSession(req) {
  const raw = parseCookies(req.headers.cookie)[SESSION_COOKIE]
  if (!raw) return null
  const [body, mac] = String(raw).split('.')
  if (!body || !mac) return null
  const expected = crypto.createHmac('sha256', config.sessionSecret).update(body).digest('base64url')
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url'))
    if (!payload.exp || payload.exp < Date.now()) return null
    return { email: payload.email, name: payload.name, role: payload.role }
  } catch {
    return null
  }
}

export function setSessionCookie(res, payload) {
  res.append('Set-Cookie', `${SESSION_COOKIE}=${signSession(payload)}; ${cookieAttrs()}`)
}

export function clearSessionCookie(res) {
  res.append('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
}

// ---------- Microsoft Entra ID (OAuth 2.0 Authorization Code Flow) ----------

export function redirectUri(req) {
  return config.redirectUri || `${req.protocol}://${req.get('host')}/api/auth/callback`
}

export function loginRedirect(req) {
  if (!oauthConfigured()) throw new Error('OAuth ist nicht konfiguriert (MS_TENANT_ID / MS_CLIENT_ID / MS_CLIENT_SECRET fehlen).')
  const state = crypto.randomBytes(16).toString('hex')
  const params = new URLSearchParams({
    client_id: config.msClientId,
    response_type: 'code',
    redirect_uri: redirectUri(req),
    scope: 'openid profile email',
    state,
    response_mode: 'query',
  })
  const url = `https://login.microsoftonline.com/${config.msTenantId}/oauth2/v2.0/authorize?${params}`
  return { url, state }
}

export function oauthStateCookie(state) {
  // Nur für den Callback-Pfad, kurzlebig
  return `${STATE_COOKIE}=${state}; Path=/api/auth/callback; HttpOnly; SameSite=Lax; Max-Age=600`
}

// Nur interne Pfade als Rückkehrziel erlauben (kein Open Redirect)
export function safeReturnTo(value) {
  const v = String(value || '')
  return v.startsWith('/') && !v.startsWith('//') ? v : null
}

export function returnToCookie(returnTo) {
  return `${RETURN_COOKIE}=${encodeURIComponent(returnTo)}; Path=/api/auth/callback; HttpOnly; SameSite=Lax; Max-Age=600`
}

export async function exchangeCode(code, req) {
  const res = await fetch(`https://login.microsoftonline.com/${config.msTenantId}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.msClientId,
      client_secret: config.msClientSecret,
      grant_type: 'authorization_code',
      code: String(code),
      redirect_uri: redirectUri(req),
      scope: 'openid profile email',
    }),
  })
  const data = await res.json()
  // id_token kommt direkt vom Token-Endpoint über TLS – Payload darf hier verarbeitet werden
  const idToken = data.id_token
  if (!res.ok || !idToken) {
    const detail = data.error_description || data.error || `HTTP ${res.status}`
    throw new Error(`Token-Austausch mit Microsoft fehlgeschlagen: ${detail}`)
  }
  const claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url'))
  const email = String(claims.email || claims.preferred_username || '').toLowerCase()
  if (!email || !email.includes('@')) throw new Error('Microsoft-Konto ohne E-Mail-Adresse.')
  const name = String(claims.name || email.split('@')[0]).slice(0, 80)
  const role = config.adminEmails.has(email) ? 'host' : 'player'
  upsertUser(email, name, role)
  return { email, name, role }
}
