# SPEC 05 — Vincular padre en diálogo

> **Estado:** Aprobada
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-16
> **Objetivo:** Permitir vincular un padre, madre o tutor a un niño desde su perfil mediante un diálogo modal mock, basado en `references/pantallas/vincular-padre.dc.html`.

## Alcance

**Entra:**

- Reemplazar la acción “Vincular otro padre” de `app/components/linked-parents-card.tsx` (hoy `Link` a `/children/[id]/link-parent`) por un botón que abre un diálogo modal en el perfil `/children/[id]` (sin navegación).
- Nuevo componente cliente `app/components/link-parent-dialog.tsx` con el formulario de la referencia `references/pantallas/vincular-padre.dc.html`: cabecera “Vincular padre” + subtítulo “a {nombre completo del niño}”, botón de cierre, aviso informativo, campo “Nombre del padre/madre”, campo “Email”, selector de parentesco “Mamá / Papá / Tutor/a”, bloque informativo “CÓDIGO DE INVITACIÓN” y CTA “Enviar invitación”.
- Código de invitación mock fijo: `7K4P9` con texto “Vence en 7 días” (no editable, no aleatorio, no validado).
- Validación client-side al enviar: nombre obligatorio (no vacío), email obligatorio con formato válido, parentesco obligatorio. “Mamá” preseleccionada por defecto. Errores inline en español por campo; no cierra ni guarda si hay errores.
- Al guardar válido (1a): crea un `LinkedParent` en memoria con `status: "pending"`, lo agrega a `child.parents` del niño actual, cierra el diálogo y resetea el formulario. El nuevo padre se ve de inmediato en “Padres vinculados”.
- Si el niño tenía badge `VINCULAR` y `parents` deja de estar vacío, quitar el badge del niño en memoria (caso Valentina).
- Extender `LinkedParent` en `app/lib/children-data.ts` con `email?: string` y agregar helpers puros para crear/vincular el registro (p. ej. `createLinkedParentRecord` / `linkParentToChild`) y para validar email con comprobación mínima de formato (consistente con SPEC 03).
- Integración en `app/components/child-profile-content.tsx`: estado de apertura del diálogo, paso de nombre/id del niño y callback para vincular; `LinkedParentsCard` recibe callback de apertura (no `href`).
- Reemplazar `app/children/[id]/link-parent/page.tsx` por una redirección a `/children/[id]` (manteniendo `generateStaticParams` coherente con la ruta dinámica) para evitar 404 en entradas directas.
- Copy visible en español; nombres de archivos, componentes, tipos, funciones y props en inglés.

**Fuera de alcance (para futuros specs):**

- Envío real de correo, generación/validación real de código, expiración real o backend/API.
- Persistencia, base de datos o autenticación.
- Edición/eliminación/reenvío de invitaciones, gestión de estados activo/pendiente real.
- Aceptación de invitación por el padre (flujo `/activate-account` real conectado a esta invitación).
- Múltiples salas por padre, permisos o vista de familia.
- Pruebas automatizadas (no hay setup de tests en el proyecto).

## Modelo de datos

Modifica `app/lib/children-data.ts` y define estado local del formulario.

```ts
// app/lib/children-data.ts (cambio)
export type LinkedParent = {
	id: string;
	name: string;
	initial: string;
	avatarColor: string;
	relationship: string; // "Mamá" | "Papá" | "Tutor/a"
	status: ParentStatus;
	email?: string; // nuevo
};

export type LinkParentInput = {
	name: string;
	email: string;
	relationship: 'Mamá' | 'Papá' | 'Tutor/a';
};
```

```ts
// app/components/link-parent-dialog.tsx (estado local)
type LinkParentFormValues = {
	name: string;
	email: string;
	relationship: 'Mamá' | 'Papá' | 'Tutor/a';
};

type LinkParentFormErrors = {
	name?: string;
	email?: string;
	relationship?: string;
};
```

Convenciones:

- `name` se trimmea; si queda vacío es error. `initial` = primera letra del nombre trimmeado en mayúscula.
- `email` se trimmea; es obligatorio y debe pasar una validación mínima de formato (consistente con SPEC 03).
- `relationship` solo admite `Mamá`, `Papá`, `Tutor/a`; valor inicial `Mamá`.
- El registro creado usa `status: "pending"`, `id` string único que no colisione con ids de padres existentes en el niño, y `avatarColor` tomado de una paleta fija (reusar colores existentes).
- `linkParentToChild` (o helper equivalente) agrega el padre al array `parents` del `Child` en el store en memoria compartido (`children`) para que el perfil lo renderice en la misma sesión.
- Si `child.badge?.label === "VINCULAR"` y el niño queda con al menos un padre vinculado, el helper limpia `child.badge` (`undefined`).
- El código de invitación no se guarda en el modelo; es una constante de UI (`7K4P9`).

