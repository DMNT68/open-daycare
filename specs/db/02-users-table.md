# SPEC DB-02 — Tabla `users` y enums de usuario

> **Estado:** Implementada
> **Depende de:** SPEC DB-01
> **Fecha:** 2026-12-17
> **Objetivo:** Crear en Supabase la tabla `public.users` con sus enums `user_role` y `user_status`, sus relaciones con `daycares` y `auth.users`, y un usuario staff de prueba.

## Alcance

**Entra:**

- Crear los enums `public.user_role` (`staff`, `parent`, `admin`) y `public.user_status` (`pending`, `active`) de forma idempotente.
- Crear `supabase/migrations/20261217180000_create_users_table.sql` con enums + tabla + RLS y aplicarlo por MCP `apply_migration` con nombre `create_users_table`.
- Crear `public.users` con: `id` FK a `auth.users(id) ON DELETE CASCADE` (mismo UUID que Auth), `daycare_id` FK `NOT NULL` a `public.daycares(id)`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at` y `updated_at`.
- Habilitar RLS en `public.users` sin políticas (deny por defecto, igual que SPEC DB-01).
- Crear `supabase/migrations/20261217181000_seed_daycare_and_staff_user.sql` y aplicarlo por MCP con nombre `seed_daycare_and_staff_user`: una guardería `Guardería Sala Soles` y un usuario staff real (`staff@opendaycare.local`, contraseña `Staff1234!`) con filas en `auth.users` y `public.users`.
- Verificar por MCP: migraciones aplicadas, columnas y FKs, valores de los enums, y que el join `users ↔ daycares ↔ auth.users` devuelva exactamente 1 fila de staff.

**Fuera de alcance (para futuros specs):**

- Los enums `relationship_type`, `invitation_status`, `post_type` y `child_status`.
- Las tablas `rooms`, `children`, `parent_children`, `invitations`, `posts`, `post_children`, `post_photos`, `reactions`, `comments`, `daily_summaries`, `devices`.
- El trigger `AFTER INSERT ON auth.users` con `SECURITY DEFINER` y el flujo de signup vía `raw_user_meta_data`.
- Políticas RLS, grants de Data API y roles de acceso.
- Trigger automático de `updated_at`.
- Usuarios `parent` / `admin`, índices extra, `UNIQUE(full_name)` o soft delete.
- Cliente Supabase, tipos TypeScript o pantallas en Next.js.

## Modelo de datos

```sql
-- supabase/migrations/20261217180000_create_users_table.sql
do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'user_role'
  ) then
    create type public.user_role as enum ('staff', 'parent', 'admin');
  end if;

  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'user_status'
  ) then
    create type public.user_status as enum ('pending', 'active');
  end if;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  daycare_id uuid not null references public.daycares(id),
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
```

```sql
-- supabase/migrations/20261217181000_seed_daycare_and_staff_user.sql
insert into public.daycares (name)
select 'Guardería Sala Soles'
where not exists (
  select 1 from public.daycares where name = 'Guardería Sala Soles'
);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at
)
select
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000'::uuid,
  'authenticated',
  'authenticated',
  'staff@opendaycare.local',
  extensions.crypt('Staff1234!', extensions.gen_salt('bf')),
  now(), now(), now()
where not exists (
  select 1 from auth.users where lower(email) = 'staff@opendaycare.local'
);

insert into public.users (id, daycare_id, role, status, full_name)
select
  au.id,
  (select d.id from public.daycares d
   where d.name = 'Guardería Sala Soles'
   order by d.created_at limit 1),
  'staff',
  'active',
  'Staff de prueba'
from auth.users au
where lower(au.email) = 'staff@opendaycare.local'
  and not exists (select 1 from public.users u where u.id = au.id);
