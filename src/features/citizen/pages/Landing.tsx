import { Link } from 'react-router'
import { CitizenFrame } from '../CitizenFrame'
import { CitizenIcon } from '../CitizenIcon'

export default function Landing() {
  return (
    <CitizenFrame title="EcoFénix Red" footer={
      <Link to="/app" className="citizen-primary">Soy vecino o brigadista</Link>
    }>
      <section className="citizen-welcome">
        <div className="citizen-kicker">Red comunitaria de alerta temprana</div>
        <h1>Avisos de incendio en tu barrio</h1>
        <p>Reporta señales de riesgo y recibe avisos confirmados de tu sector.</p>
      </section>
      <div className="citizen-panel">
        <div className="citizen-table-row min-h-14">
          <span className="citizen-icon-box"><CitizenIcon name="pin" /></span>
          <span className="text-base font-bold">Consulta el riesgo y el mapa de tu sector</span>
        </div>
        <div className="citizen-table-row mt-2 min-h-14 border-t border-line pt-2">
          <span className="citizen-icon-box"><CitizenIcon name="list" /></span>
          <span className="text-base font-bold">Sigue el estado de tus reportes</span>
        </div>
      </div>
      <Link to="/consola/login" className="flex min-h-12 items-center gap-2 self-start rounded-lg font-bold text-brand-700">
        Soy operador <CitizenIcon name="arrow" width="18" height="18" />
      </Link>
    </CitizenFrame>
  )
}
