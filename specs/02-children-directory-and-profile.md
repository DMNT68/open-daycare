# SPEC 02 — Directorio de niños y perfil del niño

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-11
> **Objetivo:** Implementar `/children` y la ficha `/children/[id]` según `references/pantallas/ninos.dc.html` y `references/pantallas/perfil-nino.dc.html`, con datos mock tipados, componentes reutilizables y navegación de cada tarjeta a su perfil.

## Alcance

**Entra:**

- Ruta `/children` (`app/children/page.tsx`) renderizando el directorio de la referencia: cabecera "GESTIÓN" / "Niños", CTA "Agregar niño", buscador, separador "SALA SOLES" con contador y grilla de 8 niños (2 columnas en `md+`, 1 columna en móvil).
- Buscador funcional client-side: filtra por nombre completo sin distinguir mayúsculas ni acentos, y muestra un estado vacío cuando no hay coincidencias.
- Tarjeta de niño reutilizable: avatar con inicial y color, nombre, subtítulo `"{edad} años · {resumen de padres}"`, badge opcional (`MANÍ`, `LACTOSA`, `VINCULAR`) o chevron. Toda la tarjeta navega a `/children/{id}`.
- Ruta de perfil `/children/[id]` (`app/children/[id]/page.tsx`): link "Volver a Niños", avatar de 84px, nombre, `"{edad} años · Sala Soles"`, botón "Editar"; tarjeta condicional de alergias/notas; tarjeta de datos (fecha de nacimiento, sala, ingreso); columna derecha con "Resumen del día" y "PADRES VINCULADOS" (estados activo/pendiente y acción "Vincular otro padre").
- IDs numéricos string (`"1"`…`"8"`) en la ruta dinámica. `generateStaticParams` prerenderiza los 8 perfiles; un id inexistente responde 404 con `notFound()`.
- `generateMetadata` por perfil con el título `"{nombre} · Open Daycare"`.
- 8 niños con ficha completa y datos mock coherentes. Mateo reproduce exactamente el contenido de la referencia.
- Componentes reutilizables nuevos: `InitialAvatar`, `PillBadge`, `ChildCard`, `ChildrenDirectory` (cliente), `ChildInfoList` y `LinkedParentsCard`.
- Íconos nuevos en `app/components/icons.tsx`: `SearchIcon`, `ChevronRightIcon`, `ChevronLeftIcon` y `WarningIcon`.
- Rutas placeholder para las acciones secundarias, reutilizando `PlaceholderPage`: `/children/new`, `/children/[id]/edit`, `/children/[id]/day-summary` y `/children/[id]/link-parent`.
- Reutilización del shell existente (`MobileShell` + `Sidebar`). El ítem "Niños" del sidebar queda activo tanto en `/children` como en `/children/{id}`.
- Copy visible en español; nombres de archivos, componentes, tipos y props en inglés.

**Fuera de alcance (para futuros specs):**

- Alta, edición o baja real de niños; formularios y validación.
- Persistencia, base de datos, API y autenticación.
- Búsqueda server-side o sincronizada con la URL (`?q=`).
- Resumen del día, vinculación real de padres y permisos.
- Fotos e iniciales reales, y edición de alergias.
- Cambios al feed más allá de reutilizar `roomName` y `currentUser`.
- Pixel-perfect exacto: se usan clases Tailwind con valores cercanos, mismo criterio que SPEC 01.

## Modelo de datos

Esta feature introduce datos mock en memoria para el dominio de niños. No hay persistencia.

