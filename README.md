# FIQuiz – Daily Quiz für die Ausbildung

Kahoot-artiges Live-Quiz für Dailys in der Ausbildung:

- **Fragensteller (Ausbilder)** erstellen Quizze (je Frage Text + 4 Antworten, eine richtig, Zeitlimit) und starten Live-Runden.
- **Azubis / Teilnehmer** melden sich an, treten per 6-stelliger **PIN** bei und antworten live; schnellere richtige Antworten geben mehr Punkte (500–1000). Pro Frage gibt es **einen Versuch**.
- Anmeldung für alle über **OAuth mit Office 365 / Microsoft Entra ID**.
- Dark- und Light-Mode (folgen standardmäßig dem System) und Barrierefreiheit: Tastaturbedienung (Antworten auch mit Tasten **1–4**), Screenreader-Durchsagen, Formen statt nur Farben, ausreichende Kontraste, `prefers-reduced-motion`.

## Technik

- **Server:** Node.js, Express, `ws` (WebSocket), `better-sqlite3` (SQLite)
- **Client:** React (Vite), Tailwind CSS v4, React Router

## Schnellstart (Entwicklung)

```bash
npm install            # Root (concurrently)
npm --prefix server install
npm --prefix client install
npm run dev            # Server :3001 + Vite :5173
```

> Ohne Azure-Konfiguration: in `server/.env` den Wert `DEV_LOGIN=1` setzen – dann gibt es im development-Modus eine Anmeldung ohne Microsoft (nur für lokale Entwicklung!). Für den Test der Ausbilder-Rolle vor dem Login: `curl -X POST http://localhost:3001/api/auth/dev-login -H 'content-type: application/json' -d '{"email":"x@y.z"}'` – nicht nötig, der Dev-Login ist automatisch Fragensteller.

## Microsoft Entra ID (Office 365) einrichten

1. [Azure Portal](https://portal.azure.com) → **Microsoft Entra ID** → **App-Registrierungen** → **Neue Registrierung**
2. Name z. B. `FIQuiz`, Kontotyp „Nur Karten in diesem Organisationsverzeichnis“
3. **Umleitungs-URI** (Web):
   - Entwicklung: `http://localhost:5173/api/auth/callback`
   - Produktion: `https://deine-domain/api/auth/callback`
4. **Zertifikate und Geheimnisse** → neuen **Clientgeheimnis**-Wert kopieren
5. **Übersicht**: Verzeichnis-ID (Mandant) und Anwendungs-ID (Client) kopieren

Dann `server/.env` aus `.env.example` erstellen und ausfüllen.

## Konfiguration (`server/.env`)

| Variable | Bedeutung |
| --- | --- |
| `PORT` | Server-Port (Standard 3001) |
| `SESSION_SECRET` | Zufälliger, langer String für Sitzungs-Cookies |
| `COOKIE_SECURE` | In Produktion hinter HTTPS auf `1` setzen |
| `MS_TENANT_ID` / `MS_CLIENT_ID` / `MS_CLIENT_SECRET` | Entra-ID-App-Daten |
| `REDIRECT_URI` | Exakt die im Azure Portal registrierte URI |
| `ADMIN_EMAILS` | Komma-Liste der E-Mails mit Fragensteller-Rechten |
| `DEV_LOGIN` | `1` = Anmeldung ohne Microsoft (nur Entwicklung!) |

Rollen: E-Mail in `ADMIN_EMAILS` → Fragensteller, alle anderen → Teilnehmer.

## Produktion

```bash
npm run build     # baut client/dist
npm start         # Server liefert Client + API + WebSocket auf einem Port
```

## Deployment mit Docker + Traefik

Voraussetzung: Docker-Host mit vorhandenem Traefik (externes Netzwerk, Standard `proxy`).

```bash
# 1. Auf dem Host: FIQUIZ_HOST setzen (Datei .env neben docker-compose.yaml)
echo "FIQUIZ_HOST=quiz.example.com" > .env
# 2. server/.env füllen (Azure-Werte, SESSION_SECRET, ADMIN_EMAILS)
# 3. Starten
docker compose up -d --build
```

- Traefik-Labels in `docker-compose.yaml` bei Bedarf anpassen (Entrypoint `websecure`, Certresolver `letsencrypt`, Netzwerkname `proxy`).
- `REDIRECT_URI` wird automatisch aus `FIQUIZ_HOST` abgeleitet (`https://<host>/api/auth/callback`) – muss im Azure Portal exakt so registriert sein.
- Die SQLite-Datenbank liegt im Volume `fiquiz-data`.
- WebSocket `/ws` läuft über denselben Router, Traefik leitet Upgrades automatisch weiter.

## Bedienung

- **Quiz erstellen:** Verwaltung → „Neues Quiz“ → Fragen mit 4 Antworten, richtige Antwort markieren, Zeitlimit 5–120 s.
- **Runde starten:** Verwaltung → „Runde starten“ → Host-Bildschirm zeigt PIN groß; Start erst ab 1 Teilnehmer. Fragerhythmus steuert der Host („Nächste Frage“).
- **Teilnehmen:** Startseite → PIN eingeben → Anzeigename → los.
- Nach der letzten Frage erscheint die Endrangliste. Ergebnisse liegen in der SQLite-Datenbank (`server/data/`).

## Tests

```bash
npm test    # Engine-Tests (Punktevergabe, Rundenablauf, Ein-Versuch-Regel, Rejoin)
```

## Struktur

```
server/   Express + WebSocket + SQLite (db, auth, game engine + Tests)
client/   React-App (Spieler-, Host- und Verwaltungsseiten)
```
