# SPEC DB-01 — Tabla `daycares` y patrón de migraciones

> **Estado:** Implementada
> **Depende de:** —
> **Fecha:** 2026-12-17
> **Objetivo:** Crear la primera tabla `public.daycares` en Supabase y establecer el patrón de migraciones SQL del proyecto.

## Alcance

**Entra:**

- Definir el patrón de migraciones de base de datos para specs DB: archivo SQL versionado en `supabase/migrations/` + aplicación en Supabase por MCP `apply_migration`.
- Crear la carpeta `supabase/migrations/` (si no existe) y el archivo `supabase/migrations/20261217120000_create_daycares_table.sql`.
- Crear la tabla `public.daycares` en el proyecto Supabase conectado (`izwfnbkcauvxuyghjcqt`) aplicando la migración por MCP.
- Habilitar Row Level Security (RLS) en `public.daycares` sin políticas (deny por defecto).
- Verificar por MCP que la tabla existe con el esquema esperado y que admite un insert/select de prueba.

**Fuera de alcance (para futuros specs):**

- Tablas `users`, `rooms`, `children`, `parent_children`, `invitations`, `posts`, `post_children`, `post_photos`, `reactions`, `comments`, `daily_summaries`, `devices`.
- Enums de dominio (`user_role`, `user_status`, etc.).
- Políticas RLS de acceso (anon/authenticated), roles y grants de Data API.
- Triggers de `updated_at`, soft delete, índices adicionales o constraints `UNIQUE` sobre `name`.
- Integración de la app Next.js con Supabase (cliente, tipos generados, queries).
- Seed/datos reales de guarderías.

## Modelo de datos

```sql
-- supabase/migrations/20261217120000_create_daycares_table.sql
create table if not exists public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.daycares enable row level security;
```

Convenciones:

- Esquema: `public`.
- PK: `id uuid` con `default gen_random_uuid()` (disponible en Supabase/Postgres; no requiere extensión adicional en este proyecto).
- `name`: `text not null` (sin `unique` en esta spec).
- Timestamps: solo `created_at timestamptz not null default now()` (fiel a la sección 1 de `../07-DB-Schema/opendaycare-database-schema.md`).
- RLS: habilitado, sin políticas; acceso denegado por defecto hasta specs de seguridad/auth.
- SQL idempotente (`if not exists`) para ejecución segura.

Patrón de migraciones (aplica a futuras specs DB):

- Un archivo por cambio: `supabase/migrations/<YYYYMMDDHHMMSS>_<snake_case_name>.sql`.
- El nombre MCP `apply_migration.name` usa el mismo `<snake_case_name>` (ej. `create_daycares_table`).
- El SQL del archivo local y el SQL aplicado por MCP deben ser idénticos.
- Toda migración DDL se aplica con `apply_migration` (no `execute_sql` para DDL).
- Antes de aplicar, inspeccionar tablas existentes por MCP (`list_tables`).

## Plan de implementación

1. **Crear estructura de migración.** Crear `supabase/migrations/20261217120000_create_daycares_table.sql` con el SQL exacto del modelo de datos. Verificación manual: el archivo existe y su contenido coincide con el bloque SQL de esta spec.
2. **Inspeccionar estado previo en Supabase.** Usar MCP `list_tables` (schemas `["public"]`) y confirmar que `public.daycares` no existe antes de aplicar. Verificación: resultado vacío en `public` (o sin `daycares`).
3. **Aplicar migración por MCP.** Ejecutar `apply_migration` con `name: "create_daycares_table"` y el mismo SQL del archivo local. Verificación: la herramienta responde éxito.
4. **Verificar esquema y prueba de escritura/lectura.** Usar MCP `list_tables` (`public`, verbose) para confirmar columnas (`id`, `name`, `created_at`) y `rls_enabled: true`; luego ejecutar por MCP `execute_sql` un `insert` de prueba y un `select` que lo devuelva. Verificación: la fila de prueba se inserta y se lee correctamente.
5. **Limpieza de dato de prueba (solo si se usó para verificación).** Eliminar el registro de prueba por `id` con `execute_sql` y confirmar que la tabla queda vacía. Verificación: `select count(*) from public.daycares` = 0.

## Criterios de aceptación

- [x] Existe `supabase/migrations/20261217120000_create_daycares_table.sql` con el SQL de `public.daycares` + `enable row level security`.
- [x] El SQL usa `create table if not exists`, `id uuid primary key default gen_random_uuid()`, `name text not null`, `created_at timestamptz not null default now()`.
- [x] La migración se aplicó en Supabase (`izwfnbkcauvxuyghjcqt`) mediante MCP `apply_migration` con name `create_daycares_table`.
- [x] MCP `list_tables` (schema `public`) muestra `public.daycares` con columnas `id`, `name`, `created_at` y RLS habilitado.
- [x] Un `insert` de prueba en `public.daycares` y su `select` posterior funcionan por MCP.
- [x] El registro de prueba no queda persistido al finalizar la verificación (tabla vacía).
- [x] No se crearon tablas/enums/políticas adicionales fuera de `public.daycares`.
- [x] El spec documenta el patrón de migraciones para futuras specs DB (archivo local + `apply_migration` + mismo SQL).

## Decisiones

- **Sí:** spec DB en `specs/db/01-daycares-table.md` (carpeta `db` minúscula, numeración propia DB) para separar specs de base de datos de las specs de UI.
- **Sí:** incluir el patrón de migraciones en esta primera spec DB.
- **Sí:** patrón híbrido (b): archivo SQL local en `supabase/migrations/` + aplicación real por MCP `apply_migration`.
- **Sí:** esquema mínimo fiel a la referencia: `id`, `name text not null`, `created_at timestamptz not null default now()` (sin `updated_at`).
- **Sí:** RLS habilitado sin políticas (deny por defecto) hasta definir auth/policies.
- **Sí:** `name` solo `NOT NULL` (sin `UNIQUE`) por ahora.
- **Sí:** SQL idempotente con `IF NOT EXISTS`.
- **Sí:** verificación con insert/select de prueba por MCP y limpieza del registro de prueba.
- **No:** agregar `updated_at`, `UNIQUE(name)`, enums, políticas RLS, grants o seed real.
- **No:** crear cliente Supabase en Next.js en esta spec.

## Riesgos

| Riesgo                                                       | Mitigación                                                                                                |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| El SQL local y el aplicado por MCP divergen                  | Criterio de aceptación exige mismo SQL; copiar el bloque SQL del archivo sin modificar.                   |
| RLS sin políticas bloquea lecturas/escrituras desde Data API | Aceptado: la tabla es fundacional y aún no hay auth/policies; se documenta en decisiones/alcance.         |
| `gen_random_uuid()` no disponible en el entorno              | Supabase/Postgres moderno lo soporta; si falla, la migración lo revelará en el paso 3 antes de continuar. |
| Re-ejecución accidental de la migración                      | `IF NOT EXISTS` evita fallo por tabla existente; igual se inspecciona estado previo con `list_tables`.    |

## Qué **no** entra en este spec

- Resto de tablas del esquema OpenDayCare.
- Políticas RLS, autenticación y grants de acceso.
- Cliente/tipos Supabase en la app Next.js.
- Datos seed reales.

Cada una de esas piezas, si aterriza, va en su propio spec.
