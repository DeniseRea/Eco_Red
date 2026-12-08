import { useEffect, useRef, type FocusEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { CitizenIcon } from './CitizenIcon'
import './citizen.css'

export function CitizenFrame({
  title, back, children, footer, tabbed = false, brigade = false, wide = false,
}: {
  title: string
  back?: string
  children: ReactNode
  footer?: ReactNode
  tabbed?: boolean
  brigade?: boolean
  wide?: boolean
}) {
  const { pathname: path } = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [path])

  function revealFocusedControl({ currentTarget, target }: FocusEvent<HTMLElement>) {
    if (target === currentTarget) return
    const control = target instanceof HTMLInputElement && target.type === 'file'
      ? target.labels?.[0] ?? target
      : target

    requestAnimationFrame(() => {
      if (document.activeElement === target) control.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  return (
    <div className={wide ? 'citizen citizen-wide' : 'citizen'}>
      <header className="citizen-header">
        <div className="citizen-width citizen-header-inner">
          {back && <Link to={back} className="citizen-back" aria-label="Volver"><CitizenIcon name="back" /></Link>}
          <span className="citizen-mark"><CitizenIcon name="brand" /></span>
          <span className="citizen-wordmark">EcoFénix <span>Red</span></span>
          {!tabbed && path !== '/' && title !== 'EcoFénix Red' && <span className="citizen-header-label">{title}</span>}
        </div>
      </header>
      <main ref={main} tabIndex={-1} className="citizen-main" onFocus={revealFocusedControl}>{children}</main>
      {(footer || tabbed) && (
        <footer className="citizen-footer">
          {footer && <div className="citizen-width citizen-actions">{footer}</div>}
          {tabbed && (
            <nav className="citizen-width citizen-tabs" aria-label="Navegación ciudadana">
              <NavLink to="/app" end><CitizenIcon name="home" />Mi sector</NavLink>
              <NavLink to="/app/reportes"><CitizenIcon name="list" />Reportes</NavLink>
              {brigade && <NavLink to="/app/brigada"><CitizenIcon name="people" />Brigada</NavLink>}
            </nav>
          )}
        </footer>
      )}
    </div>
  )
}
