# EcoFénix Red: plan de implementación del MVP (2 días)

Fuente: "EcoFénix Red - Documento Integral del Proyecto" y su revisión. Este archivo es la referencia única de alcance, arquitectura y reparto de trabajo. Si algo aquí cambia, se cambia en este archivo primero y luego en el código.

## 1. Objetivo del MVP

Un demo funcional, desplegado en una URL pública, del **circuito de crisis**:

> Un vecino reporta humo con foto y GPS → el operador lo ve en vivo en la consola → lo verifica y confirma → los teléfonos del sector reciben la alerta con protocolo y ruta → la brigada ve los hogares vulnerables → los vecinos marcan "Estoy a salvo" → la consola ve quién falta.

### Guion del demo (5 minutos, 2 teléfonos + 1 laptop)

1. Teléfono A (vecino "Mateo") y teléfono B (brigadista) ya registrados en el sector La Vicentina. Laptop con la consola abierta.
2. Teléfono A: Reportar → "Humo" → foto → "Usar mi ubicación" → Enviar. Ve "Pendiente de revisión".
3. Consola: el reporte aparece en el mapa y en la bandeja sin recargar. El operador abre el detalle y ve foto, hora y coordenadas.
4. Consola: "Confirmar y alertar al sector". Se abre la ficha para el 911 (copiar / llamar).
5. Teléfono A: pantalla de alerta a pantalla completa con sonido → protocolo → ruta al punto de encuentro.
6. Teléfono B: modo brigadista → lista de hogares vulnerables → "En camino" → "Atendido".
7. Teléfono A: "Estoy a salvo". La consola actualiza el contador de "a salvo / faltan".
8. Consola: "Marcar como controlado" → la alerta se cierra en los teléfonos.

## 2. Alcance

| Entra (2 días) | Fuera (después) |
| --- | --- |
| Registro con sector, rol y hogar vulnerable con consentimiento | App nativa, tiendas |
| Reporte (humo, incendio, vegetación seca) con foto, GPS o referencia manual | Push con la app cerrada (extra si sobra tiempo) |
| Consola: mapa + bandeja en tiempo real + triaje | Cálculo dinámico de rutas |
| Confirmar y alertar (RPC atómico) | SMS, sirenas, sensores |
| Alerta en vivo por Supabase Realtime (pantalla completa + sonido) | Integración técnica ECU 911 |
| Protocolo de seguridad + ruta fija del sector | Analítica, mapas de calor |
| Modo brigadista: hogares vulnerables + estado de visita | Reputación de usuarios |
| "Estoy a salvo / Necesito ayuda" + panel en consola | Multi-barrio, administración de sectores |
| Ficha 911 (texto para dictar + `tel:911`) | |
| Ciclo preventivo básico (validar / programar minga / resolver) | |
| Nivel de riesgo del día fijado por el operador | |

## 3. Stack

| Capa | Elección | Por qué |
| --- | --- | --- |
| App | Vite + React 18 + TypeScript (strict) | Arranque inmediato, sin servidor |
| Estilos | Tailwind CSS v4 (tokens en `src/index.css` con `@theme`) | Un solo sistema de diseño compartido |
| Rutas | react-router v7 (modo librería, `createBrowserRouter`) | Simple |
| Mapas | Leaflet + react-leaflet + teselas OpenStreetMap | Sin API key |
| PWA | vite-plugin-pwa (manifest + service worker) | Instalable |
| Backend | Supabase: Postgres, Auth, Storage, Realtime, RPC | Sin servidor propio, todo por CLI |
| Deploy | Vercel CLI (`vercel --prod`) | HTTPS en una URL, necesario para GPS y PWA |
| Calidad | `npm run typecheck`, `npm run lint`, `npm run build` | Sin suite de tests en 2 días; cada PR debe pasar estos tres |

Sin PostGIS: las coordenadas son `lat`/`lng` numéricos y las capas del sector son GeoJSON en `src/data/`. Las distancias se calculan en el cliente (haversine en `src/lib/geo.ts`).

## 4. Arquitectura

Una sola app con dos zonas:

- `/app/*`: PWA del vecino y del brigadista (móvil primero).
- `/consola/*`: consola del operador (escritorio).

