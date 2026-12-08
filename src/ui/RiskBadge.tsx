import { RISK_LABEL, RISK_TONE, type RiskLevel } from '../lib/types'
import { Badge } from './Badge'

export function RiskBadge({ level }: { level: RiskLevel }) {
  return <Badge tone={RISK_TONE[level]}>{RISK_LABEL[level]}</Badge>
}
