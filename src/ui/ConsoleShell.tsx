import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

const NAV = [
  { to: '/consola', label: 'Monitoreo', end: true },
  { to: '/consola/alertas', label: 'Alertas', end: false },
]

/** Marco de escritorio de /consola: barra lateral + área principal. */
export function ConsoleShell({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full">
      <aside className="flex w-56 shrink-0 flex-col bg-brand-700 text-white">
        <div className="px-4 py-5">
          <p className="text-lg font-bold">EcoFénix Red</p>
          <p className="text-sm text-white/70">Centro de Monitoreo</p>
        </div>
        <nav className="flex flex-col gap-1 px-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2.5 font-bold ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-surface px-6">
          <h1 className="text-xl font-bold">{title}</h1>
          {actions}
        </header>
        <main className="min-h-0 flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
