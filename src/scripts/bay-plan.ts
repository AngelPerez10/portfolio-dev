/**
 * Plano de estiba: una celda elige la ficha de carga.
 * Escritorio: ficha lateral. Móvil (≤760px): hoja inferior no modal, con Esc y botón de cierre.
 */
import { focusLeftSheets } from './sheet-focus.ts';

const MOBILE = '(max-width: 760px)';

let root: HTMLElement | null = null;
let sheets: HTMLElement | null = null;
let current: string | null = null;
let returnFocus: HTMLElement | null = null;

const cells = () => [...(root?.querySelectorAll<HTMLButtonElement>('[data-cell]') ?? [])];
const sheetEls = () => [...(sheets?.querySelectorAll<HTMLElement>('[data-sheet]') ?? [])];
const isMobile = () => matchMedia(MOBILE).matches;

function show(id: string): HTMLElement | null {
  let target: HTMLElement | null = null;
  for (const s of sheetEls()) {
    const on = s.dataset.sheet === id;
    s.hidden = !on;
    if (on) target = s;
  }
  for (const c of cells()) c.setAttribute('aria-pressed', String(c.dataset.cell === id));
  current = id;
  return target;
}

function openMobile(target: HTMLElement, opener: HTMLElement | null) {
  returnFocus = opener;
  sheets!.classList.add('is-open');
  sheets!.scrollTop = 0;
  target.focus();
}

function closeMobile() {
  if (!sheets?.classList.contains('is-open')) return;
  sheets.classList.remove('is-open');
  returnFocus?.focus();
  returnFocus = null;
}

/** Abre la ficha de un proyecto desde fuera del plano (p. ej. la pila 3D). */
export function openSheet(id: string): void {
  if (!root) initBayPlan();
  const target = show(id);
  if (!target) return;
  const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (isMobile()) {
    openMobile(target, root!.querySelector<HTMLElement>(`[data-cell="${id}"]`));
  } else {
    document.getElementById('proyectos')?.scrollIntoView({ behavior });
    root!.querySelector<HTMLElement>(`[data-cell="${id}"]`)?.focus({ preventScroll: true });
  }
}

export function initBayPlan(): void {
  if (root) return;
  root = document.querySelector<HTMLElement>('[data-bay-plan]');
  if (!root) return;
  sheets = root.querySelector<HTMLElement>('[data-sheets]');
  const first = cells()[0]?.dataset.cell;
  if (first) show(first);

  root.addEventListener('click', (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('[data-sheet-close]')) return closeMobile();
    const cell = el.closest<HTMLButtonElement>('[data-cell]');
    if (!cell?.dataset.cell) return;
    const target = show(cell.dataset.cell);
    if (target && isMobile()) openMobile(target, cell);
  });

  // Hoja no modal: si el foco se va a otra parte de la página, la hoja se cierra y no tapa lo que sigue.
  sheets?.addEventListener('focusout', (e) => {
    if (!sheets?.classList.contains('is-open')) return;
    if (focusLeftSheets(sheets, e.relatedTarget)) {
      sheets.classList.remove('is-open');
      returnFocus = null;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobile();
  });

  matchMedia(MOBILE).addEventListener('change', () => {
    sheets?.classList.remove('is-open');
    if (current) show(current);
  });
}
