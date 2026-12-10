/**
 * Navegación del sitio (guías navbar y scrollspy de modern-web-guidance):
 * - Colapsada por defecto (popover). Pasa a fila cuando cabe, midiendo el ancho real.
 * - Sección activa con :target-current donde existe; si no, IntersectionObserver + aria-current.
 */
export function initNav(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;
  const inner = header.querySelector<HTMLElement>('.header-inner')!;
  const menu = header.querySelector<HTMLElement>('#site-menu')!;
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];

  let lastWidth = 0;
  function layout(): void {
    const wasOpen = menu.matches(':popover-open');
    const width = inner.clientWidth;
    const collapsed = !header!.classList.contains('is-wide');
    if (collapsed && width <= lastWidth) return; // solo remedir colapsado cuando crece
    lastWidth = width;

    header!.classList.add('is-measuring', 'is-wide');
    menu.removeAttribute('popover');
    const fits = inner.scrollWidth <= inner.clientWidth;
    if (!fits) {
      header!.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      if (wasOpen) menu.showPopover();
    }
    requestAnimationFrame(() => header!.classList.remove('is-measuring'));
  }

  const ro = new ResizeObserver(layout);
  ro.observe(header);
  ro.observe(menu);

  // Cerrar el menú al elegir un destino
  menu.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a') && menu.matches(':popover-open')) menu.hidePopover();
  });

  // Scrollspy
  const sync = (id: string | null) =>
    links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${id}`)));

  if (CSS.supports('scroll-target-group: auto')) {
    const fromCss = () => {
      const current = menu.querySelector<HTMLAnchorElement>('a:target-current');
      sync(current?.getAttribute('href')?.slice(1) ?? null);
    };
    fromCss();
    document.addEventListener('scrollend', fromCss);
  } else {
    const sections = links
      .map((a) => document.getElementById(a.getAttribute('href')!.slice(1)))
      .filter((s): s is HTMLElement => !!s);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) sync(entry.target.id);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
  }
}
