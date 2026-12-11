import { defineConfig, fontProviders } from 'astro/config';

const latin = ['latin', 'latin-ext'];

export default defineConfig({
  site: 'https://portfolio-dev-angel-perez.vercel.app',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  fonts: [
    {
      name: 'Barlow Condensed',
      cssVariable: '--font-title',
      provider: fontProviders.google(),
      weights: [600, 700, 800],
      styles: ['normal'],
      subsets: latin,
      fallbacks: ['Arial Narrow', 'sans-serif'],
    },
    {
      name: 'Barlow',
      cssVariable: '--font-body',
      provider: fontProviders.google(),
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: latin,
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      name: 'Red Hat Mono',
      cssVariable: '--font-mono',
      provider: fontProviders.google(),
      weights: [400, 500],
      styles: ['normal'],
      subsets: latin,
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
