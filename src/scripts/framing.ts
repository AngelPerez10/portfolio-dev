/** Encuadre de la cámara de la pila 3D (puro, sin three, para poder probarlo). */
export const VFOV_HALF_TAN = Math.tan((15 * Math.PI) / 180);

export function cameraTarget(compact: boolean) {
  return { x: compact ? 1.2 : 0.9, y: compact ? 2.8 : 2.0, z: 0 };
}

export function cameraRadius(aspect: number, compact: boolean): number {
  const need = (compact ? 4.4 : 6.0) / (VFOV_HALF_TAN * Math.min(aspect, 1.6));
  if (!compact) return Math.max(14, need);
  // La bahía compacta también se ajusta en alto: de la grúa (6.6) al casco (−1.0), con margen.
  return Math.max(13, need, 3.9 / VFOV_HALF_TAN);
}
