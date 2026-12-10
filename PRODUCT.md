# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primario:** reclutadores y líderes técnicos que evalúan a un candidato para un puesto **Full-Stack remoto**, tanto en México/Latinoamérica como en EE. UU./Europa. Llegan desde el CV, LinkedIn o GitHub, revisan en pocos minutos (a menudo desde el móvil) y deciden si escriben o no.
- **Secundario:** posibles clientes de Jamxora Technologies que llegan por el nombre de Adolfo.

## Product Purpose

Portafolio personal de **Adolfo Angel Pérez Salado**, Ingeniero de Software Full-Stack. Existe para que quien lo visite vea proyectos reales y **lo contacte** para una entrevista. Éxito = correos y mensajes de LinkedIn de vacantes remotas full-stack.

## Positioning

Ingeniero full-stack que entrega sistemas empresariales en producción (facturación, nómina, logística, órdenes de servicio, IA local) y que además construye software de bajo nivel en Rust (un terminal nativo para Windows, backends con axum). Fundador de Jamxora Technologies. Combina producto de negocio real con profundidad técnica.

## Operating Context

- Se publica como sitio estático en Vercel (URL actual `portfolio-dev-eight-gray.vercel.app`; el CV cita `portfolio-dev-angel-perez.vercel.app`).
- Se comparte junto al CV (`cv.pdf`, generado con RenderCV desde `rendercv.yaml`) y el perfil de GitHub `AngelPerez10`.
- Bilingüe: **español e inglés**, con selector de idioma.

## Capabilities and Constraints

- Stack existente: **Astro** + Tailwind, gestionado con **pnpm** (npm prohibido por decisión del usuario). Se reconstruye desde cero en el mismo repo con las versiones actuales.
- Contenido (experiencia, proyectos, stack) en archivos de datos separados del diseño.
- Contacto: correo `angeelp7457@gmail.com` y LinkedIn `linkedin.com/in/adolfo-angel-perez-salado-b83b99234`. Un formulario solo si el hosting estático lo soporta sin backend propio (pendiente de decidir).
- Proyectos de empresa (**zontec**, **wibo**): se muestran como "proyecto para cliente", sin enlace al código ni datos reales.
- Sin rastro de la plantilla de midudev (correo, créditos, imágenes, página `/components`).

## Brand Commitments

- Nombre: Adolfo Angel Pérez Salado ("Adolfo Angel"). De Manzanillo, Colima, México.
- Título: Ingeniero de Software Full-Stack. Estado: disponible para trabajar, **remoto**.
- Foto: `public/AngelPerez.png`, `public/me.png`.

## Evidence on Hand

Verificado en `rendercv.yaml` y en los repos:

- **Experiencia**
  - Grupo Intrax GPS — Ingeniero de Software — Ene 2026 – Actualidad: plataforma interna (facturación, nómina, inventario, órdenes de servicio, herramientas, gastos), reportes PDF, horas extra por cliente.
  - ATR Servicios Logísticos — Desarrollador Full-Stack — Ago 2025 – Dic 2025: sistema de transporte (viajes, facturación, nómina, taller, diésel); React + TS + Tailwind, Django REST, JWT, Cloudinary.
  - Grupo Integra Comunicaciones — Desarrollador Backend — Ene 2025 – Jun 2025: órdenes de servicio, firmas digitales, evidencia fotográfica, Cloudinary, Render.
- **Educación:** Ingeniería de Software, Universidad de Colima, Ago 2021 – Ago 2025.
- **Proyectos personales:** DolfTerm (terminal nativo Windows 11 en Rust para agentes de programación, analítica local), AATrack (inventario de vehículos y compras/reparaciones; Rust/axum + React/Vite/TS + PostgreSQL), MathPou (tesis: simulador de series de Fourier; Django + React, público), bun-ai-api (API de chat SSE con Bun + TS, Ollama local; público).
- **Empresa propia:** Jamxora Technologies (landing en Astro + pnpm, Vercel).
- **Proyectos para clientes:** zontec (Django + React + app móvil + asistente IA local con Ollama/qwen), wibo (backend Rust + frontend web).
- **Stack verificado:** Python, Django, DRF, Rust, axum, TypeScript, JavaScript, React, Vite, Astro, Bun, Tailwind, PostgreSQL, MySQL, SQLite, Cloudinary, Render, Vercel, Git, JWT, Ollama.
- **Ausencias que no se deben inventar:** no hay capturas de ningún proyecto, ni demos en línea confirmadas, ni testimonios, ni métricas de uso, ni logros cuantificados. "+2 años de experiencia" es lo que el usuario declara.

## Product Principles

1. Cada afirmación es verificable: nada de cifras, clientes o logros inventados.
2. El camino a "contactar" está a un clic desde cualquier punto.
3. El trabajo real lidera; la persona del diseño no tapa el contenido.
4. Rápido en un móvil promedio: lo visual nunca retrasa leer experiencia y proyectos.
5. Igual de cuidado en español e inglés.

## Accessibility & Inclusion

WCAG 2.2 AA; respetar `prefers-reduced-motion`; todo el contenido accesible sin 3D ni JavaScript.
