# SPEC 06 — Diálogo de nueva publicación

> **Estado:** Implementada
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-16
> **Objetivo:** Permitir crear una publicación desde el feed mediante un diálogo modal en memoria, basado en `references/pantallas/crear-publicacion.dc.html`.

## Alcance

**Entra:**

- Reemplazar el composer “Compartí un momento…” de `app/page.tsx` (hoy `Link` a `/crear-publicacion`) por una acción que abre un diálogo modal de “Nueva publicación” (sin navegación).
- Hacer que el botón “Nueva publicación” del sidebar (`app/components/sidebar.tsx`) abra el mismo diálogo en cualquier pantalla donde el shell esté disponible (sin redirigir al hacer clic).
- Montar el diálogo de forma global en `app/components/mobile-shell.tsx` para que pueda abrirse desde cualquier pantalla del shell.
- Nuevo componente cliente `app/components/create-post-dialog.tsx` con la estructura de `references/pantallas/crear-publicacion.dc.html`: cabecera “Cancelar / Nueva publicación / Publicar”, sección “PARA”, sección “TIPO”, sección “DESCRIPCIÓN” y sección “FOTOS”.
- Selector “PARA” con opciones de niños (desde `app/lib/children-data.ts`) y la opción “Toda la sala”. Selección múltiple de niños; “Toda la sala” es mutuamente excluyente con los niños (elegir sala limpia niños; elegir un niño limpia sala).
- Selector “TIPO” con exactamente 7 tipos: `Comida`, `Siesta`, `Actividad`, `Logro`, `Ánimo`, `Foto`, `Anuncio`.
- Campo “DESCRIPCIÓN” (textarea) con placeholder “Contá cómo le fue hoy…”.
- Sección “FOTOS” con selección local real de 1 sola imagen (`input type="file"`, imagen): preview en el diálogo, botón para quitar/reemplazar la imagen antes de publicar. La imagen seleccionada se muestra como imagen real en la tarjeta publicada.
- Validación client-side al publicar: al menos un destinatario (un niño o “Toda la sala”), un tipo seleccionado y descripción no vacía (tras `trim`). Errores inline en español; no cierra ni publica si hay errores.
- Al publicar válido: crea un `FeedPost` en memoria en un store compartido (`feedPosts` / `addFeedPost` en `app/lib/feed-data.ts`), lo agrega al tope del feed, cierra el diálogo, resetea el formulario y redirige a `/`.
- Defaults al abrir: sin destinatario, sin tipo, descripción vacía, sin foto.
- Post creado: `authorName` = usuario actual (`feedData.currentUser.name`), `authorInitial` = inicial del usuario actual, `authorColor` coherente con el avatar actual, `timeLabel` = `"Ahora"`, `publishedBy` = `"publicado por vos"`, `likes: 0`, `comments: 0`, `id` string único que no colisione con ids existentes.
- Audiencia del post: `Para: toda la sala` cuando se elige sala; `Para: familia de {Nombre}` para 1 niño; `Para: familia de {Nombre} y {Nombre}` para 2 niños; `Para: {n} niños` para 3 o más niños seleccionados.
- Extender `app/lib/feed-data.ts` para soportar los 7 tipos de post y una imagen real opcional (`imageUrl?: string`) manteniendo compatibilidad con los posts existentes.
- Actualizar `app/components/feed-post-card.tsx` para renderizar badges de los 7 tipos y mostrar imagen real cuando `imageUrl` exista (si no hay imagen real, conservar el placeholder actual cuando aplique).
- Extraer/crear un contenedor cliente para el feed en `/` (p. ej. `app/components/feed-page-content.tsx`) que lea el store compartido y sincronice la lista al crear un post; `app/page.tsx` mantiene la entrada de ruta y pasa datos iniciales.
- Mantener `/crear-publicacion` como placeholder existente y mantener “Editar” apuntando a `/crear-publicacion` (sin flujo de edición).
- Copy visible en español; nombres de archivos, componentes, tipos, funciones, props y variables en inglés.

**Fuera de alcance (para futuros specs):**

- Edición de publicaciones existentes (flujo “Editar”).
- Persistencia, base de datos, API, autenticación o upload real a servidor.
- Múltiples fotos, recorte, compresión, drag & drop o galería avanzada.
- Comentarios/me gusta reales, detalle de publicación conectado, o notificaciones.
- Selección de sala distinta a la sala actual del feed.
- Filtros del feed por tipo/destinatario o paginación.
- Pruebas automatizadas (no hay setup de tests en el proyecto).

## Modelo de datos

Modifica `app/lib/feed-data.ts` y define estado local del diálogo.

