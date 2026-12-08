import { Link } from 'react-router'
import { formatDateTime } from '../../../lib/geo'
import { SEVERITY_LABEL } from '../../../lib/types'
import { Badge, Card, ConsoleShell, EmptyState } from '../../../ui'
import { useActiveAlerts } from '../hooks/useActiveAlerts'
import { useSectors } from '../hooks/useSectors'

export default function Alerts() {
  const alerts = useActiveAlerts()
  const { sectors } = useSectors()
  return (
    <ConsoleShell title="Alertas activas">
      <div className="flex max-w-3xl flex-col gap-3">
        {alerts.length === 0 && <EmptyState title="No hay alertas activas">Las alertas se crean al confirmar un reporte de emergencia.</EmptyState>}
        {alerts.map((a) => (
          <Link key={a.id} to={`/consola/alertas/${a.id}`}>
            <Card className="flex items-center justify-between gap-4 hover:bg-canvas">
              <div>
                <p className="font-bold">{sectors[a.sector_id]?.name ?? a.sector_id}</p>
                <p className="text-sm text-muted">
                  Desde {formatDateTime(a.created_at)} · {a.message}
                </p>
              </div>
              <Badge tone="danger">Severidad {SEVERITY_LABEL[a.severity].toLowerCase()}</Badge>
            </Card>
          </Link>
        ))}
      </div>
    </ConsoleShell>
  )
}
