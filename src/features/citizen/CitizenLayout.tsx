import { useEffect, useState } from 'react'
import { Navigate, Outlet, useMatch } from 'react-router'
import { ensureAnonSession, getMyProfile } from '../../lib/api'
import { useSession } from '../../lib/session'
import type { Profile } from '../../lib/types'
import { Banner, Button, Spinner } from '../../ui'
import { CitizenFrame } from './CitizenFrame'
import { useSectorAlert } from './hooks/useSectorAlert'

export interface CitizenContext extends ReturnType<typeof useSectorAlert> {
  profile: Profile | null
  setProfile: (profile: Profile) => void
}

type Access =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; userId: string | null; profile: Profile | null }

let startingSession: Promise<void> | undefined

function startSession() {
  startingSession ??= ensureAnonSession().finally(() => {
    startingSession = undefined
  })
  return startingSession
}

export default function CitizenLayout() {
  const { loading, userId } = useSession()
  const registering = useMatch('/app/registro')
  const [attempt, setAttempt] = useState(0)
  const [access, setAccess] = useState<Access>({ status: 'loading' })

  useEffect(() => {
    if (loading) return

    let current = true
    const session = userId ? Promise.resolve() : startSession()

    void session
      .then(getMyProfile)
      .then((profile) => {
        if (current) setAccess({ status: 'ready', userId, profile })
      })
      .catch(() => {
        if (current) setAccess({ status: 'error' })
      })

    return () => {
      current = false
    }
  }, [attempt, loading, userId])

  const ready = !loading && access.status === 'ready' && access.userId === userId
  const sectorAlert = useSectorAlert(ready && access.profile?.role !== 'operador' ? access.profile?.sector_id : null)

  if (!ready) {
    return (
      <CitizenFrame title="EcoFénix Red" back="/">
        <h1>Tu acceso ciudadano</h1>
        {access.status === 'error' ? (
          <>
            <Banner tone="warn">No pudimos abrir tu sesión. Revisa tu conexión e inténtalo de nuevo.</Banner>
            <Button onClick={() => {
              setAccess({ status: 'loading' })
              setAttempt((value) => value + 1)
            }}>
              Reintentar
            </Button>
          </>
        ) : (
          <Spinner label="Abriendo tu sesión…" />
        )}
      </CitizenFrame>
    )
  }

  const profile = access.profile
  if (profile?.role === 'operador') return <Navigate to="/consola" replace />
  if (!profile && !registering) return <Navigate to="/app/registro" replace />
  if (profile && registering) return <Navigate to="/app" replace />

  const context: CitizenContext = {
    ...sectorAlert,
    profile,
    setProfile: (savedProfile) => setAccess({ status: 'ready', userId, profile: savedProfile }),
  }
  return <Outlet context={context} />
}
