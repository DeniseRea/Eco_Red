import { useEffect, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import { listMyReports } from '../../../lib/api'
import { formatCoords, formatDateTime } from '../../../lib/geo'
import { KIND_LABEL, type Report } from '../../../lib/types'
import { Banner, Button, Card, EmptyState, Spinner, StatusBadge } from '../../../ui'

import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon } from '../CitizenIcon'
import type { CitizenContext } from '../CitizenLayout'

export default function MyReports() {
  const { state } = useLocation()
  const { profile } = useOutletContext<CitizenContext>()
  const [reports, setReports] = useState<Report[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  function retry() {
    setError(false)
    setAttempt((value) => value + 1)
  }

  useEffect(() => {
    let current = true
    let version = 0
    function refresh() {
      const request = ++version
      void listMyReports().then((result) => {
        if (current && request === version) {
          setReports(result)
          setError(false)
        }
      }).catch(() => {
        if (current && request === version) setError(true)
      })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      current = false
      window.removeEventListener('focus', refresh)
    }
  }, [attempt])

  return (
    <CitizenFrame
      title="Mis reportes"
      tabbed
      brigade={profile?.role === 'brigadista'}
      footer={
        <Link
          to="/app/reportar"
          className="citizen-primary"
        >
          Hacer un reporte
        </Link>
      }
    >
      <div className="citizen-heading"><h1>Mis reportes</h1><p>Consulta el estado de los reportes que enviaste.</p></div>
      {state?.reportSent === true && <Banner tone="ok" title="Reporte enviado" />}
      {error ? (
        <>
          <Banner tone="warn">No pudimos cargar tus reportes.</Banner>
          <Button variant="secondary" onClick={retry}>Reintentar</Button>
        </>
      ) : reports === null ? (
        <Spinner label="Cargando tus reportes…" />
      ) : !reports.length ? (
        <EmptyState title="Todavía no tienes reportes">Cuando envíes uno, podrás seguirlo aquí.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {reports.map((report) => (
            <li key={report.id}>
              <Card className="space-y-2">
                <div className="citizen-table-row"><span className="citizen-icon-box"><CitizenIcon name="list" /></span><h2 className="text-xl">{KIND_LABEL[report.kind]}</h2></div>
                <StatusBadge status={report.status} />
                <p className="text-base text-muted">
                  <time dateTime={report.created_at}>{formatDateTime(report.created_at)}</time>
                </p>
                {report.address_ref ? (
                  <p className="break-words">{report.address_ref}</p>
                ) : report.lat !== null && report.lng !== null && (
                  <p className="text-base text-muted">GPS · {formatCoords({ lat: report.lat, lng: report.lng })}</p>
                )}
                {report.description && <p className="whitespace-pre-wrap break-words">{report.description}</p>}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </CitizenFrame>
  )
}
