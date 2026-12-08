import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { signOut } from '../../../lib/api'
import { KIND_LABEL, STATUS_LABEL, STATUS_TONE, type Report, type Track } from '../../../lib/types'
import { Banner, ConsoleShell, EmptyState, MapView, Spinner, type MapMarker } from '../../../ui'
import { ReportRow } from '../components/ReportRow'
import { RiskControl } from '../components/RiskControl'
import { useActiveAlerts } from '../hooks/useActiveAlerts'
import { useLiveReports } from '../hooks/useLiveReports'
import { useSectors } from '../hooks/useSectors'

type Filter = Track | 'todos'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'emergencia', label: 'Emergencias' },
  { id: 'preventivo', label: 'Preventivos' },
  { id: 'todos', label: 'Todos' },
]
const CLOSED = new Set(['controlado', 'descartado', 'resuelto'])

/** Pendientes de emergencia primero, luego abiertos, luego cerrados; dentro de cada grupo, más recientes primero. */
function rank(r: Report): number {
  if (r.status === 'pendiente' && r.track === 'emergencia') return 0
  if (!CLOSED.has(r.status)) return 1
  return 2
}

export default function Monitor() {
  const navigate = useNavigate()
  const { reports, loading, error, freshIds } = useLiveReports()
  const { sectors, refresh } = useSectors()
  const alerts = useActiveAlerts(reports.length)
  const [filter, setFilter] = useState<Filter>('emergencia')
  const [showClosed, setShowClosed] = useState(false)

  const visible = useMemo(
    () =>
      reports
        .filter((r) => filter === 'todos' || r.track === filter)
        .filter((r) => showClosed || !CLOSED.has(r.status))
        .sort((a, b) => rank(a) - rank(b) || b.created_at.localeCompare(a.created_at)),
    [reports, filter, showClosed],
  )

  const markers: MapMarker[] = visible
    .filter((r) => r.lat !== null && r.lng !== null)
    .map((r) => ({
      id: r.id,
      position: { lat: r.lat as number, lng: r.lng as number },
      tone: STATUS_TONE[r.status],
      label: `${KIND_LABEL[r.kind]} · ${STATUS_LABEL[r.status]}`,
      onClick: () => navigate(`/consola/reportes/${r.id}`),
    }))

  const pilot = sectors['la-vicentina'] ?? Object.values(sectors)[0]
  const pendingEmergencies = reports.filter((r) => r.status === 'pendiente' && r.track === 'emergencia').length

  return (
    <ConsoleShell
      title="Monitoreo activo"
      actions={
        <div className="flex items-center gap-4">
          {Object.values(sectors).map((s) => (
            <RiskControl key={s.id} sector={s} onChanged={refresh} />
          ))}
          <button type="button" className="text-sm font-bold text-muted hover:text-ink" onClick={() => void signOut()}>
            Salir
          </button>
        </div>
      }
    >
      <div className="flex h-full flex-col gap-4">
        {alerts.map((a) => (
          <Banner key={a.id} tone="danger" title={`Alerta activa en ${sectors[a.sector_id]?.name ?? a.sector_id}`}>
            {a.message} ·{' '}
            <Link className="font-bold underline" to={`/consola/alertas/${a.id}`}>
              Ver panel de la alerta
            </Link>
          </Banner>
        ))}
        {pendingEmergencies > 0 && (
          <Banner tone="warn" title={`${pendingEmergencies} reporte(s) de emergencia por verificar`}>
            Contacta al voluntario más cercano para una verificación visual segura.
          </Banner>
        )}
        <div className="grid min-h-0 flex-1 grid-cols-5 gap-4">
          <div className="col-span-3 min-h-[480px]">
            <MapView sector={pilot} markers={markers} zoom={15} height="h-full" />
          </div>
          <section className="col-span-2 flex min-h-0 flex-col gap-3">
            <div className="flex gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`min-h-10 rounded-lg px-3 font-bold ${
                    filter === f.id ? 'bg-brand-700 text-white' : 'bg-surface ring-1 ring-line'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <label className="ml-auto flex items-center gap-2 text-sm">
                <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />
                Ver cerrados
              </label>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
              {loading && <Spinner />}
              {error && <Banner tone="danger">{error}</Banner>}
              {!loading && visible.length === 0 && <EmptyState title="Sin reportes en esta vista" />}
              {visible.map((r) => (
                <ReportRow key={r.id} report={r} sectorName={sectors[r.sector_id]?.name} fresh={freshIds.has(r.id)} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </ConsoleShell>
  )
}
