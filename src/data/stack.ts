import type { StackGroup } from './types.ts';

export const stack: StackGroup[] = [
  { group: { es: 'Lenguajes', en: 'Languages' }, items: ['Rust', 'TypeScript', 'JavaScript', 'Python'] },
  { group: { es: 'Backend', en: 'Backend' }, items: ['Django', 'Django REST Framework', 'axum', 'Bun', 'APIs REST', 'SSE', 'JWT'] },
  { group: { es: 'Frontend', en: 'Frontend' }, items: ['React', 'Vite', 'Astro', 'TailwindCSS'] },
  { group: { es: 'Móvil', en: 'Mobile' }, items: ['Expo / React Native'] },
  { group: { es: 'Datos', en: 'Data' }, items: ['PostgreSQL', 'MySQL', 'SQLite'] },
  { group: { es: 'IA', en: 'AI' }, items: ['Ollama'] },
  { group: { es: 'Infra', en: 'Infra' }, items: ['Vercel', 'Render', 'Cloudinary', 'Git', 'GitHub'] },
];
