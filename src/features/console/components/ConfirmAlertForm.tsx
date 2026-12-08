import { useState, type FormEvent } from 'react'
import { confirmAndAlert } from '../../../lib/api'
import { KIND_LABEL, SEVERITY_LABEL, type Alert, type Report, type Sector, type Severity } from '../../../lib/types'
import { Banner, Button, Card, Select, TextArea } from '../../../ui'

/** Confirmar el reporte y enviar la alerta al sector. Nada se envía sin este paso explícito. */
export function ConfirmAlertForm({
  report,
  sector,
  onDone,
  onCancel,
}: {
  report: Report
  sector: Sector
  onDone: (alert: Alert) => void
  onCancel: () => void
}) {
  const [severity, setSeverity] = useState<Severity>(report.kind === 'incendio' ? 'alta' : 'moderada')
  const [message, setMessage] = useState(
    `${KIND_LABEL[report.kind]} confirmado en ${sector.name}. Sigue el protocolo y dirígete a ${sector.meeting_point_name} por la ruta segura.`,
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onDone(await confirmAndAlert(report.id, { severity, message }))
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Card className="border-danger-600">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">Confirmar y alertar a {sector.name}</h2>
        <Select label="Severidad" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
          {(Object.keys(SEVERITY_LABEL) as Severity[]).map((s) => (
            <option key={s} value={s}>
              {SEVERITY_LABEL[s]}
            </option>
          ))}
        </Select>
        <TextArea label="Mensaje para los vecinos" required value={message} onChange={(e) => setMessage(e.target.value)} />
        <p className="text-sm text-muted">
          Se notificará a todos los vecinos y brigadistas registrados en el sector. Hazlo solo si el evento fue verificado.
        </p>
        {error && <Banner tone="danger">{error}</Banner>}
        <div className="flex gap-2">
          <Button type="submit" variant="danger" loading={busy}>
            Confirmar y enviar alerta
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}
