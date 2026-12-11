import type { Locale } from '../data/types.ts';

const es = {
  'meta.title': 'Adolfo Angel · Ingeniero de Software Full-Stack',
  'meta.description':
    'Adolfo Angel Pérez Salado, Ingeniero de Software Full-Stack de Manzanillo, Colima. Sistemas empresariales con Django, Rust y React. Disponible para trabajo remoto.',
  'skip': 'Saltar al contenido',

  'manifest.label': 'Manifiesto',
  'manifest.origin': 'Puerto de origen',
  'manifest.originValue': 'Manzanillo, MX',
  'manifest.destination': 'Destino',
  'manifest.status': 'Estado',
  'manifest.time': 'Hora local',

  'nav.label': 'Principal',
  'nav.menu': 'Menú',
  'nav.work': 'Proyectos',
  'nav.experience': 'Experiencia',
  'nav.stack': 'Stack',
  'nav.services': 'Servicios',
  'nav.about': 'Sobre mí',
  'nav.contact': 'Contacto',
  'lang.label': 'Idioma',
  'lang.es': 'Español',
  'lang.en': 'English',

  'hero.cta': 'Escríbeme',
  'hero.cargo': 'Ver la carga',
  'hero.codesNote': 'Los códigos de contenedor (p. ej. AAPU 260101 4) son identificadores de diseño de este sitio, no datos reales.',
  'hero.sceneLabel': 'Pila de contenedores: cada contenedor es un proyecto.',
  'hero.fallbackLabel': 'Ilustración: buque con siete contenedores, uno por proyecto, bajo una grúa pórtico.',
  'legend.label': 'Tipos de carga',
  'kind.personal': 'Personal',
  'kind.client': 'Cliente',
  'kind.own-company': 'Empresa propia',

  'work.title': 'Proyectos',
  'work.intro':
    "El plano de estiba: cada celda es un proyecto, ubicado por bahía, fila y nivel, en contenedores de 40', igual que en el buque de arriba. Elige uno para abrir su ficha de carga.",
  'work.planLabel': 'Plano de estiba de proyectos',
  'work.bay': 'Bahía',
  'sheet.type': 'Tipo',
  'sheet.stack': 'Stack',
  'sheet.position': 'Posición',
  'sheet.clientProject': 'Proyecto para cliente',
  'sheet.clientNote': 'Código privado del cliente; sin enlace ni datos reales.',
  'sheet.repo': 'Ver código en GitHub',
  'sheet.site': 'Ver sitio',
  'sheet.private': 'Repositorio privado',
  'sheet.codeNote': 'Código de contenedor: identificador de diseño de este sitio, no un dato real.',
  'sheet.close': 'Cerrar ficha',
  'sheet.open': 'Abrir ficha',

  'exp.title': 'Experiencia',
  'exp.company': 'Puerto / empresa',
  'exp.role': 'Rol',
  'exp.dates': 'Salida – llegada',
  'exp.cargo': 'Carga',
  'exp.present': 'Actualidad',
  'exp.shipyard': 'Astillero de origen',

  'stack.title': 'Stack',
  'services.title': 'Servicios',

  'about.title': 'Sobre mí',
  'about.p1':
    'Soy de Manzanillo, Colima, México. Ingeniero de Software por la Universidad de Colima, con más de 2 años de experiencia construyendo los sistemas que las empresas usan todos los días.',
  'about.p2':
    'Me muevo del backend en Django o Rust a la interfaz en React, y también trabajo con asistentes de IA locales que corren en el servidor del cliente. Estoy disponible para trabajar en remoto.',
  'about.p3':
    'También soy fundador de Jamxora Technologies, mi naviera propia: una landing pensada para que una PyME solicite una cotización.',
  'about.photoAlt': 'Retrato de Adolfo Angel Pérez Salado',

  'contact.title': 'Contacto',
  'contact.lead': '¿Tienes una vacante remota o un proyecto? Escríbeme directo o déjame un mensaje.',
  'contact.copy': 'Copiar',
  'contact.copied': 'Copiado',
  'contact.formTitle': 'Escríbeme',
  'contact.name': 'Nombre',
  'contact.email': 'Tu correo',
  'contact.message': 'Mensaje',
  'contact.send': 'Enviar',
  'contact.idle': 'Al enviar se abre tu cliente de correo con el mensaje listo.',
  'contact.ok': 'Mensaje listo: tu cliente de correo debería haberse abierto.',
  'contact.error': 'Revisa los campos marcados. También puedes escribir directo a angeelp7457@gmail.com.',
  'contact.subject': 'Contacto desde tu portafolio',
  'contact.linkedin': 'LinkedIn',
  'contact.github': 'GitHub',
  'contact.cv': 'Descargar CV',

  'footer.rights': 'Adolfo Angel Pérez Salado',
} as const;

