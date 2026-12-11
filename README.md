# FIQuiz – Daily Quiz für die Ausbildung

Kahoot-artiges Live-Quiz für Dailys in der Ausbildung: **Ausbilder** stellen Quizze zusammen und starten Live-Runden, **Azubis und Teilnehmer** treten per PIN bei und antworten in Echtzeit.

## Screenshots

| | |
| --- | --- |
| ![Startseite](docs/screenshots/home-light.png) | ![Frage mit Lesezeit](docs/screenshots/play-question.png) |
| ![Lobby](docs/screenshots/play-lobby.png) | ![Host-Lobby mit PIN und QR-Code](docs/screenshots/host-lobby.png) |
| ![Auswertung einer Frage](docs/screenshots/play-results.png) | ![Rundenende](docs/screenshots/play-finished.png) |
| ![Dark Mode](docs/screenshots/play-finished-dark.png) | ![Quiz-Verwaltung mit Historie](docs/screenshots/admin-historie.png) |

## Features

**Spiel**
- Live-Runden per **6-stelliger PIN** oder **QR-Code** betreten; Kahoot-Stil: 4 farbige Antwortkacheln mit Formen und Buchstaben (Tasten **1–4**)
- **Lesezeit** vor jeder Frage – das Punktezählen startet erst danach, damit alle Antworten in Ruhe lesen können
- **Punkte nach Geschwindigkeit** (500–1000); Antworten lassen sich bis zum Ende der Frage **ändern**
- **Hinweise** (💡) erscheinen automatisch in der Auswertung und der Rundenübersicht
- **Rundenübersicht** am Ende: alle Fragen mit eigener Antwort, richtiger Lösung und Hinweis
- **Ausbilder** werden separat unter der Topliste geführt – ohne Wertung, mit ausklappbaren Antworten je Frage
- **Quick Byte**: einzelne oder mehrere Fragen eines Quiz als Kurz-Runde für den Daily
- Zwischenrangliste nach jeder Frage, Endrangliste am Rundenende

**Verwaltung (Ausbilder)**
- Quizze anlegen und bearbeiten: je Frage Text, optionaler **Quellcode** mit Syntax-Highlighting, 4 Antworten, Hinweis, Zeitlimit 5–120 s
- **Kategorien** mit Filter-Chips, **CSV-Import** (inkl. Code-Spalte, Beispiel-CSV zum Download)
- **Historie** je Quiz: vergangene Runden mit Teilnehmern und Punkten
- Laufende Runden abbrechen; eigene aktive Runden fortsetzen
- **Quiz-Bibliothek** als Import-Skripte (`server/import-*.mjs`, idempotent)

**Plattform**
- Anmeldung über **OAuth mit Office 365 / Microsoft Entra ID**; `ADMIN_EMAILS` bestimmt die Fragensteller
- **Dark- und Light-Mode** (folgt dem System, umschaltbar), SFZ Corporate Design
- **Barrierefreiheit**: Tastaturbedienung, Screenreader-Durchsagen (`aria-live`), Formen statt nur Farben, ausreichende Kontraste, `prefers-reduced-motion`
- Deployment mit **Docker + Traefik** auf einem Port (API + WebSocket + statisches Frontend)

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

> Ohne Azure-Konfiguration: in `server/.env` den Wert `DEV_LOGIN=1` setzen – dann gibt es im development-Modus eine Anmeldung ohne Microsoft (nur für lokale Entwicklung!). Der Dev-Login ist automatisch Fragensteller.

## Microsoft Entra ID (Office 365) einrichten

1. [Azure Portal](https://portal.azure.com) → **Microsoft Entra ID** → **App-Registrierungen** → **Neue Registrierung**
2. Name z. B. `FIQuiz`, Kontotyp „Nur Karten in diesem Organisationsverzeichnis“
3. **Umleitungs-URI** (Web):
   - Entwicklung: `http://localhost:5173/api/auth/callback`
   - Produktion: `https://deine-domain/api/auth/callback`
4. **Zertifikate und Geheimnisse** → neuen **Clientgeheimnis-Wert** kopieren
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

- **Quiz erstellen:** Verwaltung → „Neues Quiz“ → Fragen mit 4 Antworten, richtige Antwort markieren, optional Code und Hinweis, Zeitlimit 5–120 s.
- **CSV-Import:** Verwaltung → „CSV-Import“ → Beispieldatei herunterladen, ausfüllen, hochladen.
- **Runde starten:** Verwaltung → Play-Button → Host-Bildschirm zeigt PIN und QR-Code; Start erst ab 1 Teilnehmer. Fragerhythmus steuert der Host („Nächste Frage“, vorzeitiges Beenden).
- **Quick Byte:** Verwaltung → Blitz-Button → eine oder mehrere Fragen ankreuzen → Runde starten.
- **Teilnehmen:** Startseite → PIN eingeben → Anzeigename → los (oder QR-Code scannen).
- Nach der letzten Frage erscheinen Endrangliste und die Fragen im Überblick. Ergebnisse liegen in der SQLite-Datenbank (`server/data/`).

## Tests

```bash
npm test        # Engine-Tests (Punktevergabe, Rundenablauf, Quick Byte, Lesezeit, Rejoin, Historie)
npm run test:live  # End-to-End-Smoke-Test mit echten WebSockets gegen einen lokalen Server
```

## Struktur

```
server/   Express + WebSocket + SQLite (db, auth, game engine, Tests, Import-Skripte)
client/   React-App (Spieler-, Host- und Verwaltungsseiten)
docs/     Screenshots
```
