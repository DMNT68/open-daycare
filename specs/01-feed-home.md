# SPEC 01 — Feed home (Sala Soles)

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-09
> **Objetivo:** Implementar la pantalla de feed (`references/pantallas/feed.dc.html`) como home `/` de Open Daycare, con estilo visual cercano a la referencia usando Tailwind v4 y datos mock hardcodeados.

## Alcance

**Entra:**

- Ruta `/` (`app/page.tsx`) renderizando el feed de la referencia: sidebar, cabecera ("Buenas, Caro" / Sala Soles / fecha), compositor "Compartí un momento…", separador "PUBLICADO HOY" y los 3 posts (logro Mateo, actividad Mateo con placeholder de foto, anuncio general).
- Sidebar de escritorio fija (ancho ~248px) con marca OpenDaycare, CTA "Nueva publicación", navegación (Feed activo, Niños, Avisos, Mi cuenta) y bloque de usuario con acción "Cerrar sesión".
- Comportamiento móvil (`< md`, recomendado por 2a): la sidebar se oculta y aparece una barra superior con botón hamburguesa + logo; al abrir, la sidebar se muestra como drawer overlay con fondo semitransparente y se cierra al tocar fuera o al navegar a un ítem. En `>= md` la sidebar queda fija como en la referencia.
- Datos mock tipados y hardcodeados en `app/lib/feed-data.ts` (usuario, sala, fecha, posts, contadores, tipo de post).
- Fuentes Fredoka y Nunito cargadas con `next/font/google` en `app/layout.tsx` (reemplaza Geist). `lang="es"` y metadata actualizada a Open Daycare.
- Tokens/base de tema en `app/globals.css` alineados a la paleta de la referencia (fondo cálido, texto, fuentes) usando Tailwind v4 `@theme inline`.
- Rutas placeholder mínimas (misma base de layout) para los links presentes en el feed: `/crear-publicacion`, `/children`, `/announcements`, `/my-account`, `/detalle-publicacion`, `/foto`, `/login`.
- El bloque de foto del post de actividad se mantiene como placeholder visual (borde punteado + ícono + texto "Foto · pintando con témperas"), sin asset de imagen real.

**Fuera de alcance (para futuros specs):**

- Autenticación, sesión real, protección de rutas y cierre de sesión real.
- Base de datos, API, persistencia o carga dinámica de posts.
- Crear/editar publicación, detalle real, vista de foto real, perfiles, avisos reales, cuenta real (solo placeholders de navegación).
- Interacciones con estado persistente (likes/comentarios reales, conteos dinámicos).
- Diseño móvil nuevo más allá del drawer descrito (no hay referencia móvil).
- Pixel-perfect exacto: se usan clases Tailwind con valores cercanos/escala por defecto donde aplique (decisión 1b).

## Modelo de datos

Esta feature no introduce persistencia. Define solo tipos/datos mock en memoria para renderizar el feed.

```ts
// app/lib/feed-data.ts
export type PostKind = 'achievement' | 'activity' | 'announcement';

export type FeedPost = {
	id: string;
	kind: PostKind;
	authorName: string; // "Mateo" | "Anuncio general"
	authorInitial?: string; // "M" (ausente si es anuncio con ícono)
	authorColor: string; // token/clase de avatar
	timeLabel: string; // "14:20"
	publishedBy: string; // "publicado por vos"
	audienceLabel: string; // "Para: familia de Mateo" | "Para: toda la sala"
	body: string;
	hasPhotoPlaceholder?: boolean;
	photoLabel?: string; // "Foto · pintando con témperas"
	likes: number;
	comments: number;
};

export type FeedData = {
	roomName: string; // "Sala Soles"
	greeting: string; // "Buenas, Caro"
	dateLabel: string; // "martes 17 jun"
	childrenCount: number; // 12
	currentUser: { name: string; role: string; initial: string };
	posts: FeedPost[];
};
```

Convenciones:

- Contenido en español, hardcodeado para coincidir con la referencia.
- Los íconos se implementan como SVG inline (componentes pequeños) para no agregar librería de íconos.
- Los colores de marca se mantienen como valores explícitos de Tailwind (arbitrary values) cuando la escala por defecto no tiene equivalente cercano.
- Código en inglés: nombres de archivos, componentes, funciones, variables, tipos y props claros y descriptivos. El copy visible de UI va en español según la referencia.

## Plan de implementación