Todo acceso a Supabase pasa por `src/lib/api.ts`. **Ningún componente importa `supabase` directamente.** Así no se duplica lógica y Codex y Claude usan las mismas funciones.

```
ecofenix-red/
├─ AGENTS.md / CLAUDE.md        reglas para los agentes
├─ docs/PLAN.md, docs/DESIGN.md
├─ supabase/
│  ├─ config.jsonc
│  ├─ migrations/               esquema, RLS, RPC (dueño: Claude)
│  └─ seed.sql                  sector piloto + operador demo
├─ public/                      íconos PWA, sonido de alerta
└─ src/
   ├─ main.tsx, router.tsx, index.css
   ├─ lib/                      (dueño: Claude)
   │  ├─ supabase.ts            cliente
   │  ├─ database.types.ts      (opcional) generado con `npm run db:types`
   │  ├─ types.ts               tipos de dominio y constantes de estados
   │  ├─ api.ts                 TODAS las llamadas a datos
   │  ├─ geo.ts                 haversine, formato de coordenadas
   │  └─ session.tsx            contexto de sesión + perfil (useSession)
   ├─ ui/                       sistema de diseño (dueño: Claude en Fase 0, luego compartido por PR)
   ├─ data/sectors.ts           capas fijas del sector piloto
   ├─ features/citizen/         PWA vecino + brigadista (dueño: Codex)
   └─ features/console/         consola (dueño: Claude)
```

## 5. Modelo de datos (contrato)

Implementado en `supabase/migrations/20261208000000_init.sql`. Nombres en inglés en la base, textos en español en la interfaz.

| Tabla | Columnas clave |
| --- | --- |
| `sectors` | `id text pk` ("la-vicentina"), `name`, `meeting_point_name`, `meeting_point_lat`, `meeting_point_lng`, `center_lat`, `center_lng`, `risk_level` (bajo, medio, alto) |
| `profiles` | `id uuid pk = auth.users.id`, `display_name`, `phone`, `role` (vecino, brigadista, operador), `sector_id`, `address_ref`, `has_vulnerable`, `vulnerable_note`, `consent_at` |
| `reports` | `id`, `created_by`, `sector_id`, `kind` (humo, incendio, vegetacion), `track` (emergencia, preventivo; calculado de `kind`), `status`, `lat`, `lng`, `address_ref`, `description`, `photo_path`, `reviewed_by`, `reviewed_at`, `created_at`, `updated_at` |
| `alerts` | `id`, `report_id`, `sector_id`, `severity` (moderada, alta), `message`, `active`, `created_by`, `created_at`, `closed_at` |
| `safety_checks` | `alert_id`, `user_id`, `status` (a_salvo, necesito_ayuda), `updated_at`; pk (`alert_id`, `user_id`) |
| `brigade_visits` | `alert_id`, `household_id` (profile), `brigadista_id`, `status` (en_camino, atendido), `updated_at`; pk (`alert_id`, `household_id`) |

Storage: bucket `report-photos` (lectura pública para el demo; ruta `{user_id}/{report_id}.jpg`).

### Estados del reporte

- Emergencia (`humo`, `incendio`): `pendiente` → `confirmado` → `controlado`, o `pendiente` → `descartado`.
- Preventivo (`vegetacion`): `pendiente` → `validado` → `programado` → `resuelto`, o `pendiente` → `descartado`.

Las transiciones válidas viven en `src/lib/types.ts` (`NEXT_STATUS`) y se validan otra vez en la base (trigger).

### Roles y permisos (RLS)

| Rol | Puede |
| --- | --- |
| vecino | crear y ver sus reportes; ver alertas activas y reportes confirmados de su sector; marcar su `safety_check` |
| brigadista | lo mismo que vecino + ver hogares vulnerables de su sector durante una alerta activa + registrar `brigade_visits` |
| operador | ver todo; cambiar estados; confirmar y alertar; cerrar alertas; fijar el riesgo del sector |

Vecinos y brigadistas entran con **inicio de sesión anónimo** de Supabase y eligen su rol en el registro (aceptable solo para el demo). El operador entra con email y contraseña creados por CLI.