export type UiKey = keyof typeof es;

const en: Record<UiKey, string> = {
  'meta.title': 'Adolfo Angel · Full-Stack Software Engineer',
  'meta.description':
    'Adolfo Angel Pérez Salado, Full-Stack Software Engineer from Manzanillo, Colima. Business systems with Django, Rust and React. Available for remote work.',
  'skip': 'Skip to content',

  'manifest.label': 'Manifest',
  'manifest.origin': 'Port of origin',
  'manifest.originValue': 'Manzanillo, MX',
  'manifest.destination': 'Destination',
  'manifest.status': 'Status',
  'manifest.time': 'Local time',

  'nav.label': 'Main',
  'nav.menu': 'Menu',
  'nav.work': 'Work',
  'nav.experience': 'Experience',
  'nav.stack': 'Stack',
  'nav.services': 'Services',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'lang.label': 'Language',
  'lang.es': 'Español',
  'lang.en': 'English',

  'hero.cta': 'Write to me',
  'hero.cargo': 'See the cargo',
  'hero.codesNote': 'Container codes (e.g. AAPU 260101 4) are design identifiers for this site, not real data.',
  'hero.sceneLabel': 'Container stack: each container is a project.',
  'hero.fallbackLabel': 'Illustration: a ship carrying seven containers, one per project, under a gantry crane.',
  'legend.label': 'Cargo types',
  'kind.personal': 'Personal',
  'kind.client': 'Client',
  'kind.own-company': 'Own company',

  'work.title': 'Work',
  'work.intro':
    "The stowage plan: each cell is a project, located by bay, row and tier, in 40' containers just like the ship above. Pick one to open its cargo sheet.",
  'work.planLabel': 'Project stowage plan',
  'work.bay': 'Bay',
  'sheet.type': 'Type',
  'sheet.stack': 'Stack',
  'sheet.position': 'Position',
  'sheet.clientProject': 'Client project',
  'sheet.clientNote': 'Client-owned code; no link or real data.',
  'sheet.repo': 'View code on GitHub',
  'sheet.site': 'Visit site',
  'sheet.private': 'Private repository',
  'sheet.codeNote': 'Container code: a design identifier for this site, not real data.',
  'sheet.close': 'Close sheet',
  'sheet.open': 'Open sheet',

  'exp.title': 'Experience',
  'exp.company': 'Port / company',
  'exp.role': 'Role',
  'exp.dates': 'Departure – arrival',
  'exp.cargo': 'Cargo',
  'exp.present': 'Present',
  'exp.shipyard': 'Home shipyard',

  'stack.title': 'Stack',
  'services.title': 'Services',

  'about.title': 'About',
  'about.p1':
    'I am from Manzanillo, Colima, Mexico. A Software Engineer from the Universidad de Colima with 2+ years of experience building the systems companies run on every day.',
  'about.p2':
    'I move from the Django or Rust backend to the React interface, and I also work with local AI assistants that run on the client’s own server. I am available to work remotely.',
  'about.p3':
    'I am also the founder of Jamxora Technologies, my own shipping line: a landing page designed so an SMB can request a quote.',
  'about.photoAlt': 'Portrait of Adolfo Angel Pérez Salado',

  'contact.title': 'Contact',
  'contact.lead': 'Have a remote role or a project? Email me directly or leave a message.',
  'contact.copy': 'Copy',
  'contact.copied': 'Copied',
  'contact.formTitle': 'Write to me',
  'contact.name': 'Name',
  'contact.email': 'Your email',
  'contact.message': 'Message',
  'contact.send': 'Send',
  'contact.idle': 'Sending opens your email client with the message ready.',
  'contact.ok': 'Message ready: your email client should have opened.',
  'contact.error': 'Check the highlighted fields. You can also write directly to angeelp7457@gmail.com.',
  'contact.subject': 'Contact from your portfolio',
  'contact.linkedin': 'LinkedIn',
  'contact.github': 'GitHub',
  'contact.cv': 'Download CV',

  'footer.rights': 'Adolfo Angel Pérez Salado',
};

export const ui: Record<Locale, Record<UiKey, string>> = { es, en };

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key];
}

/** Elige el texto del idioma de un valor bilingüe. */
export function l<T extends Record<Locale, string>>(locale: Locale, value: T): string {
  return value[locale];
}
