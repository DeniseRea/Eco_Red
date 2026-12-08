import { Navigate, Outlet } from 'react-router'
import { useSession } from '../../lib/session'
import { Spinner } from '../../ui'

/** Solo operadores. Sin sesión de operador, manda al login. */
export default function ConsoleLayout() {
  const { loading, profile } = useSession()
  if (loading) return <Spinner />
  if (profile?.role !== 'operador') return <Navigate to="/consola/login" replace />
  return <Outlet />
}
