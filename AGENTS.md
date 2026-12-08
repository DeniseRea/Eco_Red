# Reglas para agentes (Claude y Codex)

Proyecto: EcoFénix Red, MVP de alerta temprana comunitaria contra incendios. Lee `docs/PLAN.md` y `docs/DESIGN.md` antes de cualquier cambio. Si algo no está ahí, pregunta o agrégalo primero al plan.

## Stack

Vite + React + TypeScript (strict) + Tailwind v4 + react-router + react-leaflet + vite-plugin-pwa. Backend: Supabase (Postgres, Auth anónimo y email, Storage, Realtime, RPC). Deploy: Vercel CLI.

## Propiedad de carpetas

| Carpeta | Dueño |
| --- | --- |
| `supabase/`, `src/lib/`, `src/features/console/` | Claude |
| `src/features/citizen/` | Codex |
| `src/ui/`, `src/router.tsx`, `src/index.css`, `docs/` | Compartido: cambios en un PR aparte y avisando |

No edites carpetas de otro dueño. Si necesitas algo de ellas (una función de `api.ts`, un componente de `ui/`), pídelo o abre un PR solo con ese cambio.

## Reglas de código

- Todo acceso a datos pasa por `src/lib/api.ts`. Nunca importes `supabase` en un componente.
- Tipos de dominio, estados y etiquetas vienen de `src/lib/types.ts`. Protocolos, mensajes de alerta y microcopy vienen de `src/lib/content.ts` (versión legible: `docs/CONTENIDO.md`). No los dupliques ni escribas textos sueltos en componentes.
- Usa los componentes de `src/ui/` antes de crear otros. Si falta uno genérico, va en `src/ui/`, no en una feature.
- Colores solo con los tokens de `DESIGN.md` (`bg-brand-700`, `text-danger-600`…). Nada de hex en componentes.
- Textos de interfaz en español; código, nombres de tablas y variables en inglés.
- Un componente por archivo, nombres en PascalCase; hooks `useAlgo` en `hooks/` de la feature.
- Las migraciones nuevas son archivos nuevos en `supabase/migrations/`; no se edita una ya aplicada.
- No subas `.env*` (salvo `.env.example`).

## Antes de abrir un PR

```bash
npm run typecheck && npm run lint && npm run build
```

Rama por tarea (`claude/...`, `codex/...`), PR pequeño contra `main`, descripción con qué pantalla o flujo cambia y cómo probarlo.
