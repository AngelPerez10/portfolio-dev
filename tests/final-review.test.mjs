import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { dist, page, section } from './helpers.mjs';
import { cameraTarget, cameraRadius, VFOV_HALF_TAN } from '../src/scripts/framing.ts';
import { focusLeftSheets } from '../src/scripts/sheet-focus.ts';

const css = () =>
  readdirSync(join(dist, '_astro'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(dist, '_astro', f), 'utf8'))
    .join('\n');

test('sobre mí: espacio antes del enlace a Jamxora', () => {
  for (const path of ['', 'en']) {
    const about = section(page(path), 'sobre-mi');
    assert.match(about, /class="line"[^>]*>[^<]*\S\s+<a /, `falta el espacio en /${path}`);
  }
});

test('encabezado cabe en 320 px', () => {
  const m = css().match(/@media \(width<=360px\)\{(.*?)\}\}/s);
  assert.ok(m, 'falta el ajuste del encabezado para ≤360px');
  assert.match(m[1], /\.brand[^{]*\{[^}]*min-width:0/);
  assert.match(m[1], /\.brand[^{]*\{[^}]*flex-shrink:1/);
});

test('hero: el nombre no se pega arriba', () => {
  assert.doesNotMatch(css(), /grid-template-rows:auto 1fr/);
});

test('celda elegida conserva el foco visible', () => {
  const c = css();
  const cell = String.raw`\.cell(?:\[data-astro-cid-[\w-]+\])?\[aria-pressed=true\]`;
  assert.doesNotMatch(c, new RegExp(cell + String.raw`\{outline:none\}`));
  assert.match(c, new RegExp(cell + String.raw`:not\(:focus-visible\)\{outline:none\}`));
});

test('bahía compacta: grúa y casco entran en cuadro', () => {
  const t = cameraTarget(true);
  for (const aspect of [1.4, 1.6, 1.8, 2.0]) {
    const half = cameraRadius(aspect, true) * VFOV_HALF_TAN;
    assert.ok(t.y + half >= 8.7, `se corta la grúa con aspecto ${aspect}`);
    assert.ok(t.y - half <= -1.0, `se corta el casco con aspecto ${aspect}`);
  }
});

test('escritorio: la cámara abarca el buque atracado, el muelle y la grúa', () => {
  assert.deepEqual(cameraTarget(false), { x: 0.2, y: 2.8, z: -0.6 });
  assert.equal(cameraRadius(1.6, false), Math.max(16, 7.2 / (VFOV_HALF_TAN * 1.6)));
});

test('hoja móvil: cerrar si el foco sale de las fichas', () => {
  const inside = {};
  const box = { contains: (n) => n === inside };
  assert.equal(focusLeftSheets(box, {}), true);
  assert.equal(focusLeftSheets(box, inside), false);
  assert.equal(focusLeftSheets(box, null), false, 'cambiar de pestaña no cierra la ficha');
});
