import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMailto } from '../src/scripts/contact.ts';

test('buildMailto arma asunto y cuerpo codificados', () => {
  const url = buildMailto('angeelp7457@gmail.com', 'Contacto & más', ' Ana ', 'ana@x.com', 'Hola?\n¿Trabajo remoto?');
  assert.ok(url.startsWith('mailto:angeelp7457@gmail.com?subject='));
  const q = new URLSearchParams(url.split('?')[1]);
  assert.equal(q.get('subject'), 'Contacto & más');
  assert.equal(q.get('body'), 'Hola?\n¿Trabajo remoto?\n\n— Ana <ana@x.com>');
});
