import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { closeAlert, getActiveAlert, getReport, getSector, photoUrl, setReportStatus, subscribeReports } from '../../../lib/api'
import { formatCoords, formatDateTime } from '../../../lib/geo'
import { KIND_LABEL, NEXT_STATUS, STATUS_LABEL, STATUS_TONE, type Alert, type Report, type ReportStatus, type Sector } from '../../../lib/types'
import { Banner, Button, Card, ConsoleShell, MapView, Spinner, StatusBadge } from '../../../ui'
import { ConfirmAlertForm } from '../components/ConfirmAlertForm'
import { Ecu911Sheet } from '../components/Ecu911Sheet'

const ACTION_LABEL: Partial<Record<ReportStatus, string>> = {
  descartado: 'Descartar (falsa alarma)',
  validado: 'Validar reporte',
  programado: 'Programar para minga',
  resuelto: 'Marcar resuelto',
}

export default function ReportDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState<Report | null>(null)
  const [sector, setSector] = useState<Sector | null>(null)
  const [alert, setAlert] = useState<Alert | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getReport(id)
      .then(async (r) => {
        const s = await getSector(r.sector_id)
        const a = await getActiveAlert(r.sector_id)
        if (!alive) return
        setReport(r)
        setSector(s)
        setAlert(a && a.report_id === r.id ? a : null)
      })
      .catch((e: Error) => alive && setError(e.message))
    const unsubscribe = subscribeReports((r) => r.id === id && setReport(r))
    return () => {
      alive = false
      unsubscribe()
    }
  }, [id])

  async function move(status: ReportStatus) {
    if (!report) return
    setBusy(true)
    setError(null)
    try {
      if (status === 'controlado' && alert) await closeAlert(alert.id)
      else await setReportStatus(report.id, status)
      setReport({ ...report, status })
      if (status === 'controlado') setAlert(null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!report || !sector) {
    return <ConsoleShell title="Reporte">{error ? <Banner tone="danger">{error}</Banner> : <Spinner />}</ConsoleShell>
  }

  const next = NEXT_STATUS[report.track][report.status] ?? []
  const photo = photoUrl(report.photo_path)
  const position = report.lat !== null && report.lng !== null ? { lat: report.lat, lng: report.lng } : null

  return (
    <ConsoleShell
      title={`${KIND_LABEL[report.kind]} · ${sector.name}`}
      actions={
        <Link to="/consola" className="font-bold text-brand-700">
          ← Volver al monitoreo
        </Link>
      }
    >
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3 flex flex-col gap-4">
          <Card className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <StatusBadge status={report.status} />
              <span className="text-muted">Reportado {formatDateTime(report.created_at)}</span>
            </div>
            <dl className="grid grid-cols-[10rem_1fr] gap-y-1">
              <dt className="font-bold">Tipo</dt>
              <dd>{KIND_LABEL[report.kind]}</dd>
              <dt className="font-bold">Coordenadas</dt>
              <dd>{position ? formatCoords(position) : 'No enviadas'}</dd>
              {report.address_ref && (
                <>
                  <dt className="font-bold">Referencia</dt>
                  <dd>{report.address_ref}</dd>
                </>
              )}
              {report.description && (
                <>
                  <dt className="font-bold">Detalle</dt>
                  <dd>{report.description}</dd>
                </>
              )}
            </dl>
          </Card>
          {photo ? (
            <img src={photo} alt="Foto enviada por el vecino" className="max-h-96 w-full rounded-xl object-cover" />
          ) : (
            <Banner tone="neutral">El vecino no envió foto.</Banner>
          )}
          <MapView
            sector={sector}
            center={position ?? undefined}
            markers={position ? [{ id: report.id, position, tone: STATUS_TONE[report.status], label: STATUS_LABEL[report.status] }] : []}
            height="h-80"
          />
        </div>

        <div className="col-span-2 flex flex-col gap-4">
          {error && <Banner tone="danger">{error}</Banner>}

          {report.track === 'emergencia' && report.status === 'pendiente' && !confirming && (
            <Card className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Verificación</h2>
              <p className="text-muted">
                Pide a un voluntario cercano una verificación visual a distancia segura. Si el evento es real, confirma y alerta al sector.
              </p>
              <Button variant="danger" size="lg" block onClick={() => setConfirming(true)}>
                Confirmar y alertar al sector
              </Button>
            </Card>
          )}
          {confirming && (
            <ConfirmAlertForm
              report={report}
              sector={sector}
              onCancel={() => setConfirming(false)}
              onDone={(a) => navigate(`/consola/alertas/${a.id}`)}
            />
          )}

          {alert && (
            <Banner tone="danger" title="Alerta activa para este reporte">
              <Link className="font-bold underline" to={`/consola/alertas/${alert.id}`}>
                Abrir panel de la alerta
              </Link>
            </Banner>
          )}

          {next.filter((s) => s !== 'confirmado').length > 0 && !confirming && (
            <Card className="flex flex-col gap-2">
              <h2 className="text-lg font-bold">Acciones</h2>
              {next
                .filter((s) => s !== 'confirmado')
                .map((s) => (
                  <Button key={s} variant={s === 'descartado' ? 'secondary' : 'primary'} block loading={busy} onClick={() => move(s)}>
                    {s === 'controlado' ? 'Marcar controlado y cerrar alerta' : (ACTION_LABEL[s] ?? STATUS_LABEL[s])}
                  </Button>
                ))}
            </Card>
          )}

          {report.track === 'emergencia' && report.status !== 'descartado' && <Ecu911Sheet report={report} sector={sector} />}
        </div>
      </div>
    </ConsoleShell>
  )
}