```ts
// app/lib/children-data.ts
export type BadgeTone = 'alert' | 'action';
export type ChildBadge = { label: string; tone: BadgeTone };

export type ParentStatus = 'active' | 'pending';
export type LinkedParent = {
	id: string;
	name: string;
	initial: string;
	avatarColor: string; // clases Tailwind del avatar
	relationship: string; // "Mamá" | "Papá"
	status: ParentStatus;
};

export type Child = {
	id: string; // "1".."8"
	firstName: string;
	lastName: string;
	ageYears: number;
	initial: string;
	avatarColor: string; // clases Tailwind del avatar
	badge?: ChildBadge;
	parents: LinkedParent[];
	birthDateLabel: string; // "12 mar 2022"
	joinedLabel: string; // "feb 2025"
	allergiesNote?: string;
};

export const children: Child[];
export function getChildById(id: string): Child | undefined;
export function formatParentsSummary(count: number): string;
export function getParentStatusLabel(parent: LinkedParent): string;
```

Convenciones:

- `formatParentsSummary`: `0 → "sin padres vinculados"`, `1 → "1 padre vinculado"`, `n → "{n} padres vinculados"`.
- `getParentStatusLabel`: `active → "activa"` si `relationship` es "Mamá" y `"activo"` si es "Papá"; `pending → "invitación enviada"`.
- Badges del listado: tono `alert` para alergias (`MANÍ`, `LACTOSA`) y tono `action` para `VINCULAR`. Badges de padres: `active` (verde) y `pending` (amarillo).
- `roomName` se importa de `feedData` (`app/lib/feed-data.ts`); no se duplica el nombre de la sala.
- El contador de "SALA SOLES" en `/children` se deriva de `children.length` (8). El feed sigue mostrando 12: inconsistencia presente entre ambas referencias, documentada en decisiones.
- Los íconos se implementan como SVG inline en `app/components/icons.tsx`.

## Plan de implementación

1. **Datos de niños.** Crear `app/lib/children-data.ts` con los tipos, los 8 niños, `getChildById` y helpers de formato (`formatParentsSummary`, `getParentStatusLabel`). Verificación: `pnpm lint` sin errores de TypeScript.
2. **Íconos.** Agregar `SearchIcon`, `ChevronRightIcon`, `ChevronLeftIcon` y `WarningIcon` a `app/components/icons.tsx`. Verificación: importables y renderizados sin warnings.
3. **Primitivas visuales.** Crear `app/components/initial-avatar.tsx` (inicial, color y tamaño configurables) y `app/components/pill-badge.tsx` (tonos `alert`, `action`, `active`, `pending`). Verificación: renderizan los tamaños y colores de la referencia.
4. **Perfil del niño.** Crear `app/components/child-info-list.tsx`, `app/components/linked-parents-card.tsx` y `app/children/[id]/page.tsx` con `PageProps<"/children/[id]">`, `generateStaticParams`, `generateMetadata` y `notFound()`. Verificación: `/children/1` reproduce la ficha de Mateo y `/children/99` devuelve 404.
5. **Directorio.** Crear `app/components/child-card.tsx` y `app/components/children-directory.tsx` (cliente con `useState` para el filtro). Reemplazar el placeholder de `app/children/page.tsx` con el directorio. Verificación: se listan 8 niños, el buscador filtra y cada tarjeta navega a su perfil.
6. **Placeholders de acciones.** Crear `app/children/new/page.tsx`, `app/children/[id]/edit/page.tsx`, `app/children/[id]/day-summary/page.tsx` y `app/children/[id]/link-parent/page.tsx` usando `PlaceholderPage`. Verificación: todos los botones navegan sin 404.
7. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Verificar `/children` y `/children/1` en desktop y móvil con Playwright MCP, guardando capturas en `.playwright-mcp/spec-02/`. Comparar visualmente con `references/pantallas/ninos.dc.html` y `references/pantallas/perfil-nino.dc.html` (layout, paleta, tipografía, jerarquía).

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores.
- [x] `/children` muestra cabecera "GESTIÓN" / "Niños", CTA "Agregar niño", buscador, separador "SALA SOLES · 8 niños" y las 8 tarjetas en 2 columnas en desktop.
- [x] El buscador filtra por nombre sin distinguir mayúsculas ni acentos, y muestra un mensaje cuando no hay coincidencias.
- [x] Cada tarjeta muestra avatar, nombre, edad, resumen de padres y su badge o chevron según los datos.
- [x] Al seleccionar cualquier tarjeta se navega a `/children/{id}` con el perfil correcto.
- [x] `/children/1` reproduce el contenido de la referencia para Mateo: 3 años, alergia al maní, fecha de nacimiento 12 mar 2022, ingreso feb 2025, Lucía activa y Diego pendiente.
- [x] Un id inexistente devuelve 404 sin errores en consola.
- [x] Los botones "Agregar niño", "Editar", "Resumen del día" y "Vincular otro padre" navegan a rutas existentes (sin 404).
- [x] El ítem "Niños" del sidebar aparece activo en `/children` y en `/children/{id}`.
- [x] En móvil la grilla pasa a 1 columna, el perfil se apila y el drawer existente sigue funcionando.
- [x] No se agregan dependencias, base de datos, API ni autenticación.
- [x] El código nuevo usa nombres en inglés, claros y descriptivos.

