# EcoFénix Red: sistema de diseño del MVP

Principio: la app se usa con miedo, con prisa y a veces por adultos mayores. Todo debe leerse de un vistazo y tocarse sin precisión.

## Reglas

1. **Móvil primero** en `/app` (360 px de ancho de referencia). La consola es escritorio (1280 px o más).
2. **Texto base 18 px** en `/app`, 16 px en `/consola`. Nunca menos de 14 px.
3. **Áreas táctiles de 48 px o más.** La acción principal de cada pantalla es un botón grande a lo ancho, abajo.
4. **Contraste AA** como mínimo (4.5:1 en texto).
5. **El rojo se reserva para emergencia confirmada.** Ningún botón normal es rojo.
6. **Una acción principal por pantalla.**
7. Idioma: español neutro ecuatoriano, frases cortas, tuteo ("Envía tu reporte").
8. Los estados siempre van con **color + texto** (nunca solo color).

## Tokens (`src/index.css`, `@theme` de Tailwind v4)

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-brand-700` | `#14532D` | Encabezados, botón principal |
| `--color-brand-600` | `#166534` | Hover del principal |
| `--color-brand-50` | `#F0FDF4` | Fondos suaves |
| `--color-ember-500` | `#EA580C` | Acento de marca (logo, detalles), nunca alerta |
| `--color-danger-600` | `#DC2626` | Emergencia confirmada, alerta activa |
| `--color-danger-50` | `#FEF2F2` | Fondo de banners de alerta |
| `--color-warn-500` | `#D97706` | Pendiente de revisión, riesgo medio |
| `--color-ok-600` | `#16A34A` | A salvo, resuelto, riesgo bajo |
| `--color-info-600` | `#2563EB` | Validado, programado |
| `--color-ink` | `#111827` | Texto |
| `--color-muted` | `#4B5563` | Texto secundario |
| `--color-line` | `#E5E7EB` | Bordes |
| `--color-surface` | `#FFFFFF` | Tarjetas |
| `--color-canvas` | `#F9FAFB` | Fondo de página |

Tipografía: pila del sistema (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`). Pesos 400 y 700. Bordes redondeados `rounded-xl` en tarjetas y botones.

### Estados y colores

| Estado | Texto en pantalla | Color |
| --- | --- | --- |
| `pendiente` | Pendiente de revisión | warn |
| `confirmado` | Confirmado | danger |
| `controlado` | Controlado | ok |
| `descartado` | Descartado | gris (`muted`) |
| `validado` | Validado | info |
| `programado` | Programado para minga | info |
| `resuelto` | Resuelto | ok |

Riesgo del día: `bajo` ok, `medio` warn, `alto` danger. Etiquetas y colores salen de `src/lib/types.ts` (`STATUS_LABEL`, `RISK_LABEL`); nadie los reescribe en un componente.

## Componentes (`src/ui/`)

Todos son componentes de presentación sin acceso a datos.

| Componente | Props clave | Notas |
| --- | --- | --- |
| `Button` | `variant: primary \| secondary \| danger \| ghost`, `size: md \| lg`, `block` | `lg` = 56 px de alto |
| `Card` | `children`, `as` | Superficie blanca, borde `line` |
| `StatusBadge` | `status: ReportStatus` | Color + texto de la tabla anterior |
| `RiskBadge` | `level: RiskLevel` | |
| `AppShell` | `title`, `back?`, `children` | Cabecera móvil fija + contenido |
| `ConsoleShell` | `children` | Barra lateral + área principal |
| `MapView` | `center`, `markers`, `layers?`, `height` | Envuelve react-leaflet, capas del sector |
| `Field`, `TextInput`, `TextArea`, `Select`, `Checkbox` | etiqueta visible siempre | |
| `PhotoInput` | `value`, `onChange` | `<input type=file accept=image/* capture=environment>` con vista previa |
| `Banner` | `tone: danger \| warn \| info \| ok` | |
| `EmptyState`, `Spinner` | | |

## Pantallas clave

- **Alerta** (`/app/alerta/:id`): fondo `danger-600`, texto blanco, título enorme ("Incendio confirmado en La Vicentina"), hora y distancia. Debajo, en tarjetas blancas: los 3 pasos del protocolo, el mapa con la ruta, y dos botones grandes: "Estoy a salvo" (ok) y "Necesito ayuda" (secondary). Un enlace fijo "Llamar al 911" (`tel:911`). Sonido al llegar.
- **Reportar**: tres botones grandes de tipo con ícono (Humo, Incendio activo, Vegetación seca / basura); si elige "Incendio activo", banner `danger` arriba: "Si hay riesgo para tu vida, llama al 911 ahora" con botón de llamada.
- **Consola**: barra lateral (Monitoreo, Reportes, Alertas), mapa a la izquierda (60 %), bandeja a la derecha ordenada por más reciente con los pendientes de emergencia primero; un reporte nuevo entra con un resaltado breve.

## Protocolo de seguridad (texto fijo en `src/lib/types.ts`)

1. Cierra puertas y ventanas para que no entre el humo.
2. Cúbrete nariz y boca con un paño húmedo o mascarilla.
3. Toma tu mochila de emergencia y ayuda a quien tenga movilidad reducida.
4. Ve al punto de encuentro por la ruta segura.
