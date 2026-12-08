import { useState } from 'react'
import { buildEcu911Sheet } from '../../../lib/api'
import { EMERGENCY_PHONE, type Report, type Sector } from '../../../lib/types'
import { Button, Card } from '../../../ui'

/** Derivación asistida: ficha lista para dictar al ECU 911 y botón de llamada. */
export function Ecu911Sheet({ report, sector }: { report: Report; sector: Sector }) {
  const text = buildEcu911Sheet(report, sector)
  const [copied, setCopied] = useState(false)
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Ficha para el ECU 911</h2>
      <pre className="whitespace-pre-wrap rounded-lg bg-canvas p-3 text-sm">{text}</pre>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          }}
        >
          {copied ? 'Copiada' : 'Copiar ficha'}
        </Button>
        <a
          href={`tel:${EMERGENCY_PHONE}`}
          className="inline-flex min-h-12 items-center rounded-xl bg-danger-600 px-4 font-bold text-white hover:bg-danger-700"
        >
          Llamar al {EMERGENCY_PHONE}
        </a>
      </div>
    </Card>
  )
}
