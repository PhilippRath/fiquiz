import { useState } from 'react'

/** Dunkel-/Hellmodus, persistiert in localStorage, Standard folgt dem System. */
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () =>
    setDark((d) => {
      const next = !d
      document.documentElement.classList.toggle('dark', next)
      try {
        localStorage.setItem('fq-theme', next ? 'dark' : 'light')
      } catch {
        /* localStorage nicht verfügbar */
      }
      return next
    })
  return { dark, toggle }
}
