# SPEC 09 — Invitación a padres por correo y activación de cuenta

> **Estado:** Implementada
> **Depende de:** SPEC 02, SPEC 03, SPEC 05, SPEC 07, SPEC 08
> **Fecha:** 2026-12-22
> **Objetivo:** Vincular padres a niños desde el perfil mediante una invitación con código enviada por Resend y concretar el vínculo al registrarse el padre en `/activate-account`.

## Por qué existe este spec

SPEC 05 entregó el diálogo "Vincular padre" con datos en memoria y código fijo `7K4P9`. SPEC 08 migró el perfil a Supabase y dejó el botón sin acción (`onLinkParentClick={() => undefined}`). Hoy no existen `invitations` ni `parent_children`, y `/activate-account` valida contra datos mock. Este spec cierra el ciclo real: invitación persistida, correo enviado con Resend, registro del padre y vínculo en BD.

## Alcance

**Entra:**

- Migraciones versionadas en `supabase/migrations/` para los enums `public.relationship_type` (`father`, `mother`, `guardian`) y `public.invitation_status` (`pending`, `accepted`, `expired`, `cancelled`), las tablas `public.invitations` y `public.parent_children` (según `../07-DB-Schema/opendaycare-database-schema.md`), índices y políticas RLS.
- Trigger `SECURITY DEFINER` `AFTER INSERT` en `auth.users` que crea la fila en `public.users` con `role='parent'` y `status='active'` usando `raw_user_meta_data` validado contra una invitación `pending` (sin `SUPABASE_SERVICE_ROLE_KEY`).
- Funciones `SECURITY DEFINER`: `public.validate_invitation(p_code, p_email)` (pública para anon/authenticated, devuelve solo el preview de la invitación vigente) y `public.accept_invitation(p_invitation_id)` (authenticated, inserta `parent_children` y marca la invitación `accepted` de forma atómica con `select ... for update`).
- Configuración manual del proyecto Supabase: desactivar "Confirm email" en Authentication → Providers → Email (GoTrue no enviará un segundo correo; el único correo es el de Resend).
- Dependencia `resend` (`pnpm add resend`) y variables server-only `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `APP_BASE_URL` documentadas en `.env.template` y configuradas en `.env` local sin commitear secretos.
- Helper `app/lib/invitation-code.ts` que genera códigos aleatorios de 5 caracteres en mayúsculas (alfabeto sin ambigüedades `ABCDEFGHJKMNPQRSTUVWXYZ23456789`) y helper `app/lib/email.ts` que envía el correo de invitación con `new Resend(process.env.RESEND_API_KEY).emails.send(...)`, con HTML de la paleta cálida, código destacado, vencimiento en 7 días y link `${APP_BASE_URL}/activate-account?code=...&email=...`.
- Server Actions en `app/children/invitation-actions.ts`: `prepareInvitationCodeAction()` (verifica sesión staff/admin y devuelve `{ code }` para mostrarlo al abrir el diálogo) y `sendParentInvitationAction(prevState, formData)` (valida, inserta invitación `pending` con `expires_at = now() + 7 días`, envía por Resend y elimina la invitación si el envío falla; `revalidatePath` del perfil).
- Conectar `app/components/child-profile-content.tsx` con `LinkParentDialog`: abrir/cerrar modal, pasar `childId` y `childName`, mostrar el código generado (con estado "Generando…" mientras carga), errores inline en español del servidor, cerrar y `router.refresh()` en éxito.
- Cargar padres vinculados y pending invitations del niño desde BD en `app/lib/children-db.ts`, mapeándolos a `LinkedParent` para que `LinkedParentsCard` muestre `PENDIENTE` tras enviar y `ACTIVA/ACTIVO` tras aceptar.
- `/activate-account`: leer `code` y `email` de `searchParams`, validar el preview con `validate_invitation` (nombre del niño y sala reales, o mensaje "Esta invitación no es válida o venció"), y reemplazar la navegación mock por `activateAccountAction` en `app/auth/actions.ts` (`validate_invitation` → `supabase.auth.signUp` con `options.data` → `accept_invitation` → `redirect("/")`). Manejar el caso de email ya registrado iniciando sesión con la contraseña ingresada y reintentando `accept_invitation`.
- Copy visible en español; nombres de archivos, tipos, funciones y columnas en inglés.

**Fuera de alcance (para futuros specs):**

- Filtrado real del feed por `parent_children` (el aviso "Solo verá el feed de {niño}" sigue siendo copy informativo; el feed permanece mock).
- Reenviar, cancelar o revocar invitaciones; edición/eliminación de vínculos `parent_children`.
- Recuperación de contraseña real (`/forgot-password` sigue placeholder).
- Persistencia del consentimiento de fotos del formulario de activación (se mantiene como validación obligatoria sin columna nueva).
- Multi-guardería, invitaciones para padres ya registrados con otro email, notificaciones push.
- Tests automatizados (no hay setup en el proyecto).

## Modelo de datos

### SQL — migración `20261222120000_create_invitations_and_parent_children.sql`

```sql
create type public.relationship_type as enum ('father', 'mother', 'guardian');
create type public.invitation_status as enum ('pending', 'accepted', 'expired', 'cancelled');

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  invited_by uuid not null references public.users(id),
  full_name text not null,
  email text not null,
  relationship public.relationship_type not null,
  code text not null unique check (code ~ '^[A-Z0-9]{5}$'),
  status public.invitation_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.parent_children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.users(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  relationship public.relationship_type not null,
  created_at timestamptz not null default now(),
  unique (parent_id, child_id)
);

