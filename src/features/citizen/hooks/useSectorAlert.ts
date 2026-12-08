import { useEffect, useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getActiveAlert, subscribeSectorAlerts } from '../../../lib/api'
import type { Alert } from '../../../lib/types'

export function useSectorAlert(sectorId: string | null | undefined) {
  const navigate = useNavigate()
  const [attempt, retry] = useReducer((value: number) => value + 1, 0)
  const [snapshot, setSnapshot] = useState<{ sectorId: string; alert: Alert | null; error: boolean }>()
  const notification = useRef<{ sectorId: string; seen: Set<string>; initialized: boolean } | undefined>(undefined)

  useEffect(() => {
    if (!sectorId) return
    const sector = sectorId
    if (notification.current?.sectorId !== sector) {
      notification.current = { sectorId: sector, seen: new Set(), initialized: false }
    }
    const state = notification.current
    let current = true
    let request = 0
    let audio: AudioContext | undefined

    function prepareAudio() {
      if (!window.AudioContext) return
      try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume().catch(() => undefined)
      } catch {
        // The visual alert remains available when audio is blocked.
      }
    }

    function announce(alert: Alert, notify: boolean) {
      if (state.seen.has(alert.id)) return
      state.seen.add(alert.id)
      if (!notify) return

      void navigate('/app/alerta/' + alert.id)
      if (audio?.state !== 'running') return
      const start = audio.currentTime
      const gain = audio.createGain()
      const signal = audio.createOscillator()
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.16, start + 0.04)
      gain.gain.setValueAtTime(0.16, start + 0.24)
      gain.gain.linearRampToValueAtTime(0, start + 0.36)
      signal.frequency.setValueAtTime(740, start)
      signal.frequency.setValueAtTime(560, start + 0.18)
      signal.connect(gain).connect(audio.destination)
      signal.start(start)
      signal.stop(start + 0.36)
    }

    function refresh() {
      const latest = ++request
      void getActiveAlert(sector).then((alert) => {
        if (!current || latest !== request) return
        if (alert) announce(alert, state.initialized)
        state.initialized = true
        setSnapshot({ sectorId: sector, alert, error: false })
      }).catch(() => {
        if (!current || latest !== request) return
        setSnapshot((previous) => ({
          sectorId: sector,
          alert: previous?.sectorId === sector ? previous.alert : null,
          error: true,
        }))
      })
    }

    const unsubscribe = subscribeSectorAlerts(sector, (alert) => {
      if (!current) return
      if (alert.active) {
        setSnapshot({ sectorId: sector, alert, error: false })
        announce(alert, true)
      } else {
        setSnapshot((previous) => previous?.alert?.id === alert.id ? { ...previous, alert: null } : previous)
      }
      refresh()
    })
    window.addEventListener('pointerdown', prepareAudio)
    window.addEventListener('keydown', prepareAudio)
    window.addEventListener('focus', refresh)
    const interval = window.setInterval(refresh, 30_000)
    refresh()

    return () => {
      current = false
      unsubscribe()
      window.removeEventListener('pointerdown', prepareAudio)
      window.removeEventListener('keydown', prepareAudio)
      window.removeEventListener('focus', refresh)
      window.clearInterval(interval)
      if (audio && audio.state !== 'closed') void audio.close().catch(() => undefined)
    }
  }, [attempt, navigate, sectorId])

  const sectorSnapshot = snapshot?.sectorId === sectorId ? snapshot : undefined
  return {
    activeAlert: sectorSnapshot?.alert ?? null,
    alertError: sectorSnapshot?.error ?? false,
    alertLoading: !sectorSnapshot,
    retryAlert: retry,
  }
}
