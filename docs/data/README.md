# Datos geográficos del piloto (Quito)

Geografía real de OpenStreetMap para los sectores `la-vicentina` (piloto) e `itchimbia`.
Datos © OpenStreetMap contributors, licencia ODbL 1.0, descargados vía Overture Maps (release 2026-11-18.0).
La app debe mostrar la atribución "© OpenStreetMap contributors" (las teselas de OSM ya la exigen).

## Archivos

| Archivo | Para qué | Dónde va en el repo |
| --- | --- | --- |
| `sectors.ts` | Reemplazo directo de `src/data/sectors.ts`. Mantiene `boundary`, `ravine` y `safeRoute`; agrega `altRoutes` y `altMeetingPoint` opcionales. Pasa `typecheck`, `lint` y `build` con el commit de Fase 0. | `src/data/sectors.ts` |
| `seed-sectors.sql` | Reemplaza el `insert into public.sectors` de `supabase/seed.sql` con centro y punto de encuentro reales. Idempotente. | `supabase/seed.sql` |
| `piloto-quito.geojson` | Todas las capas en un solo FeatureCollection (para revisar en geojson.io o para cargarlas desde `src/data/` si luego se prefiere GeoJSON). | opcional, `src/data/` |
| `vista-previa.png` | Imagen de control: límite (negro), quebrada (azul), franja de riesgo (naranja), rutas (verde = principal) y puntos de encuentro (estrella). | no va al repo |

Capas del GeoJSON (propiedad `layer`, siempre con `sector_id`):

- `sector`: límite del barrio en OSM (La Vicentina = way 510571793, 0,55 km²; Itchimbía = way 510571797, 0,90 km²).
- `quebrada`: cauce del Río Machángara junto al sector.
- `zona_riesgo`: franja de 120 m a cada lado del cauce dentro del sector; en Itchimbía se suma la cobertura vegetal del Parque Itchimbía.
- `punto_encuentro`: `kind` = principal o alterno, con distancia a la quebrada.
- `ruta_evacuacion`: `principal`, `destino`, `longitud_m`, `minutos_a_pie` (a 60 m/min, ritmo de ladera), `via` (calles en orden) y `dist_min_cauce_m`.

## Qué se propone

**La Vicentina** (riesgo alto)
- Punto de encuentro: Parque de La Vicentina (−0.21644, −78.48807), a unos 500 m del cauce.
- Alterno: Pista Atlética Los Chasquis / Concentración Deportiva de Pichincha (−0.21413, −78.48813), a unos 760 m.
- Rutas al parque: desde la ladera sur (Sendero Ecológico, principal, ~730 m), desde el borde este (~610 m) y desde el borde suroeste (~710 m). Más una ruta del parque al punto alterno (~300 m).

**Itchimbía** (riesgo medio)
- Punto de encuentro: explanada del Palacio de Cristal, en la cima del parque (−0.21996, −78.50207).
- Rutas: desde el noreste (principal, ~780 m), desde el sur del parque por José María Aguirre (~780 m) y desde el norte (~420 m).
- Límite conocido: la parte baja entre el parque y el río casi no tiene calles en OSM que suban a la explanada; desde ahí la ruta más corta pasa de 2 km. Si el demo usa Itchimbía, conviene acordar un punto de encuentro de esa ladera con la directiva.

## Cómo se calcularon las rutas

Camino más corto sobre la red peatonal de OSM (calles, escalinatas y senderos; sin vías expresas), penalizando los tramos a menos de 120 m y 220 m del cauce para que la ruta se aleje de la quebrada. No hay modelo de elevación: las pendientes no entran en el cálculo.

## Pendiente antes de usarlo en serio

Los puntos de encuentro y las rutas son propuestas para el demo. Deben validarlos la directiva barrial y el Cuerpo de Bomberos de Quito, sobre todo el punto de Itchimbía, que queda dentro del parque (vegetación).
