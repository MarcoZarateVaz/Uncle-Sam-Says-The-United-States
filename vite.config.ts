import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';

/** CSP estricta solo en producción: el servidor de desarrollo necesita scripts en línea (S51, ADR-014). */
/** Si el propietario configura un receptor de reportes (S45-R06), la CSP permite solo Apps Script; si no, nada externo. */
const REPORTS = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{10,200}\/exec$/.test(
  process.env.VITE_REPORTS_ENDPOINT ?? '',
)
  ? ' https://script.google.com https://script.googleusercontent.com'
  : '';
/** Cuentas opcionales (ADR-031): si el propietario configura Supabase, la CSP permite solo ese proyecto. */
const SUPABASE_URL = /^https:\/\/[a-z0-9]{10,40}\.supabase\.co$/.test(process.env.VITE_SUPABASE_URL ?? '')
  ? ` ${process.env.VITE_SUPABASE_URL} ${(process.env.VITE_SUPABASE_URL ?? '').replace('https://', 'wss://')}`
  : '';
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${REPORTS}${SUPABASE_URL}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'uss-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      ),
  };
}

// GitHub Pages sirve el proyecto en /<repo>/ (S05, S51). Se puede cambiar con BASE_PATH.
const base = process.env.BASE_PATH ?? '/Uncle-Sam-Says-The-United-States/';

export default defineConfig({
  base,
  plugins: [
    react(),
    cspPlugin(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Uncle Sam Says',
        short_name: 'Uncle Sam Says',
        description: 'Prepárate para la naturalización estadounidense: civismo, inglés y entrevista.',
        lang: 'en',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F8F4EA',
        theme_color: '#0A3161',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,webmanifest}'],
        // Subconjuntos de fuente que ningún idioma de la app usa (S10).
        globIgnores: ['**/*cyrillic*', '**/*greek*', '404.html'],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    css: false,
  },
});
