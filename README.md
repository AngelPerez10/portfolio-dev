# Portafolio de Adolfo Angel

Portafolio personal de Adolfo Angel Pérez Salado, Ingeniero de Software Full-Stack. Sitio estático en Astro, en español (`/`) e inglés (`/en/`).

## Requisitos

- Node 22.12 o superior (`.node-version` = 24)
- pnpm 12 (npm no se usa en este proyecto)

## Comandos

```sh
pnpm install     # instala dependencias
pnpm dev         # servidor de desarrollo en http://localhost:4321
pnpm check       # revisión de tipos de Astro
pnpm test        # construye el sitio y corre las pruebas de tests/
pnpm build       # genera dist/
```

## Dónde se edita cada cosa

- Contenido (experiencia, proyectos, stack, servicios, textos ES/EN): `src/data/` y `src/i18n/ui.ts`
- Secciones: `src/components/`
- Tokens de diseño: `src/styles/tokens.css`
- CV: `public/cv.pdf` (se genera desde `rendercv.yaml`)

## Imágenes

- `public/og.png`: captura 1200×630 del primer viewport de `/` (impeccable shot sobre `pnpm preview`). Regenerarla si cambia el hero.
- `src/assets/AngelPerez.png`: retrato que el sitio sirve optimizado; `public/AngelPerez.png` es la imagen del JSON-LD.
