/**
 * Medidas de la terminal 3D (puras, sin three, para poder probarlas).
 * Eje x: a lo largo del muelle y del buque. Eje z: del mar (−) a tierra (+).
 * El buque atraca de costado; la grúa STS corre por el muelle y su pluma cruza sobre el buque.
 */

/** Todos los contenedores miden lo mismo (40′). */
export const BOX = { L: 2.4, H: 1.0, D: 1.05, POST: 0.075 } as const;
export const STEP = BOX.H + BOX.POST;

export interface PortLayout {
  /** Altura de la cubierta del buque y del muelle. */
  shipDeck: number;
  quayY: number;
  /** Buque: eje en z = shipZ, manga, popa, inicio de la proa y punta. */
  shipZ: number;
  beam: number;
  sternX: number;
  fullX: number;
  bowX: number;
  /** Puente de mando: centro y medio ancho en x; tope. */
  bridgeX: number;
  bridgeHalf: number;
  bridgeTop: number;
  /** Fila de los proyectos (la más cercana al muelle) y filas de relleno detrás. */
  rowZ: number;
  fillerZ: number[];
  /** Borde del muelle y su fondo. */
  quayEdgeZ: number;
  quayBackZ: number;
  /** Grúa: rieles (patas del lado mar y tierra), medio paso entre patas, altura de la pluma. */
  waterLegZ: number;
  landLegZ: number;
  legHalf: number;
  topY: number;
  /** Pluma: punta sobre el mar y cola en tierra. */
  boomTipZ: number;
  boomTailZ: number;
  /** Carril del camión bajo el pórtico y posición del remolque. */
  laneZ: number;
  truckX: number;
  trailerTop: number;
  /** Máximo de niveles en una bahía. */
  maxLevels: number;
}

export function portLayout(compact: boolean): PortLayout {
  const maxLevels = compact ? 4 : 3;
  const shipDeck = 0.75;
  const stackTop = shipDeck + maxLevels * STEP;
  return {
    shipDeck,
    quayY: 0.15,
    shipZ: -2.6,
    beam: 3.6,
    sternX: compact ? -2.75 : -5.4,
    fullX: compact ? 1.7 : 4.4,
    bowX: compact ? 2.9 : 5.8,
    bridgeX: compact ? -2.0 : -4.6,
    bridgeHalf: 0.45,
    bridgeTop: stackTop + 0.45,
    rowZ: -1.45,
    fillerZ: [-2.6, -3.75],
    quayEdgeZ: -0.6,
    quayBackZ: 3.7,
    waterLegZ: -0.25,
    landLegZ: 2.75,
    legHalf: 1.6,
    topY: stackTop + 2.3,
    boomTipZ: -5.2,
    boomTailZ: 4.0,
    laneZ: 1.25,
    truckX: 0,
    trailerTop: 0.6,
    maxLevels,
  };
}

/** Centro x de cada bahía del buque. */
export function bayX(bay: number, compact: boolean): number {
  return compact ? 0 : (bay - 1) * 2.7;
}

/** Centro y de un contenedor en el nivel `lvl` sobre una superficie a la altura `base`. */
export function restY(base: number, lvl = 0): number {
  return base + BOX.POST / 2 + BOX.H / 2 + lvl * STEP;
}

/** Distancia del centro del contenedor al spreader. */
export const HANG = BOX.H / 2 + 0.1;

/** Altura del spreader para cruzar: libra la pila más alta (`stackTop`) y nunca toca la pluma. */
export function cruiseHeight(stackTop: number, topY: number): number {
  return Math.min(topY - 0.75, stackTop + 0.35 + HANG + BOX.H / 2);
}
