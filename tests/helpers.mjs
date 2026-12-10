import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
export const dist = join(root, 'dist');

export function page(path = '') {
  const file = join(dist, path, 'index.html');
  if (!existsSync(file)) throw new Error(`No existe ${file}; corre "pnpm build" primero`);
  return readFileSync(file, 'utf8');
}

export function allHtml(dir = dist) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? allHtml(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );
}

/** Devuelve el HTML de la <section id="..."> hasta el cierre de esa sección. */
export function section(html, id) {
  const start = html.search(new RegExp(`<section[^>]*\\bid="${id}"`));
  if (start < 0) return '';
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
}
