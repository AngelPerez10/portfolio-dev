import type { Experience } from './types.ts';

export const experience: Experience[] = [
  {
    kind: 'job',
    company: 'Grupo Intrax GPS',
    role: { es: 'Ingeniero de Software', en: 'Software Engineer' },
    start: '2026-01',
    end: null,
    points: [
      {
        es: 'Plataforma web interna que centraliza y automatiza procesos administrativos, operativos y de mantenimiento.',
        en: 'Internal web platform that centralizes and automates administrative, operational and maintenance processes.',
      },
      {
        es: 'Módulos de facturación, nómina, inventario, órdenes de servicio, control de herramientas y gastos operativos.',
        en: 'Modules for invoicing, payroll, inventory, service orders, tool control and operating expenses.',
      },
      {
        es: 'Reportes en PDF, horas extra vinculadas a clientes y trazabilidad para la toma de decisiones.',
        en: 'PDF reports, overtime linked to clients and traceability for decision-making.',
      },
    ],
  },
  {
    kind: 'job',
    company: 'ATR Servicios Logísticos',
    role: { es: 'Desarrollador Full-Stack', en: 'Full-Stack Developer' },
    start: '2025-08',
    end: '2025-12',
    points: [
      {
        es: 'Sistema integral de gestión de transporte: programación de viajes, facturación, nómina, taller y control de diésel.',
        en: 'End-to-end transport management system: trip scheduling, invoicing, payroll, workshop and diesel control.',
      },
      {
        es: 'Frontend React + TypeScript + TailwindCSS; backend Django REST Framework.',
        en: 'React + TypeScript + TailwindCSS frontend; Django REST Framework backend.',
      },
      {
        es: 'Arquitectura con autenticación JWT y control de accesos por usuario; archivos en Cloudinary.',
        en: 'JWT authentication architecture with per-user access control; files on Cloudinary.',
      },
    ],
  },
  {
    kind: 'job',
    company: 'Grupo Integra Comunicaciones',
    role: { es: 'Desarrollador Backend', en: 'Backend Developer' },
    start: '2025-01',
    end: '2025-06',
    points: [
      {
        es: 'Plataforma de órdenes de servicio y validación digital de documentación.',
        en: 'Service-order platform with digital document validation.',
      },
      {
        es: 'Captura de firmas digitales y evidencia fotográfica con validación de tipo y tamaño.',
        en: 'Digital signature and photo-evidence capture with type and size validation.',
      },
      {
        es: 'Almacenamiento en Cloudinary y despliegue en Render.',
        en: 'Cloudinary storage and deployment on Render.',
      },
    ],
  },
  {
    kind: 'education',
    company: 'Universidad de Colima',
    role: { es: 'Ingeniería de Software', en: 'Software Engineering' },
    start: '2021-08',
    end: '2025-08',
    place: { es: 'Colima, México', en: 'Colima, Mexico' },
    points: [],
  },
];