```

Convenciones:

- Esquema `public`; nombres en inglés, datos persistentes en inglés (`staff`, `active`).
- `id` es la PK y a la vez FK a `auth.users(id)`; no se duplican `email` ni contraseña en `public.users`.
- `daycare_id` obligatoria: un usuario pertenece a una guardería; una guardería tiene muchos usuarios.
- `pgcrypto` está instalado en el esquema `extensions` (verificado), por eso `crypt` y `gen_salt` van calificados.
- La seed es idempotente: reejecutarla no duplica daycare ni usuario.
- Las verificaciones se hacen por SQL vía MCP, no por Data API (RLS sin políticas).

## Plan de implementación

1. **Archivo DDL.** Crear `supabase/migrations/20261217180000_create_users_table.sql` con el bloque SQL anterior. Verificación: el archivo existe y coincide con la spec.
2. **Estado previo.** Ejecutar `list_tables` (`public`, verbose), consultar `pg_type` y contar usuarios en `auth.users`; confirmar que `public.users` y los enums no existen.
3. **Aplicar DDL.** `apply_migration` con `name: "create_users_table"` y el mismo SQL del archivo. Verificación: éxito de la herramienta.
4. **Archivo de seed.** Crear `supabase/migrations/20261217181000_seed_daycare_and_staff_user.sql` y aplicarlo con `apply_migration` (`name: "seed_daycare_and_staff_user"`). Verificación: éxito y reejecución sin duplicados.
5. **Verificar esquema.** `list_tables` (`public`, verbose) debe mostrar las 10 columnas de `public.users`, RLS activo y las dos FKs; consulta a `pg_type`/`pg_enum` debe devolver los valores exactos de ambos enums.
6. **Verificar datos.** Consulta join `public.users → public.daycares → auth.users` filtrando por `staff@opendaycare.local`: 1 fila con `role = staff`, `status = active`, daycare `Guardería Sala Soles` y `extensions.crypt('Staff1234!', encrypted_password) = encrypted_password`.
7. **Cerrar spec.** Marcar los criterios de aceptación y cambiar el estado a `Implementada`.

## Criterios de aceptación

- [x] Existen los dos archivos de migración con el SQL documentado y se aplicaron por MCP con nombres `create_users_table` y `seed_daycare_and_staff_user`.
- [x] `list_migrations` incluye las migraciones `create_users_table` y `seed_daycare_and_staff_user` (las versiones numéricas remotas las asigna MCP `apply_migration`; los archivos locales conservan `20261217180000` y `20261217181000`).
- [x] `list_tables` (`public`, verbose) muestra `public.users` con `id`, `daycare_id`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at`, `updated_at` y `rls_enabled: true`.
- [x] La PK de `public.users` es `id` y tiene FK a `auth.users(id) ON DELETE CASCADE` y FK a `public.daycares(id)`.
- [x] Los enums `public.user_role` y `public.user_status` existen con exactamente (`staff`, `parent`, `admin`) y (`pending`, `active`).
- [x] Existe exactamente 1 fila en `public.daycares` con nombre `Guardería Sala Soles` y exactamente 1 usuario staff en `public.users` vinculado a esa guardería.
- [x] El usuario `staff@opendaycare.local` existe en `auth.users`, su `id` coincide con el de `public.users` y la contraseña verificada con `crypt` es válida.
- [x] Los defaults son: `status = active`, `notify_on_post = true`, `daily_summary_enabled = true`, `created_at`/`updated_at = now()`; `avatar_url` acepta NULL.
- [x] Reejecutar la migración de seed no crea una segunda guardería ni un segundo usuario.
- [x] No se crearon otros enums, tablas, políticas RLS, triggers ni código en Next.js.

## Decisiones

- **Sí:** enums en `public` con bloque `DO $$` porque Postgres no soporta `CREATE TYPE ... IF NOT EXISTS`.
- **Sí:** solo `user_role` y `user_status`; los demás enums se crean con sus tablas.
- **Sí:** `id` = PK + FK a `auth.users` con `ON DELETE CASCADE`, según el esquema de referencia.
- **Sí:** `daycare_id NOT NULL` y seed de una guardería, porque hoy `public.daycares` está vacía y la relación debe quedar garantizada.
- **Sí:** usuario staff real en `auth.users` con contraseña bcrypt vía `extensions.crypt`; permite probar login más adelante.
- **No:** trigger de signup ni `raw_user_meta_data` para autorización: es editable por el usuario y no debe usarse para RLS.
- **Sí:** RLS activo sin políticas, coherente con SPEC DB-01.
- **Sí:** `updated_at` con `default now()` y sin trigger.
- **Sí:** dos migraciones separadas (DDL y seed) con el mismo SQL local y aplicado por MCP.
- **No:** políticas, grants, índices, UNIQUE, soft delete, otros roles reales ni integración con la app.

## Riesgos

| Riesgo                                                                        | Mitigación                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inserción directa en `auth.users` rechazada por constraints/triggers internos | Verificar con `select` después de aplicar; ajustar solo columnas obligatorias (`id`, `aud`, `role`, `email`, `encrypted_password`, timestamps). Si falla, reevaluar con Admin API en otra spec. |
| RLS sin políticas bloquea lecturas desde la Data API                          | Aceptado: las verificaciones son SQL directo vía MCP; las políticas se definen en una spec de auth.                                                                                             |
| `crypt`/`gen_salt` no resolubles                                              | Confirmado: `pgcrypto` reside en `extensions`; se llaman con esquema explícito.                                                                                                                 |
| Reejecución de la seed                                                        | `WHERE NOT EXISTS` en las tres inserciones.                                                                                                                                                     |
| Cambios futuros de valores de enum                                            | Se harían con `ALTER TYPE ... ADD VALUE` en su propia migración.                                                                                                                                |

## Qué **no** entra en este spec

- Otros enums del diccionario de datos.
- Otras tablas del esquema OpenDayCare.
- Trigger de `auth.users`, políticas RLS, grants o autenticación en la app.
- Trigger de `updated_at`, usuarios adicionales o datos seed reales.
