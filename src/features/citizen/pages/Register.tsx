import { useEffect, useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router'
import { listSectors, saveMyProfile } from '../../../lib/api'
import { ROLE_LABEL, type ProfileInput, type Sector } from '../../../lib/types'
import { Banner, Button, Checkbox, EmptyState, Select, Spinner, TextArea, TextInput } from '../../../ui'
import { CitizenFrame } from '../CitizenFrame'
import type { CitizenContext } from '../CitizenLayout'

export default function Register() {
  const { setProfile } = useOutletContext<CitizenContext>()
  const [sectors, setSectors] = useState<Sector[] | null>(null)
  const [sectorAttempt, setSectorAttempt] = useState(0)
  const [sectorError, setSectorError] = useState(false)
  const [hasVulnerable, setHasVulnerable] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    void listSectors()
      .then((result) => {
        if (current) setSectors(result)
      })
      .catch(() => {
        if (current) setSectorError(true)
      })
    return () => {
      current = false
    }
  }, [sectorAttempt])

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name') ?? '').trim()
    if (!name) {
      setError('Escribe tu nombre.')
      return
    }

    const input: ProfileInput = {
      display_name: name,
      phone: String(fields.get('phone') ?? ''),
      sector_id: String(fields.get('sector') ?? ''),
      role: fields.get('role') === 'brigadista' ? 'brigadista' : 'vecino',
      address_ref: String(fields.get('address') ?? ''),
      has_vulnerable: hasVulnerable,
      vulnerable_note: String(fields.get('vulnerableNote') ?? ''),
      consent: hasVulnerable && fields.has('consent'),
    }

    setError('')
    setSaving(true)
    try {
      setProfile(await saveMyProfile(input))
    } catch {
      setError('No pudimos guardar tu perfil. Revisa tu conexión e inténtalo de nuevo.')
      setSaving(false)
    }
  }

  return (
    <CitizenFrame
      title="Registro"
      back="/"
      footer={Boolean(sectors?.length) && (
        <div className="space-y-2">
          {error && <Banner tone="warn">{error}</Banner>}
          <Button type="submit" form="citizen-registration" size="lg" block loading={saving}>
            Guardar mi perfil
          </Button>
        </div>
      )}
    >
      <div className="citizen-heading"><h1>Crea tu perfil</h1><p>Elige tu sector para recibir avisos locales.</p></div>
      {sectorError ? (
        <>
          <Banner tone="warn">No pudimos cargar los sectores.</Banner>
          <Button onClick={() => {
            setSectorError(false)
            setSectorAttempt((value) => value + 1)
          }}>
            Reintentar
          </Button>
        </>
      ) : sectors === null ? (
        <Spinner label="Cargando sectores…" />
      ) : !sectors.length ? (
        <EmptyState title="Aún no hay sectores disponibles" />
      ) : (
        <form id="citizen-registration" className="citizen-form" onSubmit={register}>
          <fieldset disabled={saving} className="flex min-w-0 flex-col gap-4">
            <div className="citizen-panel space-y-4">
              <h2 className="text-xl">Tus datos</h2>
              <TextInput label="Nombre" name="name" autoComplete="name" required />
              <TextInput label="Teléfono (opcional)" name="phone" type="tel" autoComplete="tel" />
              <Select label="Sector" name="sector" defaultValue="" required>
                <option value="" disabled>Elige tu sector</option>
                {sectors.map((sector) => <option key={sector.id} value={sector.id}>{sector.name}</option>)}
              </Select>
              <Select label="Rol" name="role" defaultValue="vecino" required>
                <option value="vecino">{ROLE_LABEL.vecino}</option>
                <option value="brigadista">{ROLE_LABEL.brigadista}</option>
              </Select>
              <TextArea
                label="Referencia de vivienda (opcional)"
                name="address"
                hint="Por ejemplo, frente a la cancha del barrio."
              />
            </div>
            <div className="citizen-panel space-y-3">
              <h2 className="text-xl">Apoyo al hogar</h2>
              <Checkbox
                label="Alguien en mi hogar puede necesitar apoyo para evacuar"
                checked={hasVulnerable}
                onChange={(event) => setHasVulnerable(event.target.checked)}
              />
              {hasVulnerable && (
                <>
                  <TextArea label="¿Qué apoyo necesita? (opcional)" name="vulnerableNote" />
                  <Checkbox
                    label="Autorizo compartir esta información con el equipo de respuesta durante una alerta."
                    name="consent"
                    required
                  />
                </>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </CitizenFrame>
  )
}
