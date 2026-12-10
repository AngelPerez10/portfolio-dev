# Portafolio "Plano de estiba" — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reconstruir el portafolio de Adolfo Angel desde cero en Astro 7 + pnpm con la dirección visual "Plano de estiba", bilingüe ES/EN.

**Architecture:** Sitio estático Astro de una página por idioma (`/` español, `/en/` inglés). El contenido vive en módulos de datos tipados bilingües (`src/data/`), la interfaz en componentes `.astro` por sección con estilos con alcance y tokens globales en CSS, y la escena 3D en un único módulo cliente que se importa de forma diferida y tiene respaldo SVG. Sin Tailwind ni frameworks de UI.

**Tech Stack:** Astro 7.5 (Fonts API, i18n routing), TypeScript, Three.js 0.187, pnpm 12, Node ≥ 22.12, pruebas con `node --test` sobre `dist/`.

**Spec:** `.impeccable/surfaces/src-pages-index-astro.md` (contrato de dirección), `PRODUCT.md`, `.impeccable/mocks/personal-portfolio/content.md` (contenido verificado) y la maqueta aprobada `.impeccable/mocks/personal-portfolio/b-estiba/index.html` (+ `desktop-full.png`, `mobile-full.png`). La maqueta es la referencia visual: el build la iguala sección por sección; donde el contrato la corrige (pila 3D visible en el primer pantallazo móvil), gana el contrato.

## Global Constraints

- Solo pnpm: `packageManager: "pnpm@12.23.0"`, `engines.node: ">=22.12"`; sin `package-lock.json`; `pnpm-lock.yaml` versionado (quitar su línea de `.gitignore`).
- Versiones: `astro@^7.5.0`, `three@^0.187.0`, `@types/three@^0.187.0`, `@astrojs/check@^0.9.12`, `typescript@^5` (usar la mayor 5.x que acepte `@astrojs/check`; si `@astrojs/check` acepta 7, usar 7).
- Fuentes autoalojadas con la Fonts API (`fontProviders.google()`): Big Shoulders Stencil (700, 900) `--font-stencil`; Big Shoulders (600, 800) `--font-display`; Barlow (400, 500, 600) `--font-body`; Red Hat Mono (400, 500) `--font-mono`.
- Paleta (tokens en `src/styles/tokens.css`): dársena `#0f4f57`, papel `#f3f1ea`, rojo óxido `#a63a2b` (cliente), ultramar `#1f4ea3` (personal), amarillo seguridad `#f2c230` (empresa propia y acción primaria), verde `#2f7d4a`, acero `#59636e`, casco `#11262b`.
- Contenido: solo `content.md`. Nada inventado. Correo `angeelp7457@gmail.com`. Cero rastros de midudev (`midudev`, `miduga`, `porfolio.dev`, `/components`).
- Mono solo para códigos, fechas y coordenadas. Sin kickers sobre títulos, sin texto con degradado, sin glass decorativo, sin sombras duras sin blur.
- `prefers-reduced-motion`: escena en un fotograma, sin caída de grúa ni órbita. Contenido 100 % visible sin JS y sin WebGL.
- Commits en español, sin ninguna atribución a Claude.

## Review Focus

- Sin WebGL, con Three.js bloqueado o con reduced-motion: el hero muestra el SVG de la pila y todo el texto; nada queda oculto por animación.
- Viewport de 320 px: sin desplazamiento horizontal, sin texto cortado (nombre en esténcil, correo largo, celdas del bay plan).
- `/en/`: ningún texto visible queda en español salvo nombres propios; `<html lang>` y `hreflang` correctos.
- Teclado: cada celda del bay plan y cada contenedor es alcanzable con Tab, se abre con Enter/Espacio y muestra foco visible.
- Sin JS: la navegación es un menú utilizable y los enlaces de contacto, CV y GitHub funcionan.

---

### Task 1: Base del proyecto en Astro 7 + pnpm