### Funciones RPC

- `confirm_and_alert(p_report_id uuid, p_severity text, p_message text) returns alerts`: cambia el reporte a `confirmado` y crea la alerta en una sola transacción. Solo operador.
- `close_alert(p_alert_id uuid) returns void`: cierra la alerta y pasa el reporte a `controlado`. Solo operador.

### Realtime

Publicación en `reports`, `alerts`, `safety_checks`, `brigade_visits`. Las suscripciones respetan RLS.

## 6. API del cliente (`src/lib/api.ts`)

Firmas acordadas. Claude las implementa en la Fase 0; Codex las consume. Si se necesita una nueva, se agrega aquí y en `api.ts` (nunca un `supabase.from()` suelto en un componente).

```ts
// sesión y perfil
ensureAnonSession(): Promise<void>
signInOperator(email: string, password: string): Promise<void>
signOut(): Promise<void>
getMyProfile(): Promise<Profile | null>
saveMyProfile(input: ProfileInput): Promise<Profile>

// sectores
listSectors(): Promise<Sector[]>
getSector(id: string): Promise<Sector>
setSectorRisk(id: string, level: RiskLevel): Promise<void>           // operador
subscribeSector(id: string, onChange: (s: Sector) => void): Unsubscribe   // riesgo del día en vivo

// reportes
createReport(input: NewReport): Promise<Report>                       // sube la foto si viene
listMyReports(): Promise<Report[]>
getReport(id: string): Promise<Report>
listReports(filter?: { track?: Track; status?: ReportStatus[] }): Promise<Report[]>   // operador
setReportStatus(id: string, status: ReportStatus): Promise<void>      // operador
photoUrl(path: string | null): string | null
subscribeReports(onChange: (r: Report) => void): Unsubscribe           // operador

// alertas
confirmAndAlert(reportId: string, input: { severity: Severity; message: string }): Promise<Alert>
closeAlert(alertId: string): Promise<void>
getAlert(id: string): Promise<Alert>
getActiveAlert(sectorId: string): Promise<Alert | null>
listActiveAlerts(): Promise<Alert[]>                                   // operador
subscribeSectorAlerts(sectorId: string, onChange: (a: Alert) => void): Unsubscribe

// estoy a salvo
markSafety(alertId: string, status: SafetyStatus): Promise<void>
listSafetyChecks(alertId: string): Promise<SafetyCheck[]>
subscribeSafetyChecks(alertId: string, onChange: (s: SafetyCheck) => void): Unsubscribe
countSectorResidents(sectorId: string): Promise<number>                // operador
listSectorResidents(sectorId: string): Promise<Profile[]>              // operador: quién falta

// brigada
listVulnerableHouseholds(sectorId: string): Promise<Household[]>       // brigadista y operador
setBrigadeVisit(alertId: string, householdId: string, status: VisitStatus): Promise<void>
listBrigadeVisits(alertId: string): Promise<BrigadeVisit[]>
subscribeBrigadeVisits(alertId: string, onChange: (v: BrigadeVisit) => void): Unsubscribe

// ficha 911
buildEcu911Sheet(report: Report, sector: Sector): string               // texto para dictar
```

## 7. Pantallas y rutas

| Ruta | Pantalla | Dueño |
| --- | --- | --- |
| `/` | Inicio: "Soy vecino o brigadista" / "Soy operador" | Codex |
| `/app/registro` | Nombre, teléfono, sector, rol, referencia de vivienda, persona vulnerable + consentimiento | Codex |
| `/app` | Mapa del sector, riesgo del día, botones "Reportar" y "Ruta segura", banner si hay alerta activa | Codex |
| `/app/reportar` | Tipo, foto, ubicación (GPS o manual), aviso 911, enviar | Codex |
| `/app/reportes` | Mis reportes con su estado | Codex |
| `/app/alerta/:id` | Alerta a pantalla completa + protocolo + ruta + "Estoy a salvo" / "Necesito ayuda" + llamar 911 | Codex |
| `/app/brigada` | Alerta activa + hogares vulnerables + "En camino" / "Atendido" | Codex |
| `/consola/login` | Email y contraseña | Claude |
| `/consola` | Barra lateral + mapa de reportes + bandeja en vivo, filtros emergencia / preventivo | Claude |
| `/consola/reportes/:id` | Detalle, foto, acciones de estado, "Confirmar y alertar", ficha 911 | Claude |
| `/consola/alertas` | Alertas activas y recientes | Claude |
| `/consola/alertas/:id` | Panel de alerta: a salvo / necesitan ayuda / faltan, visitas de brigada, cerrar alerta | Claude |