create index invitations_child_id_idx on public.invitations (child_id);
create index parent_children_child_id_idx on public.parent_children (child_id);
```

RLS:

- `public.invitations`: `select`, `insert` y `delete` para `authenticated` con `exists (select 1 from public.users u where u.id = auth.uid() and u.role in ('staff','admin'))`. Sin `update` para clientes (el cambio a `accepted` lo hace solo `accept_invitation`). El `delete` existe únicamente para revertir la invitación si Resend falla.
- `public.parent_children`: `select` para `authenticated` (`parent_id = auth.uid()` o rol `staff`/`admin`); sin `insert`/`update`/`delete` directos (solo la función `accept_invitation`).
- `public.users`: se agrega `select` para `staff`/`admin` sobre la misma guardería, manteniendo `Users can select own profile` (`id = auth.uid()`).

### SQL — migración `20261222130000_parent_invitation_functions.sql`

- `public.handle_new_parent_user()` `security definer set search_path = ''`, trigger `after insert on auth.users`: exige `new.raw_user_meta_data ->> 'invitation_id'` con una invitación `pending` y `lower(email) = lower(new.email)`; deriva `daycare_id` desde `invitations -> children -> rooms -> daycares`; inserta `public.users (id, daycare_id, role='parent', status='active', full_name)` con `full_name` de la invitación. Lanza excepción si no hay invitación válida (bloquea signUp arbitrario, incluso con `role='admin'` en metadata).
- `public.validate_invitation(p_code text, p_email text)` `security definer set search_path = ''`, `grant execute to anon, authenticated`: devuelve a lo sumo una fila `(invitation_id uuid, child_id uuid, child_name text, room_name text, full_name text, relationship public.relationship_type, expires_at timestamptz)` filtrando `status='pending'`, `expires_at > now()`, `code = upper(trim(p_code))` y `lower(email) = lower(trim(p_email))`.
- `public.accept_invitation(p_invitation_id uuid)` `security definer set search_path = ''`, `grant execute to authenticated`: bloquea la fila con `for update`, verifica `status='pending'`, vigencia y `lower(email) = lower(auth.jwt() ->> 'email')`, inserta en `parent_children (parent_id := auth.uid(), child_id, relationship)` con `on conflict do nothing`, actualiza `status='accepted', accepted_at := now()` y retorna `child_id`.

### Contratos de app

```ts
// app/lib/children-data.ts (existente)
export type ParentRelationship = 'Mamá' | 'Papá' | 'Tutor/a';
export type LinkedParent = {
	id: string; // "user:<uuid>" | "invitation:<uuid>"
	name: string;
	initial: string;
	avatarColor: string;
	relationship: ParentRelationship;
	status: 'active' | 'pending';
	email?: string;
};

