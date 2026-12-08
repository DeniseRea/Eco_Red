// Contexto de sesión y perfil compartido por /app y /consola.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import { getMyProfile } from './api'
import type { Profile } from './types'

interface SessionState {
  /** true mientras se lee la sesión y el perfil la primera vez. */
  loading: boolean
  userId: string | null
  isAnonymous: boolean
  profile: Profile | null
  reloadProfile: () => Promise<void>
}

const SessionContext = createContext<SessionState | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)

  const reloadProfile = useCallback(async () => {
    setProfile(await getMyProfile())
  }, [])

  useEffect(() => {
    let alive = true
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return
      setUserId(session?.user.id ?? null)
      setIsAnonymous(session?.user.is_anonymous ?? false)
      // Fuera del callback para no bloquear el cliente de auth.
      setTimeout(() => {
        getMyProfile()
          .then((p) => alive && setProfile(p))
          .catch(() => alive && setProfile(null))
          .finally(() => alive && setLoading(false))
      }, 0)
    })
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({ loading, userId, isAnonymous, profile, reloadProfile }),
    [loading, userId, isAnonymous, profile, reloadProfile],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession debe usarse dentro de <SessionProvider>')
  return ctx
}
