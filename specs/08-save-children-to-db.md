# SPEC 08 — Guardar niños en base de datos

> **Estado:** Implementada
> **Depende de:** SPEC 02, SPEC 04
> **Fecha:** 2026-12-18
> **Objetivo:** Persistir el alta de niños en Supabase y cargar salas/niños desde la base de datos en el directorio y perfil de niños.

## Alcance

**Entra:**

- Crear la migración SQL `supabase/migrations/20261218140000_create_children_table.sql` para el enum `public.child_status` y la tabla `public.children`, siguiendo `07-DB-Schema/opendaycare-database-schema.md`.
- Definir la relación `children.room_id -> rooms.id` (FK) y campos del schema: `id`, `room_id`, `full_name`, `birth_date`, `enrolled_at`, `medical_notes`, `allergy_tags`, `photo_consent`, `status`, `created_at`, `updated_at`.
- Habilitar RLS en `public.children` y crear políticas: `select` para usuarios `authenticated`; `insert` solo para `authenticated` cuyo perfil en `public.users` tenga `role` en (`staff`, `admin`).
- Cargar salas desde BD (`public.rooms`, `id` + `name`, ordenadas por nombre) en `app/children/page.tsx` y pasarlas al flujo del diálogo.
- Reemplazar el alta en memoria del diálogo por una Server Action (`app/children/actions.ts`, `createChildAction`) que valida datos, inserta en `public.children` y devuelve estado de error/éxito.
- Guardar con defaults del schema definidos para este flujo: `status='active'`, `photo_consent=true`, `enrolled_at=fecha actual` (día de alta).
- Mapear alergias del formulario (texto separado por comas) a `allergy_tags text[]` normalizando a slugs (trim, minúsculas, sin acentos; vacíos fuera).
- Hacer que `/children` lea la lista de niños desde BD (join con `rooms` para nombre de sala) y no desde el array hardcodeado.
- Hacer que `/children/[id]` lea el niño desde BD (join con `rooms`) y muestre el perfil con el mismo modelo visual actual.
- Mostrar empty state en `/children` cuando no haya niños en BD ("Todavía no hay niños cargados.") manteniendo el mensaje actual cuando la búsqueda no encuentra resultados.
- Mostrar errores de guardado del servidor inline en el diálogo (sin cerrarlo) y mantener validaciones inline de campos.
- Mantener copy visible en español; código/tipos/funciones/archivos en inglés.

**Fuera de alcance (para futuros specs):**

- Persistencia de vínculo padre-niño (`parent_children`, invitaciones, SPEC 05) en BD; el botón/flujo de vincular padre puede no funcionar para niños creados en BD.
- Edición/borrado de niños, foto de perfil, `photo_consent` en UI, selector de `enrolled_at` en UI.
- Lectura/migración a BD de feed, resúmenes diarios, posts, anuncios u otros módulos que usan datos mock.
- Semilla de los 8 niños mock en BD.
- Paginación, filtros por sala en BD, búsqueda server-side.
- Tests automatizados.

## Modelo de datos

### SQL (migración `supabase/migrations/20261218140000_create_children_table.sql`)

```sql
create type public.child_status as enum ('active', 'archived');

create table public.children (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  full_name text not null,
  birth_date date not null,
  enrolled_at date not null default current_date,
  medical_notes text,
  allergy_tags text[] not null default '{}',
  photo_consent boolean not null default true,
  status public.child_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Políticas RLS (concepto):

```sql
-- select: authenticated
using (auth.role() = 'authenticated')

-- insert: authenticated + staff/admin
with check (
  exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.role in ('staff', 'admin')
  )
)
```

### Tipos/contratos de app

```ts
// app/lib/children-db.ts (nuevo)
export type RoomOption = { id: string; name: string };

