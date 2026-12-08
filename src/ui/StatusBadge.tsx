import { STATUS_LABEL, STATUS_TONE, type ReportStatus } from '../lib/types'
import { Badge } from './Badge'

export function StatusBadge({ status }: { status: ReportStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
}
