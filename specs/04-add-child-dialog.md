# SPEC 04 — Alta de niño en diálogo

> **Estado:** Implementada
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-16
> **Objetivo:** Permitir agregar un niño desde `/children` mediante un diálogo modal con validación mínima y alta en memoria, basado en la referencia `agregar-nino`.

## Alcance

**Entra:**

- Reemplazar el CTA “Agregar niño” de `app/components/children-directory.tsx` (hoy `Link` a `/children/new`) por un botón que abre un diálogo modal en `/children` (sin navegación).
- Nuevo componente cliente `app/components/add-child-dialog.tsx` con el formulario de la referencia `references/pantallas/agregar-nino.dc.html`: cabecera “Cancelar / Agregar niño / Guardar”, campo “Nombre completo”, campo “Fecha de nacimiento” (placeholder `dd/mm/aaaa`), selector “Sala”, campo “Alergias (etiquetas)”, campo “Notas médicas”.
- Máscara de entrada para fecha de nacimiento con formato `dd/mm/aaaa` (inserta `/` automáticamente; solo dígitos; máximo 10 caracteres).
- Tres salas hardcodeadas: `Sala Soles`, `Sala Lunas`, `Sala Estrellas`; valor por defecto `Sala Soles`.
- Validación client-side al guardar: nombre obligatorio (no vacío), fecha obligatoria y válida (formato completo `dd/mm/aaaa`, fecha real, no futura), sala obligatoria. “Alergias (etiquetas)” y “Notas médicas” opcionales. Errores inline en español por campo; no cierra ni guarda si hay errores.
- Al guardar válido (1a): crea un `Child` en memoria, lo agrega al estado local de la lista en `/children`, cierra el diálogo y resetea el formulario. El nuevo niño se ve de inmediato en el directorio.
- Mapeo del nuevo niño al modelo `Child` (`app/lib/children-data.ts`): `id` único string, `firstName/lastName` derivados del nombre completo, `initial` mayúscula, `ageYears` calculado desde la fecha, `avatarColor` de paleta fija por turno, `parents: []`, `allergiesNote` = texto completo o `undefined`, `badge` = primer tag de alergia en MAYÚSCULAS con tono `alert` (o `undefined`), `birthDateLabel`/`joinedLabel` en formato del modelo, `room` = sala seleccionada.
- Agregar `room: string` al tipo `Child` y asignar `"Sala Soles"` a los 8 niños existentes en `app/lib/children-data.ts`; mostrar `child.room` en `app/children/[id]/page.tsx` y `app/components/child-info-list.tsx`.
- Mantener `/children/new` como placeholder existente (sin romper ruta); no se usa desde el CTA del directorio.
- Copy visible en español; nombres de archivos, componentes, tipos, funciones y props en inglés.

**Fuera de alcance (para futuros specs):**

- Persistencia, base de datos, API o autenticación.
- Edición/baja de niños o formulario real en `/children/new`.
- Búsqueda/filtro por sala o cambio del separador “SALA SOLES” del directorio (sigue mostrando el agrupador actual).
- Cálculo/visualización de sala dinámica en el contador global ni sincronización con `feedData.roomName`.
- Upload de foto, selector de padres, autocompletado de alergias o etiquetas estructuradas.
- Pruebas automatizadas (no hay setup de tests en el proyecto).

## Modelo de datos

Modifica `app/lib/children-data.ts` y define estado local del formulario.

```ts
// app/lib/children-data.ts (cambio)
export type Child = {
	id: string;
	firstName: string;
	lastName: string;
	ageYears: number;
	initial: string;
	avatarColor: string;
	badge?: ChildBadge;
	parents: LinkedParent[];
	birthDateLabel: string;
	joinedLabel: string;
	allergiesNote?: string;
	room: string; // nuevo
};

export const ROOMS = ['Sala Soles', 'Sala Lunas', 'Sala Estrellas'] as const;
export type Room = (typeof ROOMS)[number];
```

```ts
// app/components/add-child-dialog.tsx (estado local)
type AddChildFormValues = {
	fullName: string;
	birthDate: string; // "dd/mm/aaaa"
	room: Room;
	allergies: string;
	medicalNotes: string;
};

type AddChildFormErrors = {
	fullName?: string;
	birthDate?: string;
	room?: string;
};
```

Convenciones:

- `fullName` se parte por espacios: primer token → `firstName`, resto → `lastName` (o `""` si no hay resto). `initial` = primera letra de `firstName` en mayúscula.
- `birthDate` (`dd/mm/aaaa`) se valida como fecha real y no futura; se convierte a `birthDateLabel` con formato `"12 mar 2022"` (mes corto en español, minúscula, como datos actuales). `ageYears` = años cumplidos al día actual.
- `joinedLabel` = mes/año actual en formato corto español (`"dic 2026"`), consistente con los datos existentes.
- `allergies` se separa por coma: tags trim, vacíos fuera. `allergiesNote` = texto original trim o `undefined`. `badge` = `{ label: primerTag.toUpperCase(), tone: "alert" }` cuando exista el primer tag; si no, `undefined`.
- `avatarColor` rota por una paleta fija (reusar colores existentes del dataset) según índice de creación.
- `id` = string único que no colisione con ids existentes (`String(maxId + 1)` sobre la lista actual).
- Los 8 niños existentes reciben `room: "Sala Soles"`.

## Plan de implementación

