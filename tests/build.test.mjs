import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, dist, page, allHtml, section } from './helpers.mjs';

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

test('navegación', () => {
  const ids = ['proyectos', 'experiencia', 'stack', 'servicios', 'sobre-mi', 'contacto'];
  for (const [path, other] of [['', '/en/'], ['en', '/']]) {
    const html = page(path);
    assert.equal(html.match(/<nav\b/g)?.length, 1, `un solo <nav> en /${path}`);
    for (const id of ids) {
      assert.match(html, new RegExp(`href="#${id}"`), `enlace a #${id} en /${path}`);
      assert.match(html, new RegExp(`<section[^>]*id="${id}"[^>]*tabindex="-1"|<section[^>]*tabindex="-1"[^>]*id="${id}"`), `sección #${id}`);
    }
    assert.match(html, /popovertarget="site-menu"/);
    assert.match(html, new RegExp(`href="${other}"[^>]*hreflang=|hreflang="[a-z]+"[^>]*href="${other}"`), `selector de idioma en /${path}`);
  }
});

test('hero', () => {
  for (const path of ['', 'en']) {
    const html = page(path);
    const hero = section(html, 'inicio');
    assert.ok(hero, `#inicio en /${path}`);
    assert.match(hero, /<h1[^>]*>[\s\S]*Adolfo[\s\S]*Angel[\s\S]*<\/h1>/);
    assert.match(hero, /href="mailto:angeelp7457@gmail\.com"/);
    assert.match(hero, /<svg[^>]*role="img"[^>]*aria-label="[^"]+"/, 'respaldo SVG accesible');
    const host = hero.match(/data-projects="([^"]+)"/);
    assert.ok(host, 'host de la escena con data-projects');
    const pins = JSON.parse(host[1].replaceAll('&quot;', '"').replaceAll('&#34;', '"').replaceAll('&amp;', '&'));
    assert.equal(pins.length, 7);
    for (const p of pins) assert.deepEqual(Object.keys(p).sort(), ['code', 'id', 'kind', 'name', 'stack']);
    const head = html.split('</head>')[0];
    assert.match(html, /<script type="module"/, 'script de módulo');
    assert.doesNotMatch(head, /<script(?![^>]*type="module")(?![^>]*\b(defer|async)\b)[^>]*\ssrc=/, 'sin scripts bloqueantes en <head>');
    assert.doesNotMatch(head, /three/i, 'three no se precarga en <head>');
  }
});

test('carga y manifiesto', () => {
  for (const path of ['', 'en']) {
    const html = page(path);
    const work = section(html, 'proyectos');
    const cells = [...work.matchAll(/<button[^>]*class="cell[^"]*"[^>]*>/g)].map((m) => m[0]);
    assert.equal(cells.length, 7, `7 celdas en /${path}`);
    for (const c of cells) {
      const target = c.match(/aria-controls="([^"]+)"/)?.[1];
      assert.ok(target, 'celda con aria-controls');
      assert.match(work, new RegExp(`<article[^>]*id="${target}"`), `ficha ${target} en el HTML`);
    }
    // Las fichas existen como lista accesible, no solo dentro de un <dialog>
    assert.doesNotMatch(work, /<dialog/);
    const repos = [...work.matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)].map((m) => m[1]).sort();
    assert.deepEqual(repos, ['https://github.com/AngelPerez10/MathPou', 'https://github.com/AngelPerez10/bun-ai-api']);
    assert.match(work, /href="https:\/\/jamxora-technologies\.vercel\.app\/"/);

    const exp = section(html, 'experiencia');
    const a = exp.indexOf('Grupo Intrax GPS');
    const b = exp.indexOf('ATR Servicios Logísticos');
    const c = exp.indexOf('Grupo Integra Comunicaciones');
    assert.ok(a > -1 && a < b && b < c, 'orden de experiencia');
    for (const d of ['2026-01', '2025-08', '2025-12', '2025-01', '2025-06', '2021-08'])
      assert.match(exp, new RegExp(`<time datetime="${d}"`), `fecha ${d}`);
    assert.match(exp, /Universidad de Colima/);
  }
});