## Plan de implementación

1. **Modelo y helpers.** Actualizar `app/lib/children-data.ts`: agregar `email?: string` a `LinkedParent`, exportar tipo/input de vínculo, helper de validación de email (o reutilizable), `createLinkedParentRecord` y `linkParentToChild` (muta el niño en memoria y limpia badge `VINCULAR` cuando corresponda). Verificación: `pnpm lint` pasa.
2. **Diálogo de vinculación.** Crear `app/components/link-parent-dialog.tsx` (`"use client"`): `<dialog>` nativo con el patrón de `add-child-dialog.tsx` (refs, `showModal()`, cancel/backdrop, reset), campos/selector/bloque de código según referencia, validación inline y submit que llama `onLinkParent`. Verificación: abre/cierra, muestra errores y no guarda con datos inválidos.
3. **Integración en perfil.** Actualizar `app/components/linked-parents-card.tsx` para recibir `onLinkParentClick` (botón) en vez de `linkParentHref` (link). Actualizar `app/components/child-profile-content.tsx` para manejar estado `isLinkParentDialogOpen`, pasar el nombre del niño al diálogo y, al confirmar, ejecutar el helper de vínculo y cerrar/resetear. Verificación: desde `/children/4` (Valentina) se vincula un padre, aparece como pendiente y desaparece el badge `VINCULAR` en la vista de sesión.
4. **Ruta legacy.** Reemplazar `app/children/[id]/link-parent/page.tsx` por redirect a `/children/[id]` (con `generateStaticParams` para los ids conocidos). Verificación: navegar directo a `/children/1/link-parent` redirige a `/children/1`.
5. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Probar con Playwright MCP en desktop/móvil: abrir dialog desde perfil, validar errores (nombre vacío, email inválido, email vacío), confirmar preselección “Mamá” y código fijo `7K4P9`, enviar válido, ver padre pendiente en la lista, confirmar caso Valentina, confirmar redirect de `/children/[id]/link-parent`. Capturas en `.playwright-mcp/`.

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores. (Evidencia: `pnpm lint` OK; `pnpm build` OK en Next.js 16.5.1/Turbopack, rutas estáticas generadas incluyendo `/children/[id]/link-parent`.)
- [x] En `/children/[id]`, la acción “Vincular otro padre” abre un diálogo modal; no navega a `/children/[id]/link-parent`. (Evidencia: `app/components/linked-parents-card.tsx` usa `<button type="button" onClick={onLinkParentClick}>`; Playwright en `/children/1` mostró el dialog abierto en la misma URL.)
- [x] El diálogo reproduce la estructura de `references/pantallas/vincular-padre.dc.html` (título, subtítulo con nombre del niño, cierre, aviso, nombre, email, parentesco, bloque de código, CTA “Enviar invitación”). (Evidencia: `app/components/link-parent-dialog.tsx`; snapshot Playwright mostró heading “Vincular padre”, subtítulo “a Mateo Fernández”, botón “Cerrar”, aviso, campos nombre/email, selector parentesco, bloque código y CTA “Enviar invitación”.)
- [x] El selector de parentesco ofrece exactamente `Mamá`, `Papá`, `Tutor/a` y preselecciona `Mamá`. (Evidencia: `PARENT_RELATIONSHIPS = ["Mamá","Papá","Tutor/a"]` en `app/lib/children-data.ts`; snapshot Playwright mostró botón “Mamá” con estado `[pressed]` por defecto.)
- [x] El bloque muestra el código fijo `7K4P9` y el texto “Vence en 7 días”. (Evidencia: constante UI en `app/components/link-parent-dialog.tsx`; snapshot Playwright mostró `7K4P9` y “Vence en 7 días”.)
- [x] “Nombre del padre/madre” y “Email” son obligatorios; email inválido muestra error inline en español; con errores el diálogo no se cierra ni guarda. (Evidencia: `validateLinkParentForm` + `isValidEmail` en `app/lib/children-data.ts`; Playwright: submit vacío mostró “Ingresá el nombre del padre, madre o tutor.” y “Ingresá el email.”; email inválido mostró “Ingresá un email válido.”; el dialog siguió abierto.)
- [x] Guardar con datos válidos agrega el padre a “Padres vinculados” con estado pendiente, cierra el diálogo y limpia el formulario. (Evidencia: `linkParentToChild` muta store y `LinkParentDialog` resetea/cierra; Playwright en `/children/1` agregó “Ana Pérez” y el dialog se cerró.)
- [x] El padre creado muestra inicial, nombre, parentesco, estado “invitación enviada” y badge “PENDIENTE”. (Evidencia: snapshot Playwright mostró inicial `A`, “Ana Pérez”, “Mamá · invitación enviada”, badge `PENDIENTE`.)
- [x] Al vincular un padre a un niño sin padres vinculados (ej. `/children/4`), el badge `VINCULAR` deja de mostrarse en la sesión. (Evidencia: `linkParentToChild` limpia `badge` cuando `VINCULAR` y hay padres; Playwright en sesión SPA: tras vincular en `/children/4`, la navegación client-side a `/children` mostró “Valentina Soto · 1 padre vinculado” sin badge `VINCULAR`. Se ajustó `children-directory.tsx` para leer el store en memoria en mount y reflejar mutaciones de sesión.)
- [x] `/children/[id]/link-parent` redirige a `/children/[id]` (sin 404). (Evidencia: `app/children/[id]/link-parent/page.tsx` usa `redirect(\`/children/${id}\`)` y mantiene `generateStaticParams`; Playwright navegó a `/children/1/link-parent` y terminó en `/children/1`.)
- [x] No hay llamadas a API, envío real de correo, persistencia, base de datos ni autenticación. (Evidencia: inspección de código; no hay `fetch`/server actions/DB; mutación solo en array en memoria `children`.)
- [x] El código nuevo usa nombres en inglés, claros y descriptivos. (Evidencia: inspección de `LinkParentDialog`, `LinkParentFormValues/Errors`, `onLinkParentClick`, `createLinkedParentRecord`, `linkParentToChild`, `isValidEmail`, etc.; copy UI en español.)

