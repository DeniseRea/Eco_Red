import { useEffect, useState } from 'react'
import { listActiveAlerts } from '../../../lib/api'
import type { Alert } from '../../../lib/types'

/** Alertas activas; se vuelve a consultar cada 10 s y cuando cambia `trigger`. */
export function useActiveAlerts(trigger?: unknown) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  useEffect(() => {
    let alive = true
    const load = () =>
      listActiveAlerts()
        .then((rows) => alive && setAlerts(rows))
        .catch(() => undefined)
    void load()
    const t = setInterval(load, 10000)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [trigger])
  return alerts
}
