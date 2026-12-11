import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ui } from '../src/i18n/ui.ts';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';
import { projects } from '../src/data/projects.ts';
import { stack } from '../src/data/stack.ts';
import { services } from '../src/data/services.ts';

const isL10n = (v) => v && typeof v === 'object' && 'es' in v && 'en' in v;

function walkL10n(value, path, out = []) {
  if (isL10n(value)) out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => walkL10n(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walkL10n(v, `${path}.${k}`, out);
  return out;
}

test('ui tiene las mismas claves en ES y EN', () => {
  assert.deepEqual(Object.keys(ui.en).sort(), Object.keys(ui.es).sort());
  for (const [k, v] of Object.entries(ui.en)) assert.ok(v.trim(), `ui.en.${k} vacío`);
});

test('todo texto bilingüe tiene ES y EN no vacíos', () => {
  const all = walkL10n({ profile, experience, projects, stack, services }, 'data');
  assert.ok(all.length > 20, 'se esperaban muchos textos bilingües');
  for (const [path, v] of all) {
    assert.ok(v.es.trim(), `${path}.es vacío`);
    assert.ok(v.en.trim(), `${path}.en vacío`);
  }
});

test('proyectos verificados, sin inventar', () => {
  assert.deepEqual(
    projects.map((p) => p.name).sort(),
    ['AATrack', 'DolfTerm', 'Jamxora Technologies', 'MathPou', 'bun-ai-api', 'wibo', 'zontec'].sort(),
  );
  const withRepo = projects.filter((p) => p.repo).map((p) => p.name).sort();
  assert.deepEqual(withRepo, ['MathPou', 'bun-ai-api']);
  for (const name of ['zontec', 'wibo']) {
    const p = projects.find((x) => x.name === name);
    assert.equal(p.kind, 'client');
    assert.equal(p.repo, undefined);
    assert.equal(p.site, undefined);
  }
  const jam = projects.find((p) => p.name === 'Jamxora Technologies');
  assert.equal(jam.kind, 'own-company');
  assert.equal(jam.site, 'https://jamxora-technologies.vercel.app/');
});

test('ninguna celda del plano de estiba se repite', () => {
  const cells = new Set();
  for (const p of projects) {
    for (let c = p.grid.col; c < p.grid.col + p.grid.span; c++) {
      const key = `${c}:${p.grid.row}`;
      assert.ok(!cells.has(key), `celda ${key} ocupada dos veces (${p.name})`);
      cells.add(key);
    }
  }
});

test('plano de estiba: todos de 40′, en las mismas bahías y niveles que la escena 3D', () => {
  const tier = { 4: '82', 3: '84', 2: '86' };
  const bay = { 2: '01', 4: '02', 6: '03' };
  const scene = readFileSync(new URL('../src/scripts/cargo-scene.ts', import.meta.url), 'utf8');
  const wide = scene.match(/LAYOUT_WIDE[^=]*=\s*\[([\s\S]*?)\];/)[1];
  for (const p of projects) {
    assert.equal(p.size, 40, `${p.name} no es de 40′`);
    assert.equal(p.grid.span, 2, `${p.name} no ocupa la bahía completa`);
    assert.equal(p.pos, `${bay[p.grid.col]}-01-${tier[p.grid.row]}`, `${p.name}: posición y celda no coinciden`);
    const m = wide.match(new RegExp(`\\['${p.id}', (\\d), (\\d)\\]`));
    assert.ok(m, `${p.id} no está en la escena 3D`);
    assert.equal(Number(m[1]) * 2 + 2, p.grid.col, `${p.name}: otra bahía que en 3D`);
    assert.equal(4 - Number(m[2]), p.grid.row, `${p.name}: otro nivel que en 3D`);
  }
});

test('experiencia en orden, más reciente primero', () => {
  const jobs = experience.filter((e) => e.kind === 'job').map((e) => e.company);
  assert.deepEqual(jobs, ['Grupo Intrax GPS', 'ATR Servicios Logísticos', 'Grupo Integra Comunicaciones']);
  assert.equal(experience.at(-1).kind, 'education');
});

test('perfil de contacto', () => {
  assert.equal(profile.email, 'angeelp7457@gmail.com');
  assert.equal(profile.cv, '/cv.pdf');
  assert.match(profile.linkedin, /^https:\/\/www\.linkedin\.com\/in\/adolfo-angel-perez-salado-b83b99234/);
  assert.equal(profile.github, 'https://github.com/AngelPerez10');
});
