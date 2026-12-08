import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
import { SECTOR_LAYERS } from '../../../data/sectors'
import { getAlert, getReport, getSector, listSafetyChecks, markSafety, subscribeSectorAlerts } from '../../../lib/api'
import { distanceMeters, formatDateTime, formatDistance, getCurrentPosition } from '../../../lib/geo'
import {
  EMERGENCY_PHONE, KIND_LABEL, SAFETY_LABEL, SAFETY_PROTOCOL, SEVERITY_LABEL,
  type Alert, type LatLng, type Report, type SafetyStatus, type Sector,
} from '../../../lib/types'
import { Banner, Button, Spinner } from '../../../ui'
import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon } from '../CitizenIcon'
import type { CitizenContext } from '../CitizenLayout'
import { SectorMap } from '../SectorMap'

export default function AlertScreen() {
  const { id = '' } = useParams()
  return <AlertDetails key={id} id={id} />
}

function AlertDetails({ id }: { id: string }) {
  const { profile } = useOutletContext<CitizenContext>()
  const sectorId = profile?.sector_id
  const userId = profile?.id
  const [alert, setAlert] = useState<Alert>()
  const [sector, setSector] = useState<Sector>()
  const [report, setReport] = useState<Report>()
  const [connectionError, setConnectionError] = useState(false)
  const [mapError, setMapError] = useState(false)
  const [safety, setSafety] = useState<SafetyStatus>()
  const [pending, setPending] = useState<SafetyStatus>()
  const [safetyError, setSafetyError] = useState(false)
  const writing = useRef(false)
  const safetyWriteVersion = useRef(0)
  const [attempt, setAttempt] = useState(0)
  const [showRoute, setShowRoute] = useState(false)
  const [position, setPosition] = useState<LatLng>()
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState(false)
  const reportId = alert?.report_id

  useEffect(() => {
    if (!sectorId) return
    let current = true
    let version = 0
    function refresh() {
      const request = ++version
      void getAlert(id).then((result) => {
        if (!current || version !== request) return
        setAlert(result)
        setConnectionError(false)
      }).catch(() => {
        if (current && version === request) setConnectionError(true)
      })
    }
    const unsubscribe = subscribeSectorAlerts(sectorId, (result) => {
      if (!current || result.id !== id) return
      version++
      setAlert(result)
      setConnectionError(false)
    })
    refresh()
    window.addEventListener('focus', refresh)
    const interval = window.setInterval(refresh, 30_000)
    return () => {
      current = false
      unsubscribe()
      window.removeEventListener('focus', refresh)
      window.clearInterval(interval)
    }
  }, [attempt, id, sectorId])

  useEffect(() => {
    if (!reportId || !sectorId) return
    let current = true
    void getSector(sectorId).then((result) => {
      if (current) {
        setSector(result)
        setMapError(false)
      }
    }).catch(() => { if (current) setMapError(true) })
    void getReport(reportId).then((result) => {
      if (current) setReport(result)
    }).catch(() => undefined)
    if (!writing.current) {
      const version = safetyWriteVersion.current
      void listSafetyChecks(id).then((checks) => {
        if (current && version === safetyWriteVersion.current) setSafety(checks.find((check) => check.user_id === userId)?.status)
      }).catch(() => undefined)
    }
    return () => { current = false }
  }, [attempt, id, reportId, sectorId, userId])

  async function sendSafety(status: SafetyStatus) {
    if (writing.current || !alert?.active) return
    writing.current = true
    safetyWriteVersion.current++
    setSafetyError(false)
    setPending(status)
    try {
      await markSafety(id, status)
      setSafety(status)
    } catch {
      setSafetyError(true)
    } finally {
      writing.current = false
      setPending(undefined)
    }
  }

  async function locate() {
    setLocating(true)
    setLocationError(false)
    try {
      setPosition(await getCurrentPosition())
    } catch {
      setLocationError(true)
    } finally {
      setLocating(false)
    }
  }

  const active = alert?.active
  const route = sector && SECTOR_LAYERS[sector.id]?.safeRoute.length
  const marker = active && report?.lat != null && report.lng != null ?
    { lat: report.lat, lng: report.lng, label: KIND_LABEL[report.kind] } : undefined
  const retry = () => setAttempt((value) => value + 1)
  return (
    <CitizenFrame title="Alerta" back="/app" footer={active && (
      <a className="citizen-emergency-link" href={'tel:' + EMERGENCY_PHONE}><CitizenIcon name="phone" width="20" height="20" /> Llamar al {EMERGENCY_PHONE}</a>
    )}>
      {alert ? (
        <section className={active ? 'citizen-alert-summary citizen-urgent' : 'citizen-alert-summary'}>
          <div className="citizen-kicker">{active && <CitizenIcon name="alert" />}
            {active ? 'Emergencia confirmada' : 'Aviso del sector'}
          </div>
          <h1>{active ? 'Alerta activa' : 'Alerta cerrada'}</h1>
          <div className="citizen-alert-meta">
            <p>{sector?.name ?? 'Tu sector'}</p>
            <p>Prioridad {SEVERITY_LABEL[alert.severity].toLowerCase()}</p>
          </div>
          <p className="citizen-alert-message">{alert.message}</p>
          <time dateTime={alert.closed_at ?? alert.created_at}>{formatDateTime(alert.closed_at ?? alert.created_at)}</time>
        </section>
      ) : <h1>Alerta del sector</h1>}
      {!sectorId || connectionError ? (
        <div className="space-y-2">
          <Banner tone="warn">No pudimos comprobar el estado de la alerta.</Banner>
          {sectorId && <Button variant="secondary" onClick={retry}>Reintentar</Button>}
        </div>
      ) : !alert && <Spinner label="Cargando alerta…" />}
      {active && (
        <>
          <section className="citizen-group space-y-3" aria-labelledby="safety-title">
            <h2 id="safety-title">¿Cómo estás?</h2>
            <div className="citizen-safety-actions">
              <Button size="lg" disabled={Boolean(pending)} onClick={() => void sendSafety('a_salvo')}>
                {pending === 'a_salvo' ? 'Enviando…' : SAFETY_LABEL.a_salvo}
              </Button>
              <Button size="lg" variant="secondary" disabled={Boolean(pending)} onClick={() => void sendSafety('necesito_ayuda')}>
                {pending === 'necesito_ayuda' ? 'Enviando…' : SAFETY_LABEL.necesito_ayuda}
              </Button>
            </div>
            {safety && <p role="status" className="citizen-status">Estado enviado: {SAFETY_LABEL[safety]}</p>}
            {safetyError && <Banner tone="warn">No pudimos enviar tu estado. Inténtalo nuevamente.</Banner>}
          </section>
          <section className="citizen-group space-y-3" aria-labelledby="protocol-title">
            <h2 id="protocol-title">Protocolo de seguridad</h2>
            <ol className="citizen-protocol">
              {SAFETY_PROTOCOL.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </section>
          {profile?.role === 'brigadista' && (
            <Link to="/app/brigada" className="citizen-panel citizen-table-row font-bold text-brand-700">
              <CitizenIcon name="people" /> <span className="flex-1">Ver hogares de brigada</span><CitizenIcon name="arrow" />
            </Link>
          )}
          {sector ? (
            <section className="citizen-map-section citizen-group" aria-labelledby="alert-map-title">
              <h2 id="alert-map-title">Mapa barrial</h2>
              <SectorMap sector={sector} marker={marker} />
              {marker && (
                <div className="space-y-2">
                  {position ? (
                    <p className="text-base text-muted" role="status">
                      Distancia aproximada al punto reportado · {formatDistance(distanceMeters(position, marker))} en línea recta
                    </p>
                  ) : (
                    <Button variant="secondary" block disabled={locating} onClick={() => void locate()}>
                      <CitizenIcon name="target" width="20" height="20" />
                      {locating ? 'Buscando ubicación…' : 'Calcular distancia al reporte'}
                    </Button>
                  )}
                  {locationError && <p className="text-sm text-muted" role="status">No pudimos obtener tu ubicación.</p>}
                </div>
              )}
              {route ? (
                <div className="citizen-route space-y-2">
                  <p className="text-sm text-muted">El trazado de demostración y su punto referencial están pendientes de validación.</p>
                  <Button block variant="secondary" aria-expanded={showRoute} aria-controls="alert-route" onClick={() => setShowRoute((value) => !value)}>
                    <CitizenIcon name="route" /> {showRoute ? 'Ocultar ruta de demostración' : 'Ver ruta de demostración'}
                  </Button>
                  <div id="alert-route" hidden={!showRoute}>
                    {showRoute && <div className="space-y-2">
                      <p className="text-sm text-muted">Punto referencial de demostración · {sector.meeting_point_name}</p>
                      <SectorMap sector={sector} route />
                    </div>}
                  </div>
                </div>
              ) : <p className="text-sm text-muted">Aún no hay una ruta señalada para este sector.</p>}
            </section>
          ) : mapError ? (
            <div className="space-y-2"><Banner tone="warn">No pudimos cargar el mapa del sector.</Banner><Button variant="secondary" onClick={retry}>Reintentar mapa</Button></div>
          ) : <Spinner label="Cargando mapa…" />}
        </>
      )}
    </CitizenFrame>
  )
}
