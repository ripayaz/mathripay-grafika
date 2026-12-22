import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon.svg',
          'favicon-48x48.png',
          'favicon-96x96.png',
          'favicon-144x144.png',
          'apple-touch-icon.png',
          'apple-touch-icon-152x152.png',
          'apple-touch-icon-167x167.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'assets/aistudio/IMG-20261114-WA0080_db34213e.jpg',
        ],
        manifest: {
          id: '/',
          name: 'mathripay.grafika',
          short_name: 'mathripay',
          description:
            'Studio simulasi interaktif & kompendium persamaan Fisika, Mekanika Teknik, Teknik Mesin, Sipil, Industri, Kimia & Kalkulus.',
          theme_color: '#0b1120',
          background_color: '#0b1120',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          lang: 'id',
          icons: [
            {
              src: '/favicon-48x48.png',
              sizes: '48x48',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/favicon-96x96.png',
              sizes: '96x96',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/favicon-144x144.png',
              sizes: '144x144',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: [],
          globIgnores: ['assets/aistudio/**'],
          navigateFallback: null,
          maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
            /^\/favicon\.ico$/,
            /^\/favicon-[^/]+\.png$/,
            /^\/google[a-zA-Z0-9_-]+\.html$/,
          ],
          runtimeCaching: [
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pages-cache-v2',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/assets/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'static-assets-v2',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
      {
        name: 'inject-build-seo-home',
        apply: 'build',
        async transformIndexHtml(html) {
          const platformUrl =
            process.env.PUBLIC_URL ||
            process.env.SITE_URL ||
            process.env.RENDER_EXTERNAL_URL ||
            (process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
              : '') ||
            (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
            (process.env.APP_URL && !/ais-dev-/i.test(process.env.APP_URL) ? process.env.APP_URL : '');
          const baseUrl = (platformUrl || 'https://mathripay-grafika-c138.vercel.app').trim().replace(/\/+$/, '');
          const { injectSeoHtml } = await import('./server/seo.ts');
          const defaults =
            'LDDLeS50PJsgBSFC9kZpTtCKP281JEOyWx2kTkUDKSg,Uduqo9z-FuS5coXj5Xbz8DSiVQRHs44rDjstMuFxZZ8,-fsphDia20UB-YOViUqbTvdvERUNGmo4LrhOUYqqiZA';
          const extra = process.env.GOOGLE_SITE_VERIFICATION?.trim();
          const token = extra ? `${extra},${defaults}` : defaults;
          return injectSeoHtml(html, '/', baseUrl, token);
        },
      },
      // Copies src/assets into dist/ and strips unused chat-attachment uploads from dist/assets/aistudio
      {
        name: 'optimize-dist-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          const distAiStudioDir = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distAiStudioDir)) {
            const keepFiles = new Set(['IMG-20261114-WA0080_db34213e.jpg']);
            for (const entry of fs.readdirSync(distAiStudioDir)) {
              if (!keepFiles.has(entry)) {
                fs.rmSync(path.join(distAiStudioDir, entry), { recursive: true, force: true });
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 650,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules/')) return;
            if (id.includes('node_modules/three/')) return 'vendor-three';
            if (id.includes('node_modules/firebase/') || id.includes('node_modules/@firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/motion/') || id.includes('node_modules/framer-motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/lucide-react/')) return 'vendor-icons';
            if (id.includes('node_modules/qrcode/')) return 'vendor-qr';
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router/') ||
              id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
