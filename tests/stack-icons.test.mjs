import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stack } from '../src/data/stack.ts';
import { TOOL_ICONS } from '../src/data/stack-icons.ts';

test('cada herramienta del stack tiene ícono de marca o monograma', () => {
  for (const g of stack) for (const item of g.items) assert.ok(TOOL_ICONS[item], `sin ícono: ${item}`);
});

test('los íconos del stack salen en línea, sólidos y decorativos', () => {
  for (const path of ['index.html', 'en/index.html']) {
    const html = readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
    const sec = html.match(/<section id="stack"[\s\S]*?<\/section>/)[0];
    const total = stack.reduce((n, g) => n + g.items.length, 0);
    assert.equal(sec.match(/<li class="tool"/g)?.length, total, 'una tecla por herramienta');
    const brands = Object.values(TOOL_ICONS).filter((i) => 'path' in i).length;
    assert.equal(sec.match(/<svg viewBox="0 0 24 24"/g)?.length, brands, 'un SVG por ícono de marca');
    assert.doesNotMatch(sec, /stroke=/, 'nada de íconos de contorno');
    assert.equal(sec.match(/class="key"[^>]*aria-hidden="true"/g)?.length, total, 'el nombre va en texto; el ícono es decorativo');
  }
});
