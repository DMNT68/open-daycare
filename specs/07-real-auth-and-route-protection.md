# SPEC 07 — Autenticación real y protección de rutas

> **Estado:** Implementada
> **Depende de:** SPEC 01, SPEC 03
> **Fecha:** 2026-12-17
> **Objetivo:** Reemplazar el login mock por autenticación real de email y contraseña contra Supabase, agregar logout real desde el sidebar y proteger las rutas de la aplicación con `getUser()` en `proxy.ts`.

## Por qué existe este spec

SPEC 03 entregó las pantallas de acceso con validación mock y navegación simulada. El usuario pidió pasar a autenticación real contra el proyecto Supabase ya conectado (`izwfnbkcauvxuyghjcqt`), manteniendo **únicamente email y contraseña**. La protección debe apoyarse en los helpers SSR existentes y en la convención Next.js 16 `proxy.ts`, no en un `middleware.ts` ni en clientes ad-hoc.

La investigación con Context7 (`/supabase/ssr`, `/websites/supabase_guides`) y la documentación local de Next.js 16 (`node_modules/next/dist/docs/app/guides/authentication.md`, `getting-started/proxy.md`) confirman el patrón:

- `createServerClient` con `getAll`/`setAll` en servidor y `createBrowserClient` en cliente (ya implementados en `utils/supabase/`).
- `supabase.auth.getUser()` en el proxy: `getSession()` solo lee cookies sin verificar con el servidor de auth; `getUser()` sí contacta al servidor y es la comprobación segura.
- En `proxy.ts` (Next.js 16) se llama a `updateSession(request)`, se obtiene `data.user` y se redirige a `/login` cuando no hay usuario.
- El `matcher` debe excluir `_next/static`, `_next/image`, `favicon.ico` y assets; para auth se recomienda ejecutar el proxy en el resto de rutas.
- Login/logout se realizan con Server Actions (`signInWithPassword` / `signOut`) para que los cookies se escriban en el servidor.
- Next.js 16 usa `proxy.ts` en la raíz; `middleware.ts` no se invoca.

## Alcance

**Entra:**

- Convertir `app/components/login-form.tsx` en un formulario que envía email y contraseña a una **Server Action** real, manteniendo el diseño y la validación inline actuales.
- Crear `app/auth/actions.ts` (`"use server"`) con la acción `loginAction(prevState, formData)` que valida campos, llama `supabase.auth.signInWithPassword({ email, password })` mediante `utils/supabase/server.ts` y redirige a `/` con `redirect("/")` cuando tiene éxito.
- Crear `app/auth/actions.ts` con la acción `logoutAction()` que llama `supabase.auth.signOut()` y redirige a `/login`.
- Mostrar error inline en español ("Email o contraseña incorrectos.") cuando Supabase rechaza las credenciales, usando el estado devuelto por la acción (`useActionState` en el formulario).
- Conectar el botón existente de "Cerrar sesión" del sidebar (`app/components/sidebar.tsx`) a `logoutAction`, conservando el ícono `LogoutIcon`, el `title`/`aria-label` y el estilo actual.
- Extender `utils/supabase/middleware.ts` (`updateSession`) para capturar `data.user` de `supabase.auth.getUser()` y redirigir a `/login` cuando la ruta no es pública.
- Definir las rutas públicas como `/login`, `/activate-account`, `/forgot-password` y cualquier ruta que empiece con `/auth`; el resto, incluida `/`, queda protegido.
- Redirigir a `/` a los usuarios ya autenticados que intenten acceder a `/login` (comportamiento estándar de login después de sesión iniciada).
- Preservar el patrón de cookies del helper `updateSession`: `setAll` actualiza `request.cookies` y reconstruye `supabaseResponse`, y se retorna ese objeto sin recrearlo (evita desincronización de sesión).
- Mantener `proxy.ts` como único punto de entrada (ya llama a `updateSession`) y su `matcher` actual de exclusión de estáticos.
- Reutilizar las variables de entorno existentes `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Cargar `full_name` y `role` desde `public.users` en el servidor (mediante `getCurrentProfile()`) y mostrarlos en el sidebar autenticado, reemplazando los datos mock para nombre/rol.
- Agregar una política RLS de solo lectura sobre `public.users` para que el usuario autenticado pueda consultar su propio perfil (`id = auth.uid()`).
- Copy visible en español; nombres de archivos, componentes, funciones, variables y tipos en inglés.

**Fuera de alcance (para futuros specs):**

- Registro de usuarios (`signUp`), activación de cuenta real ni validación de invitaciones por token/query params. `/activate-account` sigue con datos mock y navegación simulada (SPEC 03).
- Recuperación de contraseña real (`/forgot-password` sigue siendo placeholder).
- Roles/permisos de negocio, RLS nuevo distinto de la lectura del propio perfil, cambios de esquema o migraciones de base de datos de dominio.
- Lectura/ escritura de datos de dominio (feed, niños) desde Supabase; esos módulos siguen en memoria.
- MFA, OAuth, magic links, selector de rol o cualquier proveedor de identidad distinto de email/contraseña.
- "Remember me", bloqueo por intentos fallidos, rate limiting o mensajes de error personalizados por código de Supabase más allá del mensaje genérico.
- Pruebas automatizadas (no hay setup de tests en el proyecto).

## Modelo de datos

No se introduce persistencia ni modelos de dominio nuevos. Se reutiliza la tabla `auth.users` de Supabase y los helpers SSR existentes.

```ts
// app/auth/actions.ts (Server Actions)
export type LoginActionState = {
	error?: string;
};