export type ChildRow = {
	id: string;
	room_id: string;
	full_name: string;
	birth_date: string; // YYYY-MM-DD
	enrolled_at: string; // YYYY-MM-DD
	medical_notes: string | null;
	allergy_tags: string[];
	photo_consent: boolean;
	status: 'active' | 'archived';
	rooms: { name: string } | null;
};
```

```ts
// app/children/actions.ts (nuevo)
export type CreateChildActionState = {
	error?: string;
	fieldErrors?: {
		fullName?: string;
		birthDate?: string;
		roomId?: string;
	};
	success?: boolean;
};
```

Convenciones:

- El formulario envía `fullName`, `birthDate` (`dd/mm/aaaa`), `roomId` (UUID), `allergies`, `medicalNotes`.
- `birthDate` se valida con la misma regla actual (formato completo, fecha real, no futura) antes de insertar; se guarda como `date`.
- `enrolled_at` se asigna en servidor como fecha actual (`current_date`/equivalente) al insertar.
- `medical_notes` guarda solo notas médicas (trim, `null` si vacío). `allergy_tags` guarda slugs normalizados desde "Alergias".
- Mapeo DB -> UI (`Child`): `full_name` -> `firstName/lastName/initial`; `birth_date` -> `ageYears` + `birthDateLabel`; `enrolled_at` -> `joinedLabel`; `rooms.name` -> `room`; primer `allergy_tags` -> badge ALERT en MAYÚSCULAS; `allergiesNote` combina tags legibles/notas médicas para el bloque actual; `avatarColor` determinístico; `parents=[]`.
- La tabla inicia vacía (sin seed de niños mock).

## Plan de implementación

1. **Migración children.** Crear `supabase/migrations/20261218140000_create_children_table.sql` con enum, tabla, defaults, FK a `rooms`, RLS y políticas (select authenticated, insert staff/admin). Verificación manual: migración SQL válida y consistente con `07-DB-Schema`.
2. **Capa DB de lectura/mapeo.** Crear `app/lib/children-db.ts` con tipos (`RoomOption`, row), consulta de rooms, consulta de children (lista y por id, join `rooms(name)`), y mapper DB->`Child` preservando el formato visual actual. Verificación: TypeScript compila y mapper cubre campos requeridos.
3. **Server Action de alta.** Crear `app/children/actions.ts` con `createChildAction` (`"use server"`): validar campos, normalizar `allergy_tags`, insertar en `children` con `createClient()` de `@/utils/supabase/server`, `revalidatePath("/children")` y retornar estado de error/éxito. Verificación: error de validación no inserta; éxito inserta fila.
4. **UI de alta conectada a BD.** Actualizar `app/components/add-child-dialog.tsx` y `app/components/children-directory.tsx`: recibir `rooms` desde props, enviar `roomId` al action (useActionState/form action o equivalente), mostrar error general del servidor inline, cerrar/resetear solo en éxito y refrescar lista (`router.refresh()` si aplica). Verificación: guardar válido cierra y muestra el niño; error de servidor se ve en el diálogo.
5. **Listado y perfil desde BD.** Actualizar `app/children/page.tsx` para consultar rooms+children en servidor; actualizar `app/children/[id]/page.tsx` y `app/components/child-profile-content.tsx` para cargar por id desde BD (sin depender del array mock). Ajustar empty state de `/children`. Verificación: `/children` muestra empty state inicial; tras crear un niño aparece en lista y su perfil abre por UUID.
6. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Probar con Playwright MCP: `/children` vacío, abrir diálogo, validar campos, crear niño válido, ver en lista, abrir perfil, recargar y confirmar persistencia. Confirmar salas cargadas desde BD. Capturas en `.playwright-mcp/`.

## Criterios de aceptación

- [x] Existe la migración `supabase/migrations/20261218140000_create_children_table.sql` con `child_status` y `public.children` según el schema de referencia. — Evidencia: archivo `supabase/migrations/20261218140000_create_children_table.sql:1-39`; `list_migrations` muestra `create_children_table` aplicada (versión `20261218215320`).
- [x] La tabla `children` tiene FK `room_id -> rooms.id` y los campos/defaults definidos (`enrolled_at` default día, `photo_consent` default true, `status` default `active`, `allergy_tags` default `{}`). — Evidencia: `information_schema.columns` devuelve `CURRENT_DATE`, `true`, `'active'::child_status` y `'{}'::text[]`; `pg_constraint` devuelve `children_room_id_fkey → rooms(id)`.
- [x] RLS está habilitado en `children`: usuario autenticado puede `select`; solo staff/admin puede `insert`. — Evidencia: `pg_policies` con SELECT `to authenticated using (true)` e INSERT con `with check (exists(... u.id = auth.uid() and u.role in ('staff','admin')))`; insert anón vía REST rechazado con `42501` y sin filas nuevas, mientras el alta con sesión staff sí insertó.
- [x] El diálogo "Agregar niño" muestra salas cargadas desde BD (no constante hardcodeada para este flujo). — Evidencia: se aplicó `supabase/migrations/20261218150000_add_rooms_select_policy.sql` (RLS de `rooms` no tenía política SELECT); `public.rooms` devolvió 3 filas y Playwright mostró Estrellas/Lunas/Soles en `select[name="roomId"]` (`.playwright-mcp/spec-08/02-dialog-rooms-from-db.png`).
- [x] Guardar un niño válido inserta un registro en `public.children` con `room_id` correcto y `allergy_tags` normalizados. — Evidencia: fila `ae0ce120-64b6-4b9f-a6ff-52e853e118d9` con `room_id=b971fb59-...` (Sala Soles), `birth_date=2021-03-15`, `allergy_tags={mani,lactosa}`, `enrolled_at=2026-12-18`, `photo_consent=true`, `status=active` (`.playwright-mcp/spec-08/04-list-with-child.png`).
- [x] Errores de validación o de servidor se muestran inline en español y el diálogo no se cierra en error. — Evidencia: submit vacío mostró "Ingresá el nombre completo." e "Ingresá la fecha de nacimiento."; la validación devuelta por el servidor mostró "Seleccioná una sala."; en ambos casos `<dialog>` siguió abierto y no se insertaron filas (`.playwright-mcp/spec-08/03-inline-validation.png`, `06-server-validation-inline.png`).
- [x] `/children` lee y muestra niños desde BD; con tabla vacía muestra un empty state claro y CTA de alta. — Evidencia: con 0 filas se vio "Todavía no hay niños cargados." y "0 niños" (`.playwright-mcp/spec-08/01-empty-state.png`); tras el alta, "1 niños" y link al UUID, presente tras recargar; `app/children/page.tsx` obtiene `getChildren()`/`getRooms()` dentro de `<Suspense>`.
- [x] `/children/[id]` lee el niño desde BD y muestra nombre, edad, sala, fecha de nacimiento e ingreso. — Evidencia: `/children/ae0ce120-...` mostró "Martina López", "5 años · Sala Soles", "Fecha de nacimiento 15 mar 2021" e "Ingreso dic 2026", y persiste tras recarga (`.playwright-mcp/spec-08/05-profile-from-db.png`); `app/children/[id]/page.tsx` consulta `getChildById(id)`.
- [x] El flujo no usa API routes para este alta; usa Server Action y cliente Supabase SSR (`@/supabase/ssr`). — Evidencia: `app/children/actions.ts` declara `"use server"` y `createChildAction`, con `createClient()` de `@/utils/supabase/server`; `app/components/add-child-dialog.tsx` usa `useActionState(createChildAction, ...)`; no existe `app/api/children/*`.
- [x] No se agregan seeds de niños mock ni migraciones ad-hoc fuera de `supabase/migrations/`. — Evidencia: `public.children` inició con 0 filas; el único cambio de BD del spec es la política de SELECT de `rooms`, versionada en `supabase/migrations/20261218150000_add_rooms_select_policy.sql`; no hay INSERTs de niños mock.
- [x] `pnpm lint` y `pnpm build` pasan. — Evidencia: `pnpm lint` y `pnpm exec tsc --noEmit` sin salida; `pnpm build` completó 42/42 páginas con Cache Components (corrección: `<Suspense>` en `/children` y `export const instant = false` en `/children/[id]`).

## Decisiones

- **Sí:** alcance "crear + listar desde BD", incluyendo perfil `/children/[id]` en lectura para evitar enlaces rotos tras crear un niño.
- **Sí:** usar schema de referencia `07-DB-Schema` y migración SQL versionada en `supabase/migrations/`.
- **Sí:** resolver sala por `room_id` (UUID) cargando `rooms` desde BD.
- **Sí:** defaults al guardar: `status='active'`, `photo_consent=true`, `enrolled_at=hoy`; `allergy_tags` normalizados desde texto.
- **Sí:** RLS `select` para autenticados, `insert` para staff/admin (por `public.users.role`).
- **Sí:** Server Action + `revalidatePath`/refresh para persistir y refrescar UI.
- **Sí:** tabla inicia vacía (sin seed de niños mock).
- **Sí:** aislar migración: no migrar vínculos padre-niño ni otros módulos mock en esta spec.
- **No:** API route para crear niños.
- **No:** edición/borrado de niños, foto, consentimientos/fechas extra en formulario.
- **No:** migrar SPEC 05 (vincular padre) a BD.

## Riesgos

| Riesgo                                                                                      | Mitigación                                                                                                     |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Módulos mock (link-parent) dependen del array en memoria y pueden fallar para niños solo-BD | Aislar alcance: listar/crear/perfil por BD; dejar link-parent fuera y documentarlo como fuera de alcance.      |
| El cambio de IDs (numéricos mock -> UUID BD) rompe rutas/perfiles antiguos                  | Empezar con tabla vacía y leer perfil por UUID desde BD; no depender de `generateStaticParams` mock.           |
| Mapeo de alergias en español no coincide con convención inglesa del schema                  | Normalizar a slugs estables sin acentos y documentar que la traducción oficial de tags queda para spec futura. |
| Falta de política RLS o política mal definida bloquea insert/select                         | Definir políticas explícitas en migración y probar con usuario staff sembrado.                                 |
| Diferencia entre shape UI (`Child`) y row BD causa regresiones visuales                     | Introducir mapper DB->UI y mantener props de componentes existentes (`Child`, labels).                         |

## Qué **no** entra en este spec

- Persistencia BD de padres/invitaciones/vínculos (`parent_children`).
- Edición/eliminación de niños.
- Semilla de niños mock en base de datos.
- Migración a BD de otros módulos (feed, resúmenes, posts).
- Tests automatizados.

Cada una de esas piezas, si aterriza, va en su propio spec.
