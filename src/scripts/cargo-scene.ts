/**
 * Pila 3D de contenedores (dirección B, «Plano de estiba»).
 * Three.js se importa de forma diferida; el SVG de respaldo se ve hasta el primer fotograma.
 */
import type * as THREEType from 'three';
import type { ProjectKind } from '../data/types.ts';

export interface ProjectPin {
  id: string;
  name: string;
  code: string;
  kind: ProjectKind;
  stack: string[];
}

export interface SceneOptions {
  reduced: boolean;
  onSelect(id: string): void;
}

const COLOR: Record<ProjectKind, string> = {
  personal: '#1f4ea3',
  client: '#a63a2b',
  'own-company': '#f2c230',
};
const INK: Record<ProjectKind, string> = {
  personal: '#f3f1ea',
  client: '#f3f1ea',
  'own-company': '#10272b',
};
/** [id, bahía, nivel] — el último de cada lista es el que baja la grúa. */
const LAYOUT_WIDE: [string, number, number][] = [
  ['zontec', 0, 0],
  ['mathpou', 0, 1],
  ['aatrack', 0, 2],
  ['wibo', 1, 0],
  ['bun-ai-api', 1, 1],
  ['jamxora', 2, 0],
  ['dolfterm', 2, 1],
];
const LAYOUT_COMPACT: [string, number, number][] = [
  ['zontec', 0, 0],
  ['wibo', 0, 1],
  ['aatrack', 0, 2],
  ['dolfterm', 0, 3],
];
const DROP_ID = 'dolfterm';
const SIZE_40 = new Set(['dolfterm', 'aatrack', 'zontec', 'wibo']);

export function mountCargoScene(host: HTMLElement, projects: ProjectPin[], opts: SceneOptions): () => void {
  let disposed = false;
  let cleanup: (() => void) | null = null;
  import('three')
    .then((THREE) => {
      if (disposed) return;
      cleanup = build(THREE, host, projects, opts);
    })
    .catch((err) => console.warn('[cargo-scene] 3D no disponible; se mantiene el respaldo', err));
  return () => {
    disposed = true;
    cleanup?.();
  };
}