export async function loginAction(
	_prevState: LoginActionState,
	formData: FormData
): Promise<LoginActionState>;

export async function logoutAction(): Promise<never>;
```

```ts
// app/components/login-form.tsx (estado local existente, se mantiene)
type LoginFormValues = {
	email: string;
	password: string;
};
```

Convenciones:

- El `FormData` enviado por el formulario contiene exactamente dos campos: `email` y `password` (coinciden con los `name` actuales de los inputs).
- `loginAction` hace `trim` del email y valida formato con la misma expresión que ya usa el formulario; la contraseña solo se comprueba no vacía. Si la validación falla, devuelve `{ error: "Ingresá un email válido." }` o `{ error: "Ingresá tu contraseña." }` sin llamar a Supabase.
- Cualquier error devuelto por `signInWithPassword` se mapea a `{ error: "Email o contraseña incorrectos." }` (no se exponen mensajes crudos de Supabase).
- Los Server Actions importan `createClient` desde `@/utils/supabase/server`; no se crean clients dentro de los actions.
- `logoutAction` se invoca desde un `<form action={logoutAction}>` en el sidebar para ejecutarse en servidor; el botón mantiene `type="submit"`.
- El usuario autenticado se obtiene solo con `supabase.auth.getUser()`; no se usa `getSession()` para decisiones de autorización.

## Plan de implementación

1. **Server Actions de auth.** Crear `app/auth/actions.ts` con `"use server"`, el tipo `LoginActionState`, `loginAction` (validación + `signInWithPassword` + `redirect("/")`) y `logoutAction` (`signOut` + `redirect("/login")`). Verificación: `pnpm lint` pasa y el archivo compila con TypeScript strict.
2. **Formulario de login real.** Actualizar `app/components/login-form.tsx` para usar `useActionState(loginAction, {})` y `<form action={formAction}>`; conservar los campos controlados, la validación inline actual y los links; mostrar `state.error` como mensaje de error general sobre el botón. Verificación: en `/login`, datos inválidos no llaman a Supabase y credenciales incorrectas muestran el error en español.
3. **Protección de rutas.** Modificar `utils/supabase/middleware.ts`: capturar `const { data: { user } } = await supabase.auth.getUser()`; definir `publicPaths = ["/login", "/activate-account", "/forgot-password"]` y `isPublic = publicPaths.includes(pathname) || pathname.startsWith("/auth")`; si `!user && !isPublic`, redirigir a `/login`; si `user && pathname === "/login"`, redirigir a `/`. Mantener intacto el retorno de `supabaseResponse`. Verificación: sin sesión, `/`, `/children`, `/my-account` redirigen a `/login`; con sesión, `/login` redirige a `/`.
4. **Logout real en el sidebar.** Reemplazar el `<Link href="/login">` de `app/components/sidebar.tsx` por un `<form action={logoutAction}>` con el mismo botón (`LogoutIcon`, `title`, `aria-label`, clases). Llamar `onNavigate?.()` solo si aplica al cerrar sesión. Verificación: al hacer clic se cierra la sesión en Supabase, se limpian los cookies y se navega a `/login`.
5. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Probar con Playwright MCP (capturas en `.playwright-mcp/`): (a) usuario sin sesión entra a `/` y es redirigido a `/login`; (b) login con credenciales inválidas muestra error y permanece en `/login`; (c) login con credenciales válidas del usuario sembrado navega a `/` y muestra el feed; (d) recarga `/` y mantiene la sesión; (e) cerrar sesión desde el sidebar redirige a `/login` y al volver a `/` redirige de nuevo al login; (f) `/activate-account` y `/forgot-password` siguen accesibles sin sesión.
6. **Perfil real en el sidebar.** Crear `app/lib/current-profile.ts` con `getCurrentProfile()` (`getUser()` + `select("full_name, role").eq("id", user.id).single()` en `public.users`), crear `app/components/app-shell.tsx` como wrapper server que inyecta el perfil en `MobileShell` dentro de `<Suspense>` (requerido por Cache Components/Next 16 para prerenderizar el shell), centralizar inicial y etiquetas en `app/lib/profile-display.ts`, actualizar `Sidebar` y `MobileShell` para usar `fullName`/`role` reales, y reemplazar los usos de `MobileShell` por `AppShell` en las rutas protegidas. Agregar la política RLS `Users can select own profile` en `public.users`. Verificación: `pnpm lint`, `pnpm exec tsc --noEmit` y `pnpm build` pasan; con sesión iniciada el sidebar muestra `Staff de prueba` y `Staff`.

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores. — Evidencia: reportado en contexto (ejecutados tras el último cambio) y no se realizaron cambios de código en esta verificación; `pnpm lint`/`pnpm exec tsc --noEmit`/`pnpm build` ya habían pasado.
- [x] Enviar el formulario de `/login` con credenciales válidas contra Supabase crea la sesión y navega a `/`. — Evidencia: Playwright (Chrome headless) login con `staff@opendaycare.local` / `Staff1234!` redirigió a `http://localhost:3000/`; captura `.playwright-mcp/spec-07/06-login-valid-redirects-home.png`.
- [x] Enviar credenciales incorrectas muestra "Email o contraseña incorrectos." y permanece en `/login`. — Evidencia: Playwright submit con contraseña inválida mostró el mensaje y quedó en `/login`; captura `.playwright-mcp/spec-07/04-login-invalid-credentials.png`.
- [x] El formulario sigue validando email inválido y contraseña vacía inline antes de llamar a Supabase. — Evidencia: Playwright mostró "Ingresá un email válido." y "Ingresá tu contraseña." sin navegar; captura `.playwright-mcp/spec-07/05-login-inline-validation.png`. Código: `app/components/login-form.tsx:57-64`.
- [x] El formulario envía únicamente los campos `email` y `password` al Server Action. — Evidencia: inputs con `name="email"` y `name="password"` en `app/components/login-form.tsx:77-111`; action lee solo esos campos en `app/auth/actions.ts:18-19`.
- [x] Sin sesión, acceder a `/`, `/children`, `/announcements`, `/my-account` o cualquier otra ruta no pública redirige a `/login`. — Evidencia: Playwright/curl sin sesión: `/` -> `/login` (307), `/children` -> `/login`, `/announcements` -> `/login`, `/my-account` -> `/login`; capturas `.playwright-mcp/spec-07/01-root-unauth-redirects-login.png`, `.playwright-mcp/spec-07/12-protected-route-redirect.png`.
- [x] Sin sesión, `/login`, `/activate-account`, `/forgot-password` y rutas `/auth/*` son accesibles sin redirección. — Evidencia: Playwright/curl: `/login` 200, `/activate-account` 200, `/forgot-password` 200, `/auth/test` respondió 404 sin redirigir a `/login`; capturas `.playwright-mcp/spec-07/02-activate-account-public.png`, `.playwright-mcp/spec-07/03-forgot-password-public.png`, `.playwright-mcp/spec-07/13-auth-path-no-login-redirect.png`.
- [x] Con sesión iniciada, acceder a `/login` redirige a `/`. — Evidencia: Playwright autenticado navegó a `/login` y terminó en `/`; captura `.playwright-mcp/spec-07/09-authenticated-login-redirects-home.png`.
- [x] La sesión persiste al recargar la página (cookies refrescados por `updateSession`). — Evidencia: Playwright recargó `/` tras login y permaneció en `/`; captura `.playwright-mcp/spec-07/08-reload-keeps-session.png`. Proxy refresca sesión con `getUser()` en `utils/supabase/middleware.ts:64-95`.
- [x] El botón "Cerrar sesión" del sidebar llama a `signOut`, limpia la sesión y redirige a `/login`. — Evidencia: Playwright clic en `aside button[title="Cerrar sesión"]` redirigió a `/login`; captura `.playwright-mcp/spec-07/10-logout-redirects-login.png`. Código: `app/components/sidebar.tsx:129-142` + `app/auth/actions.ts:39-43`.
- [x] Después de cerrar sesión, intentar entrar a `/` redirige a `/login`. — Evidencia: Playwright post-logout navegó a `/` y redirigió a `/login`; captura `.playwright-mcp/spec-07/11-after-logout-root-redirects-login.png`.
- [x] El diseño visual de `/login` y del sidebar no cambia respecto a SPEC 01/SPEC 03. — Evidencia: no hubo cambios de UI en esta verificación; capturas actuales muestran el mismo layout/estilo (`.playwright-mcp/spec-07/06-login-valid-redirects-home.png`, `.playwright-mcp/spec-07/01-root-unauth-redirects-login.png`).
- [x] No se agrega `middleware.ts`; `proxy.ts` sigue siendo el único archivo de proxy y delega en `updateSession`. — Evidencia: `ls middleware.ts` => no existe; `proxy.ts:1-19` delega en `updateSession`.
- [x] No se usa `getSession()` para decidir redirecciones; se usa `getUser()`. — Evidencia: `grep getSession` sin coincidencias en middleware/actions/profile/login/sidebar; `utils/supabase/middleware.ts:64-66` usa `supabase.auth.getUser()`.
- [x] No se implementan signUp, recuperación real, roles de negocio, RLS distinto al `select` del propio perfil ni persistencia de datos de dominio. — Evidencia: actions solo `signInWithPassword`/`signOut` (`app/auth/actions.ts`); `/forgot-password` sigue placeholder (`app/forgot-password/page.tsx`); migración solo agrega policy select propia (`supabase/migrations/20261218001000_add_users_select_own_policy.sql`).
- [x] El código nuevo usa nombres en inglés, claros y descriptivos, con copy visible en español. — Evidencia: símbolos como `loginAction`, `logoutAction`, `getCurrentProfile`, `AppShell`; copy UI en español ("Iniciar sesión", "Email o contraseña incorrectos.", "Cerrar sesión").
- [x] El sidebar usa `full_name` y `role` de `public.users` del usuario autenticado, con fallback temporal a los datos mock si no hay perfil. — Evidencia: `app/lib/current-profile.ts:19-32` lee `full_name, role`; `app/components/sidebar.tsx:57-62` usa perfil real con fallback a `feedData.currentUser`; Playwright mostró "Staff de prueba" y "Staff" (`.playwright-mcp/spec-07/07-home-sidebar-real-profile.png`).
- [x] `public.users` permite `select` al usuario autenticado solo sobre su propia fila (`id = auth.uid()`). — Evidencia: migración `supabase/migrations/20261218001000_add_users_select_own_policy.sql`; consulta a `pg_policies` en proyecto Supabase (`izwfnbkcauvxuyghjcqt`) devolvió policy `Users can select own profile`, `cmd=SELECT`, `qual=(id = auth.uid())`, `roles={authenticated}`.

