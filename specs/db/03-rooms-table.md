# SPEC DB-03 — Tabla `rooms` y seed inicial de salas

> **Estado:** Implementada
> **Depende de:** SPEC DB-01
> **Fecha:** 2026-12-18
> **Objetivo:** Crear la tabla `public.rooms` en Supabase e insertar las 3 salas hardcodeadas actuales como registros de la guardería existente.

## Alcance

**Entra:**

- Crear el archivo de migración SQL versionado `supabase/migrations/20261218120000_create_rooms_table.sql`.
- Crear la tabla `public.rooms` según el esquema de referencia (`07-DB-Schema/opendaycare-database-schema.md`): `id uuid PK default gen_random_uuid()`, `daycare_id uuid not null FK -> public.daycares(id)`, `name text not null`, `created_at timestamptz not null default now()`.
- Agregar restricción `unique (daycare_id, name)` para evitar duplicados por guardería.
- Habilitar RLS en `public.rooms` sin agregar policies (opción 4a).
- Insertar 3 registros para la guardería `Guardería Sala Soles` (la única existente): `Sala Soles`, `Sala Lunas`, `Sala Estrellas`.
- Hacer el seed idempotente (no duplicar filas si la migración se re-ejecuta en un entorno donde esas salas ya existen).
- Aplicar la misma migración por MCP `apply_migration` con `name: "create_rooms_table"` (cuando se ejecute).

**Fuera de alcance (para futuros specs):**

- Conectar la UI a la DB para leer salas (el selector de “Agregar niño” y `app/lib/children-data.ts` siguen con `ROOMS` hardcodeado).
- Crear tablas `children`, `parent_children` o cualquier otra tabla del esquema de referencia.
- Policies RLS de lectura/escritura para `rooms`.
- Endpoints/API/Server Actions para CRUD de salas.
- ABM de salas desde la UI.
- Cambios en datos/mock de niños o posts.

## Modelo de datos

```sql
-- supabase/migrations/20261218120000_create_rooms_table.sql
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  daycare_id uuid not null references public.daycares(id),
  name text not null,
  created_at timestamptz not null default now(),
  constraint rooms_daycare_id_name_key unique (daycare_id, name)
);

alter table public.rooms enable row level security;

insert into public.rooms (daycare_id, name)
select d.id, room_name
from public.daycares d
cross join (
  values ('Sala Soles'), ('Sala Lunas'), ('Sala Estrellas')
) as seed(room_name)
where d.name = 'Guardería Sala Soles'
  and not exists (
    select 1
    from public.rooms r
    where r.daycare_id = d.id
      and r.name = seed.room_name
  );
```

Convenciones:

- Esquema `public`; nombres en inglés y `snake_case` (consistente con `daycares`/`users`).
- No se hardcodea el UUID de la guardería en el seed; se resuelve por nombre (`Guardería Sala Soles`), mismo criterio que `20261217181000_seed_daycare_and_staff_user.sql`.
- Los nombres insertados son exactamente los hardcodeados hoy en `app/lib/children-data.ts`: `Sala Soles`, `Sala Lunas`, `Sala Estrellas`.
- El SQL del archivo y el `query` enviado a `apply_migration` deben ser idénticos.

## Plan de implementación

1. **Inspección previa (solo lectura).** Confirmar que `public.rooms` no existe y que existe la guardería `Guardería Sala Soles` en `public.daycares`. (Verificado por MCP: no existe `rooms`; existe 1 daycare `Guardería Sala Soles`, `c6ed9c58-9767-484e-a948-033518c6d314`.)
2. **Crear migración.** Crear `supabase/migrations/20261218120000_create_rooms_table.sql` con el SQL de la sección “Modelo de datos”.
3. **Aplicar migración.** Ejecutar MCP `apply_migration` con `name: "create_rooms_table"` y `query` idéntico al archivo SQL. Verificación: la herramienta responde sin error.
4. **Verificar resultado (solo lectura).** Confirmar con `list_tables`/SQL:
   - existe `public.rooms` con columnas `id`, `daycare_id`, `name`, `created_at`, PK `id`, FK `daycare_id -> daycares.id`, unique `(daycare_id, name)`, RLS habilitado;
   - existen 3 filas para `Guardería Sala Soles`: `Sala Soles`, `Sala Lunas`, `Sala Estrellas`;
   - no hay policies en `rooms` (esperado por alcance 4a).

## Criterios de aceptación

- [x] Existe `supabase/migrations/20261218120000_create_rooms_table.sql` con el SQL de creación + seed.
- [x] La migración se aplicó en Supabase con `apply_migration` (`name: create_rooms_table`) sin error.
- [x] Existe la tabla `public.rooms` con columnas `id` (uuid, PK, default `gen_random_uuid()`), `daycare_id` (uuid, not null, FK a `public.daycares.id`), `name` (text, not null), `created_at` (timestamptz, not null, default `now()`).
- [x] `public.rooms` tiene la restricción única `(daycare_id, name)`.
- [x] `public.rooms` tiene RLS habilitado y no tiene policies.
- [x] Existen exactamente los registros `Sala Soles`, `Sala Lunas`, `Sala Estrellas` asociados a `Guardería Sala Soles`.
- [x] El seed no hardcodea UUIDs y no duplica filas si se ejecuta en un estado donde ya existen esas salas.
- [x] No se modificó código de la app ni se conectó la UI a Supabase.

## Decisiones

- **Sí:** solo DB (tabla + seed). La UI sigue con `ROOMS` hardcodeado hasta un spec de integración.
- **Sí:** insertar las 3 salas exactas detectadas en `app/lib/children-data.ts` (`Sala Soles`, `Sala Lunas`, `Sala Estrellas`) para la guardería existente `Guardería Sala Soles`.
- **Sí:** habilitar RLS y no crear policies por ahora (opción 4a), porque no hay acceso desde app/Data API definido en este spec.
- **Sí:** `unique (daycare_id, name)` para evitar duplicados.
- **Sí:** migración única `create_rooms_table` con seed idempotente (`not exists`), resolviendo `daycare_id` por nombre de guardería (sin UUID hardcodeado).
- **Sí:** FK `daycare_id -> public.daycares(id)` sin `ON DELETE` explícito (comportamiento por defecto `NO ACTION`), alineado al esquema de referencia que no lo especifica.
- **No:** policies RLS, lectura desde app, CRUD de salas, cambios de UI, otras tablas del esquema.

## Riesgos

| Riesgo                                                               | Mitigación                                                                                                                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| El nombre de la guardería cambia y el seed no encuentra destino      | El seed usa el nombre actual `Guardería Sala Soles` (mismo criterio que la migración de seed existente); la verificación post-migración confirma las 3 filas insertadas. |
| Duplicados por re-ejecución manual                                   | `unique (daycare_id, name)` + `insert ... where not exists`.                                                                                                             |
| La tabla queda inaccesible para la app al habilitar RLS sin policies | Aceptado: el alcance es solo DB; las policies se definen en el spec que conecte la UI.                                                                                   |

## Qué **no** entra en este spec

- Leer salas desde Supabase en la app.
- Policies RLS para `rooms`.
- CRUD/UI de administración de salas.
- Tablas relacionadas (`children`, `parent_children`, etc.).

Cada una de esas piezas, si aterriza, va en su propio spec.