La escucha global de alertas en la PWA (`useSectorAlert` en `features/citizen/`) redirige a `/app/alerta/:id` cuando llega una alerta nueva, desde cualquier pantalla de `/app`.

## 8. Fases y reparto

Horas aproximadas. "Listo" significa que pasa `typecheck`, `lint` y `build`, y se probó en el navegador.

### Fase 0: bases (Claude, unas 2 horas, hoy). Bloquea a todos.

- [x] Scaffold Vite + TS + Tailwind v4 + router + react-leaflet + vite-plugin-pwa, scripts `typecheck` / `lint` / `build`.
- [x] `supabase init`, migración `20261208000000_init.sql` (tablas, triggers, RLS, RPC, realtime, bucket), `seed.sql` con La Vicentina.
- [x] `src/lib/*` completo con las firmas de la sección 6.
- [x] `src/ui/*`: tokens y componentes base de `DESIGN.md`.
- [x] `src/router.tsx` con todas las rutas apuntando a páginas vacías (stubs) para que cada uno solo llene las suyas.
- [x] Capas del sector piloto en `src/data/sectors.ts`: contorno aproximado, quebrada, punto de encuentro y una ruta (coordenadas aproximadas, a reemplazar con el mapeo real).
- [ ] Cuando Christopher tenga el proyecto Supabase: `supabase link`, `supabase db push`, `.env.local`, `gen types`.

Mientras tanto, **Codex** puede preparar sus pantallas con datos falsos detrás de las mismas firmas (sin crear otro cliente de datos), y conectarlas cuando la Fase 0 esté en `main`.

### Fase 1: circuito de reporte (hoy en la noche)

| Tarea | Dueño | Rama |
| --- | --- | --- |
| Registro, inicio, mapa del sector, reportar, mis reportes | Codex | `codex/citizen-report` |
| Login consola, layout, mapa + bandeja en vivo, detalle del reporte | Claude | `claude/console-inbox` |

Criterio: un reporte enviado desde el teléfono aparece en la consola sin recargar.

### Fase 2: alerta y respuesta (mañana en la mañana)

| Tarea | Dueño | Rama |
| --- | --- | --- |
| Escucha global de alertas, pantalla de alerta, protocolo, ruta, "Estoy a salvo", modo brigadista | Codex | `codex/citizen-alert` |
| Confirmar y alertar, ficha 911, panel de alerta en vivo, cerrar alerta, riesgo del día | Claude | `claude/console-alert` |

Criterio: el guion del demo de la sección 1 funciona de punta a punta.

### Fase 3: cierre (mañana en la tarde)

- [ ] Ciclo preventivo en consola (Claude) y en "Mis reportes" (Codex).
- [ ] Íconos PWA, sonido de alerta, textos finales, accesibilidad (Codex).
- [ ] Deploy con Vercel CLI, usuarios de demo, prueba del guion en 2 teléfonos reales (Claude + Christopher).
- [ ] Extra si sobra tiempo: Web Push con la app cerrada.

## 9. Forma de trabajo en paralelo

- `main` siempre funciona. Cada tarea en su rama (`claude/…`, `codex/…`), PR pequeño, merge cuando pasa los tres checks.
- Cada agente toca **solo sus carpetas** (sección 4). Para cambiar `src/lib/`, `src/ui/`, `supabase/` o `router.tsx`, quien no es dueño lo pide o abre un PR solo con ese cambio y lo avisa.
- Las migraciones nuevas van en archivos nuevos (nuevo timestamp con `supabase migration new`); nunca se edita una migración ya aplicada.
- Antes de empezar una tarea: `git pull origin main`.
