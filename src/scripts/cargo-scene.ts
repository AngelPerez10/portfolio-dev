/**
 * Pila 3D de contenedores (dirección B, «Plano de estiba»).
 * Three.js se importa de forma diferida; el SVG de respaldo se ve hasta el primer fotograma.
 * Terminal realista: el buque atraca de costado, la grúa STS corre por el muelle con la pluma
 * sobre el buque y un tractocamión espera en el carril bajo el pórtico. Todos los contenedores son de 40′.
 * La grúa trabaja sin parar: lleva el tope de cada bahía al remolque y lo regresa.
 * Con movimiento reducido, la escena queda quieta.
 */
import type * as THREEType from 'three';
import type { ProjectKind } from '../data/types.ts';
import { cameraTarget, cameraRadius } from './framing.ts';
import { craneCycle, spreaderLength, type CraneMove } from './crane-plan.ts';
import { BOX, HANG, bayX, cruiseHeight, portLayout, restY } from './port-layout.ts';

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
/** [id, bahía, nivel] — el último de cada lista es el que la grúa baja al cargar. */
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

function cssFont(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** Espera a las fuentes de las texturas, sin bloquear más de 1.5 s. */
async function fontsReady(): Promise<void> {
  if (!('fonts' in document)) return;
  const title = cssFont('--font-title', 'sans-serif');
  const mono = cssFont('--font-mono', 'monospace');
  const load = Promise.all([
    document.fonts.load(`800 100px ${title}`),
    document.fonts.load(`600 40px ${title}`),
    document.fonts.load(`500 24px ${mono}`),
  ]);
  try {
    await Promise.race([load, new Promise((r) => setTimeout(r, 1500))]);
  } catch {
    // sin la fuente, las texturas usan el respaldo
  }
}

export function mountCargoScene(host: HTMLElement, projects: ProjectPin[], opts: SceneOptions): () => void {
  let disposed = false;
  let cleanup: (() => void) | null = null;
  Promise.all([import('three'), import('three/examples/jsm/utils/BufferGeometryUtils.js'), fontsReady()])
    .then(([THREE, utils]) => {
      if (disposed) return;
      cleanup = build(THREE, utils.mergeGeometries, host, projects, opts);
    })
    .catch((err) => console.warn('[cargo-scene] 3D no disponible; se mantiene el respaldo', err));
  return () => {
    disposed = true;
    cleanup?.();
  };
}

/** Generador pseudoaleatorio con semilla: el desgaste de cada contenedor es siempre el mismo. */
function seeded(text: string) {
  let a = 0;
  for (const ch of text) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) >>> 0) + 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Merge = (geos: THREEType.BufferGeometry[], useGroups?: boolean) => THREEType.BufferGeometry | null;

