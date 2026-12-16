# SPEC 03 — Login y activación de cuenta

> **Estado:** Implementada
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-16
> **Objetivo:** Implementar las pantallas de acceso `/login` y `/activate-account` (más un placeholder `/forgot-password`) según las referencias HTML, sin selector de rol y sin autenticación real.

## Alcance

**Entra:**

- Ruta `/login` (`app/login/page.tsx`) reemplazando el placeholder actual por la pantalla de la referencia `references/pantallas/login.dc.html`, adaptada a Tailwind v4.
- Layout de login en página completa (sin `MobileShell`/sidebar): panel izquierdo de marca con gradiente, logo OpenDaycare, mensaje principal y pie "🌿 Guardería Sala Soles"; panel derecho con formulario de acceso.
- Formulario de login con: título "Iniciar sesión", subtítulo, campo "EMAIL" (vacío, placeholder `tu@email.com`), campo "CONTRASEÑA" (vacío, placeholder `••••••••`), link "¿Olvidaste tu contraseña?" a `/forgot-password`, botón "Iniciar sesión" y link "Activá tu cuenta" a `/activate-account`.
- **No** se incluye el selector "INGRESO COMO / Personal / Familia" ni la lógica de precarga de email por rol que trae la referencia.
- Ruta `/activate-account` (`app/activate-account/page.tsx`) implementando `references/pantallas/activar-cuenta.dc.html` como página completa (sin `MobileShell`/sidebar), centrada, con formulario de activación.
- Formulario de activación con datos mock estáticos: invitación "Mateo · Sala Soles" (avatar "M"), código `7K4P9`, email `lucia.fernandez@gmail.com`, campo de contraseña vacío (placeholder `Creá una contraseña`), checkbox de consentimiento desmarcado por defecto, botón "Activar mi cuenta" y link "Iniciar sesión" a `/login`.
- Validación mínima client-side al enviar (sin backend): login requiere email con formato válido y contraseña no vacía; activar cuenta requiere código no vacío, email con formato válido, contraseña no vacía y consentimiento marcado. Si hay errores, se muestran mensajes inline simples en español y no se navega.
- Navegación exitosa mock: login válido navega a `/`; activación válida navega a `/login`.
- Ruta placeholder `/forgot-password` (`app/forgot-password/page.tsx`) como pantalla standalone de acceso (sin `MobileShell`/sidebar) con mensaje claro de placeholder y link de vuelta a `/login`.
- Componentes cliente nuevos para formularios: `app/components/login-form.tsx` y `app/components/activate-account-form.tsx`. Íconos SVG inline necesarios que no existan se agregan en `app/components/icons.tsx` (reutilizando `SunLogoIcon` existente).
- Reutilización de tokens/fuentes ya definidos en `app/layout.tsx` y `app/globals.css` (Fredoka, Nunito, paleta cálida).
- Copy visible en español; nombres de archivos, componentes, funciones, variables y tipos en inglés.

**Fuera de alcance (para futuros specs):**

- Autenticación real, sesiones, protección de rutas, logout real o persistencia de usuario.
- Recuperación de contraseña real (solo placeholder).
- Validación real de código de invitación, lectura de `code/email` por query params, o flujo de invitación por token.
- Creación real de cuenta, consentimiento persistido o integración con backend/API/base de datos.
- Selector de rol Personal/Familia y cualquier flujo diferenciado por rol.
- Versión móvil diseñada a medida más allá de comportamiento responsive razonable con Tailwind (las referencias son desktop/centradas).
- Pixel-perfect exacto: se usan clases Tailwind con valores cercanos, mismo criterio que specs anteriores.

## Modelo de datos

Esta feature no introduce persistencia ni modelos de dominio compartidos. Solo define estado local de UI en los formularios cliente.

```ts
// app/components/login-form.tsx (estado local)
type LoginFormValues = {
	email: string;
	password: string;
};

type LoginFormErrors = {
	email?: string;
	password?: string;
};

// app/components/activate-account-form.tsx (estado local)
type ActivateAccountFormValues = {
	invitationCode: string;
	email: string;
	password: string;
	acceptedPhotoConsent: boolean;
};

type ActivateAccountFormErrors = {
	invitationCode?: string;
	email?: string;
	password?: string;
	acceptedPhotoConsent?: string;
};
```

Datos mock hardcodeados (solo UI, en `app/components/activate-account-form.tsx` o constantes locales del módulo):

```ts
const activationInvite = {
	childName: 'Mateo',
	roomName: 'Sala Soles',
	childInitial: 'M',
	invitationCode: '7K4P9',
	email: 'lucia.fernandez@gmail.com',
};
```

Convenciones:

- No se crean archivos en `app/lib/` para este spec porque no hay datos compartidos entre rutas.
- Los mensajes de error son texto en español, cortos y específicos por campo (ej. "Ingresá un email válido", "Ingresá tu contraseña", "Ingresá el código de invitación", "Tenés que aceptar la autorización para continuar").
- La validación de email usa una comprobación mínima de formato (suficiente para UI mock), no verificación de entrega.

## Plan de implementación

