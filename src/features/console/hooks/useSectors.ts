import { useEffect, useState } from 'react'
import { listSectors } from '../../../lib/api'
import type { Sector } from '../../../lib/types'

/** Sectores indexados por id. `refresh` vuelve a leerlos (por ejemplo, tras cambiar el riesgo). */
export function useSectors() {
  const [sectors, setSectors] = useState<Record<string, Sector>>({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    listSectors()
      .then((rows) => alive && setSectors(Object.fromEntries(rows.map((s) => [s.id, s]))))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [version])

  return { sectors, refresh: () => setVersion((v) => v + 1) }
}