```ts
// app/lib/feed-data.ts
export type PostKind =
	| 'meal'
	| 'nap'
	| 'activity'
	| 'achievement'
	| 'mood'
	| 'photo'
	| 'announcement';

export type FeedPost = {
	id: string;
	kind: PostKind;
	authorName: string;
	authorInitial?: string;
	authorColor: string;
	timeLabel: string;
	publishedBy: string;
	audienceLabel: string;
	body: string;
	imageUrl?: string;
	hasPhotoPlaceholder?: boolean;
	photoLabel?: string;
	likes: number;
	comments: number;
};
```

```ts
// app/components/create-post-dialog.tsx (estado local)
export type CreatePostFormValues = {
	selectedChildIds: string[];
	isWholeRoomSelected: boolean;
	kind: PostKind | null;
	description: string;
	imageFileName?: string;
	imagePreviewUrl?: string;
};

export type CreatePostFormErrors = {
	audience?: string;
	kind?: string;
	description?: string;
	image?: string;
};
```

Convenciones:

- `PostKind` se extiende a los 7 valores; los 3 posts existentes se mantienen válidos (`achievement`, `activity`, `announcement`).
- Cada `PostKind` tiene un label en español y un mapeo visual único para badge (contenedor/punto/texto) consistente con el estilo actual de `FeedPostCard` y los colores del reference.
- `description` se trimmea; vacío = error.
- Destinatario válido: `isWholeRoomSelected === true` o `selectedChildIds.length > 0`. Nunca ambos a la vez.
- `imageUrl` (cuando existe) se renderiza como imagen real en la tarjeta; `hasPhotoPlaceholder/photoLabel` quedan para compatibilidad con posts mock existentes.
- La foto local usa `URL.createObjectURL(file)` para preview/publicación en sesión; el input acepta 1 imagen (`accept="image/*"`). Al cerrar, publicar o quitar la foto se revoca el object URL para evitar fugas.
- `id` nuevo = string único basado en ids existentes (p. ej. prefijo `post-` + contador/slug seguro que no colisione).
- El feed en memoria se inicializa desde `feedData.posts` y las publicaciones nuevas se insertan al inicio.

## Plan de implementación

1. **Modelo de feed y mapeo visual.** Actualizar `app/lib/feed-data.ts`: extender `PostKind`, agregar `imageUrl?: string` a `FeedPost`, agregar constantes/helpers de tipos (labels/orden de los 7 tipos) y helper para generar id/audience label. Verificación: `pnpm lint` pasa y los posts existentes siguen tipando.
2. **Tarjeta de post compatible.** Actualizar `app/components/feed-post-card.tsx` para soportar los 7 badges y renderizar `imageUrl` como imagen real cuando exista (manteniendo el placeholder actual como fallback). Verificación: el feed actual se ve igual para los 3 posts mock.
3. **Contenedor cliente del feed.** Crear `app/components/feed-page-content.tsx` (`"use client"`) que reciba datos iniciales (`feedData`/posts/children) y maneje estado `posts` + apertura del diálogo; mover ahí el composer, la lista y el render del diálogo. Actualizar `app/page.tsx` para delegar en este contenedor. Verificación: `/` renderiza igual y el composer deja de navegar.
4. **Diálogo de creación.** Crear `app/components/create-post-dialog.tsx` (`"use client"`) con patrón de `<dialog>` nativo (refs, `showModal()`, cancel, click en backdrop, reset), campos de la referencia, selección múltiple/excluyente de destinatarios, selección de tipo, textarea, input de foto con preview/quitar, validación inline y submit. Verificación: abre/cierra, valida errores, no publica con datos inválidos.
5. **Alta en memoria e integración visual.** Conectar `onCreatePost` para construir el `FeedPost`, insertarlo al tope y resetear/cerrar; revocar object URLs en los flujos de cierre/quitar/reemplazar. Verificación: publicar un post válido lo muestra arriba con badge, audiencia, texto e imagen real.
6. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Probar con Playwright MCP en desktop/móvil: abrir dialog, validar errores (sin destino, sin tipo, descripción vacía), seleccionar múltiples niños, alternar “Toda la sala”, seleccionar/quitar foto, publicar y confirmar el post en el feed; confirmar que “Editar” y `/crear-publicacion` siguen en su comportamiento actual. Capturas en `.playwright-mcp/`.
7. **Ajuste post-implementación (global).** Mover el diálogo al `MobileShell` para abrirlo desde cualquier pantalla (composer y botón del sidebar), usar store compartido de feed (`feedPosts`/`addFeedPost`) y redirigir a `/` al publicar. Verificación: abrir desde una pantalla distinta a `/`, publicar y confirmar redirección al feed con el post al tope.

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores.
- [x] En `/`, hacer clic en “Compartí un momento…” abre un diálogo modal “Nueva publicación”; no navega a `/crear-publicacion`.
- [x] El botón “Nueva publicación” del sidebar abre el mismo diálogo en cualquier pantalla del shell (sin redirigir al hacer clic).
- [x] El diálogo reproduce la estructura de `references/pantallas/crear-publicacion.dc.html` (Cancelar, título, Publicar, PARA, TIPO, DESCRIPCIÓN, FOTOS).
- [x] “PARA” permite seleccionar uno o varios niños y también “Toda la sala”; “Toda la sala” es mutuamente excluyente con la selección de niños.
- [x] “TIPO” ofrece exactamente 7 opciones: Comida, Siesta, Actividad, Logro, Ánimo, Foto, Anuncio.
- [x] Con destinatario faltante, tipo faltante o descripción vacía, se muestran errores inline en español y el diálogo no se cierra ni publica.
- [x] El diálogo abre con valores vacíos (sin destinatario, sin tipo, sin descripción, sin foto).
- [x] Se puede seleccionar 1 imagen local, verla en preview en el diálogo y quitarla/reemplazarla antes de publicar.
- [x] Publicar con datos válidos crea 1 sola publicación en memoria (store compartido), la muestra al tope del feed, cierra el diálogo, limpia el formulario y redirige a `/`.
- [x] El post creado muestra autor actual, hora “Ahora”, audiencia correcta (sala / 1 niño / varios niños), badge del tipo elegido, texto e imagen real cuando se adjuntó.
- [x] Los 3 posts existentes del feed siguen renderizando correctamente.
- [x] “Editar” en tarjetas y la ruta `/crear-publicacion` mantienen su comportamiento actual (fuera de alcance del modal).
- [x] No hay llamadas a API, persistencia, base de datos, autenticación ni upload a servidor.
- [x] El código nuevo usa nombres en inglés, claros y descriptivos.

