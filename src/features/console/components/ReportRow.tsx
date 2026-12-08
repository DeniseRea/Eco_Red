import { Link } from 'react-router'
import { formatDateTime } from '../../../lib/geo'
import { KIND_LABEL, type Report } from '../../../lib/types'
import { StatusBadge } from '../../../ui'

export function ReportRow({ report, sectorName, fresh }: { report: Report; sectorName?: string; fresh: boolean }) {
  return (
    <Link
      to={`/consola/reportes/${report.id}`}
      className={`flex items-start justify-between gap-3 rounded-xl border p-3 hover:bg-canvas ${
        fresh && report.status === 'pendiente' ? 'border-warn-500 bg-warn-50' : 'border-line bg-surface'
      }`}
    >
      <div className="min-w-0">
        <p className="font-bold">
          {KIND_LABEL[report.kind]}
          {fresh && report.status === 'pendiente' && <span className="ml-2 text-sm text-warn-700">Nuevo</span>}
        </p>
        <p className="truncate text-sm text-muted">
          {sectorName ?? report.sector_id} · {formatDateTime(report.created_at)}
          {report.address_ref ? ` · ${report.address_ref}` : ''}
        </p>
      </div>
      <StatusBadge status={report.status} />
    </Link>
  )
}
