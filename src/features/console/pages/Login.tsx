import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { signInOperator, signOut } from '../../../lib/api'
import { useSession } from '../../../lib/session'
import { Banner, Button, Card, TextInput } from '../../../ui'

export default function Login() {
  const { profile, userId, isAnonymous, reloadProfile } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (profile?.role === 'operador') return <Navigate to="/consola" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signInOperator(email, password)
      await reloadProfile()
    } catch {
      setError('Email o contraseña incorrectos, o la cuenta no es de operador.')
    } finally {
      setBusy(false)
    }
  }

  const loggedAsNonOperator = Boolean(userId && !isAnonymous && profile)

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <Card className="w-full max-w-sm p-6">
        <p className="text-sm font-bold text-ember-500">EcoFénix Red</p>
        <h1 className="mt-1 text-2xl font-bold">Centro de Monitoreo</h1>
        <p className="mt-1 text-muted">Ingreso para operadores del barrio.</p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <TextInput label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextInput
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <Banner tone="danger">{error}</Banner>}
          {loggedAsNonOperator && (
            <Banner tone="warn" title="Esta cuenta no es de operador">
              <button type="button" className="underline" onClick={() => void signOut()}>
                Cerrar sesión
              </button>
            </Banner>
          )}
          <Button type="submit" block loading={busy}>
            Ingresar
          </Button>
        </form>
      </Card>
    </div>
  )
}