## Decisiones

- **Sí:** abrir el modal desde el composer de `/` y también desde el botón “Nueva publicación” del sidebar, en cualquier pantalla del shell. Mantener “Editar” y `/crear-publicacion` sin cambio para no mezclar edición con creación.
- **Sí:** alta en memoria con store compartido de feed (`feedPosts` / `addFeedPost`), patrón mock consistente con el proyecto; se pierde al recargar.
- **Sí:** al publicar, cerrar el diálogo y redirigir a `/` para mostrar el feed con la publicación creada.
- **Sí:** extender `PostKind` a 7 tipos para que selector y badges sean coherentes con el reference.
- **Sí:** selección múltiple de niños con 1 sola publicación resultante; audiencia combinada (`familia de X`, `familia de X y Y`, `N niños`).
- **Sí:** “Toda la sala” mutuamente excluyente con niños.
- **Sí:** validación mínima con errores inline en español; campos obligatorios = destinatario, tipo y descripción.
- **Sí:** 1 foto local real con preview en diálogo y render en tarjeta (`imageUrl` por object URL en sesión); sin upload real.
- **Sí:** diálogo con valores vacíos por defecto para evitar publicaciones accidentales.
- **No:** edición de posts, múltiples fotos, persistencia/API/auth/upload, filtros o notificaciones.

## Riesgos

| Riesgo                                                                        | Mitigación                                                                                                             |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Fugas de memoria por `URL.createObjectURL` al seleccionar/quitar/cerrar fotos | Revocar el object URL anterior en reemplazo/quitar/cerrar/publicar y limpiar estado del diálogo.                       |
| La extensión de `PostKind` rompe el mapeo de badges o posts existentes        | Definir un mapeo exhaustivo para los 7 tipos y mantener los 3 valores existentes; verificar render de los posts mock.  |
| `app/page.tsx` es Server Component y el diálogo requiere estado cliente       | Extraer contenedor cliente (`feed-page-content`) y mantener la página como entrada de ruta que delega datos iniciales. |
| Audiencia combinada ambigua para muchos niños                                 | Regla explícita: 1 nombre, 2 nombres, o conteo (`N niños`) para 3+.                                                    |
| La imagen local no sobrevive recarga y puede ser grande                       | Aceptado por ser mock en memoria; limitar a 1 imagen y usar solo preview local en sesión.                              |

## Qué **no** entra en este spec

- Edición de publicaciones (“Editar”).
- Persistencia, API, base de datos, autenticación o upload real.
- Múltiples imágenes por publicación.
- Comentarios, likes reales o detalle conectado al post creado.
- Filtro/agrupación del feed por tipo o destinatario.

Cada una de esas piezas, si aterriza, va en su propio spec.