## Decisiones

- **Sí:** login real con `signInWithPassword` en un Server Action (`app/auth/actions.ts`), porque los cookies de sesión se escriben en el servidor y encaja con `utils/supabase/server.ts` (decisión del usuario: usar lo recomendado).
- **Sí:** logout real desde el botón existente del sidebar, reemplazando el `<Link href="/login">` por un `<form action={logoutAction}>` (decisión del usuario: ya existe el botón en el sidebar).
- **Sí:** protección de rutas con `getUser()` dentro de `updateSession` y redirección desde `proxy.ts` (Next.js 16), patrón confirmado por Context7 y la doc local de Next.js.
- **Sí:** rutas públicas = `/login`, `/activate-account`, `/forgot-password` y `/auth/*`; todo lo demás protegido, incluida `/` (decisión del usuario: aceptar la recomendación).
- **Sí:** redirigir a `/` al usuario autenticado que visita `/login`, comportamiento estándar posterior al login.
- **Sí:** mensaje de error genérico en español para credenciales inválidas; no exponer details de Supabase.
- **Sí:** mantener la validación client-side actual como primera capa y repetirla en el Server Action como segunda capa.
- **Sí:** conservar `useState` para los campos controlados y agregar `useActionState` solo para el estado/error de la acción (sin migrar a un formulario no controlado).
- **Sí:** mostrar `full_name` y `role` reales desde `public.users` en el sidebar, con un wrapper server (`AppShell`) que inyecta el perfil en los componentes cliente (decisión del usuario: agregarlo al plan e implementarlo).
- **Sí:** política RLS de solo `select` en `public.users` para `id = auth.uid()`, necesaria para leer el perfil del usuario autenticado.
- **Nota:** se aplicó un fix de datos en `auth.users` para convertir tokens `NULL` a `''` en el usuario sembrado; sin eso, GoTrue devolvía 500 en `/token` y el login real no podía verificarse.
- **No:** `signUp`, activación real, recuperación de contraseña real, roles/permisos de negocio, RLS distinto al `select` del propio perfil ni migraciones de base de datos de dominio (decisión del usuario: únicamente login, logout y protección de rutas).
- **No:** `createBrowserClient` para login/logout; se usa el cliente de servidor para escribir cookies de forma segura.
- **No:** `getSession()` para autorización; solo `getUser()` verifica el token contra el servidor de auth.
- **No:** `middleware.ts`; Next.js 16 ignora ese nombre y usa `proxy.ts`.
- **Nota:** la decisión se tomó con preguntas concretas (Fase 2), sin definición acelerada.

