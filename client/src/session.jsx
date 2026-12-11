import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'

const SessionCtx = createContext({ user: null, loading: true, refresh: () => {} })

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = () =>
    api('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

  useEffect(() => {
    refresh()
  }, [])

  const value = useMemo(() => ({ user, loading, refresh }), [user, loading])
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>
}

export const useSession = () => useContext(SessionCtx)
