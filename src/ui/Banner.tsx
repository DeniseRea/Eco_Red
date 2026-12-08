import type { ReactNode } from 'react'
import type { Tone } from '../lib/types'
import { TONE_SOFT } from './tone'

export function Banner({ tone, title, children }: { tone: Tone; title?: string; children?: ReactNode }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-xl p-4 ring-1 ring-inset ${TONE_SOFT[tone]}`}>
      {title && <p className="font-bold">{title}</p>}
      {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
    </div>
  )
}