## Riesgos

| Riesgo                                                                                | Mitigación                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Recrear `NextResponse.next()` en el proxy sin copiar cookies provoca logout aleatorio | Mantener el patrón actual de `updateSession`: mutar `request.cookies`, reconstruir `supabaseResponse` dentro de `setAll` y retornar ese objeto tal cual.                                               |
| Redirigir con `NextResponse.redirect` en el proxy pierde los cookies refrescados      | Usar la misma instancia de respuesta cuando no hay redirección; al redirigir, el flujo de Supabase ya actualizó `request.cookies` y la redirección a `/login` es segura porque la sesión no es válida. |
| `getUser()` en cada request agrega una llamada de red                                 | Es el patrón recomendado por Supabase; el `matcher` excluye estáticos para limitar el impacto.                                                                                                         |
| El usuario sembrado en Supabase no coincida con el email de prueba                    | Usar las credenciales de la migración `20261217181000_seed_daycare_and_staff_user.sql`; si no están disponibles, verificar con el usuario antes de probar login real.                                  |
| Bucle de redirecciones entre `/` y `/login`                                           | Reglas excluyentes: sin usuario y ruta no pública -> `/login`; con usuario y ruta `/login` -> `/`; el proxy se ejecuta en ambas pero las condiciones no se solapan.                                    |
| `useActionState` cambie el tipado del submit actual                                   | Mantener `LoginFormValues` y solo pasar `action={formAction}`; el `onSubmit` mock se elimina por completo.                                                                                             |
| Cache Components detecte `cookies()` del perfil fuera de `<Suspense>`                | `AppShell` deja el shell estático con `<Suspense fallback={<MobileShell>{null}</MobileShell>}>` y mueve `getCurrentProfile()` al hijo asíncrono `AuthenticatedAppShell`.                            |

## Qué **no** entra en este spec

- Registro, activación de cuenta real, invitaciones por token ni recuperación de contraseña real.
- Roles/permisos de negocio, RLS distinto al `select` del propio perfil, esquema o migraciones de base de datos de dominio.
- Persistencia de feed/niños u otros datos de dominio en Supabase.
- OAuth, MFA, magic links, proveedores externos o selector de rol.
- Rate limiting, bloqueo por intentos fallidos ni mensajes de error por código específico.
- Pruebas automatizadas.

Cada una de esas piezas, si aterriza, va en su propio spec.