**Files:**
- Delete: `src/` completo, `public/midudev.webp`, `public/porfolio.webp`, `public/projects/`, `tailwind.config.mjs`, `node_modules/`, `README.md` (contenido de la plantilla), `package-lock.json` si existe
- Keep: `public/cv.pdf` (mover desde la raíz si solo existe ahí), `public/AngelPerez.png`, `public/me.png`, `public/favicon.svg`, `rendercv.yaml`, `cv.pdf`, `LICENSE.md`
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.node-version` (`24`), `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/pages/index.astro` (temporal), `README.md` nuevo, `tests/build.test.mjs`
- Modify: `.gitignore` (quitar `package-lock.json`/`pnpm-lock.yaml` como ignorados; añadir `package-lock.json` a ignorados para impedirlo)

**Interfaces:**
- Produces: `Base.astro` con props `{ locale: 'es' | 'en'; title: string; description: string }`, que renderiza `<html lang>`, `<Font>` de las cuatro familias, `hreflang` alterno ES/EN y un `<slot />`. Script `pnpm test` = `astro build && node --test tests/`.

- [ ] **Step 1: Escribir la prueba que falla** — `tests/build.test.mjs`: `test('build sin rastros de la plantilla')` lee todos los `.html` de `dist/` y asegura que ninguno contiene `/midudev|miduga|porfolio\.dev/i`; `test('solo pnpm')` asegura que existe `pnpm-lock.yaml` y no existe `package-lock.json`; `test('idiomas')` asegura `dist/index.html` contiene `lang="es"` y `dist/en/index.html` contiene `lang="en"`, y ambos contienen `hreflang="en"` y `hreflang="es"`.
- [ ] **Step 2: Correr y ver que falla** — `pnpm test` (o `node --test tests/` tras construir con el proyecto viejo). Esperado: FAIL.
- [ ] **Step 3: Borrar lo listado e instalar** — `pnpm add astro@^7.5.0 three@^0.187.0 && pnpm add -D @astrojs/check typescript @types/three`; `astro.config.mjs` con `site: 'https://portfolio-dev-angel-perez.vercel.app'`, `i18n: { defaultLocale: 'es', locales: ['es','en'], routing: { prefixDefaultLocale: false } }`, `fonts` con las cuatro familias; `tokens.css` con la paleta y la escala (`--step-*` con `clamp()` rem+vw, máx ≤ 2.5× mín; display máx 6rem); `global.css` con superficies del navegador (`::selection`, `caret-color`, `accent-color`, `scrollbar-color`, `:focus-visible`, `text-underline-offset`, `tabular-nums` en `time`). Página temporal en `/` y `/en/` usando `Base`.
- [ ] **Step 4: Correr y ver que pasa** — `pnpm test` y `pnpm astro check`. Esperado: PASS, 0 errores.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "chore: reconstruir la base del portafolio con Astro 7 y pnpm"`

### Task 2: Contenido bilingüe tipado

**Files:**
- Create: `src/data/types.ts`, `src/data/profile.ts`, `src/data/experience.ts`, `src/data/projects.ts`, `src/data/stack.ts`, `src/data/services.ts`, `src/i18n/ui.ts`, `tests/content.test.mjs`

**Interfaces:**
- Produces: `type Locale = 'es' | 'en'`; `type L10n = Record<Locale, string>`; `profile: { name; shortName; role: L10n; location; status: L10n; pitch: L10n; email; linkedin; github; cv: '/cv.pdf' }`; `experience: { company; role: L10n; start: string; end: string | null; points: L10n[] ; kind: 'job' | 'education' }[]` (más reciente primero); `projects: { id; name; code: string; kind: 'personal' | 'client' | 'own-company'; size: 40 | 20; bay: [bay: number, row: number, tier: number]; summary: L10n; stack: string[]; repo?: string; site?: string }[]`; `stack: { group: L10n; items: string[] }[]`; `services: { title: L10n; body: L10n; color: 'oxide' | 'ultramarine' | 'safety' | 'green' }[]`; `ui: Record<Locale, Record<UiKey, string>>` y `t(locale: Locale, key: UiKey): string`.

- [ ] **Step 1: Escribir la prueba que falla** — `tests/content.test.mjs` importa directamente `../src/data/*.ts` y `../src/i18n/ui.ts` (Node 26 elimina los tipos de forma nativa; los módulos de datos usan solo sintaxis de tipos borrable y `import type`, sin `enum` ni alias `@/`). Asserts: `Object.keys(ui.es)` igual a `Object.keys(ui.en)`; todo `L10n` tiene `es` y `en` no vacíos; `projects` incluye exactamente `DolfTerm, AATrack, MathPou, bun-ai-api, Jamxora Technologies, zontec, wibo`; solo `MathPou` y `bun-ai-api` tienen `repo`; `zontec` y `wibo` tienen `kind: 'client'` y ningún `repo` ni `site`; Jamxora tiene `site: 'https://jamxora-technologies.vercel.app/'`; no hay dos proyectos en la misma coordenada `bay`.
- [ ] **Step 2: Correr y ver que falla** — `node --test tests/content.test.mjs`. Esperado: FAIL (módulos inexistentes).
- [ ] **Step 3: Escribir los datos** copiando los textos de `content.md` y la maqueta (códigos de contenedor de la maqueta, p. ej. DolfTerm `AAPU 260101 4`). Textos EN completos para todo lo visible.
- [ ] **Step 4: Correr y ver que pasa.** Esperado: PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar el contenido bilingüe del portafolio"`

