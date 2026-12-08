import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { createReport } from '../../../lib/api'
import { formatCoords, getCurrentPosition } from '../../../lib/geo'
import { EMERGENCY_NOTICE, EMERGENCY_PHONE, KIND_LABEL, type LatLng, type ReportKind } from '../../../lib/types'
import { Banner, Button, PhotoInput, TextArea, TextInput } from '../../../ui'
import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon, type IconName } from '../CitizenIcon'

const KIND_ICON: Record<ReportKind, IconName> = {
  humo: 'smoke',
  incendio: 'fire',
  vegetacion: 'leaf',
}

export default function NewReport() {
  const navigate = useNavigate()
  const [kind, setKind] = useState<ReportKind | null>(null)
  const [photo, setPhoto] = useState<File | null>(null)
  const [location, setLocation] = useState<LatLng | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [addressError, setAddressError] = useState(false)
  const submitting = useRef(false)

  async function locate() {
    setLocating(true)
    setLocationError(false)
    try {
      setLocation(await getCurrentPosition())
      setAddressError(false)
      setError('')
    } catch {
      setLocationError(true)
    } finally {
      setLocating(false)
    }
  }

  async function sendReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !kind) return
    const fields = new FormData(event.currentTarget)
    const address = String(fields.get('address') ?? '').trim()
    if (!location && !address) {
      setAddressError(true)
      const addressField = event.currentTarget.elements.namedItem('address')
      if (addressField instanceof HTMLInputElement) addressField.focus()
      return
    }
    setError('')
    setAddressError(false)
    submitting.current = true
    setSending(true)
    try {
      await createReport({
        kind,
        location,
        address_ref: address,
        description: String(fields.get('description') ?? ''),
        photo,
      })
      void navigate('/app/reportes', { replace: true, state: { reportSent: true } })
    } catch {
      setError('No pudimos enviar tu reporte. Revisa tu conexión e inténtalo de nuevo.')
      submitting.current = false
      setSending(false)
    }
  }

  return (
    <CitizenFrame title="Reportar" back="/app" footer={
      <div className="space-y-2">
        {error && <Banner tone="warn">{error}</Banner>}
        <Button type="submit" form="citizen-report" size="lg" block loading={sending}>Enviar reporte</Button>
      </div>
    }>
      <div className="citizen-heading"><h1>Nuevo reporte</h1></div>
      {kind === 'incendio' && (
        <Banner tone="danger" title={EMERGENCY_NOTICE}>
          <a href={'tel:' + EMERGENCY_PHONE} className="inline-flex min-h-12 items-center gap-2 font-bold underline">
            <CitizenIcon name="phone" width="20" height="20" /> Llamar al {EMERGENCY_PHONE}
          </a>
        </Banner>
      )}
      <form id="citizen-report" className="citizen-form" onSubmit={sendReport}>
        <fieldset disabled={sending} className="citizen-report-fields">
          <fieldset className="citizen-choices">
            <legend>¿Qué viste?</legend>
            <div className="citizen-choice-list">
              {(Object.keys(KIND_ICON) as ReportKind[]).map((option) => (
                <label key={option} className="citizen-choice citizen-table-row">
                  <CitizenIcon name={KIND_ICON[option]} width="21" height="21" />
                  <span className="min-w-0 flex-1">{KIND_LABEL[option]}</span>
                  <input className="size-5 shrink-0 accent-brand-700" type="radio" name="kind" value={option}
                    checked={kind === option} onChange={() => setKind(option)} required />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="citizen-group space-y-3">
            <legend className="sr-only">Ubicación del reporte</legend>
            <h2 aria-hidden="true" className="text-xl">Ubicación del reporte</h2>
            <Button variant="secondary" block disabled={locating} onClick={() => void locate()}>
              <CitizenIcon name="target" width="20" height="20" /> {locating ? 'Buscando ubicación…' : 'Usar mi ubicación'}
            </Button>
            {location && (
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <p role="status" className="text-sm font-bold text-brand-700">GPS registrado · {formatCoords(location)}</p>
                <Button variant="ghost" disabled={locating} onClick={() => setLocation(null)}>Quitar GPS</Button>
              </div>
            )}
            {locationError && <Banner tone="warn">No pudimos obtener tu ubicación. Puedes escribir una referencia.</Banner>}
            <TextInput label="Referencia del lugar" name="address"
              onChange={() => {
                setAddressError(false)
                setError('')
              }}
              hint="Escríbela si no usas GPS." placeholder="Ej. junto al puente"
              aria-invalid={addressError || undefined} />
            {addressError && <Banner tone="warn">Usa tu ubicación o escribe una referencia del lugar.</Banner>}
          </fieldset>
          <section aria-label="Adjuntos y detalles" className="citizen-group space-y-4">
            <PhotoInput label="Foto del lugar (opcional)" value={photo} onChange={setPhoto} />
            <TextArea label="Descripción (opcional)" name="description" />
          </section>
        </fieldset>
      </form>
    </CitizenFrame>
  )
}
