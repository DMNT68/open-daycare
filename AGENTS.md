<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Project

- `open-daycare` (Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3, TypeScript strict). Package manager: `pnpm` (`pnpm@12.28.0`; lockfile `pnpm-lock.yaml`).
- Use `pnpm <script>`: `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`eslint`). No test script/config is defined.

## Structure & conventions

- App Router at repo root (`app/`); there is no `src/` directory. Path alias `@/*` maps to `./*` (see `tsconfig.json`).
- `app/layout.tsx` uses Next 16 typed layout props (`LayoutProps<"/">`); keep new code aligned with this project's Next 16 patterns.
- `references/pantallas/*.dc.html` and `references/screenshots/` are the UI design references for Open Daycare screens; match them when implementing UI.

## Tooling quirks

- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`, and a Turbopack rule that loads `*.css` with `@tailwindcss/turbopack`. There is no `postcss.config.*` or `tailwind.config.*`.
- Tailwind v4 is imported via `app/globals.css` (`@import "tailwindcss"` + `@theme inline` tokens).
- Repo-local MCP config is in `opencode.json` (Playwright MCP via `npx -y @playwright/mcp@latest`).

## MCPs

- Playwright: screenshots y cualquier cosa relacionada con Playwright tiene que estar en la carpeta `.playwright-mcp`.
- Context7: usar para documentación actualizada de librerías/frameworks antes de implementar APIs o comportamiento dependiente de versión.
- Supabase: MCP remoto configurado en `opencode.json` (proyecto `izwfnbkcauvxuyghjcqt`). Usar para DB, migraciones, debugging, logs, Edge Functions y gestión del proyecto. Antes de cambios de esquema, inspeccionar tablas existentes; preferir migraciones seguras y revisar seguridad/rendimiento.

## Supabase / Base de datos

- Proyecto Supabase conectado por MCP remoto (`opencode.json`).
- Referencia de esquema (no implementado): `../07-DB-Schema` (configurada en `references.docs` de `opencode.json`).
- Para tareas de DB/schema, cargar la skill `supabase-postgres-best-practices`; para tareas generales de Supabase, cargar `supabase`.
- **Siempre usar migraciones para cualquier cambio/manipulación de base de datos** (crear/alterar tablas, columnas, índices, RLS, funciones, triggers, enums, etc.). No aplicar cambios DDL ad-hoc sin migración.
- Patrón de migración: crear archivo SQL versionado en `supabase/migrations/<YYYYMMDDHHMMSS>_<snake_case_name>.sql` y aplicar el **mismo SQL** por MCP `apply_migration` con `name: "<snake_case_name>"`. Antes de aplicar, inspeccionar tablas existentes (`list_tables`). Para DDL usar `apply_migration` (no `execute_sql`).
- **Integración en la app (Next.js):** usar los paquetes oficiales `@supabase/supabase-js` y `@supabase/ssr` para interactuar con Supabase desde la aplicación. No crear clientes ad-hoc; usar los helpers:
  - `utils/supabase/server.ts` → `createClient()` para Server Components/Server Actions/Route Handlers (cookies via `next/headers`).
  - `utils/supabase/client.ts` → `createClient()` para Client Components (browser).
  - `utils/supabase/middleware.ts` → `updateSession(request)` para refrescar sesión.
- `proxy.ts` (raíz, convención Next.js 16; no `middleware.ts`) llama a `updateSession` para mantener la sesión/auth cookies sincronizadas. Respetar este patrón al agregar auth/protección de rutas.
- Variables de entorno: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en `.env` (no commitear secretos; `.env*` está ignorado, ver `.env.template`).

## Skills

- `/spec` (`.agents/skills/spec/SKILL.md`): crear especificaciones de pantallas y funcionalidades.
- `/spec-impl` (`.agents/skills/spec-impl/SKILL.md`): implementar especificaciones de pantallas y funcionalidades.
- `supabase` (`.agents/skills/supabase/SKILL.md`): usar en cualquier tarea de Supabase (DB, Auth, Storage, Realtime, Edge Functions, CLI/MCP, debugging, logs).
- `supabase-postgres-best-practices` (`.agents/skills/supabase-postgres-best-practices/SKILL.md`): cargar antes de diseñar/cambiar esquema, migraciones, RLS, índices, queries, funciones o diagnosticar rendimiento/seguridad en Postgres.

## Spect driven development - Agentes y comandos

- `@spec-verify` (`.opencode/agents/spec-verify.md`): agente verificador de los criterios de aceptación de un spec. Revisa, corrige y marca los checks, valida Next.js con la documentación local (`node_modules/next/dist/docs/`) + Context7 y verifica las pantallas con Playwright MCP (capturas en `.playwright-mcp/`). Corrige el código mínimo necesario y entrega un reporte con evidencia.

## Reglas de condigo

- Usar código limpio, nombre, funciones, variables y componentes claros y descriptivos en ingles.
