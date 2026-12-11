import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOX, HANG, STEP, bayX, cruiseHeight, portLayout, restY } from '../src/scripts/port-layout.ts';

const scene = readFileSync(new URL('../src/scripts/cargo-scene.ts', import.meta.url), 'utf8');
const modes = [false, true];
const bays = (compact) => (compact ? [0] : [0, 1, 2]);

test('todos los contenedores son de 40′: no hay otro largo en la escena', () => {
  assert.equal(BOX.L, 2.4);
  assert.doesNotMatch(scene, /SIZE_40/);
  assert.match(scene, /len: L,/, 'cada contenedor usa el largo único');
  assert.match(scene, /new THREE\.BoxGeometry\(L - 0\.02, H - 0\.02, D - 0\.02\)/, 'una sola geometría para todos');
});

test('las pilas quedan dentro del buque y no tocan el puente', () => {
  for (const compact of modes) {
    const P = portLayout(compact);
    const half = P.beam / 2;
    assert.ok(P.rowZ - BOX.D / 2 > P.shipZ - half && P.rowZ + BOX.D / 2 < P.shipZ + half, 'fila dentro de la manga');
    for (const z of P.fillerZ) assert.ok(z - BOX.D / 2 > P.shipZ - half && z + BOX.D / 2 < P.shipZ + half, 'relleno dentro de la manga');
    for (const b of bays(compact)) {
      const x0 = bayX(b, compact) - BOX.L / 2;
      const x1 = bayX(b, compact) + BOX.L / 2;
      assert.ok(x0 > P.bridgeX + P.bridgeHalf, `bahía ${b} choca con el puente`);
      assert.ok(x1 < P.fullX, `bahía ${b} se sale por la proa`);
    }
    assert.ok(P.bridgeX - P.bridgeHalf > P.sternX, 'puente dentro de la popa');
    assert.ok(P.bridgeTop > restY(P.shipDeck, P.maxLevels - 1) + BOX.H / 2, 'el puente ve por encima de la carga');
  }
});

test('las bahías no se enciman', () => {
  for (let b = 0; b < 2; b++) assert.ok(bayX(b + 1, false) - bayX(b, false) > BOX.L);
});

test('la grúa: el contenedor pasa entre las patas y el camión cabe bajo el pórtico', () => {
  for (const compact of modes) {
    const P = portLayout(compact);
    assert.ok(BOX.L / 2 < P.legHalf - 0.1, 'el contenedor roza las patas');
    assert.ok(P.waterLegZ > P.quayEdgeZ && P.landLegZ < P.quayBackZ, 'patas sobre el muelle');
    assert.ok(P.laneZ - 0.55 > P.waterLegZ + 0.2 && P.laneZ + 0.55 < P.landLegZ - 0.2, 'carril entre las patas');
    assert.ok(P.boomTipZ < P.shipZ - P.beam / 2, 'la pluma llega más allá del buque');
    assert.ok(P.rowZ - BOX.D / 2 > P.shipZ - P.beam / 2 && P.quayEdgeZ > P.shipZ + P.beam / 2, 'buque atracado de costado');
  }
});

test('en el traslado, la carga libra la pila más alta y el remolque', () => {
  for (const compact of modes) {
    const P = portLayout(compact);
    const stackTop = restY(P.shipDeck, P.maxLevels - 1) + BOX.H / 2 + BOX.POST;
    const trailerTop = restY(P.quayY + P.trailerTop) + BOX.H / 2;
    const cruise = cruiseHeight(Math.max(stackTop, trailerTop), P.topY);
    const bottom = cruise - HANG - BOX.H / 2;
    assert.ok(bottom > stackTop + 0.2, `la carga atraviesa la pila (${bottom.toFixed(2)} vs ${stackTop.toFixed(2)})`);
    assert.ok(cruise + 0.38 < P.topY - 0.1, 'el cabezal choca con la pluma');
  }
  assert.equal(STEP, BOX.H + BOX.POST);
});
