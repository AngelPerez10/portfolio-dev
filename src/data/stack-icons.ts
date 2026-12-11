/**
 * Íconos sólidos de las herramientas del stack (Simple Icons, licencia CC0), resueltos al compilar:
 * el SVG va en línea, sin peticiones extra ni JavaScript. Lo que no tiene marca lleva un monograma.
 */
import {
  siAstro,
  siBun,
  siCloudinary,
  siDjango,
  siExpo,
  siGit,
  siGithub,
  siJavascript,
  siJsonwebtokens,
  siMysql,
  siOllama,
  siPostgresql,
  siPython,
  siReact,
  siRender,
  siRust,
  siSqlite,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
} from 'simple-icons';

export type ToolIcon = { path: string; title: string } | { mono: string };

const brand = (i: { path: string; title: string }): ToolIcon => ({ path: i.path, title: i.title });

export const TOOL_ICONS: Record<string, ToolIcon> = {
  Rust: brand(siRust),
  TypeScript: brand(siTypescript),
  JavaScript: brand(siJavascript),
  Python: brand(siPython),
  Django: brand(siDjango),
  'Django REST Framework': { mono: 'DRF' },
  axum: { mono: 'AX' },
  Bun: brand(siBun),
  'APIs REST': { mono: 'API' },
  SSE: { mono: 'SSE' },
  JWT: brand(siJsonwebtokens),
  React: brand(siReact),
  Vite: brand(siVite),
  Astro: brand(siAstro),
  TailwindCSS: brand(siTailwindcss),
  'Expo / React Native': brand(siExpo),
  PostgreSQL: brand(siPostgresql),
  MySQL: brand(siMysql),
  SQLite: brand(siSqlite),
  Ollama: brand(siOllama),
  Vercel: brand(siVercel),
  Render: brand(siRender),
  Cloudinary: brand(siCloudinary),
  Git: brand(siGit),
  GitHub: brand(siGithub),
};