1. **Base de tema y fuentes.** Actualizar `app/layout.tsx` para cargar `Fredoka` y `Nunito` con `next/font/google`, exponer sus variables CSS, fijar `lang="es"` y metadata de Open Daycare. Actualizar `app/globals.css` para definir fondo/texto/fuentes base coherentes con la referencia (paleta cálida). Verificación: `pnpm dev` levanta y la home muestra las fuentes correctas.
2. **Datos mock.** Crear `app/lib/feed-data.ts` con los tipos y la constante `feedData` con el contenido exacto de la referencia (3 posts, contadores, usuario, sala, fecha). Verificación: import sin errores de TypeScript.
3. **Shell de navegación (desktop + drawer móvil).** Crear `app/components/sidebar.tsx` (markup/estilos de la sidebar) y `app/components/mobile-shell.tsx` (componente cliente con estado `open/close` para drawer `< md`, barra superior con hamburguesa/logo, overlay). Verificación: en desktop se ve sidebar fija; en ancho móvil aparece hamburguesa y abre/cierra drawer.
4. **UI del feed.** Crear `app/components/feed-post-card.tsx` y componer `app/page.tsx` con cabecera, compositor, separador y lista de posts usando `feedData`. Reproducir la estructura visual de la referencia con Tailwind (valores cercanos, colores de marca explícitos). Verificación: `/` muestra los 3 posts con badges, placeholder de foto, likes/comentarios y links.
5. **Rutas placeholder.** Crear `app/crear-publicacion/page.tsx`, `app/children/page.tsx`, `app/announcements/page.tsx`, `app/my-account/page.tsx`, `app/detalle-publicacion/page.tsx`, `app/foto/page.tsx`, `app/login/page.tsx` con placeholder mínimo dentro del mismo shell visual. Verificación: cada link del feed navega a una ruta existente sin 404.
6. **Verificación final.** Ejecutar `pnpm lint` y `pnpm build`. Revisar visualmente `/` en desktop y en viewport móvil (drawer). Confirmar coincidencia visual cercana con `references/pantallas/feed.dc.html` (layout, paleta, tipografía, jerarquía).

## Criterios de aceptación

- [x] `pnpm lint` y `pnpm build` pasan sin errores.
- [x] La ruta `/` renderiza el feed con sidebar, cabecera, compositor, separador "PUBLICADO HOY" y 3 posts (logro, actividad, anuncio) con el contenido de la referencia.
- [x] La tipografía visible usa Fredoka (títulos/marca) y Nunito (texto/base), no Geist.
- [x] La paleta y la composición general se ven cercanas a `references/pantallas/feed.dc.html` (fondo cálido, tarjetas claras, badges por tipo, sidebar clara).
- [x] El post de actividad muestra el placeholder de foto con borde punteado y el texto "Foto · pintando con témperas" (sin imagen real).
- [x] En `>= md` la sidebar es fija y el contenido principal es scrolleable como en la referencia.
- [x] En `< md` la sidebar se reemplaza por una barra superior con hamburguesa; al abrirla se muestra como drawer overlay y se cierra al tocar fuera o al seleccionar un ítem.
- [x] Los links del feed navegan a rutas reales existentes: `/crear-publicacion`, `/children`, `/announcements`, `/my-account`, `/detalle-publicacion`, `/foto`, `/login` (sin 404).
- [x] No hay llamadas a base de datos, API, autenticación ni dependencias nuevas de backend.
- [x] El código usa nombres en inglés, claros y descriptivos para componentes, funciones, variables y tipos.

## Decisiones

- **Sí:** Tailwind v4 para implementar estilos. Mantiene consistencia con el proyecto.
- **Sí (con tradeoff):** valores visuales "cercanos" usando escala Tailwind por defecto donde aplique y valores arbitrarios para colores de marca/sombras puntuales (decisión del usuario: 1b). Se prioriza velocidad/consistencia sobre pixel-perfect.
- **No:** reproducir inline styles literales de la referencia. Se descartó por mantenibilidad (1b/3).
- **Sí:** Fredoka + Nunito vía `next/font/google` en `app/layout.tsx`, reemplazando Geist.
- **Sí:** datos mock separados en `app/lib/feed-data.ts` con tipos, para facilitar reemplazo por DB.
- **Sí:** rutas placeholder para todos los destinos enlazados desde el feed (lista confirmada).
- **Sí:** drawer móvil en `< md` con topbar + hamburguesa + overlay (2a).
- **No:** autenticación, DB, interacciones reales, imagen real en el post. Diferidos.
- **Sí:** código en inglés (nombres claros/descriptivos); copy UI en español según referencia.
- **Nota:** definición rápida en puntos clave por respuestas cortas del usuario; el tradeoff de fidelidad visual (1b vs "idéntica") queda registrado explícitamente.

## Riesgos

| Riesgo                                                                        | Mitigación                                                                                                                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| "Cercano" con Tailwind puede diferir de la referencia en spacing/radio/sombra | Usar valores arbitrarios de Tailwind para colores y sombras de marca; validar visualmente contra `references/pantallas/feed.dc.html` en desktop. |
| `cacheComponents: true` en Next 16 puede imponer restricciones de renderizado | Mantener la página estática (datos hardcodeados) y aislar la interactividad del drawer en un componente cliente pequeño (`"use client"`).        |
| Reemplazo de Geist por Fredoka/Nunito afecta toda la app                      | Aceptado: las referencias del producto usan esa identidad; se documenta en la decisión.                                                          |

## Qué **no** entra en este spec

- Autenticación / login real / cierre de sesión real.
- Base de datos, API o persistencia.
- Implementación real de las pantallas enlazadas (solo placeholders).
- Likes, comentarios, edición, creación o carga de fotos reales.
- Versión móvil diseñada a medida (solo drawer básico).

Cada una de esas piezas, si aterriza, va en su propio spec.
