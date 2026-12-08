# EcoFénix Red

Sistema comunitario de alerta temprana contra incendios forestales para barrios de ladera en Quito. MVP: app ciudadana (PWA) y consola web del Centro de Monitoreo sobre Supabase.

- Plan de implementación: [docs/PLAN.md](docs/PLAN.md)
- Sistema de diseño: [docs/DESIGN.md](docs/DESIGN.md)
- Reglas para agentes: [AGENTS.md](AGENTS.md)

## Puesta en marcha

Requisitos: Node 20 o superior y una cuenta de Supabase. La CLI de Supabase ya viene en las dependencias (`npx supabase`).

```bash
npm install

# 1. Proyecto Supabase (una sola vez)
npx supabase login
npx supabase projects create ecofenix-red --org-id <org> --region sa-east-1 --db-password <clave>
npx supabase link --project-ref <ref>
npm run db:push            # migraciones + seed (sectores piloto)
npx supabase config push   # aplica supabase/config.jsonc (activa el inicio de sesión anónimo)

# 2. Variables de entorno
cp .env.example .env.local
npx supabase projects api-keys --project-ref <ref>   # copiar la anon key a .env.local

# 3. Operador de demo
#    Crear el usuario en el panel de Supabase (Authentication > Users > Add user, con email y contraseña)
#    y luego, en el SQL editor:
#    select public.promote_to_operator('operador@ejemplo.com', 'Operador La Vicentina');

npm run dev
```

Si `config push` no se usa, activa a mano **Authentication > Sign In / Providers > Allow anonymous sign-ins**.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor local en http://localhost:5173 |
| `npm run typecheck` / `lint` / `build` | Checks obligatorios antes de cada PR |
| `npm run db:push` | Aplica migraciones y seed al proyecto enlazado |
| `npm run db:types` | Genera `src/lib/database.types.ts` desde el proyecto enlazado |

## Deploy

```bash
npx vercel link
npx vercel env add VITE_SUPABASE_URL
npx vercel env add VITE_SUPABASE_ANON_KEY
npx vercel --prod
```

Después, agrega la URL de producción en Supabase: **Authentication > URL Configuration > Site URL**.
