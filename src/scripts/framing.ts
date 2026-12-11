/** Encuadre de la cámara de la pila 3D (puro, sin three, para poder probarlo). */
export const VFOV_HALF_TAN = Math.tan((15 * Math.PI) / 180);

export function cameraTarget(compact: boolean) {
  // Centrado en la terminal: buque atracado, muelle y grúa
  return { x: compact ? 0.3 : 0.2, y: compact ? 3.9 : 2.8, z: -0.6 };
}

export function cameraRadius(aspect: number, compact: boolean): number {
  const need = (compact ? 5.0 : 7.2) / (VFOV_HALF_TAN * Math.min(aspect, 1.6));
  if (!compact) return Math.max(16, need);
  // La bahía compacta también se ajusta en alto: del caballete de la grúa (8.7) al casco (−1.0).
  return Math.max(14, need, 5.0 / VFOV_HALF_TAN);
}
