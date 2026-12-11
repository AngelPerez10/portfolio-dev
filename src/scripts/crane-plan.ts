/** Plan de movimientos de la grúa (puro, sin three, para poder probarlo). */
export interface StowedBox {
  id: string;
  bay: number;
  lvl: number;
  len: number;
}
export interface CraneMove {
  id: string;
  to: 'quay' | 'home';
}

/**
 * Un ciclo completo: cada contenedor que está en el tope de su bahía va al muelle
 * y regresa a su lugar. Empieza por `first` y sigue por bahía.
 */
export function craneCycle(items: StowedBox[], first: string): CraneMove[] {
  const tops = new Map<number, StowedBox>();
  for (const it of items) {
    const cur = tops.get(it.bay);
    if (!cur || it.lvl > cur.lvl) tops.set(it.bay, it);
  }
  const order = [...tops.values()].sort((a, b) => a.bay - b.bay);
  const i = order.findIndex((t) => t.id === first);
  const rotated = i > 0 ? [...order.slice(i), ...order.slice(0, i)] : order;
  return rotated.flatMap((t) => [
    { id: t.id, to: 'quay' as const },
    { id: t.id, to: 'home' as const },
  ]);
}

/** El spreader es telescópico: se ajusta al largo del contenedor (20′ o 40′). */
export function spreaderLength(len: number): number {
  return len - 0.16;
}
