import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router'
import { listBrigadeVisits, listVulnerableHouseholds, setBrigadeVisit, subscribeBrigadeVisits } from '../../../lib/api'
import { formatDateTime } from '../../../lib/geo'
import { VISIT_LABEL, type Alert, type BrigadeVisit, type Household, type VisitStatus } from '../../../lib/types'
import { Banner, Button, Card, EmptyState, Spinner } from '../../../ui'
import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon } from '../CitizenIcon'
import type { CitizenContext } from '../CitizenLayout'

export default function Brigade() {
  const { profile, activeAlert, alertError, alertLoading, retryAlert } = useOutletContext<CitizenContext>()
  if (profile?.role !== 'brigadista') return <Navigate to="/app" replace />

  return (
    <CitizenFrame title="Brigada" tabbed brigade>
      <div className="citizen-heading"><h1>Brigada barrial</h1><p>Coordina el apoyo a los hogares de tu sector.</p></div>
      {alertError ? (
        <div className="space-y-2">
          <Banner tone="warn">No pudimos comprobar si hay una alerta activa en tu sector.</Banner>
          <Button variant="secondary" onClick={retryAlert}>Reintentar</Button>
        </div>
      ) : alertLoading ? <Spinner label="Consultando alertas…" /> : activeAlert ? (
        <>
          <Link to={'/app/alerta/' + activeAlert.id} className="citizen-panel citizen-urgent citizen-table-row">
            <CitizenIcon name="alert" className="shrink-0" />
            <span className="flex-1 font-bold">Ver alerta activa</span><CitizenIcon name="arrow" className="shrink-0" />
          </Link>
          <HouseholdVisits key={activeAlert.id} alert={activeAlert} userId={profile.id} />
        </>
      ) : <EmptyState title="Sin alertas activas">Los hogares que solicitaron apoyo aparecen durante una alerta de tu sector.</EmptyState>}
    </CitizenFrame>
  )
}

function HouseholdVisits({ alert, userId }: { alert: Alert; userId: string }) {
  const [households, setHouseholds] = useState<Household[]>()
  const [visits, setVisits] = useState<Record<string, BrigadeVisit>>({})
  const [readError, setReadError] = useState(false)
  const [writeError, setWriteError] = useState<string>()
  const [pending, setPending] = useState<string>()
  const saving = useRef(false)
  const [attempt, setAttempt] = useState(0)
  const { id, sector_id: sectorId } = alert

  useEffect(() => {
    let current = true
    function merge(incoming: BrigadeVisit[]) {
      setVisits((previous) => {
        const updated = { ...previous }
        for (const visit of incoming) {
          if (!updated[visit.household_id] || Date.parse(visit.updated_at) >= Date.parse(updated[visit.household_id].updated_at)) {
            updated[visit.household_id] = visit
          }
        }
        return updated
      })
    }
    let request = 0
    function refresh() {
      const version = ++request
      void Promise.all([listVulnerableHouseholds(sectorId), listBrigadeVisits(id)]).then(([homes, loadedVisits]) => {
        if (!current || version !== request) return
        setHouseholds(homes)
        merge(loadedVisits)
        setReadError(false)
      }).catch(() => { if (current && version === request) setReadError(true) })
    }
    const unsubscribe = subscribeBrigadeVisits(id, (visit) => { if (current) merge([visit]) })
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      current = false
      unsubscribe()
      window.removeEventListener('focus', refresh)
    }
  }, [attempt, id, sectorId])

  async function record(householdId: string, status: VisitStatus) {
    if (saving.current) return
    saving.current = true
    setPending(householdId)
    setWriteError(undefined)
    const updatedAt = new Date().toISOString()
    try {
      await setBrigadeVisit(id, householdId, status)
      setVisits((previous) => {
        if (previous[householdId] && Date.parse(previous[householdId].updated_at) > Date.parse(updatedAt)) return previous
        return { ...previous, [householdId]: {
          alert_id: id, household_id: householdId, brigadista_id: userId, status, updated_at: updatedAt,
        } }
      })
    } catch {
      setWriteError(householdId)
    } finally {
      saving.current = false
      setPending(undefined)
    }
  }

  if (readError) return <div className="space-y-2">
    <Banner tone="warn">No pudimos cargar los hogares y sus visitas.</Banner>
    <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>Reintentar</Button>
  </div>
  if (!households) return <Spinner label="Cargando hogares…" />
  if (!households.length) return <EmptyState title="Aún no hay hogares que hayan solicitado apoyo" />

  const attended = households.filter(({ id: householdId }) => visits[householdId]?.status === 'atendido').length
  return (
    <section className="space-y-3" aria-labelledby="household-title">
      <div>
        <h2 id="household-title" className="text-xl">Hogares que necesitan apoyo</h2>
        <p className="text-sm text-muted" role="status">{attended} de {households.length} atendidos</p>
      </div>
      <ul className="space-y-3">
        {households.map((home) => {
          const visit = visits[home.id]
          return (
            <li key={home.id}>
              <Card className="space-y-3">
                <div className="citizen-table-row">
                  <span className="citizen-icon-box"><CitizenIcon name="home" /></span>
                  <div className="min-w-0">
                    <h3 className="break-words font-bold">{home.display_name}</h3>
                    <p className="text-sm text-muted">{visit ? VISIT_LABEL[visit.status] : 'Pendiente de visita'}</p>
                  </div>
                </div>
                <p>{home.address_ref ?? 'Sin referencia de vivienda'}</p>
                {home.vulnerable_note && <p className="whitespace-pre-wrap text-base">{home.vulnerable_note}</p>}
                {home.phone && <a className="inline-flex min-h-12 items-center gap-2 font-bold text-brand-700 underline" href={'tel:' + home.phone}>
                  <CitizenIcon name="phone" width="19" height="19" /> Llamar al hogar</a>}
                {visit && <p className="text-sm text-muted">Actualizado · <time dateTime={visit.updated_at}>{formatDateTime(visit.updated_at)}</time></p>}
                {visit?.status !== 'atendido' && <Button block disabled={Boolean(pending)} onClick={() => void record(home.id, visit ? 'atendido' : 'en_camino')}>
                  {pending === home.id ? 'Guardando…' : VISIT_LABEL[visit ? 'atendido' : 'en_camino']}
                </Button>}
                {writeError === home.id && <Banner tone="warn">No pudimos actualizar esta visita. Inténtalo nuevamente.</Banner>}
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
