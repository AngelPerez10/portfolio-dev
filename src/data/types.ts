export type Locale = 'es' | 'en';
export type L10n = Record<Locale, string>;

export type ProjectKind = 'personal' | 'client' | 'own-company';

export interface Project {
  id: string;
  name: string;
  /** Identificador de diseño estilo ISO 6346; no es un dato real. */
  code: string;
  kind: ProjectKind;
  /** Contenedor de 40' (grande) o 20' (chico). */
  size: 40 | 20;
  /** Coordenada bahía-fila-nivel, p. ej. "03-02-84". */
  pos: string;
  /** Ubicación en la retícula del plano de estiba (columnas 2–7, filas 2–4). */
  grid: { col: number; span: 1 | 2; row: number };
  summary: L10n;
  stack: string[];
  repo?: string;
  site?: string;
}

export interface Experience {
  kind: 'job' | 'education';
  company: string;
  role: L10n;
  /** AAAA-MM */
  start: string;
  /** AAAA-MM, o null si es el puesto actual. */
  end: string | null;
  place?: L10n;
  points: L10n[];
}

export interface StackGroup {
  group: L10n;
  items: string[];
}

export interface Service {
  title: L10n;
  body: L10n;
  color: 'oxide' | 'ultramarine' | 'safety' | 'green';
}
