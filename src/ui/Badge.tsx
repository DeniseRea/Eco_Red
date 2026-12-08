import type { ReactNode } from 'react'
import type { Tone } from '../lib/types'
import { TONE_SOFT } from './tone'

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-bold ring-1 ring-inset ${TONE_SOFT[tone]}`}>
      {children}
    </span>
  )
}