// app/children/invitation-actions.ts
export type PrepareInvitationCodeState = { code?: string; error?: string };
export type SendParentInvitationState = {
	error?: string;
	fieldErrors?: { name?: string; email?: string; relationship?: string };
	success?: boolean;
	code?: string;
};

// app/auth/actions.ts
export type ActivateAccountActionState = {
	error?: string;
	fieldErrors?: {
		invitationCode?: string;
		email?: string;
		password?: string;
		acceptedPhotoConsent?: string;
	};
};
```

Convenciones:

- Mapeo UI ↔ DB de parentesco: `Mamá` ↔ `mother`, `Papá` ↔ `father`, `Tutor/a` ↔ `guardian`.
- `child.parents` en `mapChildRowToChild` pasa de `[]` a la unión de `parent_children` (activos) e `invitations` (`pending`) del niño, ordenados por `created_at`.
- `expires_at` se calcula en servidor (`now() + interval '7 days'`); el texto "Vence en 7 días" del diálogo y del correo es estático y coincide con ese valor.
- `APP_BASE_URL` se usa para el link de activación del correo (ej. `http://localhost:3000` en desarrollo).

## Plan de implementación

1. **Dependencia y entorno.** Ejecutar `pnpm add resend`; agregar `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `APP_BASE_URL` a `.env.template` y configurarlos en `.env` con los valores provistos por el usuario (sin commitear `.env`). Verificación: `pnpm lint` y `.env` ignorado por git.
2. **Migración de tablas y RLS.** Crear `supabase/migrations/20261222120000_create_invitations_and_parent_children.sql` y aplicar el mismo SQL con MCP `apply_migration`. Verificación: `list_tables` muestra ambos enums, ambas tablas con FKs/UNIQUE y RLS habilitado; `pg_policies` muestra las políticas.
3. **Migración de trigger y RPCs.** Crear `supabase/migrations/20261222130000_parent_invitation_functions.sql` y aplicarlo por `apply_migration`. Verificación: `pg_proc` contiene las tres funciones con `prosecdef = true`; `validate_invitation` devuelve 0 filas para `7K4P9` / email desconocido.
4. **Configuración de Auth.** Desactivar "Confirm email" en el dashboard de Supabase para que `signUp` entregue sesión activa sin correo adicional de GoTrue. Verificación: `signUp` de prueba con invitación válida devuelve `session` no nula.
5. **Capa de datos de invitaciones.** Crear `app/lib/invitation-code.ts` (generador de 5 caracteres) y `app/lib/invitations-db.ts` (helper de preview y mapeo de padres/invitaciones a `LinkedParent`). Extender `app/lib/children-db.ts` para cargar padres e invitaciones pendientes por `child_id`. Verificación: `pnpm exec tsc --noEmit` sin errores.
6. **Envío por Resend y Server Actions.** Crear `app/lib/email.ts` y `app/children/invitation-actions.ts` con `prepareInvitationCodeAction` y `sendParentInvitationAction` (validación doble client/servidor, `insert` con `invited_by = auth.uid()`, retry ante `23505`, rollback del insert si `resend.emails.send` devuelve `error`, `revalidatePath("/children/[id]")`). Verificación: con key inválida no queda invitación y el diálogo muestra error en español.
7. **Perfil y diálogo reales.** Actualizar `app/components/child-profile-content.tsx` (estado `isLinkParentDialogOpen`, `childId`, `router.refresh()`) y `app/components/link-parent-dialog.tsx` (prop `code`, estado de carga, `useActionState` con `sendParentInvitationAction`, error general inline, sin código fijo). Verificación: abrir diálogo muestra código generado; enviar inválido no cierra; enviar válido cierra y el padre aparece como `PENDIENTE`.
8. **Activación y registro reales.** Actualizar `app/activate-account/page.tsx` (leer `code`/`email` de `searchParams` y mostrar preview real dentro de `<Suspense>`), `app/components/activate-account-form.tsx` (uso de `useActionState`) y `app/auth/actions.ts` con `activateAccountAction`: `validate_invitation` → `signUp({ options.data: { invitation_id } })` (o `signInWithPassword` si el email ya existe) → `accept_invitation` → `redirect("/")`. Verificación: código inválido muestra error; válido crea usuario `parent`, vínculo y sesión.
9. **Verificación final.** Ejecutar `pnpm lint`, `pnpm exec tsc --noEmit` y `pnpm build`. Probar con Playwright MCP (capturas en `.playwright-mcp/spec-09/`): login staff → perfil → diálogo con código → envío → verificación de correo/invitación en Supabase → activación con el código → sesión de padre en `/` → reintento del mismo código rechazado → pruebas de RLS con anon/padre/staff.

## Criterios de aceptación

- [x] `pnpm add resend` está en `package.json`/lockfile; `.env.template` documenta `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `APP_BASE_URL`, y no hay secretos commiteados. Evidencia: `package.json` incluye `resend@^6.50.0`; `pnpm-lock.yaml` lo registra; `.env.template` contiene las 3 vars; `.env` está ignorado (`.gitignore`) y no trackeado (`git ls-files .env` sin match).
- [x] Existen y están aplicadas las migraciones `20261222120000_create_invitations_and_parent_children.sql` y `20261222130000_parent_invitation_functions.sql`, con los enums, FKs, `unique(parent_id, child_id)`, `unique(code)` y RLS según el schema de referencia. Evidencia: `list_migrations` muestra ambas aplicadas (más `20261222140000_private_rls_helper_functions.sql` que endurece helpers a `app_private`); DB confirma enums `relationship_type/invitation_status`, FKs, `invitations_code_key` unique, `parent_children_parent_id_child_id_key` unique, RLS habilitado y políticas equivalentes al intent del spec.
- [x] `public.users` solo puede ser insertado por el trigger `handle_new_parent_user` a partir de una invitación `pending` con email coincidente; un `signUp` sin `invitation_id` válido falla y no crea fila en `public.users`. Evidencia: trigger `on_auth_user_created_create_parent_profile` AFTER INSERT en `auth.users` (migración 20261222130000) valida `invitation_id`, estado `pending`, vigencia, email coincidente y deriva `daycare_id/full_name/role`; función `SECURITY DEFINER` sin grants a anon/authenticated/public.
- [x] `validate_invitation` devuelve el preview solo para códigos `pending` no vencidos con email coincidente; expuesta a `anon` y `authenticated` sin revelar otras invitaciones. Evidencia: SQL de función filtra `status='pending'`, `expires_at > now()`, `code` y `lower(email)`; grants `anon, authenticated` (más postgres/service_role) confirmados en DB; `/activate-account?code=D3VH2...` (aceptada) y `?code=ZZZZZ...` devuelven "Esta invitación no es válida o venció".
- [x] Desde `/children/[id]`, "Vincular otro padre" abre el diálogo y muestra un código aleatorio de 5 caracteres (distinto de `7K4P9` y de reintentos previos) con "Vence en 7 días". Evidencia: Playwright (2026-12-22) en `/children/41a83292-...` abrió el diálogo y mostró código `J5S3G` (5 chars, no `7K4P9`) y texto "Vence en 7 días"; captura `.playwright-mcp/spec-09/verify-07-dialog-code.png`.
- [x] Enviar con nombre/email/parentesco válidos crea una fila en `invitations` con `status='pending'`, `expires_at ≈ now()+7 días`, `invited_by` = staff autenticado y `relationship` en inglés. Evidencia: flujo real previo (contexto) creó invitación `D3VH2` para Andresito/Andres Salgado `andressalgado41@gmail.com`, `relationship=father`, `invited_by=8d8f0e94...` (staff), `expires_at=2026-12-29` (~7 días), luego `accepted`; código en `invitation-actions.ts` inserta `status='pending'` y `invited_by=auth.userId`.
- [x] Resend envía un correo al email ingresado con el mismo código, nombre del niño y link a `/activate-account?code=...&email=...`; si Resend falla, la invitación se elimina y el diálogo muestra un error inline sin cerrarse. Evidencia: flujo real previo envió correo a `andressalgado41@gmail.com` con código `D3VH2`; `app/lib/email.ts` construye link `${APP_BASE_URL}/activate-account?code=...&email=...` y HTML con código/nombre/vencimiento; `invitation-actions.ts` elimina la invitación insertada ante fallo de Resend y devuelve error inline; rollback verificado previamente con `spec09.mama@example.com` (captura previa `.playwright-mcp/spec-09/02-resend-error.png`).
- [x] Tras recargar `/children/[id]`, la tarjeta "Padres vinculados" muestra al padre invitado con badge `PENDIENTE` y `Mamá · invitación enviada` (o el parentesco elegido). Evidencia: Playwright en perfil de Andresito mostró invitación pendiente con `Papá · invitación enviada` y badge `PENDIENTE` (además del padre activo); captura `.playwright-mcp/spec-09/verify-07-dialog-code.png` y previa `.playwright-mcp/spec-09/03-pending-parent.png`.
- [x] Abrir el link del correo precarga `code` y `email`, muestra el nombre real del niño y su sala; un código inválido, de otro email, ya usado o vencido muestra error y no permite activar. Evidencia: preview real verificado en sesión previa (captura `.playwright-mcp/spec-09/04-activation-preview.png`); Playwright actual confirmó precarga y rechazo: `?code=D3VH2&email=andressalgado41@gmail.com` (usado) y `?code=ZZZZZ&email=otro@example.com` (inválido) muestran "Esta invitación no es válida o venció" con campos precargados (capturas `verify-08-used-code.png`, `verify-09-invalid-code.png`); `getInvitationPreview`/`validate_invitation` exigen código+email+pending+no vencido.
- [x] Activar con contraseña válida y consentimiento marcado crea el usuario en `auth.users` y `public.users` (`role='parent'`, `status='active'`), inserta `parent_children` con el parentesco correcto, marca la invitación `accepted` con `accepted_at`, inicia sesión y redirige a `/`. Evidencia DB: `auth.users` `c19f1c78-...` (`andressalgado41@gmail.com`, `email_confirmed_at` no nulo, metadata `invitation_id=c7ac2755...`); `public.users` mismo id `role=parent`, `status=active`, `daycare_id=c6ed9c58...`; `parent_children` `a888beb5...` (parent c19f..., child 41a8..., relationship `father`); invitación `D3VH2` `status=accepted`, `accepted_at=2026-12-22 18:02:26Z`.
- [x] Tras la activación, el perfil del niño muestra al padre como `ACTIVA`/`ACTIVO` (sin badge `PENDIENTE`) y el sidebar muestra su `full_name` y rol `Padre`/`Parent`. Evidencia: Playwright en perfil de Andresito mostró "Andres Salgado · Papá · activo" con badge `ACTIVO` (`.playwright-mcp/spec-09/verify-07-dialog-code.png`); sidebar parent verificado en flujo previo y soportado por `getCurrentProfile()`/layout (full_name+rol); no se inició sesión como padre en esta pasada por no disponer de contraseña.
- [x] Un usuario `parent` no puede `select`/`insert`/`delete` en `invitations` ni `insert` en `parent_children` vía REST; un usuario `staff`/`admin` sí puede crear invitaciones; `anon` no puede acceder a rutas protegidas. Evidencia SQL (role authenticated simulando parent c19f...): insert en `invitations` => `42501 RLS`; insert en `parent_children` => `42501 RLS`; delete de invitación => 0 filas afectadas; select `invitations` como anon => 0 filas visibles por RLS. Flujo real: staff creó invitación D3VH2. `proxy.ts` + `utils/supabase/middleware.ts` redirigen no autenticados a `/login` salvo rutas públicas.
- [x] Confirmación de email de Supabase Auth está desactivada para que no se envíe un segundo correo de GoTrue. Evidencia: `GET /auth/v1/settings` del proyecto `izwfnbkcauvxuyghjcqt` devolvió `mailer_autoconfirm: true` (2026-12-22).
- [x] `pnpm lint`, `pnpm exec tsc --noEmit` y `pnpm build` pasan sin errores. Evidencia: `pnpm lint` OK (eslint sin errores), `pnpm exec tsc --noEmit` OK (sin salida), `pnpm build` OK (Next.js 16.1.6 Turbopack, compilación exitosa).