### Task 3: Armazón: manifiesto, navegación, idioma y pie

**Files:**
- Create: `src/components/ManifestStrip.astro`, `src/components/SiteNav.astro`, `src/components/LangSwitch.astro`, `src/components/SiteFooter.astro`, `src/scripts/nav.ts`, `src/pages/en/index.astro`
- Modify: `src/pages/index.astro`, `tests/build.test.mjs`

**Interfaces:**
- Consumes: `Base`, `t()`, `profile`.
- Produces: secciones con ids fijos `inicio, proyectos, experiencia, stack, servicios, sobre-mi, contacto` (EN: los mismos ids) y `tabindex="-1"`; componente `<SiteNav locale>`.

- [ ] **Step 1: Prueba que falla** — en `build.test.mjs`: `test('navegación')` asegura que ambas páginas tienen un solo `<nav`, enlaces `href="#proyectos"` … `#contacto`, el botón de menú con `popovertarget`, y que el selector de idioma enlaza `/en/` desde ES y `/` desde EN.
- [ ] **Step 2: Ver que falla.**
- [ ] **Step 3: Implementar** siguiendo la maqueta (franja de manifiesto, barra en papel con regla de bahías, sello "Menú" en móvil). Navegación según la guía `navbar` (un `<nav>`, `popover="auto"` en estrecho, `is-wide` medido por script con `ResizeObserver`); scrollspy con `scroll-target-group: auto` + `:target-current` y respaldo IntersectionObserver con `aria-current`. La regla de bahías avanza con `animation-timeline: scroll()` dentro de `@supports` y `prefers-reduced-motion: no-preference`.
- [ ] **Step 4: Ver que pasa** (`pnpm test`).
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar la navegación, el selector de idioma y el pie"`

### Task 4: Hero y pila 3D de contenedores

**Files:**
- Create: `src/components/Hero.astro`, `src/components/StackFallback.astro` (SVG), `src/scripts/cargo-scene.ts`
- Modify: `tests/build.test.mjs`

**Interfaces:**
- Consumes: `projects`, `profile`, `t()`.
- Produces: `mountCargoScene(host: HTMLElement, projects: ProjectPin[], opts: { reduced: boolean; onSelect(id: string): void }): () => void` (devuelve `dispose`). `ProjectPin = { id; name; code; kind; stack: string[] }` serializado en `data-projects` del host.

- [ ] **Step 1: Prueba que falla** — `test('hero')`: el HTML de `/` contiene `href="mailto:angeelp7457@gmail.com"` dentro de `#inicio`, el `<svg` del respaldo con `role="img"` y `aria-label`, y un `<script type="module"` cuyo bundle no está en el `<head>` como bloqueante.
- [ ] **Step 2: Ver que falla.**
- [ ] **Step 3: Implementar.** Composición de la maqueta. `cargo-scene.ts` porta la escena de la maqueta (contenedores con `CanvasTexture` de corrugado y esténcil, grúa, luz cálida + hemisférica, sombras 1024) con estos cambios: `import('three')` dinámico disparado por `requestIdleCallback` tras `load`; el SVG se ve hasta que la escena dibujó su primer fotograma (no esperar el final de la animación); pausa con `contentvisibilityautostatechange` (respaldo IntersectionObserver) y con `document.hidden`; DPR `min(devicePixelRatio, 2)`, 1.5 y sin sombras dinámicas bajo 768 px; reduced-motion = un fotograma; hover/toque eleva el contenedor y llama `onSelect`, que abre la ficha del proyecto (Task 5). Móvil: la bahía compacta se ve en el primer pantallazo bajo el nombre (corrección del contrato a la maqueta).
- [ ] **Step 4: Ver que pasa** (`pnpm test`, `pnpm astro check`).
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar el hero con la pila 3D de contenedores"`