## Decisiones

- **Sí:** alta en memoria con estado local del perfil y mutación del store compartido `children` (1a), consistente con SPEC 04.
- **Sí:** código de invitación mock fijo `7K4P9` / “Vence en 7 días” (2a), fiel a la referencia.
- **Sí:** validación mínima con errores inline en español; nombre y email obligatorios; email con formato válido; parentesco obligatorio con default “Mamá” (3 confirmada).
- **Sí:** `/children/[id]/link-parent` se reemplaza por redirect a `/children/[id]` (4b1) para evitar enlaces rotos.
- **Sí:** agregar `email?: string` a `LinkedParent` y guardarlo en memoria (5a).
- **Sí:** limpiar badge `VINCULAR` cuando el niño pasa a tener al menos un padre vinculado (5a).
- **No:** envío real de correo/código, expiración real, API/DB/auth.
- **No:** edición/reenvío/eliminación de invitaciones.

## Riesgos

| Riesgo                                                                                                  | Mitigación                                                                                                                         |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| El `id` del padre vinculado colisiona con ids existentes del niño                                       | Generar id único basado en ids existentes del array `parents` del niño (con sufijo/contador).                                      |
| La mutación en memoria no se refleja en la UI si se lee una copia desconectada                          | Reusar el patrón de SPEC 04: mutar el store compartido (`children`) y actualizar estado local del perfil/lista para forzar render. |
| El redirect de `/children/[id]/link-parent` rompe el contrato de la ruta dinámica con `cacheComponents` | Mantener `generateStaticParams` y usar redirect server-side simple en la página.                                                   |
| La validación de email bloquea casos válidos poco comunes                                               | Usar comprobación mínima de formato (consistente con SPEC 03), no validación exhaustiva RFC.                                       |
| Quitar badge `VINCULAR` afecta solo la sesión en memoria                                                | Aceptado por ser mock sin persistencia; documentado en alcance.                                                                    |

## Qué **no** entra en este spec

- Envío real de invitaciones por correo.
- Generación/expiración/validación real de códigos.
- Persistencia, API, base de datos o autenticación.
- Gestión completa del ciclo de invitación (reenviar, revocar, aceptar).
- Tests automatizados nuevos.

Cada una de esas piezas, si aterriza, va en su propio spec.
