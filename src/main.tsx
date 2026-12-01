/// <reference types="vite/client" />
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const triggerStaleBuildReload = () => {
    try {
      const key = 'dp_chunk_reload_ts';
      const now = Date.now();
      const last = parseInt(sessionStorage.getItem(key) || '0', 10);
      if (now - last < 10000) return;
      sessionStorage.setItem(key, String(now));
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  window.addEventListener('unhandledrejection', (event) => {
    const msg = String((event.reason as any)?.message || event.reason || '');
    if (
      import.meta.env.DEV &&
      (msg.includes('WebSocket closed without opened') ||
        msg.includes('failed to connect to websocket'))
    ) {
      event.preventDefault();
      return;
    }

    if (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('error loading dynamically imported module')
    ) {
      event.preventDefault();
      triggerStaleBuildReload();
    }
  });

  window.addEventListener('vite:preloadError', () => {
    triggerStaleBuildReload();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