test('cierre', () => {
  for (const path of ['', 'en']) {
    const html = page(path);
    const contact = section(html, 'contacto');
    assert.match(contact, /<form[^>]*data-contact-form/, 'formulario');
    for (const id of ['contact-name', 'contact-email', 'contact-message'])
      assert.match(contact, new RegExp(`<label[^>]*for="${id}"`), `label ${id}`);
    assert.match(contact, /autocomplete="name"/);
    assert.match(contact, /autocomplete="email"/);
    assert.match(contact, /role="status"/);
    assert.match(contact, /href="https:\/\/www\.linkedin\.com\/in\/adolfo-angel-perez-salado-b83b99234"/);
    assert.match(contact, /href="https:\/\/github\.com\/AngelPerez10"/);
    assert.match(contact, /href="\/cv\.pdf"[^>]*download|download[^>]*href="\/cv\.pdf"/);
    assert.doesNotMatch(contact, /demo/i, 'sin conmutador demo');

    const about = section(html, 'sobre-mi');
    assert.match(about, /href="https:\/\/jamxora-technologies\.vercel\.app\/"/);
    assert.match(about, /<img[^>]*src="[^"]*AngelPerez[^"]*"[^>]*/);
    assert.match(about, /alt="[^"]*Adolfo Angel Pérez Salado"/);

    assert.equal((section(html, 'stack').match(/class="plate"/g) ?? []).length, 7, 'siete placas de stack');
    assert.equal((section(html, 'servicios').match(/<article/g) ?? []).length, 4, 'cuatro servicios');
  }
});

test('seo', () => {
  const titles = { '': /<title>Adolfo Angel · Ingeniero de Software Full-Stack<\/title>/, en: /<title>Adolfo Angel · Full-Stack Software Engineer<\/title>/ };
  for (const path of ['', 'en']) {
    const html = page(path);
    const head = html.split('</head>')[0];
    assert.match(head, titles[path]);
    assert.match(head, /<meta name="description" content="[^"]{60,}"/);
    assert.match(head, /<meta property="og:image" content="https:\/\/[^"]+\/_astro\/og\.[^"]+\.jpg"/);
    assert.match(head, /<meta property="og:locale" content="(es_MX|en_US)"/);
    assert.match(head, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(head, /<link rel="canonical" href="https:\/\/[^"]+"/);
    const ld = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ld, 'JSON-LD');
    const person = JSON.parse(ld[1]);
    assert.equal(person['@type'], 'Person');
    assert.equal(person.name, 'Adolfo Angel Pérez Salado');
    assert.ok(person.jobTitle);
    assert.equal(person.email, 'mailto:angeelp7457@gmail.com');
    assert.deepEqual(person.sameAs.sort(), ['https://github.com/AngelPerez10', 'https://www.linkedin.com/in/adolfo-angel-perez-salado-b83b99234']);
  }
  assert.ok(existsSync(join(dist, 'robots.txt')), 'robots.txt');
  for (const path of ['index.html', 'en/index.html']) {
    const html = readFileSync(join(dist, path), 'utf8');
    const og = html.match(/property="og:image" content="https?:\/\/[^/]+(\/_astro\/[^"]+\.jpg)"/);
    assert.ok(og && existsSync(join(dist, og[1])), 'og:image optimizada y publicada');
    const preloads = html.match(/rel="preload"[^>]*as="font"/g) ?? [];
    assert.ok(preloads.length > 0 && preloads.length <= 3, `fuentes precargadas: ${preloads.length}`);
  }
  assert.ok(!existsSync(join(dist, 'AngelPerez.png')), 'sin el PNG original de 480 KB en public');
});

test('contacto sin conocimiento de embarque y con canales directos', () => {
  for (const path of ['index.html', 'en/index.html']) {
    const html = readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
    const contact = html.match(/<section id="contacto"[\s\S]*?<\/section>/)[0];
    assert.doesNotMatch(contact, /conocimiento de embarque|bill of lading|embarcador|shipper/i);
    assert.match(contact, /data-copy="angeelp7457@gmail\.com"[^>]*hidden/, 'copiar oculto sin JS');
    assert.match(contact, /<form[^>]*aria-labelledby="contact-form-title"/);
  }
});
