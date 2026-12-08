import type { ReactNode } from 'react'

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-6 text-center">
      <p className="font-bold">{title}</p>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  )
}