## Decisiones

- **Sí:** IDs numéricos string y ruta `/children/[id]` (elección del usuario). Mantiene las rutas en inglés ya adoptadas.
- **Sí:** buscador client-side acento-insensible, sin sincronizar con la URL. El filtro es local y no requiere backend.
- **Sí:** los 8 niños con ficha completa (elección del usuario); Mateo con el contenido literal de la referencia.
- **Sí:** datos en `app/lib/children-data.ts` (elección del usuario), separados del feed para facilitar un reemplazo futuro por DB.
- **Sí:** badge opcional tipado y resumen de padres derivado del array `parents` (elección del usuario). `VINCULAR` se guarda como badge, no se infiere.
- **Sí:** contador de `/children` derivado de `children.length` (8) y feed intacto en 12. Se documenta la inconsistencia de las referencias.
- **Sí:** acciones secundarias a rutas placeholder; no se implementan formularios en este spec.
- **Sí:** `generateStaticParams` para prerenderizar los 8 perfiles con `cacheComponents: true`. Los placeholders no acceden a `params`.
- **Sí:** componentes compartidos (`InitialAvatar`, `PillBadge`, `ChildCard`, `ChildInfoList`, `LinkedParentsCard`) para listado y perfil.
- **Sí:** reutilizar `MobileShell` y `Sidebar` sin cambios de shell. La ruta dinámica hereda el ítem activo por prefijo.
- **No:** ruta en español (`/ninos`) o slugs con nombre. Se mantiene la convención de rutas en inglés.
- **Sí:** en el perfil, el acceso a `params` vive dentro de `<Suspense>` para cumplir la validación de Instant Navigations de Next 16.5. Los placeholders de acciones declaran `instant = false` por ser rutas bloqueantes sin contenido dinámico.
- **Sí:** los placeholders leen `params` para resolver el niño y personalizar metadata/descripción. Sin ese acceso, el prerender de Next 16 trataba la ruta dinámica como genérica y fallaba al renderizar el shell.

## Riesgos

| Riesgo                                        | Mitigación                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `cacheComponents: true` con segmento dinámico | `generateStaticParams` con los 8 ids y datos estáticos; `notFound()` para ids desconocidos.       |
| Nombres largos rompen la tarjeta en móvil     | `min-w-0`, `truncate` en textos y `shrink-0` en avatar y badge.                                   |
| Referencias inconsistentes (8 vs 12 niños)    | El contador de `/children` se deriva de `children`; la diferencia queda registrada en decisiones. |
| Búsqueda con acentos                          | Normalizar con `normalize("NFD")` y eliminar diacríticos antes de comparar.                       |

## Qué **no** entra en este spec

- Formularios de alta/edición funcionales.
- Persistencia, base de datos, API o autenticación.
- Resumen del día y vinculación de padres reales.
- Fotos reales o edición de datos del niño.
- Cambios visuales al feed.

Cada una de esas piezas, si aterriza, va en su propio spec.
