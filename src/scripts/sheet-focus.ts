/** ¿El foco se fue a otro elemento fuera de las fichas? */
export function focusLeftSheets(container: { contains(n: unknown): boolean }, next: unknown): boolean {
  return next != null && !container.contains(next);
}