### Task 5: Proyectos (bay plan) y experiencia (manifiesto)

**Files:**
- Create: `src/components/BayPlan.astro`, `src/components/CargoSheet.astro`, `src/components/Manifest.astro`, `src/scripts/bay-plan.ts`
- Modify: `tests/build.test.mjs`

**Interfaces:**
- Consumes: `projects`, `experience`, `t()`; `onSelect` de Task 4 llama `openSheet(id: string): void` exportada por `bay-plan.ts`.

- [ ] **Step 1: Prueba que falla** — `test('carga y manifiesto')`: `#proyectos` contiene 7 `button` de celda con `aria-controls` hacia la ficha; sin JS la ficha de cada proyecto existe en el HTML (lista accesible, no solo dentro de un diálogo); los enlaces `github.com/AngelPerez10/MathPou` y `.../bun-ai-api` aparecen y ningún otro repo; `#experiencia` contiene `Grupo Intrax GPS` antes que `ATR Servicios Logísticos` antes que `Grupo Integra Comunicaciones`, y fechas en `<time datetime>`.
- [ ] **Step 2: Ver que falla.**
- [ ] **Step 3: Implementar** como la maqueta: retícula bahía/fila/nivel con celdas de 40' y 20', ficha de carga lateral en escritorio y hoja inferior en móvil (`<dialog>` no modal o panel en flujo), manifiesto en tabla con números tabulares en escritorio y lista de documentos en móvil; universidad como "astillero de origen".
- [ ] **Step 4: Ver que pasa.**
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar el plano de estiba de proyectos y el manifiesto de experiencia"`

### Task 6: Stack, servicios, sobre mí y contacto

**Files:**
- Create: `src/components/CargoClasses.astro`, `src/components/Services.astro`, `src/components/About.astro`, `src/components/BillOfLading.astro`, `src/scripts/contact.ts`
- Modify: `tests/build.test.mjs`

**Interfaces:**
- Consumes: `stack`, `services`, `profile`, `t()`.

- [ ] **Step 1: Prueba que falla** — `test('cierre')`: `#contacto` contiene un `<form>` con `<label>` para nombre, correo y mensaje, `autocomplete="name"` y `autocomplete="email"`, regiones `role="status"` para éxito y error; enlaces a LinkedIn, GitHub y `/cv.pdf` con `download`; `#sobre-mi` enlaza `https://jamxora-technologies.vercel.app/` y usa `public/AngelPerez.png` (o `me.png`) con `alt` del nombre real.
- [ ] **Step 2: Ver que falla.**
- [ ] **Step 3: Implementar** como la maqueta, con la foto real en lugar del recuadro "foto". El formulario valida con la API nativa y, al enviar, abre `mailto:` con asunto y cuerpo armados; muestra el estado de éxito ("Se abrió tu cliente de correo") y el de error si el correo no es válido. Sin conmutador "demo".
- [ ] **Step 4: Ver que pasa.**
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar stack, servicios, sobre mí y contacto"`

### Task 7: SEO, rendimiento y verificación final

**Files:**
- Modify: `src/layouts/Base.astro`, `tests/build.test.mjs`
- Create: `public/robots.txt`, `public/og.png` (captura del primer viewport, con su origen anotado)

- [ ] **Step 1: Prueba que falla** — `test('seo')`: cada página tiene `<title>` y `<meta name="description">` en su idioma, `og:image`, `link rel="canonical"`, y JSON-LD `Person` con `name`, `jobTitle`, `email`, `sameAs` (LinkedIn, GitHub).
- [ ] **Step 2: Ver que falla.**
- [ ] **Step 3: Implementar** los metadatos.
- [ ] **Step 4: Verificación completa** — `pnpm test`, `pnpm astro check` (0 errores), `pnpm build` y `pnpm preview`; `impeccable first-viewport http://localhost:4321/ --thesis "#inicio" --action "#inicio a[href^='mailto:']" --capture .impeccable/review` y también en `/en/`; revisar 1440, 1024, 768, 390 y 320 px sin desbordes; `impeccable detect --json` sobre `src/`. Luego la revisión final de Impeccable (finish reviewer) y `DESIGN.md` (documenter).
- [ ] **Step 5: Commit** — `git commit -m "feat: agregar metadatos SEO y verificar el portafolio"`