## Decisiones

- **Sí:** un solo spec para el ciclo completo (decisión del usuario), con pasos incrementales que dejan la app funcional.
- **Sí:** código aleatorio de 5 caracteres generado en servidor al abrir el diálogo y mostrado en el bloque de la referencia (decisión del usuario); no se persiste hasta el envío, por lo que los códigos abandonados no requieren limpieza.
- **Sí:** `parent_children` se crea al activar la cuenta (decisión del usuario), porque `parent_id` FK exige un `auth.users` existente.
- **Sí:** sin confirmación de email de GoTrue (decisión del usuario); Resend es el único correo del flujo.
- **Sí:** trigger `SECURITY DEFINER` en `auth.users` (decisión del usuario y recomendación del schema): evita `SUPABASE_SERVICE_ROLE_KEY` y deriva `daycare_id`/`full_name`/`role` de la invitación, no de metadata libre del cliente.
- **Sí:** `RESEND_API_KEY` + `RESEND_FROM_EMAIL` en `.env` (decisión del usuario); rollback de la invitación si falla el envío.
- **Sí:** RPC `validate_invitation` `SECURITY DEFINER` (decisión del usuario) para no exponer la tabla `invitations` a lecturas de padres o anon.
- **Sí:** `signUp` inicia sesión y redirige a `/` tras la activación (decisión del usuario).
- **Sí:** conservar el checkbox de autorización de fotos como validación obligatoria sin agregar columna ni actualizar `children.photo_consent`; su persistencia queda para otro spec.
- **No:** reenvío/cancelación de invitaciones, filtrado del feed por rol de padre, recuperación de contraseña ni tests automatizados (decisión del usuario).
- **Nota:** definición cerrada en Fase 2 con 9 preguntas concretas, sin definición acelerada. Documentación de Resend y Supabase verificada con Context7 antes de redactar el spec.

