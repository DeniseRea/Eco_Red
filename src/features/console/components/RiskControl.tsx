import { useState } from 'react'
import { setSectorRisk } from '../../../lib/api'
import { RISK_LABEL, type RiskLevel, type Sector } from '../../../lib/types'

const LEVELS: RiskLevel[] = ['bajo', 'medio', 'alto']

/** El operador fija el riesgo del día de un sector (MVP: manual). */
export function RiskControl({ sector, onChanged }: { sector: Sector; onChanged: () => void }) {
  const [busy, setBusy] = useState(false)
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-bold">{sector.name}</span>
      <select
        className="min-h-10 rounded-lg border border-line bg-surface px-2"
        value={sector.risk_level}
        disabled={busy}
        onChange={async (e) => {
          setBusy(true)
          try {
            await setSectorRisk(sector.id, e.target.value as RiskLevel)
            onChanged()
          } finally {
            setBusy(false)
          }
        }}
      >
        {LEVELS.map((l) => (
          <option key={l} value={l}>
            {RISK_LABEL[l]}
          </option>
        ))}
      </select>
    </label>
  )
}
