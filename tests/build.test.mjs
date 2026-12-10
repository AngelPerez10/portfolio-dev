import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, page, allHtml } from './helpers.mjs';

test('build sin rastros de la plantilla', () => {
  const files = allHtml();
  assert.ok(files.length >= 2, 'se esperaban al menos dos páginas');
  for (const f of files) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /midudev|miduga|porfolio\.dev/i, f);
  }
});

test('solo pnpm', () => {
  assert.ok(existsSync(join(root, 'pnpm-lock.yaml')), 'falta pnpm-lock.yaml');
  assert.ok(!existsSync(join(root, 'package-lock.json')), 'sobra package-lock.json');
});

test('idiomas', () => {
  const es = page();
  const en = page('en');
  assert.match(es, /<html[^>]*lang="es"/);
  assert.match(en, /<html[^>]*lang="en"/);
  for (const html of [es, en]) {
    assert.match(html, /hreflang="es"/);
    assert.match(html, /hreflang="en"/);
  }
});
