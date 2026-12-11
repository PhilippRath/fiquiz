import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { useSession } from './session'
import { useTheme } from './theme'
import { SunIcon, MoonIcon } from './components/Icons'
import Home from './pages/Home'
import Play from './pages/Play'
import Host from './pages/Host'
import Admin from './pages/Admin'
import QuizEditor from './pages/QuizEditor'

function Header() {
  const { dark, toggle } = useTheme()
  const { user, refresh } = useSession()
  const navigate = useNavigate()

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    await refresh()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-neutral-100/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link to="/" className="rounded-lg text-lg font-extrabold tracking-tight focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70">
          FI<span className="text-sfz-deep dark:text-sfz">Quiz</span>
        </Link>
        <nav aria-label="Hauptnavigation" className="ml-4 flex gap-1 text-sm font-medium">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
                isActive ? 'bg-neutral-200 dark:bg-neutral-800' : 'hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
              }`
            }
          >
            Start
          </NavLink>
          {user?.role === 'host' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 ${
                  isActive ? 'bg-neutral-200 dark:bg-neutral-800' : 'hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70'
                }`
              }
            >
              Verwaltung
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-pressed={dark}
            className="grid size-10 place-items-center rounded-lg hover:bg-neutral-200/70 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:hover:bg-neutral-800"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            <span className="sr-only">{dark ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'}</span>
          </button>
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-40 truncate rounded-lg bg-neutral-200 px-3 py-2 text-sm dark:bg-neutral-800" title={user.email}>
                {user.name}
                <span className="sr-only">, angemeldet</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-neutral-200/70 focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70 dark:hover:bg-neutral-800"
              >
                Abmelden
              </button>
            </div>
          ) : (
            <a
              href={`/api/auth/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`}
              className="rounded-lg bg-sfz px-4 py-2 text-sm font-semibold text-anthracite hover:bg-sfz-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sfz/70"
            >
              Anmelden
            </a>
          )}
        </div>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:rounded-lg focus:bg-sfz focus:px-4 focus:py-2 focus:text-anthracite"
      >
        Zum Inhalt springen
      </a>
      <Header />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/host/:id" element={<Host />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/neu" element={<QuizEditor />} />
          <Route path="/admin/quiz/:id" element={<QuizEditor />} />
          <Route path="*" element={<h1 className="text-2xl font-bold">Seite nicht gefunden</h1>} />
        </Routes>
      </main>
      <footer className="border-t border-neutral-200 py-4 text-center text-sm text-meta dark:border-neutral-800 dark:text-neutral-400">
        FIQuiz – Daily Quiz für die Ausbildung
      </footer>
    </div>
  )
}