1. **Modelo y helpers.** Actualizar `app/lib/children-data.ts`: agregar `room` a `Child`, agregar `room: "Sala Soles"` a los 8 registros, exportar `ROOMS`/`Room` y helpers puros para parseo/formato (`parseBirthDate`, `formatBirthDateLabel`, `calculateAgeYears`, `formatJoinedLabel`, `parseAllergyTags`, `createChildRecord` o equivalentes). Verificación: `pnpm lint` pasa.
2. **Ajuste de UI de sala.** Actualizar `app/components/child-info-list.tsx` para recibir `room: string` y mostrarlo; actualizar `app/children/[id]/page.tsx` para pasar `child.room` y mostrar `"{edad} años · {child.room}"`. Verificación: `/children/1` sigue mostrando “Sala Soles”.
3. **Diálogo de alta.** Crear `app/components/add-child-dialog.tsx` (`"use client"`): overlay/dialog accesible, campos de la referencia, máscara `dd/mm/aaaa`, selector de sala con `ROOMS`, validación inline, acciones Cancelar/Guardar. Props mínimas: `open`, `onClose`, `onCreateChild`. Verificación: el diálogo abre/cierra y muestra errores sin guardar.
4. **Integración en directorio.** Modificar `app/components/children-directory.tsx`: estado `directoryChildren` inicializado desde `childList`, estado de apertura del dialog, CTA como botón que abre el dialog, `onCreateChild` agrega el niño y cierra/resetea. Mantener el buscador funcionando sobre `directoryChildren`. Verificación: guardar un niño válido lo muestra en la grilla y el conteo/separador usa la lista actual.
5. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Probar con Playwright MCP en desktop/móvil: abrir dialog, validar errores (nombre vacío, fecha incompleta/inválida/futura, sala), guardar válido, ver nuevo niño en listado y su perfil. Capturas en `.playwright-mcp/`.

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores.
- [x] En `/children`, el CTA “Agregar niño” abre un diálogo modal; no navega a `/children/new`.
- [x] El diálogo reproduce la estructura de `references/pantallas/agregar-nino.dc.html` (título, Cancelar, Guardar, campos nombre/fecha/sala/alergias/notas).
- [x] “Nombre completo”, “Fecha de nacimiento” y “Sala” son obligatorios; “Alergias (etiquetas)” y “Notas médicas” son opcionales.
- [x] El campo fecha aplica máscara `dd/mm/aaaa` mientras se escribe (solo dígitos, `/` automáticos, máximo 10 caracteres).
- [x] El selector de sala ofrece exactamente `Sala Soles`, `Sala Lunas`, `Sala Estrellas` y preselecciona `Sala Soles`.
- [x] Guardar con nombre vacío, fecha incompleta/inválida/futura o sala faltante muestra errores inline en español y no cierra el diálogo.
- [x] Guardar con datos válidos agrega el niño a la lista visible en `/children`, cierra el diálogo y limpia el formulario.
- [x] El niño creado muestra edad calculada, inicial, resumen “sin padres vinculados”, y (si se cargaron alergias) badge/nota coherentes.
- [x] El perfil `/children/[id]` del niño creado existe en la navegación client-side de la sesión y muestra la sala seleccionada; los perfiles existentes siguen mostrando “Sala Soles”.
- [x] `/children/new` sigue existiendo como placeholder (no 404).
- [x] No hay llamadas a API, persistencia, base de datos ni autenticación.
- [x] El código nuevo usa nombres en inglés, claros y descriptivos.

## Decisiones

- **Sí:** alta en memoria con estado local del directorio (1a). Permite ver el resultado sin backend.
- **Sí:** salas hardcodeadas `Sala Soles`, `Sala Lunas`, `Sala Estrellas`, default `Sala Soles` (2a).
- **Sí:** validación mínima con errores inline en español; fecha real/no futura (3a), criterio consistente con SPEC 03.
- **Sí:** mapeo completo al modelo `Child` incluyendo `room` (1a/4a): edad/labels/initial/badge derivados; alergias como texto separado por comas; `badge` = primer tag en MAYÚSCULAS tono `alert`.
- **Sí:** agregar `room` al `Child` y mostrarlo en perfil/ficha de datos; mantener separador del directorio sin cambio de alcance (1a de seguimiento).
- **Sí:** CTA como botón que abre dialog; `/children/new` se mantiene como placeholder (5a).
- **Sí:** nombre completo se parte en primer token/resto; `joinedLabel`/`birthDateLabel` usan formato español corto del dataset existente (3a de seguimiento).
- **No:** persistencia/API/DB/auth.
- **No:** formulario real en `/children/new`.
- **No:** filtro por sala ni agrupación dinámica por sala.

## Riesgos

| Riesgo                                                                                                                                      | Mitigación                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El `id` generado colisiona con ids existentes                                                                                               | Calcular id desde el máximo numérico actual de la lista en memoria.                                                                                                                                                                                |
| La máscara de fecha permite valores imposibles (ej. 31/02/2026)                                                                             | Validar con parseo de fecha real al guardar; mostrar error inline.                                                                                                                                                                                 |
| El perfil `/children/[id]` depende de datos estáticos (`getChildById` lee el array exportado) y el alta vive en estado local del directorio | Para que el perfil del niño nuevo funcione en la sesión, la implementación debe definir una fuente coherente (p. ej. actualizar el store en memoria compartido o resolver el riesgo explícitamente en el paso 4); validar este punto en spec-impl. |
| Agregar `room` rompe usos del tipo `Child`                                                                                                  | Actualizar todos los registros y los componentes que renderizan sala (`child-info-list.tsx`, `children/[id]/page.tsx`).                                                                                                                            |
| Nombres de un solo token dejan `lastName` vacío                                                                                             | Aceptar `lastName: ""` y renderizar nombre completo sin espacio extra.                                                                                                                                                                             |

## Qué **no** entra en este spec

- Persistencia, API, base de datos o autenticación.
- Edición/baja de niños.
- Filtro/agrupación real por sala.
- Flujo de vinculación de padres o carga de foto.
- Tests automatizados nuevos.

Cada una de esas piezas, si aterriza, va en su propio spec.
