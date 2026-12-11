import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

// .env-Datei laden (falls vorhanden), vorhandene Umgebungsvariablen gewinnen
const envPath = path.join(import.meta.dirname, '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
}

if (!process.env.SESSION_SECRET) {
  console.warn('[config] SESSION_SECRET ist nicht gesetzt – verwende Zufallswert (Sitzungen verfallen bei jedem Neustart).')
}

export const config = {
  port: Number(process.env.PORT || 3001),
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  cookieSecure: process.env.COOKIE_SECURE === '1',
  msTenantId: process.env.MS_TENANT_ID || '',
  msClientId: process.env.MS_CLIENT_ID || '',
  msClientSecret: process.env.MS_CLIENT_SECRET || '',
  redirectUri: process.env.REDIRECT_URI || '',
  adminEmails: new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  ),
  devLogin: process.env.DEV_LOGIN === '1',
}

export function oauthConfigured() {
  return Boolean(config.msTenantId && config.msClientId && config.msClientSecret)
}
