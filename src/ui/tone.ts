import type { Tone } from '../lib/types'

/** Clases por tono para insignias y avisos. Literales completos para que Tailwind los detecte. */
export const TONE_SOFT: Record<Tone, string> = {
  danger: 'bg-danger-50 text-danger-700 ring-danger-600/30',
  warn: 'bg-warn-50 text-warn-700 ring-warn-500/30',
  ok: 'bg-ok-50 text-ok-700 ring-ok-600/30',
  info: 'bg-info-50 text-info-700 ring-info-600/30',
  neutral: 'bg-canvas text-muted ring-line',
}

/** Color sólido por tono (marcadores del mapa). Valores de docs/DESIGN.md. */
export const TONE_HEX: Record<Tone, string> = {
  danger: '#dc2626',
  warn: '#d97706',
  ok: '#16a34a',
  info: '#2563eb',
  neutral: '#4b5563',
}
