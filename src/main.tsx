import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const last = Number(sessionStorage.getItem('mg_preload_reload') || 0);
      if (Date.now() - last > 10000) {
        event.preventDefault();
        sessionStorage.setItem('mg_preload_reload', String(Date.now()));
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

const SW_CLEANUP_VERSION = '2';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const initServiceWorker = async () => {
    try {
      let needsCleanup = false;
      try {
        needsCleanup = localStorage.getItem('mg_sw_v') !== SW_CLEANUP_VERSION;
      } catch {
        needsCleanup = false;
      }

      if (needsCleanup) {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(
            keys
              .filter((k) => !k.endsWith('-v2') && !k.includes('fonts-cache'))
              .map((k) => caches.delete(k)),
          );
        }
        try {
          localStorage.setItem('mg_sw_v', SW_CLEANUP_VERSION);
        } catch {
          // ignore storage quota/privacy restrictions
        }
      }

      registerSW({
        immediate: true,
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          void registration.update().catch(() => {});
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              void registration.update().catch(() => {});
            }
          });
        },
      });
    } catch {
      // ignore service worker registration error in restricted preview contexts
    }
  };

  void initServiceWorker();
}

createRoot(document.getElementById('root')!).render(<App />);
