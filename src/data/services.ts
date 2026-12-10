import type { Service } from './types.ts';

export const services: Service[] = [
  {
    color: 'oxide',
    title: { es: 'Sistemas empresariales a medida', en: 'Custom business systems' },
    body: {
      es: 'Facturación, nómina, inventario, órdenes de servicio, logística.',
      en: 'Invoicing, payroll, inventory, service orders, logistics.',
    },
  },
  {
    color: 'ultramarine',
    title: { es: 'APIs y backends', en: 'APIs and backends' },
    body: {
      es: 'Django REST o Rust (axum), autenticación JWT, PostgreSQL.',
      en: 'Django REST or Rust (axum), JWT authentication, PostgreSQL.',
    },
  },
  {
    color: 'safety',
    title: { es: 'Aplicaciones web y móviles', en: 'Web and mobile apps' },
    body: {
      es: 'React + TypeScript y Expo / React Native.',
      en: 'React + TypeScript and Expo / React Native.',
    },
  },
  {
    color: 'green',
    title: { es: 'IA local y privada', en: 'Private, local AI' },
    body: {
      es: 'Asistentes con Ollama en tu propio servidor, sin enviar datos a la nube.',
      en: 'Assistants with Ollama on your own server, no data sent to the cloud.',
    },
  },
];
