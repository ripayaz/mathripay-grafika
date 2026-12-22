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

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    let hasController = Boolean(navigator.serviceWorker.controller);
    let reloadingForSwUpdate = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hasController) {
        hasController = true;
        return;
      }
      if (reloadingForSwUpdate) return;
      reloadingForSwUpdate = true;
      window.location.reload();
    });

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
}

createRoot(document.getElementById('root')!).render(<App />);