1. **Íconos y base de formularios.** Revisar `app/components/icons.tsx` y agregar solo los íconos inline faltantes para las pantallas de acceso (por ejemplo usuario/candado/flecha si se requieren); reutilizar `SunLogoIcon`. Crear la estructura de tipos/estado para validación en `app/components/login-form.tsx` y `app/components/activate-account-form.tsx`. Verificación: `pnpm lint` pasa en los módulos nuevos.
2. **Pantalla de login.** Reemplazar `app/login/page.tsx` por una página server que renderiza el layout split de referencia (panel de marca + panel de formulario) y monta `LoginForm` (cliente). Implementar campos vacíos, placeholders, links a `/forgot-password` y `/activate-account`, validación inline y navegación a `/` en submit válido. Verificación: `/login` muestra el diseño sin selector de rol y no navega con datos inválidos.
3. **Pantalla de activación.** Crear `app/activate-account/page.tsx` con layout centrado de referencia y monta `ActivateAccountForm` (cliente). Precargar los datos mock de invitación (Mateo/Sala Soles/7K4P9/email), dejar contraseña vacía y consentimiento desmarcado, validar campos y navegar a `/login` en submit válido. Verificación: `/activate-account` reproduce la estructura de la referencia y bloquea el envío sin consentimiento o campos inválidos.
4. **Placeholder de recuperación.** Crear `app/forgot-password/page.tsx` como pantalla standalone (sin `MobileShell`) con branding mínimo de OpenDaycare, mensaje de placeholder y acción para volver a `/login`. Verificación: el link "¿Olvidaste tu contraseña?" desde `/login` navega sin 404.
5. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Revisar visualmente `/login`, `/activate-account` y `/forgot-password` en desktop y móvil (Playwright MCP, capturas en `.playwright-mcp/`). Confirmar coincidencia visual cercana con las referencias y que no aparece el selector Personal/Familia.

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores.
- [x] `/login` renderiza el layout split de la referencia (panel marca izquierdo + formulario derecho) sin usar `MobileShell`/sidebar.
- [x] `/login` no muestra el bloque "INGRESO COMO" ni los botones "Personal"/"Familia".
- [x] En `/login`, los campos email y contraseña inician vacíos y muestran placeholders (`tu@email.com` y `••••••••`).
- [x] En `/login`, enviar con email inválido o contraseña vacía muestra mensajes inline y no navega; enviar con datos válidos navega a `/`.
- [x] En `/login`, "¿Olvidaste tu contraseña?" navega a `/forgot-password` y "Activá tu cuenta" navega a `/activate-account`.
- [x] `/activate-account` renderiza la pantalla centrada de la referencia sin usar `MobileShell`/sidebar.
- [x] `/activate-account` muestra los datos mock de invitación: "M", "Mateo · Sala Soles", código `7K4P9` y email `lucia.fernandez@gmail.com`.
- [x] En `/activate-account`, el checkbox de consentimiento inicia desmarcado y el campo contraseña inicia vacío.
- [x] En `/activate-account`, enviar sin código, email inválido, contraseña vacía o consentimiento sin marcar muestra mensajes inline y no navega; enviar con datos válidos navega a `/login`.
- [x] En `/activate-account`, "Iniciar sesión" navega a `/login`.
- [x] `/forgot-password` existe, no usa `MobileShell`/sidebar y ofrece una ruta de regreso a `/login`.
- [x] No hay llamadas a API, autenticación real, base de datos ni lectura de query params para invitaciones.
- [x] El código nuevo usa nombres en inglés, claros y descriptivos.

## Decisiones

- **Sí:** implementar `/login` y `/activate-account` como pantallas de acceso standalone (sin `MobileShell`), porque son flujos pre-sesión.
- **Sí:** eliminar completamente el selector "INGRESO COMO / Personal / Familia" y su estado asociado; el login queda como formulario único de email/contraseña (pedido explícito del usuario).
- **Sí:** validación mínima client-side con mensajes inline en español y navegación mock solo en submit válido (decisión del usuario: 2b).
- **Sí:** destinos de éxito mock: login -> `/`, activar cuenta -> `/login` (decisión del usuario).
- **Sí:** rutas en inglés para consistencia: `/login`, `/activate-account`, `/forgot-password` (decisión del usuario).
- **Sí:** `/forgot-password` como placeholder standalone para evitar links rotos.
- **Sí:** datos de activación hardcodeados como mock estático (decisión del usuario), sin query params ni validación de invitación real.
- **Sí:** formularios como componentes cliente separados (`login-form.tsx`, `activate-account-form.tsx`) para aislar estado/validación; páginas como contenedores de layout.
- **No:** autenticación real, sesión, protección de rutas, recuperación real, invitación por token, backend/DB.
- **No:** selector de rol ni variantes por tipo de usuario.
- **Nota:** el placeholder actual de `/login` usa `MobileShell`; este spec lo reemplaza por una pantalla standalone, lo cual cambia su contexto visual deliberadamente.

## Riesgos

| Riesgo                                                                                                    | Mitigación                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| El layout split de login puede romperse en mobile (referencia pensada para desktop)                       | Usar grilla responsive (`md:grid-cols-2`, stack en mobile) y verificar con Playwright en viewport móvil; priorizar legibilidad sobre pixel-perfect. |
| La validación inline puede quedar inconsistente entre formularios                                         | Extraer solo la lógica mínima por formulario (sin sobre-abstraer) y cubrir los casos en criterios de aceptación.                                    |
| La ruta `/login` deja de estar dentro del `MobileShell` y cambia el comportamiento previo del placeholder | Cambio intencional documentado en decisiones; los links existentes a `/login` siguen funcionando.                                                   |
| Confusión entre mock estático y flujo real de invitación                                                  | Datos hardcodeados etiquetados como mock en la spec y fuera de alcance explícito para token/query params/backend.                                   |

## Qué **no** entra en este spec

- Login real, sesión persistida, roles/permisos o protección de rutas.
- Flujo real de invitación (token, query params, expiración, validación de código).
- Recuperación de contraseña real.
- Alta real de cuenta familiar ni persistencia del consentimiento.
- Selector Personal/Familia.
- Integración con API, base de datos o servicios externos.

Cada una de esas piezas, si aterriza, va en su propio spec.
