import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  closeAlert,
  getAlert,
  getReport,
  getSector,
  listBrigadeVisits,
  listSafetyChecks,
  listSectorResidents,
  listVulnerableHouseholds,
  subscribeBrigadeVisits,
  subscribeSafetyChecks,
} from '../../../lib/api'
import { formatTime } from '../../../lib/geo'
import {
  SEVERITY_LABEL,
  VISIT_LABEL,
  type Alert,
  type BrigadeVisit,
  type Household,
  type Profile,
  type Report,
  type SafetyCheck,
  type Sector,
} from '../../../lib/types'
import { Badge, Banner, Button, Card, ConsoleShell, Spinner } from '../../../ui'
import { Ecu911Sheet } from '../components/Ecu911Sheet'

function upsert<T>(list: T[], item: T, same: (a: T) => boolean): T[] {
  return list.some(same) ? list.map((x) => (same(x) ? item : x)) : [...list, item]
}

export default function AlertPanel() {
  const { id = '' } = useParams()
  const [alert, setAlert] = useState<Alert | null>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [sector, setSector] = useState<Sector | null>(null)
  const [residents, setResidents] = useState<Profile[]>([])
  const [households, setHouseholds] = useState<Household[]>([])
  const [checks, setChecks] = useState<SafetyCheck[]>([])
  const [visits, setVisits] = useState<BrigadeVisit[]>([])
  const [error, setError] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const a = await getAlert(id)
      const [r, s, res, hh, sc, bv] = await Promise.all([
        getReport(a.report_id),
        getSector(a.sector_id),
        listSectorResidents(a.sector_id),
        listVulnerableHouseholds(a.sector_id),
        listSafetyChecks(a.id),
        listBrigadeVisits(a.id),
      ])
      if (!alive) return
      setAlert(a)
      setReport(r)
      setSector(s)
      setResidents(res)
      setHouseholds(hh)
      setChecks(sc)
      setVisits(bv)
    })().catch((e: Error) => alive && setError(e.message))

    const offChecks = subscribeSafetyChecks(id, (c) => setChecks((l) => upsert(l, c, (x) => x.user_id === c.user_id)))
    const offVisits = subscribeBrigadeVisits(id, (v) => setVisits((l) => upsert(l, v, (x) => x.household_id === v.household_id)))
    return () => {
      alive = false
      offChecks()
      offVisits()
    }
  }, [id])

  const byUser = useMemo(() => new Map(checks.map((c) => [c.user_id, c])), [checks])
  const visitBy = useMemo(() => new Map(visits.map((v) => [v.household_id, v])), [visits])
  const safe = residents.filter((p) => byUser.get(p.id)?.status === 'a_salvo')
  const needHelp = residents.filter((p) => byUser.get(p.id)?.status === 'necesito_ayuda')
  const missing = residents.filter((p) => !byUser.has(p.id))

  if (!alert || !report || !sector) {
    return <ConsoleShell title="Alerta">{error ? <Banner tone="danger">{error}</Banner> : <Spinner />}</ConsoleShell>
  }

  async function onClose() {
    if (!alert) return
    setClosing(true)
    try {
      await closeAlert(alert.id)
      setAlert({ ...alert, active: false, closed_at: new Date().toISOString() })
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setClosing(false)
    }
  }

  return (
    <ConsoleShell
      title={`Alerta · ${sector.name}`}
      actions={
        alert.active ? (
          <Button variant="secondary" loading={closing} onClick={onClose}>
            Marcar controlado y cerrar alerta
          </Button>
        ) : (
          <Badge tone="ok">Alerta cerrada {alert.closed_at ? formatTime(alert.closed_at) : ''}</Badge>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {error && <Banner tone="danger">{error}</Banner>}
        <Banner tone={alert.active ? 'danger' : 'ok'} title={`Severidad ${SEVERITY_LABEL[alert.severity].toLowerCase()} · enviada ${formatTime(alert.created_at)}`}>
          {alert.message}{' '}
          <Link className="font-bold underline" to={`/consola/reportes/${report.id}`}>
            Ver reporte
          </Link>
        </Banner>

        <div className="grid grid-cols-3 gap-4">
          <Stat label="A salvo" value={safe.length} tone="text-ok-700" />
          <Stat label="Necesitan ayuda" value={needHelp.length} tone="text-danger-700" />
          <Stat label="Sin respuesta" value={missing.length} tone="text-warn-700" />
        </div>

        <div className="grid grid-cols-3 gap-6">
          <Card className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">Hogares vulnerables</h2>
            {households.length === 0 && <p className="text-muted">No hay hogares vulnerables registrados.</p>}
            {households.map((h) => {
              const v = visitBy.get(h.id)
              return (
                <div key={h.id} className="flex items-start justify-between gap-2 border-t border-line pt-2">
                  <div>
                    <p className="font-bold">{h.display_name}</p>
                    <p className="text-sm text-muted">{[h.address_ref, h.vulnerable_note].filter(Boolean).join(' · ')}</p>
                  </div>
                  <Badge tone={v?.status === 'atendido' ? 'ok' : v ? 'info' : 'warn'}>{v ? VISIT_LABEL[v.status] : 'Sin brigada'}</Badge>
                </div>
              )
            })}
          </Card>

          <Card className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">Vecinos por estado</h2>
            {[...needHelp, ...missing, ...safe].map((p) => {
              const c = byUser.get(p.id)
              return (
                <div key={p.id} className="flex items-center justify-between gap-2 border-t border-line pt-2">
                  <div>
                    <p className="font-bold">{p.display_name}</p>
                    <p className="text-sm text-muted">{[p.address_ref, p.phone].filter(Boolean).join(' · ')}</p>
                  </div>
                  <Badge tone={c?.status === 'a_salvo' ? 'ok' : c ? 'danger' : 'warn'}>{c ? (c.status === 'a_salvo' ? 'A salvo' : 'Necesita ayuda') : 'Sin respuesta'}</Badge>
                </div>
              )
            })}
          </Card>

          <Ecu911Sheet report={report} sector={sector} />
        </div>
      </div>
    </ConsoleShell>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <Card>
      <p className="text-muted">{label}</p>
      <p className={`text-4xl font-bold ${tone}`}>{value}</p>
    </Card>
  )
}
