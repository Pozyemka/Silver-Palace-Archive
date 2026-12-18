import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://silverpalace-archive.vercel.app',
  output: 'static',
  adapter: vercel(),
  integrations: [react()],
  vite: {
    esbuild: {
      drop: ['debugger'],
    },
    build: {
      sourcemap: false,
    },
    server: {
      fs: {
        strict: true,
      },
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
      },
    },
  },
});
