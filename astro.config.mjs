import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://silverpalace-archive.vercel.app',
  output: 'static',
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
