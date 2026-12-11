import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { dist, page } from './helpers.mjs';
import { portTime, PORT_ZONE } from '../src/scripts/port-clock.ts';
import { craneCycle, spreaderLength } from '../src/scripts/crane-plan.ts';

const css = () =>
  readdirSync(join(dist, '_astro'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(dist, '_astro', f), 'utf8'))
    .join('\n');

test('reloj del puerto: hora de Manzanillo en 24 h', () => {
  assert.equal(PORT_ZONE, 'America/Mexico_City');
  // 20:32 UTC = 14:32 en Manzanillo (UTC−6, sin horario de verano)
  const at = new Date('2026-12-10T20:32:00Z');
  assert.equal(portTime(at, 'es'), '14:32');
  assert.equal(portTime(at, 'en'), '14:32');
});

test('manifiesto: lista de datos con estado, hora local y respaldo sin JS', () => {
  for (const [path, label] of [['', 'Hora local'], ['en', 'Local time']]) {
    const html = page(path);
    const m = html.match(/<dl class="manifest"[\s\S]*?<\/dl>/);
    assert.ok(m, `falta <dl class="manifest"> en /${path}`);
    assert.equal(m[0].match(/<dt\b/g)?.length, 4, 'cuatro datos');
    assert.doesNotMatch(m[0], /Adolfo Angel/, 'el nombre no se repite en la franja');
    assert.match(m[0], new RegExp(label));
    assert.match(m[0], /<time[^>]*data-port-clock[\s\S]*?UTC−6[\s\S]*?<\/time>/);
  }
});

test('títulos con Barlow Condensed, sin esténcil', () => {
  const html = page();
  assert.doesNotMatch(html, /Big Shoulders/);
  assert.match(css() + html, /Barlow Condensed/);
});

test('grúa: ciclo que lleva cada tope al muelle y lo regresa', () => {
  const items = [
    { id: 'zontec', bay: 0, lvl: 0, len: 2.4 },
    { id: 'mathpou', bay: 0, lvl: 1, len: 1.2 },
    { id: 'aatrack', bay: 0, lvl: 2, len: 2.4 },
    { id: 'wibo', bay: 1, lvl: 0, len: 2.4 },
    { id: 'bun-ai-api', bay: 1, lvl: 1, len: 1.2 },
    { id: 'jamxora', bay: 2, lvl: 0, len: 1.2 },
    { id: 'dolfterm', bay: 2, lvl: 1, len: 2.4 },
  ];
  const moves = craneCycle(items, 'dolfterm');
  assert.deepEqual(
    moves.map((m) => `${m.id}:${m.to}`),
    ['dolfterm:quay', 'dolfterm:home', 'aatrack:quay', 'aatrack:home', 'bun-ai-api:quay', 'bun-ai-api:home'],
  );
});

test('grúa: con una sola bahía mueve solo el tope', () => {
  const items = [
    { id: 'zontec', bay: 0, lvl: 0, len: 2.4 },
    { id: 'dolfterm', bay: 0, lvl: 1, len: 2.4 },
  ];
  assert.deepEqual(craneCycle(items, 'dolfterm').map((m) => `${m.id}:${m.to}`), ['dolfterm:quay', 'dolfterm:home']);
});

test('grúa: el spreader se ajusta al largo del contenedor', () => {
  assert.ok(spreaderLength(2.4) > spreaderLength(1.2));
  assert.ok(spreaderLength(1.2) < 1.2 && spreaderLength(2.4) < 2.4);
});
