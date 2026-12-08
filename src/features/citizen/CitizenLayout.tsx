import { Outlet } from 'react-router'

// STUB de la Fase 0. Dueño: Codex.
// Debe: asegurar sesión anónima (ensureAnonSession), mandar a /app/registro si no hay perfil,
// y escuchar alertas del sector (subscribeSectorAlerts) para abrir /app/alerta/:id desde cualquier pantalla.
export default function CitizenLayout() {
  return <Outlet />
}
