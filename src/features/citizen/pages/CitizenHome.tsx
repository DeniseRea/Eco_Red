import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { SECTOR_LAYERS } from '../../../data/sectors'
import { getSector, subscribeSector } from '../../../lib/api'
import type { Sector } from '../../../lib/types'
import { Banner, Button, EmptyState, RiskBadge, Spinner } from '../../../ui'
import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon } from '../CitizenIcon'
import type { CitizenContext } from '../CitizenLayout'
import { SectorMap } from '../SectorMap'

export default function CitizenHome() {
  const { profile, activeAlert, alertLoading, alertError, retryAlert } = useOutletContext<CitizenContext>()
  const sectorId = profile?.sector_id
  const [sector, setSector] = useState<Sector | null>(null)
  const [sectorError, setSectorError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [showRoute, setShowRoute] = useState(false)

  useEffect(() => {
    if (!sectorId) return
    let current = true
    let received = false
    const unsubscribe = subscribeSector(sectorId, (updated) => {
      if (!current) return
      received = true
      setSector(updated)
      setSectorError(false)
    })
    void getSector(sectorId).then((result) => {
      if (current && !received) setSector(result)
    }).catch(() => {
      if (current && !received) setSectorError(true)
    })
    return () => {
      current = false
      unsubscribe()
    }
  }, [attempt, sectorId])

  return (
    <CitizenFrame title="Mi sector" tabbed wide brigade={profile?.role === 'brigadista'} footer={sectorId && (
      <Link to="/app/reportar" className="citizen-primary">Hacer un reporte</Link>
    )}>
      <section className="citizen-heading">
        <div className="citizen-kicker">Mi sector</div>
        <h1>{sector?.name ?? 'Tu sector'}</h1>
      </section>
      {activeAlert ? (
        <Link to={'/app/alerta/' + activeAlert.id} className="citizen-urgent citizen-alert-link citizen-table-row">
          <CitizenIcon name="alert" className="shrink-0" />
          <span className="flex-1"><strong className="block">Alerta activa</strong><span className="block text-base">Ver aviso y responder</span></span>
          <CitizenIcon name="arrow" className="shrink-0" />
        </Link>
      ) : null}
      {(sectorError || alertError) && (
        <div className="space-y-2">
          <Banner tone="warn">
            {sectorError && 'No pudimos cargar el mapa y el riesgo del sector. '}
            {alertError && 'No pudimos comprobar el estado de las alertas.'}
          </Banner>
          <Button variant="secondary" onClick={() => {
            setSectorError(false)
            setAttempt((value) => value + 1)
            retryAlert()
          }}>Reintentar</Button>
        </div>
      )}
      {!sectorId ? <EmptyState title="Tu perfil no tiene un sector asignado" /> : sector ? (
        <>
          <section aria-label="Estado del sector" className="citizen-sector-status">
            <div>
              <h2>Riesgo del día</h2>
              {!alertError && <p className="text-sm text-muted" role="status">
                {alertLoading ? 'Consultando alertas…' : activeAlert ? 'Alerta activa' : 'Sin alertas activas'}
              </p>}
            </div>
            {sectorError ? <span className="text-sm text-muted">Sin actualizar</span> : <RiskBadge level={sector.risk_level} />}
          </section>
          <section className="citizen-map-section" aria-labelledby="sector-map-title">
            <h2 id="sector-map-title">Mapa barrial</h2>
            <SectorMap key={sector.id} sector={sector} />
            {SECTOR_LAYERS[sector.id]?.safeRoute.length ? (
              <div className="citizen-route">
                <button type="button" className="citizen-table-row w-full text-left" aria-expanded={showRoute}
                  aria-controls="sector-route" onClick={() => setShowRoute((visible) => !visible)}>
                  <CitizenIcon name="route" className="shrink-0 text-brand-700" />
                  <span className="min-w-0 flex-1">
                    <strong className="block text-base">Ruta de demostración</strong>
                    <span className="block text-sm text-muted">Trazado pendiente de validación</span>
                  </span>
                  <CitizenIcon name="disclosure" width="20" height="20" className="citizen-disclosure" />
                </button>
                <div id="sector-route" hidden={!showRoute}>
                  {showRoute && <div className="mt-3 space-y-2">
                    <p className="text-sm text-muted">Punto referencial de demostración: {sector.meeting_point_name}</p>
                    <SectorMap sector={sector} route />
                  </div>}
                </div>
              </div>
            ) : <p className="text-base text-muted">Aún no hay una ruta señalada para este sector.</p>}
          </section>
        </>
      ) : !sectorError && <Spinner label="Cargando tu sector…" />}
    </CitizenFrame>
  )
}