function cssFont(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function build(
  THREE: typeof THREEType,
  host: HTMLElement,
  projects: ProjectPin[],
  { reduced, onSelect }: SceneOptions,
): (() => void) | null {
  const compact = matchMedia('(max-width: 860px)').matches;
  const small = matchMedia('(max-width: 767px)').matches;

  let renderer: THREEType.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;

  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', host.dataset.sceneLabel ?? '');

  const STENCIL = cssFont('--font-stencil', 'Arial Narrow, sans-serif');
  const SHOULDERS = cssFont('--font-display', 'Arial Narrow, sans-serif');
  const MONO = cssFont('--font-mono', 'monospace');

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T): T => (disposables.push(x), x);

  const tex = (c: HTMLCanvasElement) => {
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const ctx2d = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')!] as const;
  };

  function sideTex(p: ProjectPin, len: number) {
    const w = len > 2 ? 1200 : 600;
    const h = 500;
    const [c, x] = ctx2d(w, h);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 12) {
      x.fillStyle = 'rgba(0,0,0,.24)';
      x.fillRect(i, 0, 3, h);
      x.fillStyle = 'rgba(255,255,255,.12)';
      x.fillRect(i + 3, 0, 3, h);
    }
    x.fillStyle = 'rgba(0,0,0,.35)';
    x.fillRect(0, 0, w, 26);
    x.fillRect(0, h - 26, w, 26);
    x.fillRect(0, 0, 26, h);
    x.fillRect(w - 26, 0, 26, h);
    x.fillStyle = INK[p.kind];
    const name = p.name.split(' ')[0].toUpperCase();
    x.font = `900 100px ${STENCIL}`;
    const fs = Math.min(230, (100 * (w * 0.78)) / x.measureText(name).width);
    x.font = `900 ${fs}px ${STENCIL}`;
    x.fillText(name, w * 0.09, h * 0.6);
    x.font = `500 ${w > 800 ? 30 : 24}px ${MONO}`;
    x.fillText(p.code, w * 0.09, h * 0.17);
    const st = p.stack.join(' · ').toUpperCase();
    let f2 = w > 800 ? 44 : 30;
    x.font = `700 ${f2}px ${SHOULDERS}`;
    while (x.measureText(st).width > w * 0.82 && f2 > 14) {
      f2 -= 2;
      x.font = `700 ${f2}px ${SHOULDERS}`;
    }
    x.fillText(st, w * 0.09, h * 0.8);
    return tex(c);
  }
  function endTex(p: ProjectPin) {
    const [c, x] = ctx2d(260, 500);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, 260, 500);
    for (let i = 0; i < 260; i += 10) {
      x.fillStyle = 'rgba(0,0,0,.18)';
      x.fillRect(i, 0, 3, 500);
    }
    x.fillStyle = 'rgba(0,0,0,.4)';
    for (const [a, b, cw, ch] of [
      [0, 0, 260, 24],
      [0, 476, 260, 24],
      [0, 0, 24, 500],
      [236, 0, 24, 500],
    ])
      x.fillRect(a, b, cw, ch);
    x.fillRect(128, 24, 4, 452);
    for (const px of [60, 90, 170, 200]) x.fillRect(px - 3, 60, 6, 380);
    return tex(c);
  }
  function topTex(p: ProjectPin) {
    const [c, x] = ctx2d(512, 128);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, 512, 128);
    x.fillStyle = 'rgba(0,0,0,.28)';
    for (let i = 0; i < 512; i += 16) x.fillRect(i, 0, 4, 128);
    x.fillStyle = 'rgba(255,255,255,.18)';
    x.fillRect(0, 0, 512, 6);
    return tex(c);
  }
  const std = (map: THREEType.Texture) =>
    keep(new THREE.MeshStandardMaterial({ map, roughness: 0.62, metalness: 0.12 }));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xcfeaf0, 0x0f4f57, 1.35));
  const sun = new THREE.DirectionalLight(0xffe0ad, 3.1);
  sun.position.set(7, 12, 8);
  sun.castShadow = !small;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const byId = new Map(projects.map((p) => [p.id, p]));
  const layout = (compact ? LAYOUT_COMPACT : LAYOUT_WIDE).filter(([id]) => byId.has(id));
  const PITCH = 2.7;
  const H = 1.0;
  const D = 1.05;
  const DECK_Y = 0.15;
  const bayX = (b: number) => (compact ? 0 : (b - 1) * PITCH);

  interface Item {
    id: string;
    bay: number;
    lvl: number;
    mesh: THREEType.Mesh;
    baseY: number;
    lift: number;
    target: number;
    x: number;
  }
  const items: Item[] = [];
  for (const [id, bay, lvl] of layout) {
    const p = byId.get(id)!;
    const len = SIZE_40.has(id) ? 2.4 : 1.2;
    const geo = keep(new THREE.BoxGeometry(len, H, D));
    const side = sideTex(p, len);
    const end = endTex(p);
    const top = topTex(p);
    const mesh = new THREE.Mesh(geo, [std(end), std(end), std(top), std(top), std(side), std(side)]);
    mesh.castShadow = mesh.receiveShadow = !small;
    const x = bayX(bay) - 1.2 + len / 2;
    const y = DECK_Y + H / 2 + lvl * (H + 0.02);
    mesh.position.set(x, y, 0);
    mesh.userData = { id };
    scene.add(mesh);
    items.push({ id, bay, lvl, mesh, baseY: y, lift: 0, target: 0, x });
  }

  // Cubierta y casco
  const deckW = compact ? 7.4 : 10.8;
  const deckCx = compact ? 1.0 : 0.9;
  const [dc, dx] = ctx2d(1024, 320);
  dx.fillStyle = '#59636e';
  dx.fillRect(0, 0, 1024, 320);
  dx.strokeStyle = 'rgba(243,241,234,.35)';
  dx.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 1024 / (compact ? 6 : 9)) {
    dx.beginPath();
    dx.moveTo(i, 0);
    dx.lineTo(i, 320);
    dx.stroke();
  }
  dx.fillStyle = 'rgba(0,0,0,.12)';
  for (let i = 0; i < 320; i += 20) dx.fillRect(0, i, 1024, 2);
  const deckTex = tex(dc);
  const deck = new THREE.Mesh(
    keep(new THREE.BoxGeometry(deckW, 0.3, 3.6)),
    [0, 1, 2, 3, 4, 5].map((i) =>
      keep(new THREE.MeshStandardMaterial(i === 2 ? { map: deckTex, roughness: 0.85 } : { color: '#2b3640', roughness: 0.9 })),
    ),
  );
  deck.position.set(deckCx, 0, 0);
  deck.receiveShadow = deck.castShadow = !small;
  scene.add(deck);
  const hull = new THREE.Mesh(
    keep(new THREE.BoxGeometry(deckW + 0.3, 0.7, 3.8)),
    keep(new THREE.MeshStandardMaterial({ color: '#a63a2b', roughness: 0.8 })),
  );
  hull.position.set(deckCx, -0.5, 0);
  scene.add(hull);

  // Grúa pórtico
  const legX = compact ? 3.0 : 5.0;
  const topY = compact ? 6.6 : 6.2;
  const zc = 1.55;
  const craneMat = keep(new THREE.MeshStandardMaterial({ color: '#f3f1ea', roughness: 0.6 }));
  const yellowMat = keep(new THREE.MeshStandardMaterial({ color: '#f2c230', roughness: 0.5 }));
  const up = new THREE.Vector3(0, 1, 0);
  function beam(a: [number, number, number], b: [number, number, number], t = 0.07) {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const m = new THREE.Mesh(keep(new THREE.BoxGeometry(t, A.distanceTo(B), t)), craneMat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize());
    m.castShadow = !small;
    scene.add(m);
  }
  for (const z of [-zc, zc]) {
    beam([legX, 0.15, z], [legX, topY, z], 0.1);
    beam([legX + 0.5, 0.15, z], [legX, topY, z], 0.06);
    beam([legX - 0.5, 0.15, z], [legX, topY, z], 0.06);
  }
  beam([legX, topY, -zc], [legX, topY, zc], 0.1);
  const bx0 = compact ? -2.4 : -4.3;
  const bx1 = legX + 1.5;
  beam([bx0, topY, 0], [bx1, topY, 0], 0.12);
  beam([bx0, topY + 0.12, 0], [bx1, topY + 0.12, 0], 0.05);
  beam([legX, topY, 0], [legX, topY + 1.3, 0], 0.08);
  beam([legX, topY + 1.3, 0], [bx0, topY + 0.1, 0], 0.03);
  beam([legX, topY + 1.3, 0], [bx1, topY + 0.1, 0], 0.03);
  beam([legX, 0.15, -zc], [legX, 0.15, zc], 0.08);

  const trolley = new THREE.Mesh(keep(new THREE.BoxGeometry(0.5, 0.22, 0.4)), yellowMat);
  trolley.position.y = topY - 0.2;
  scene.add(trolley);
  const spreader = new THREE.Mesh(keep(new THREE.BoxGeometry(2.2, 0.1, 0.85)), yellowMat);
  spreader.castShadow = !small;
  scene.add(spreader);
  const cableGeo = keep(new THREE.BoxGeometry(0.025, 1, 0.025));
  const cableMat = keep(new THREE.MeshBasicMaterial({ color: '#f3f1ea' }));
  const CABLE_X = [-0.9, 0.9, -0.9, 0.9];
  const CABLE_Z = [-0.3, -0.3, 0.3, 0.3];
  const cables = CABLE_X.map(() => {
    const m = new THREE.Mesh(cableGeo, cableMat);
    scene.add(m);
    return m;
  });
  function placeSpreader(x: number, y: number) {
    spreader.position.set(x, y + 0.05, 0);
    trolley.position.x = x;
    const ty = trolley.position.y;
    const len = ty - (y + 0.1);
    cables.forEach((c, i) => {
      c.scale.y = len;
      c.position.set(x + CABLE_X[i], (ty + y + 0.1) / 2, CABLE_Z[i]);
    });
  }

  // Cámara en órbita suave
  const target = new THREE.Vector3(compact ? 1.2 : 0.9, compact ? 3.3 : 2.0, 0);
  const baseAz = THREE.MathUtils.degToRad(compact ? 16 : 36);
  const baseEl = THREE.MathUtils.degToRad(compact ? 12 : 22);
  const AMP = THREE.MathUtils.degToRad(15);
  const ptr = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  let R = 24;
  function fit() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const need = (compact ? 4.4 : 6.0) / (Math.tan(THREE.MathUtils.degToRad(15)) * Math.min(camera.aspect, 1.6));
    R = Math.max(compact ? 13 : 14, need);
    camera.updateProjectionMatrix();
    wake();
  }
  function placeCamera() {
    const az = baseAz + cur.x * AMP;
    const el = baseEl - cur.y * AMP * 0.35;
    camera.position.set(
      target.x + R * Math.sin(az) * Math.cos(el),
      target.y + R * Math.sin(el),
      target.z + R * Math.cos(az) * Math.cos(el),
    );
    camera.lookAt(target);
  }

  // Coreografía: la grúa baja el último contenedor (una sola vez)
  const ease = (t: number) => 1 - Math.pow(2, -10 * Math.min(1, t));
  const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const drop = items.find((i) => i.id === DROP_ID) ?? null;
  const parkX = legX - 0.9;
  const DROP = 4.8;
  let t0: number | null = null;
  let craneDone = reduced || !drop;
  function craneAt(t: number) {
    if (!drop) return;
    let sx: number;
    let off = 0;
    let sy = 0;
    if (t < 1.1) {
      sx = parkX + (drop.x - parkX) * eio(t / 1.1);
      off = DROP;
    } else if (t < 3.9) {
      sx = drop.x;
      off = t > 3.5 ? 0 : DROP * (1 - ease((t - 1.1) / 2.0));
    } else if (t < 5.1) {
      const k = eio((t - 3.9) / 1.2);
      sx = drop.x + (parkX - drop.x) * k;
      sy = k * 1.8;
    } else {
      sx = parkX;
      sy = 1.8;
      craneDone = true;
    }
    drop.mesh.position.y = drop.baseY + off + drop.lift;
    placeSpreader(sx, drop.baseY + off + 0.5 + drop.lift + sy);
  }
  if (drop) {
    if (craneDone) placeSpreader(parkX, drop.baseY + 0.5 + 1.8);
    else {
      drop.mesh.position.y = drop.baseY + DROP;
      placeSpreader(parkX, drop.baseY + DROP + 0.5);
    }
  } else placeSpreader(parkX, topY - 2);

  // Selección: hover con ratón, toque en pantallas táctiles
  const tag = host.querySelector<HTMLElement>('[data-cargo-tag]');
  const ray = new THREE.Raycaster();
  const mv = new THREE.Vector2();
  let hover: string | null = null;
  function pick(cx: number, cy: number): string | null {
    const r = canvas.getBoundingClientRect();
    if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
    mv.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mv, camera);
    const hit = ray.intersectObjects(
      items.map((i) => i.mesh),
      false,
    )[0];
    return hit ? (hit.object.userData.id as string) : null;
  }
  function setHover(id: string | null) {
    if (id === hover) return;
    hover = id;
    const hi = items.find((i) => i.id === id);
    for (const i of items) i.target = hi && i.bay === hi.bay && i.lvl >= hi.lvl ? 0.14 : 0;
    canvas.style.cursor = id ? 'pointer' : '';
    if (tag) {
      const p = id ? byId.get(id) : null;
      if (p) {
        tag.querySelector('b')!.textContent = p.name;
        tag.querySelector('span')!.textContent = p.stack.join(' · ');
        tag.classList.add('on');
      } else tag.classList.remove('on');
    }
    wake();
  }
  function updateTag() {
    if (!hover || !tag) return;
    const it = items.find((i) => i.id === hover);
    if (!it) return;
    const v = new THREE.Vector3(it.mesh.position.x, it.mesh.position.y + H / 2, it.mesh.position.z).project(camera);
    const w = host.clientWidth;
    const h = host.clientHeight;
    tag.style.left = `${Math.max(90, Math.min(w - 90, ((v.x + 1) / 2) * w))}px`;
    tag.style.top = `${Math.max(60, ((1 - v.y) / 2) * h)}px`;
  }

  const ac = new AbortController();
  const { signal } = ac;
  addEventListener(
    'pointermove',
    (e) => {
      const r = host.getBoundingClientRect();
      const near = e.clientY < r.bottom + 200;
      if (reduced || !near || e.pointerType !== 'mouse') {
        ptr.x = ptr.y = 0;
      } else {
        ptr.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        ptr.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.min(r.height, 900) - 0.5) * 2));
      }
      if (e.pointerType === 'mouse') setHover(pick(e.clientX, e.clientY));
      wake();
    },
    { passive: true, signal },
  );
  canvas.addEventListener(
    'click',
    (e) => {
      const id = pick(e.clientX, e.clientY);
      if (!id) return;
      setHover(id); // en táctil, el toque también eleva
      onSelect(id);
    },
    { signal },
  );
  canvas.addEventListener('pointerleave', () => setHover(null), { signal });

  // Bucle bajo demanda, en pausa fuera de pantalla o con la pestaña oculta
  let disposedFlag = false;
  let visible = true;
  let running = false;
  let raf = 0;
  let last = 0;
  let frames = 0;
  let slow = 0;
  let firstFrame = true;
  function wake() {
    if (disposedFlag || running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function render() {
    placeCamera();
    updateTag();
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      host.classList.add('gl-on');
    }
  }
  function tick(now: number) {
    if (!visible || document.hidden) {
      running = false;
      return;
    }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (t0 === null) t0 = now;
    let busy = false;
    const kx = reduced ? 1 : 1 - Math.pow(0.04, dt);
    cur.x += (ptr.x - cur.x) * kx;
    cur.y += (ptr.y - cur.y) * kx;
    if (Math.abs(ptr.x - cur.x) > 0.001 || Math.abs(ptr.y - cur.y) > 0.001) busy = true;
    for (const i of items) {
      const d = i.target - i.lift;
      if (Math.abs(d) > 0.0005) {
        i.lift += d * (reduced ? 1 : 1 - Math.pow(0.0005, dt));
        busy = true;
      } else i.lift = i.target;
      if (i !== drop || craneDone) i.mesh.position.y = i.baseY + i.lift;
    }
    if (!craneDone) {
      craneAt((now - t0) / 1000);
      busy = true;
    }
    render();
    // Rendimiento adaptativo: sin sombras si el equipo no da 30 fps
    frames++;
    if (dt > 0.034) slow++;
    if (frames === 60) {
      if (slow > 25 && renderer.shadowMap.enabled) {
        renderer.shadowMap.enabled = false;
        sun.castShadow = false;
        scene.traverse((o) => {
          const m = (o as THREEType.Mesh).material;
          if (m) for (const mm of ([] as THREEType.Material[]).concat(m)) mm.needsUpdate = true;
        });
      }
      frames = slow = 0;
    }
    if (busy) raf = requestAnimationFrame(tick);
    else running = false;
  }

  const onVisibility = (v: boolean) => {
    visible = v;
    if (v) wake();
  };
  let io: IntersectionObserver | null = null;
  if ('oncontentvisibilityautostatechange' in host) {
    host.addEventListener(
      'contentvisibilityautostatechange',
      (e) => onVisibility(!(e as ContentVisibilityAutoStateChangeEvent).skipped),
      { signal },
    );
  } else {
    io = new IntersectionObserver((es) => onVisibility(es[0].isIntersecting));
    io.observe(host);
  }
  document.addEventListener('visibilitychange', () => !document.hidden && wake(), { signal });
  const ro = new ResizeObserver(fit);
  ro.observe(host);

  host.insertBefore(canvas, host.firstChild);
  fit();
  // Primer fotograma ya: el respaldo se va en cuanto hay escena, sin esperar a la grúa
  render();
  wake();

  return () => {
    disposedFlag = true;
    cancelAnimationFrame(raf);
    ac.abort();
    io?.disconnect();
    ro.disconnect();
    for (const d of disposables) d.dispose();
    renderer.dispose();
    canvas.remove();
    host.classList.remove('gl-on');
  };
}
