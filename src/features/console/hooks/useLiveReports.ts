import { useEffect, useState } from 'react'
import { listReports, subscribeReports } from '../../../lib/api'
import type { Report } from '../../../lib/types'

/** Reportes en vivo para la consola. `freshIds` marca los que llegaron en esta sesión (para resaltarlos). */
export function useLiveReports() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    let alive = true
    listReports()
      .then((rows) => alive && setReports(rows))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))

    const unsubscribe = subscribeReports((row) => {
      setReports((prev) => {
        const exists = prev.some((r) => r.id === row.id)
        if (!exists) setFreshIds((s) => new Set(s).add(row.id))
        return exists ? prev.map((r) => (r.id === row.id ? row : r)) : [row, ...prev]
      })
    })
    return () => {
      alive = false
      unsubscribe()
    }
  }, [])

  return { reports, loading, error, freshIds }
}
