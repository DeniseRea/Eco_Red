import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

/** Marco móvil de /app: cabecera fija y contenido con margen. `footer` queda fijo abajo (acción principal). */
export function AppShell({
  title,
  back,
  footer,
  children,
}: {
  title: string
  /** Muestra "Atrás". `true` vuelve en el historial; un string navega a esa ruta. */
  back?: boolean | string
  footer?: ReactNode
  children: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col text-lg">
      <header className="sticky top-0 z-10 flex min-h-14 items-center gap-2 bg-brand-700 px-3 text-white">
        {back && (
          <button
            type="button"
            onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
            className="min-h-12 rounded-lg px-2 font-bold hover:bg-brand-600"
          >
            ← Atrás
          </button>
        )}
        <h1 className="truncate text-xl font-bold">{title}</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      {footer && <footer className="sticky bottom-0 border-t border-line bg-surface p-4">{footer}</footer>}
    </div>
  )
}