function build(
  THREE: typeof THREEType,
  mergeGeometries: Merge,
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

  const TITLE = cssFont('--font-title', 'Arial Narrow, sans-serif');
  const MONO = cssFont('--font-mono', 'monospace');

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T): T => (disposables.push(x), x);

  const tex = (c: HTMLCanvasElement, color = true) => {
    const t = keep(new THREE.CanvasTexture(c));
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const ctx2d = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')!] as const;
  };

  // ── Texturas de contenedor ────────────────────────────────────────────
  /** Relieve del corrugado: perfil senoidal, el mismo paso que la textura de color. */
  const bumpCache = new Map<string, THREEType.Texture>();
  function corrugation(w: number, period: number) {
    const key = `${w}/${period}`;
    const hit = bumpCache.get(key);
    if (hit) return hit;
    const [c, x] = ctx2d(w, 4);
    for (let i = 0; i < w; i++) {
      const v = Math.round(128 + 110 * Math.sin((2 * Math.PI * i) / period));
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(i, 0, 1, 4);
    }
    const t = tex(c, false);
    bumpCache.set(key, t);
    return t;
  }

  function weather(x: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, streaks: number) {
    // Escurrimientos de óxido desde el riel superior
    for (let i = 0; i < streaks; i++) {
      const sx = 30 + rnd() * (w - 60);
      const len = 50 + rnd() * h * 0.35;
      const g = x.createLinearGradient(0, 26, 0, 26 + len);
      g.addColorStop(0, `rgba(96,44,22,${0.16 + rnd() * 0.14})`);
      g.addColorStop(1, 'rgba(96,44,22,0)');
      x.fillStyle = g;
      x.fillRect(sx, 26, 2 + rnd() * 5, len);
    }
    // Polvo del muelle hacia abajo
    const d = x.createLinearGradient(0, h * 0.62, 0, h);
    d.addColorStop(0, 'rgba(20,18,14,0)');
    d.addColorStop(1, 'rgba(20,18,14,.24)');
    x.fillStyle = d;
    x.fillRect(0, h * 0.62, w, h * 0.38);
  }

  function rails(x: CanvasRenderingContext2D, w: number, h: number, b: number, a = 0.35) {
    x.fillStyle = `rgba(0,0,0,${a})`;
    x.fillRect(0, 0, w, b);
    x.fillRect(0, h - b, w, b);
    x.fillRect(0, 0, b, h);
    x.fillRect(w - b, 0, b, h);
  }

  function sideTex(p: ProjectPin, len: number) {
    const w = len > 2 ? 1200 : 600;
    const h = 500;
    const [c, x] = ctx2d(w, h);
    const rnd = seeded(p.id);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 12) {
      x.fillStyle = 'rgba(0,0,0,.2)';
      x.fillRect(i, 0, 3, h);
      x.fillStyle = 'rgba(255,255,255,.1)';
      x.fillRect(i + 6, 0, 3, h);
    }
    weather(x, w, h, rnd, len > 2 ? 9 : 5);
    rails(x, w, h, 26);

    x.fillStyle = INK[p.kind];
    const name = p.name.split(' ')[0].toUpperCase();
    x.font = `800 100px ${TITLE}`;
    const fs = Math.min(250, (100 * (w * 0.8)) / x.measureText(name).width);
    x.font = `800 ${fs}px ${TITLE}`;
    x.fillText(name, w * 0.08, h * 0.62);

    // Código ISO con el dígito de control enmarcado, como en los contenedores reales
    const fc = w > 800 ? 34 : 26;
    x.font = `500 ${fc}px ${MONO}`;
    const code = p.code;
    const head = code.slice(0, -1);
    const digit = code.slice(-1);
    const cx = w * 0.08;
    const cy = h * 0.18;
    x.fillText(head, cx, cy);
    const hw = x.measureText(head).width;
    const dw = x.measureText(digit).width;
    x.fillText(digit, cx + hw, cy);
    x.strokeStyle = INK[p.kind];
    x.lineWidth = 3;
    x.strokeRect(cx + hw - 6, cy - fc * 0.86, dw + 12, fc * 1.12);

    const st = p.stack.join('  /  ').toUpperCase();
    let f2 = w > 800 ? 46 : 32;
    x.font = `600 ${f2}px ${TITLE}`;
    while (x.measureText(st).width > w * 0.84 && f2 > 14) {
      f2 -= 2;
      x.font = `600 ${f2}px ${TITLE}`;
    }
    x.fillText(st, w * 0.08, h * 0.82);
    return tex(c);
  }

  function endTex(p: ProjectPin) {
    const w = 260;
    const h = 500;
    const [c, x] = ctx2d(w, h);
    const rnd = seeded(`${p.id}/end`);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 10) {
      x.fillStyle = 'rgba(0,0,0,.16)';
      x.fillRect(i, 0, 3, h);
    }
    weather(x, w, h, rnd, 3);
    rails(x, w, h, 24, 0.4);
    // Hoja central de las puertas
    x.fillStyle = 'rgba(0,0,0,.42)';
    x.fillRect(128, 24, 4, h - 48);
    // Barras de cierre con manijas
    for (const px of [58, 92, 168, 202]) {
      x.fillStyle = 'rgba(0,0,0,.45)';
      x.fillRect(px - 3, 40, 6, h - 80);
      x.fillStyle = 'rgba(255,255,255,.22)';
      x.fillRect(px - 1, 40, 2, h - 80);
      x.fillStyle = 'rgba(0,0,0,.55)';
      x.fillRect(px - 10, h * 0.55, 20, 10);
    }
    // Bisagras
    x.fillStyle = 'rgba(0,0,0,.5)';
    for (const hy of [70, 190, 310, 430]) {
      x.fillRect(24, hy, 14, 22);
      x.fillRect(w - 38, hy, 14, 22);
    }
    // Placa CSC
    x.fillStyle = 'rgba(243,241,234,.75)';
    x.fillRect(146, 70, 40, 28);
    x.fillStyle = 'rgba(16,39,43,.6)';
    for (let i = 0; i < 4; i++) x.fillRect(150, 75 + i * 6, 32, 2);
    return tex(c);
  }

  function topTex(p: ProjectPin) {
    const [c, x] = ctx2d(512, 128);
    const rnd = seeded(`${p.id}/top`);
    x.fillStyle = COLOR[p.kind];
    x.fillRect(0, 0, 512, 128);
    x.fillStyle = 'rgba(0,0,0,.24)';
    for (let i = 0; i < 512; i += 16) x.fillRect(i, 0, 4, 128);
    for (let i = 0; i < 6; i++) {
      x.fillStyle = `rgba(80,40,20,${0.08 + rnd() * 0.1})`;
      x.beginPath();
      x.ellipse(rnd() * 512, rnd() * 128, 8 + rnd() * 30, 4 + rnd() * 12, 0, 0, Math.PI * 2);
      x.fill();
    }
    x.fillStyle = 'rgba(255,255,255,.16)';
    x.fillRect(0, 0, 512, 6);
    return tex(c);
  }

  const mat = (map: THREEType.Texture, bump: THREEType.Texture) =>
    keep(new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: 0.58, metalness: 0.18 }));

  // ── Escena y luz ──────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xcfeaf0, 0x0f4f57, 1.3));
  const sun = new THREE.DirectionalLight(0xffe0ad, 3.2);
  sun.position.set(7, 12, 8);
  sun.castShadow = !small;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd3dc, 0.9);
  rim.position.set(-8, 5, -6);
  scene.add(rim);

  // ── Medidas de la terminal ────────────────────────────────────────────
  const P = portLayout(compact);
  const { L, H, D, POST } = BOX;
  const byId = new Map(projects.map((p) => [p.id, p]));
  const layout = (compact ? LAYOUT_COMPACT : LAYOUT_WIDE).filter(([id]) => byId.has(id));

  const cream = keep(new THREE.MeshStandardMaterial({ color: '#efece3', roughness: 0.55, metalness: 0.1 }));
  const yellow = keep(new THREE.MeshStandardMaterial({ color: '#f2c230', roughness: 0.45, metalness: 0.15 }));
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#10272b', roughness: 0.6, metalness: 0.3 }));
  const glass = keep(new THREE.MeshStandardMaterial({ color: '#9fd3dc', roughness: 0.15, metalness: 0.4, emissive: '#1d4a52' }));
  const cableMat = keep(new THREE.MeshStandardMaterial({ color: '#d9d6cc', roughness: 0.4, metalness: 0.6 }));
  const red = keep(new THREE.MeshStandardMaterial({ color: '#a63a2b', roughness: 0.7, metalness: 0.1 }));
  const steel = keep(new THREE.MeshStandardMaterial({ color: '#59636e', roughness: 0.75, metalness: 0.3 }));
  const rubber = keep(new THREE.MeshStandardMaterial({ color: '#16191a', roughness: 0.9 }));
  const hub = keep(new THREE.MeshStandardMaterial({ color: '#b9bdbf', roughness: 0.3, metalness: 0.75 }));

  const up = new THREE.Vector3(0, 1, 0);
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const tmpQ = new THREE.Quaternion();
  const tmpM = new THREE.Matrix4();
  type V3 = [number, number, number];
  type Geo = THREEType.BufferGeometry;
  function beam(a: V3, b: V3, t: number, into: Geo[]) {
    tmpA.set(...a);
    tmpB.set(...b);
    const g = new THREE.BoxGeometry(t, tmpA.distanceTo(tmpB), t);
    tmpQ.setFromUnitVectors(up, tmpB.clone().sub(tmpA).normalize());
    tmpM.compose(tmpA.clone().add(tmpB).multiplyScalar(0.5), tmpQ, one);
    g.applyMatrix4(tmpM);
    into.push(g);
  }
  function block(w: number, h: number, d: number, at: V3, into: Geo[]) {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(...at);
    into.push(g);
  }
  function cyl(r: number, len: number, at: V3, axis: 'x' | 'y' | 'z', into: Geo[], seg = 16) {
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    g.translate(...at);
    into.push(g);
  }
  /** Funde cada lista en una malla por material y la agrega a `parent`. */
  function bake(lists: Record<string, Geo[]>, mats: Record<string, THREEType.Material>, parent: THREEType.Object3D) {
    for (const [key, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const mesh = new THREE.Mesh(keep(mergeGeometries(list)!), mats[key]);
      for (const g of list) g.dispose();
      mesh.castShadow = mesh.receiveShadow = !small;
      parent.add(mesh);
    }
  }

  /** Marco de acero del contenedor: postes, rieles y esquineros en una sola geometría. */
  const frameGeo = (() => {
    const parts: Geo[] = [];
    const hx = L / 2;
    const hy = H / 2;
    const hz = D / 2;
    const r = POST * 0.85;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        block(POST, H, POST, [sx * hx, 0, sz * hz], parts);
        for (const sy of [-1, 1]) block(POST * 1.5, POST * 1.3, POST * 1.5, [sx * (hx - 0.01), sy * (hy - 0.01), sz * (hz - 0.01)], parts);
      }
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) block(L, r, r, [0, sy * hy, sz * hz], parts);
      for (const sx of [-1, 1]) block(r, r, D, [sx * hx, sy * hy, 0], parts);
    }
    const g = keep(mergeGeometries(parts)!);
    for (const p of parts) p.dispose();
    return g;
  })();
  const frameMats = new Map<string, THREEType.Material>();
  const frameMat = (color: string) => {
    let m = frameMats.get(color);
    if (!m) {
      m = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.6), roughness: 0.5, metalness: 0.3 }));
      frameMats.set(color, m);
    }
    return m;
  };
  const boxGeo = keep(new THREE.BoxGeometry(L - 0.02, H - 0.02, D - 0.02));

  // ── Contenedores de los proyectos: fila del buque junto al muelle ─────
  interface Item {
    id: string;
    bay: number;
    lvl: number;
    len: number;
    obj: THREEType.Group;
    box: THREEType.Mesh;
    homeX: number;
    homeY: number;
    homeZ: number;
    restX: number;
    restY: number;
    restZ: number;
    at: 'home' | 'quay';
    carried: boolean;
    lift: number;
    target: number;
  }
  const items: Item[] = [];
  const bSide = corrugation(1200, 12);
  const bEnd = corrugation(260, 10);
  const bTop = corrugation(512, 16);
  for (const [id, bay, lvl] of layout) {
    const p = byId.get(id)!;
    const side = sideTex(p, L);
    const end = endTex(p);
    const top = topTex(p);
    const box = new THREE.Mesh(boxGeo, [mat(end, bEnd), mat(end, bEnd), mat(top, bTop), mat(top, bTop), mat(side, bSide), mat(side, bSide)]);
    box.userData = { id };
    const frame = new THREE.Mesh(frameGeo, frameMat(COLOR[p.kind]));
    box.castShadow = box.receiveShadow = frame.castShadow = !small;
    const obj = new THREE.Group();
    obj.add(box, frame);
    const x = bayX(bay, compact);
    const y = restY(P.shipDeck, lvl);
    obj.position.set(x, y, P.rowZ);
    scene.add(obj);
    items.push({ id, bay, lvl, len: L, obj, box, homeX: x, homeY: y, homeZ: P.rowZ, restX: x, restY: y, restZ: P.rowZ, at: 'home', carried: false, lift: 0, target: 0 });
  }

  // Carga de relleno en las filas de atrás: lisa, en tonos apagados, para que el buque se lea lleno
  const bays = [...new Set(items.map((i) => i.bay))];
  const fillerColors = ['#59636e', '#2f5d63', '#c9c4b6', '#7a8a8f'];
  const filler: Record<string, Geo[]> = {};
  const fillerFrame: Record<string, Geo[]> = {};
  const rf = seeded('relleno');
  let fillerTop = P.shipDeck;
  for (const bay of bays) {
    const own = items.filter((i) => i.bay === bay).length;
    P.fillerZ.forEach((z, row) => {
      const n = Math.max(1, Math.min(P.maxLevels, own - row + (rf() < 0.5 ? 0 : -1)));
      for (let lvl = 0; lvl < n; lvl++) {
        const c = fillerColors[Math.floor(rf() * fillerColors.length)];
        const y = restY(P.shipDeck, lvl);
        const g = boxGeo.clone();
        g.translate(bayX(bay, compact), y, z);
        (filler[c] ??= []).push(g);
        const f = frameGeo.clone();
        f.translate(bayX(bay, compact), y, z);
        (fillerFrame[c] ??= []).push(f);
        fillerTop = Math.max(fillerTop, y + H / 2);
      }
    });
  }
  for (const c of Object.keys(filler)) {
    bake(
      { box: filler[c], frame: fillerFrame[c] },
      { box: keep(new THREE.MeshStandardMaterial({ color: c, bumpMap: bSide, bumpScale: 1.6, roughness: 0.62, metalness: 0.2 })), frame: frameMat(c) },
      scene,
    );
  }

  // ── Buque atracado de costado: popa a la izquierda, proa a la derecha ─
  const hullShape = (inset: number) => {
    const s = new THREE.Shape();
    const hz = P.beam / 2 - inset;
    s.moveTo(P.sternX + inset, -hz);
    s.lineTo(P.fullX, -hz);
    s.quadraticCurveTo(P.bowX - 0.35, -hz * 0.85, P.bowX - inset, 0);
    s.quadraticCurveTo(P.bowX - 0.35, hz * 0.85, P.fullX, hz);
    s.lineTo(P.sternX + inset, hz);
    s.closePath();
    return s;
  };
  const hullBand = (y0: number, y1: number, m: THREEType.Material, inset = 0) => {
    const g = keep(new THREE.ExtrudeGeometry(hullShape(inset), { depth: y1 - y0, bevelEnabled: false, curveSegments: 14 }));
    g.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(0, y0, P.shipZ);
    mesh.castShadow = mesh.receiveShadow = !small;
    scene.add(mesh);
  };
  hullBand(-0.85, -0.5, dark); // franja de flotación
  hullBand(-0.5, P.shipDeck - 0.06, red);
  hullBand(P.shipDeck - 0.06, P.shipDeck - 0.01, steel, 0.06);
  // Cubierta con las juntas de las tapas de bodega, una por bahía
  const deckLen = P.fullX - P.sternX - 0.2;
  const [dc, dx] = ctx2d(1024, 320);
  dx.fillStyle = '#59636e';
  dx.fillRect(0, 0, 1024, 320);
  dx.fillStyle = 'rgba(0,0,0,.12)';
  for (let i = 0; i < 320; i += 20) dx.fillRect(0, i, 1024, 2);
  dx.strokeStyle = 'rgba(243,241,234,.35)';
  dx.lineWidth = 3;
  for (const bay of bays) {
    for (const s of [-1, 1]) {
      const u = ((bayX(bay, compact) + (s * (L + 0.15)) / 2 - P.sternX - 0.1) / deckLen) * 1024;
      dx.beginPath();
      dx.moveTo(u, 24);
      dx.lineTo(u, 296);
      dx.stroke();
    }
  }
  const deck = new THREE.Mesh(
    keep(new THREE.BoxGeometry(deckLen, 0.06, P.beam - 0.2)),
    [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? keep(new THREE.MeshStandardMaterial({ map: tex(dc), roughness: 0.85 })) : steel)),
  );
  deck.position.set(P.sternX + 0.1 + deckLen / 2, P.shipDeck - 0.03, P.shipZ);
  deck.receiveShadow = !small;
  scene.add(deck);

  // Superestructura a popa: puente de mando más alto que la carga, alerones, chimenea y mástil
  const ship: Record<string, Geo[]> = { cream: [], dark: [], red: [], glass: [], steel: [] };
  const bx = P.bridgeX;
  const bw = P.bridgeHalf * 2;
  const sd = P.shipDeck;
  const bt = P.bridgeTop;
  block(bw, bt - sd, P.beam - 0.7, [bx, (bt + sd) / 2, P.shipZ], ship.cream);
  block(bw + 0.1, 0.42, P.beam + 0.1, [bx, bt + 0.21, P.shipZ], ship.cream); // puente con alerones
  block(bw + 0.14, 0.06, P.beam + 0.14, [bx, bt + 0.45, P.shipZ], ship.dark);
  block(0.02, 0.15, P.beam - 0.1, [bx + P.bridgeHalf + 0.055, bt + 0.24, P.shipZ], ship.glass); // ventanal a proa
  block(bw - 0.1, 0.15, 0.02, [bx, bt + 0.24, P.shipZ + P.beam / 2 + 0.055], ship.glass);
  for (let y = bt - 0.5; y > sd + 0.35; y -= 0.5) {
    block(bw - 0.3, 0.1, 0.02, [bx, y, P.shipZ + (P.beam - 0.7) / 2 + 0.01], ship.glass); // camarotes
  }
  block(0.5, 0.75, 0.7, [bx - 0.25, bt + 0.82, P.shipZ - 0.35], ship.dark); // chimenea
  block(0.52, 0.16, 0.72, [bx - 0.25, bt + 1.0, P.shipZ - 0.35], ship.red);
  block(0.05, 1.0, 0.05, [bx + 0.15, bt + 0.95, P.shipZ + 0.4], ship.dark); // mástil
  block(0.05, 0.05, 0.5, [bx + 0.15, bt + 1.25, P.shipZ + 0.4], ship.dark);
  block(0.7, 0.3, P.beam * 0.7, [P.fullX + 0.15, sd + 0.15, P.shipZ], ship.steel); // castillo de proa
  for (const x of [P.sternX + 0.3, P.fullX - 0.2]) cyl(0.08, 0.2, [x, sd + 0.1, P.shipZ + P.beam / 2 - 0.25], 'y', ship.dark, 12);
  bake(ship, { cream, dark, red, glass, steel }, scene);

  // ── Muelle: rieles de la grúa, carril del camión, defensas y bolardos ─
  const quayX0 = Math.min(P.sternX, -6.4);
  const quayX1 = Math.max(P.bowX, 6.4);
  const quayLen = quayX1 - quayX0;
  const quayDepth = P.quayBackZ - P.quayEdgeZ;
  const [qc, qx] = ctx2d(1024, Math.round((1024 * quayDepth) / quayLen));
  const qh = qc.height;
  qx.fillStyle = '#b3afa5';
  qx.fillRect(0, 0, 1024, qh);
  const rq = seeded('muelle');
  for (let i = 0; i < 600; i++) {
    qx.fillStyle = `rgba(0,0,0,${rq() * 0.05})`;
    qx.fillRect(rq() * 1024, rq() * qh, 3 + rq() * 14, 2 + rq() * 5);
  }
  qx.strokeStyle = 'rgba(0,0,0,.16)';
  qx.lineWidth = 2;
  for (let u = 0; u <= 1024; u += 1024 / 10) {
    qx.beginPath();
    qx.moveTo(u, 0);
    qx.lineTo(u, qh);
    qx.stroke();
  }
  const zv = (z: number) => ((z - P.quayEdgeZ) / quayDepth) * qh;
  qx.fillStyle = 'rgba(30,32,34,.85)';
  for (const z of [P.waterLegZ, P.landLegZ]) qx.fillRect(0, zv(z) - 4, 1024, 8);
  qx.fillStyle = '#e8c33a';
  for (const z of [P.laneZ - 0.75, P.laneZ + 0.75]) for (let u = 0; u < 1024; u += 46) qx.fillRect(u, zv(z) - 2, 28, 4);
  qx.fillStyle = 'rgba(243,241,234,.75)';
  qx.fillRect(0, zv(P.quayEdgeZ + 0.12) - 2, 1024, 4);
  const quaySide = keep(new THREE.MeshStandardMaterial({ color: '#8d8a82', roughness: 0.9 }));
  const quay = new THREE.Mesh(
    keep(new THREE.BoxGeometry(quayLen, P.quayY + 0.85, quayDepth)),
    [0, 1, 2, 3, 4, 5].map((i) => (i === 2 ? keep(new THREE.MeshStandardMaterial({ map: tex(qc), roughness: 0.85 })) : quaySide)),
  );
  quay.position.set((quayX0 + quayX1) / 2, (P.quayY - 0.85) / 2, (P.quayEdgeZ + P.quayBackZ) / 2);
  quay.receiveShadow = !small;
  scene.add(quay);
  const quayParts: Record<string, Geo[]> = { dark: [] };
  for (let x = quayX0 + 0.8; x < quayX1 - 0.4; x += 1.6) {
    block(0.45, 0.5, 0.16, [x, P.quayY - 0.35, P.quayEdgeZ - 0.08], quayParts.dark); // defensas
    cyl(0.09, 0.18, [x + 0.8, P.quayY + 0.09, P.quayEdgeZ + 0.22], 'y', quayParts.dark, 12); // bolardos
  }
  bake(quayParts, { dark }, scene);

  // ── Tractocamión con remolque de 3 ejes, en el carril bajo la grúa ────
  const truck: Record<string, Geo[]> = { cream: [], dark: [], steel: [], rubber: [], hub: [], glass: [], yellow: [] };
  const Q = P.quayY;
  const TT = P.trailerTop;
  const at = (x: number, y: number, z = 0): V3 => [P.truckX + x, Q + y, P.laneZ + z];
  const wheel = (x: number, z: number, r = 0.22) => {
    cyl(r, 0.2, at(x, r, z), 'z', truck.rubber, 20);
    cyl(r * 0.55, 0.21, at(x, r, z), 'z', truck.hub, 14);
  };
  for (const z of [-0.32, 0.32]) block(2.85, 0.12, 0.1, at(0.12, TT - 0.06, z), truck.steel);
  for (let x = -1.2; x <= 1.45; x += 0.53) block(0.08, 0.08, 0.74, at(x, TT - 0.06), truck.steel);
  for (const sx of [-1.18, 1.18]) for (const z of [-0.43, 0.43]) block(0.1, 0.05, 0.1, at(sx, TT + 0.025, z), truck.yellow); // cerrojos
  for (const x of [-1.05, -0.6, -0.15]) {
    block(0.05, 0.06, 0.96, at(x, 0.22), truck.dark);
    for (const z of [-0.42, 0.42]) wheel(x, z);
  }
  for (const z of [-0.3, 0.3]) block(0.05, 0.36, 0.05, at(0.7, 0.2, z), truck.dark); // patas de apoyo
  block(0.04, 0.12, 0.86, at(-1.3, 0.42), truck.yellow); // defensa trasera
  block(1.75, 0.16, 0.66, at(2.15, 0.4), truck.dark);
  cyl(0.28, 0.05, at(1.5, 0.5), 'y', truck.steel, 20); // quinta rueda
  block(0.7, 0.95, 1.0, at(2.6, 0.98), truck.cream); // cabina
  block(0.32, 0.48, 0.96, at(3.1, 0.72), truck.cream); // cofre
  block(0.72, 0.05, 1.02, at(2.6, 1.48), truck.dark);
  block(0.02, 0.32, 0.86, at(2.955, 1.22), truck.glass);
  for (const z of [-0.505, 0.505]) block(0.38, 0.28, 0.02, at(2.64, 1.22, z), truck.glass);
  block(0.06, 0.12, 1.0, at(3.27, 0.55), truck.dark);
  for (const z of [-0.4, 0.4]) block(0.06, 1.05, 0.06, at(2.18, 1.0, z), truck.steel); // escapes
  block(0.42, 0.26, 0.2, at(2.25, 0.42, 0.42), truck.steel); // tanque
  block(0.12, 0.08, 0.12, at(2.45, 1.55), truck.yellow); // torreta
  for (const x of [1.55, 1.98]) for (const z of [-0.42, 0.42]) wheel(x, z);
  for (const z of [-0.42, 0.42]) wheel(2.95, z);
  bake(truck, { cream, dark, steel, rubber, hub, glass, yellow }, scene);

  // ── Grúa STS: corre por el muelle; la pluma cruza sobre el buque ──────
  const topY = P.topY;
  const LEG = P.legHalf;
  const WZ = P.waterLegZ;
  const LZ = P.landLegZ;
  const ZG = 0.45; // vigas de la pluma (en x)
  const crane: Record<string, Geo[]> = { cream: [], yellow: [], dark: [] };
  const C = crane.cream;
  const capY = topY + 0.55; // vigas del pórtico, por encima del carro
  const sillY = Q + (topY - Q) * 0.42;
  for (const s of [-1, 1]) {
    const lx = s * LEG;
    for (const z of [WZ, LZ]) {
      block(0.66, 0.24, 0.36, [lx, Q + 0.12, z], crane.dark); // carro de ruedas sobre el riel
      for (const w of [-0.2, 0.2]) cyl(0.09, 0.4, [lx + w, Q + 0.09, z], 'z', crane.dark, 12);
      beam([lx, Q + 0.24, z], [lx, capY, z], 0.14, C);
      beam([lx, topY, z], [s * (ZG + 0.06), topY, z], 0.1, C); // ménsula que carga la viga
    }
    // Viga de amarre y diagonales en el plano de cada par de patas (fuera del paso del contenedor)
    beam([lx, sillY, WZ], [lx, sillY, LZ], 0.11, C);
    beam([lx, sillY, WZ], [lx, topY - 0.2, LZ], 0.06, C);
    beam([lx, sillY, LZ], [lx, topY - 0.2, WZ], 0.05, C);
  }
  for (const z of [WZ, LZ]) beam([-LEG, capY, z], [LEG, capY, z], 0.14, C);
  // Pluma de celosía: dos vigas a lo largo de z con cordón inferior, superior, montantes y diagonales
  const tipZ = P.boomTipZ + 0.6;
  const nb = Math.max(6, Math.round((P.boomTailZ - tipZ) / 0.8));
  const st = (P.boomTailZ - tipZ) / nb;
  for (const x of [-ZG, ZG]) {
    beam([x, topY, P.boomTipZ], [x, topY, P.boomTailZ], 0.1, C);
    beam([x, topY + 0.5, tipZ], [x, topY + 0.5, P.boomTailZ], 0.07, C);
    beam([x, topY, P.boomTipZ], [x, topY + 0.5, tipZ], 0.06, C);
    for (let i = 0; i <= nb; i++) {
      const z = tipZ + i * st;
      beam([x, topY, z], [x, topY + 0.5, z], 0.035, C);
      if (i < nb) beam([x, topY, z], [x, topY + 0.5, z + st], 0.03, C);
    }
  }
  for (let i = 0; i <= nb; i += 2) {
    const z = tipZ + i * st;
    beam([-ZG, topY + 0.5, z], [ZG, topY + 0.5, z], 0.03, C);
  }
  // Caballete sobre las patas del lado mar y tirantes a la punta y a la cola
  const apexZ = WZ + 0.5;
  const apexY = topY + (compact ? 1.3 : 2.0);
  for (const x of [-ZG, ZG]) {
    beam([x, topY + 0.5, apexZ - 0.6], [x, apexY, apexZ], 0.08, C);
    beam([x, topY + 0.5, apexZ + 0.6], [x, apexY, apexZ], 0.08, C);
    beam([x, apexY, apexZ], [x, topY + 0.5, tipZ + 0.4], 0.035, C);
    beam([x, apexY, apexZ], [x, topY + 0.5, (tipZ + apexZ) / 2], 0.03, C);
    beam([x, apexY, apexZ], [x, topY + 0.5, P.boomTailZ], 0.04, C);
  }
  beam([-ZG, apexY, apexZ], [ZG, apexY, apexZ], 0.06, C);
  // Cuarto de máquinas en la cola, sobre tierra
  const houseZ = P.boomTailZ - 0.6;
  block(1.1, 0.62, 1.05, [0, topY + 0.84, houseZ], C);
  block(1.13, 0.11, 1.08, [0, topY + 0.78, houseZ], crane.yellow);
  block(1.16, 0.07, 1.11, [0, topY + 1.18, houseZ], crane.dark);
  const gantry = new THREE.Group();
  bake(crane, { cream, yellow, dark }, gantry);
  scene.add(gantry);

  // Partes móviles: carro con cabina, cabezal, spreader telescópico y cables
  const trolley = new THREE.Group();
  const trolleyBody = new THREE.Mesh(keep(new THREE.BoxGeometry(0.78, 0.26, 0.82)), yellow);
  trolleyBody.position.y = 0.08;
  const cab = new THREE.Mesh(keep(new THREE.BoxGeometry(0.46, 0.42, 0.5)), dark);
  cab.position.set(0, -0.34, -0.62);
  const cabWindow = new THREE.Mesh(keep(new THREE.BoxGeometry(0.02, 0.16, 0.42)), glass);
  cabWindow.position.set(0.235, -0.28, -0.62);
  const cabArm = new THREE.Mesh(keep(new THREE.BoxGeometry(0.06, 0.3, 0.06)), dark);
  cabArm.position.set(0, -0.08, -0.45);
  trolley.add(trolleyBody, cab, cabWindow, cabArm);
  trolley.traverse((o) => ((o as THREEType.Mesh).castShadow = !small));
  scene.add(trolley);

  const rig = new THREE.Group();
  const head = new THREE.Mesh(keep(new THREE.BoxGeometry(0.55, 0.16, 0.42)), yellow);
  head.position.y = 0.3;
  const sl = spreaderLength(L);
  const spine = new THREE.Mesh(keep(new THREE.BoxGeometry(sl, 0.12, 0.2)), yellow);
  const endBeamGeo = keep(new THREE.BoxGeometry(0.14, 0.12, 0.98));
  const ends = [-1, 1].map((s) => {
    const m = new THREE.Mesh(endBeamGeo, yellow);
    m.position.x = (s * sl) / 2;
    return m;
  });
  const pinGeo = keep(new THREE.BoxGeometry(0.06, 0.08, 0.06));
  const pins = [0, 1, 2, 3].map((i) => {
    const m = new THREE.Mesh(pinGeo, dark);
    m.position.set(((i < 2 ? -1 : 1) * sl) / 2, -0.09, (i % 2 ? 1 : -1) * 0.42);
    return m;
  });
  rig.add(head, spine, ...ends, ...pins);
  rig.traverse((o) => ((o as THREEType.Mesh).castShadow = !small));
  scene.add(rig);

  const ropeGeo = keep(new THREE.CylinderGeometry(0.012, 0.012, 1, 6));
  const ROPE: [number, number, number, number][] = [
    [-0.28, -0.22, -0.2, -0.16],
    [-0.28, 0.22, -0.2, 0.16],
    [0.28, -0.22, 0.2, -0.16],
    [0.28, 0.22, 0.2, 0.16],
  ];
  const ropes = ROPE.map(() => {
    const m = new THREE.Mesh(ropeGeo, cableMat);
    scene.add(m);
    return m;
  });

  // ── Estado de la grúa ─────────────────────────────────────────────────
  const quayRest = { x: P.truckX, y: restY(Q + TT), z: P.laneZ };
  let gx = P.truckX; // pórtico sobre el riel (x)
  let tz = P.laneZ; // carro sobre la pluma (z)
  let sy = topY - 1.6; // altura del spreader
  let theta = 0; // balanceo de la carga (rad), en el sentido del carro
  let omega = 0;
  let vPrev = 0;
  let tzPrev = tz;
  let landing = false;
  let carry: Item | null = null;
  let moving: Item | null = null;

  function placeRig() {
    const lr = Math.max(0.4, topY - 0.05 - sy);
    const lz = tz + lr * Math.sin(theta);
    gantry.position.x = gx;
    trolley.position.set(gx, topY, tz);
    rig.position.set(gx, sy, lz);
    rig.rotation.x = -theta * 0.6;
    ROPE.forEach(([ax, az, bx2, bz], i) => {
      tmpA.set(gx + ax, topY - 0.05, tz + az);
      tmpB.set(gx + bx2, sy + 0.38, lz + bz);
      const r = ropes[i];
      r.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      r.scale.y = tmpA.distanceTo(tmpB);
      r.quaternion.setFromUnitVectors(up, tmpB.sub(tmpA).normalize());
    });
    if (carry) carry.obj.position.set(gx, sy - HANG, lz);
  }

  /** Altura de paso: libra las pilas del buque y el remolque, sin tocar la pluma. */
  function cruiseFor(it: Item) {
    let top = Math.max(fillerTop, quayRest.y + H / 2);
    for (const o of items) if (o !== it) top = Math.max(top, o.restY + H / 2 + POST);
    return cruiseHeight(top, topY);
  }

  const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  interface Step {
    begin(): number;
    update(k: number): void;
    finish?(): void;
  }
  /** El pórtico corre por el muelle y el carro por la pluma, a la vez. */
  const travel = (x: number, z: number): Step => {
    let x0 = 0;
    let z0 = 0;
    return {
      begin() {
        x0 = gx;
        z0 = tz;
        landing = false;
        return 0.7 + Math.max(Math.abs(x - x0) * 0.42, Math.abs(z - z0) * 0.3);
      },
      update(k) {
        const e = eio(k);
        gx = x0 + (x - x0) * e;
        tz = z0 + (z - z0) * e;
      },
    };
  };
  const hoist = (y: () => number, down: boolean): Step => {
    let y0 = 0;
    let y1 = 0;
    return {
      begin() {
        y0 = sy;
        y1 = y();
        landing = down;
        return 0.5 + Math.abs(y1 - y0) * 0.42;
      },
      update(k) {
        sy = y0 + (y1 - y0) * eio(k);
      },
      finish() {
        if (down) theta = omega = 0;
      },
    };
  };
  const wait = (s: number, then?: () => void): Step => ({
    begin: () => ((landing = false), s),
    update() {},
    finish: then,
  });

  function stepsFor(m: CraneMove): Step[] {
    const it = items.find((i) => i.id === m.id);
    if (!it) return [];
    const toQuay = m.to === 'quay';
    const dest = () => (toQuay ? quayRest : { x: it.homeX, y: it.homeY, z: it.homeZ });
    return [
      wait(0, () => (moving = it)),
      hoist(() => cruiseFor(it), false),
      travel(it.restX, it.restZ),
      hoist(() => it.restY + HANG, true),
      wait(0.35, () => {
        it.carried = true;
        it.lift = it.target = 0;
        carry = it;
      }),
      hoist(() => cruiseFor(it), false),
      travel(dest().x, dest().z),
      hoist(() => dest().y + HANG, true),
      wait(0.35, () => {
        const d = dest();
        it.restX = d.x;
        it.restY = d.y;
        it.restZ = d.z;
        it.at = toQuay ? 'quay' : 'home';
        it.carried = false;
        it.obj.position.set(d.x, d.y, d.z);
        carry = null;
      }),
      hoist(() => cruiseFor(it), false),
      wait(toQuay ? 1.1 : 1.8, () => (moving = null)),
    ];
  }

  const drop = items.find((i) => i.id === DROP_ID) ?? null;
  const cycle = craneCycle(
    items.map(({ id, bay, lvl, len }) => ({ id, bay, lvl, len })),
    DROP_ID,
  );
  // El ciclo arranca con la bahía siguiente: DolfTerm ya bajó en la entrada
  let next = cycle.length > 2 ? 2 : 0;
  const queue: Step[] = [];
  let step: Step | null = null;
  let stepT = 0;
  let stepDur = 0;
  const animate = !reduced && cycle.length > 0;

  if (drop && animate) {
    // Entrada: DolfTerm cuelga del spreader y baja a su lugar en el buque
    drop.carried = true;
    carry = drop;
    moving = drop;
    gx = drop.homeX;
    tz = drop.homeZ;
    sy = cruiseFor(drop);
    queue.push(
      hoist(() => drop.homeY + HANG, true),
      wait(0.35, () => {
        drop.carried = false;
        drop.obj.position.set(drop.homeX, drop.homeY, drop.homeZ);
        carry = null;
      }),
      hoist(() => cruiseFor(drop), false),
      wait(1.4, () => (moving = null)),
    );
  } else {
    sy = items.length ? cruiseFor(items[0]) : topY - 1.6;
  }
  tzPrev = tz;
  placeRig();

  function runCrane(dt: number) {
    if (!step) {
      if (!queue.length) {
        queue.push(...stepsFor(cycle[next]));
        next = (next + 1) % cycle.length;
      }
      step = queue.shift()!;
      stepDur = step.begin();
      stepT = 0;
    }
    stepT += dt;
    const k = stepDur > 0 ? Math.min(1, stepT / stepDur) : 1;
    step.update(k);
    if (k >= 1) {
      step.finish?.();
      step = null;
    }
    // Balanceo: el carro acelera sobre la pluma y la carga responde como péndulo amortiguado
    const v = (tz - tzPrev) / dt;
    const a = (v - vPrev) / dt;
    vPrev = v;
    tzPrev = tz;
    const lr = Math.max(0.4, topY - 0.05 - sy);
    const damp = landing ? 6 : 1.1;
    omega += (-(13 / lr) * Math.sin(theta) - (0.16 * a) / lr - damp * omega) * dt;
    theta = Math.max(-0.12, Math.min(0.12, theta + omega * dt));
  }

  // ── Cámara en órbita suave ────────────────────────────────────────────
  const aim = cameraTarget(compact);
  const target = new THREE.Vector3(aim.x, aim.y, aim.z);
  const baseAz = THREE.MathUtils.degToRad(compact ? 40 : 26);
  const baseEl = THREE.MathUtils.degToRad(compact ? 20 : 30);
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
    R = cameraRadius(camera.aspect, compact);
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

  // ── Selección: hover con ratón, toque en pantallas táctiles ───────────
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
      items.map((i) => i.box),
      false,
    )[0];
    return hit ? (hit.object.userData.id as string) : null;
  }
  function setHover(id: string | null) {
    if (id === hover) return;
    hover = id;
    const hi = items.find((i) => i.id === id);
    for (const i of items) {
      const stacked = hi && hi.at === 'home' && i.at === 'home' && i.bay === hi.bay && i.lvl >= hi.lvl;
      const self = hi === i;
      i.target = !i.carried && i !== moving && (stacked || self) ? 0.14 : 0;
    }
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
    const v = new THREE.Vector3(it.obj.position.x, it.obj.position.y + H / 2, it.obj.position.z).project(camera);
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

  // ── Bucle: continuo mientras la grúa trabaja; en pausa fuera de pantalla ──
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
    const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000));
    last = now;
    let busy = animate;
    const kx = reduced ? 1 : 1 - Math.pow(0.04, dt);
    cur.x += (ptr.x - cur.x) * kx;
    cur.y += (ptr.y - cur.y) * kx;
    if (Math.abs(ptr.x - cur.x) > 0.001 || Math.abs(ptr.y - cur.y) > 0.001) busy = true;
    for (const i of items) {
      if (i.carried) continue;
      if (i === moving) i.target = 0;
      const d = i.target - i.lift;
      if (Math.abs(d) > 0.0005) {
        i.lift += d * (reduced ? 1 : 1 - Math.pow(0.0005, dt));
        busy = true;
      } else i.lift = i.target;
      i.obj.position.y = i.restY + i.lift;
    }
    if (animate) runCrane(dt);
    placeRig();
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
  // Primer fotograma ya: el respaldo se va en cuanto hay escena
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