## Riesgos

| Riesgo                                                                                        | Mitigación                                                                                                                                             |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Resend falla después de insertar la invitación                                                | Eliminar la fila recién creada en el `catch` del action y devolver error inline; la UI no cierra el diálogo.                                           |
| Colisión del código de 5 caracteres                                                           | Alfabeto de 32 símbolos, `unique(code)`, reintento en `prepareInvitationCodeAction` y manejo de `23505` en el insert.                                  |
| `signUp` exitoso pero `accept_invitation` falla                                               | Validar todo antes del `signUp`; si el email ya existe, `signInWithPassword` y reintentar `accept_invitation` mientras la invitación siga `pending`.   |
| Supabase Auth tiene "Confirm email" activado                                                  | Verificar la config manual en el paso 4; sin ella `signUp` no devuelve sesión y GoTrue envía un segundo correo.                                        |
| Cliente manipula `raw_user_meta_data` para escalar rol                                        | El trigger ignora `role`/`daycare_id` del cliente y exige `invitation_id` vigente con email coincidente; deriva todos los valores desde la invitación. |
| Cache Components detecta `cookies()`/`searchParams` en `/activate-account` o `/children/[id]` | Envolver lecturas async en `<Suspense>` y usar `export const instant = false` donde ya aplica, siguiendo el patrón de SPEC 07/08.                      |
| Exposición de códigos por RLS permisivo                                                       | `invitations` solo legible por staff/admin; padres y anon validan únicamente mediante `validate_invitation`.                                           |

## Qué **no** entra en este spec

- Filtrado real del feed para usuarios `parent` (posts por `post_children` + anuncios de sala).
- Reenvío, cancelación o revocación de invitaciones; gestión de vínculos `parent_children`.
- Recuperación de contraseña real.
- Persistencia del consentimiento de fotos del activar-cuenta.
- Multi-guardería, OAuth/MFA, notificaciones push o tests automatizados.

Cada una de esas piezas, si aterriza, va en su propio spec.
