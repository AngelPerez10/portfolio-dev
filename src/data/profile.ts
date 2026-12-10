import type { L10n } from './types.ts';

export const profile = {
  name: 'Adolfo Angel Pérez Salado',
  shortName: 'Adolfo Angel',
  role: { es: 'Ingeniero de Software Full-Stack', en: 'Full-Stack Software Engineer' } satisfies L10n,
  location: 'Manzanillo, Colima, México',
  status: { es: 'Disponible', en: 'Available' } satisfies L10n,
  mode: { es: 'Remoto', en: 'Remote' } satisfies L10n,
  pitch: {
    es: 'Construyo sistemas que las empresas usan todos los días: facturación, nómina, logística, órdenes de servicio y asistentes de IA locales. Del backend en Django o Rust a la interfaz en React.',
    en: 'I build the systems companies run on every day: invoicing, payroll, logistics, service orders and local AI assistants. From the Django or Rust backend to the React interface.',
  } satisfies L10n,
  email: 'angeelp7457@gmail.com',
  linkedin: 'https://www.linkedin.com/in/adolfo-angel-perez-salado-b83b99234',
  github: 'https://github.com/AngelPerez10',
  cv: '/cv.pdf',
  photo: '/AngelPerez.png',
} as const;
