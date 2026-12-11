/** Hora local del puerto de origen (Manzanillo, Colima; UTC−6 todo el año). */
export const PORT_ZONE = 'America/Mexico_City';

export function portTime(at: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: PORT_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(at);
}

/** Mantiene al día los <time data-port-clock>, alineado al cambio de minuto. */
export function startPortClock(root: ParentNode = document): () => void {
  const els = [...root.querySelectorAll<HTMLTimeElement>('time[data-port-clock]')];
  if (!els.length) return () => {};
  let timer = 0;
  const paint = () => {
    const now = new Date();
    for (const el of els) {
      const out = el.querySelector<HTMLElement>('[data-port-clock-hm]');
      if (out) out.textContent = portTime(now, document.documentElement.lang || 'es');
      el.dateTime = now.toISOString();
      el.classList.add('is-live');
    }
    timer = window.setTimeout(paint, 60_000 - (now.getTime() % 60_000) + 50);
  };
  paint();
  return () => clearTimeout(timer);
}
