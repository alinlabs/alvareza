/// <reference types="vite/client" />
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  if (import.meta.env.DEV) {
    window.addEventListener('unhandledrejection', (event) => {
      const msg = String((event.reason as any)?.message || event.reason || '');
      if (
        msg.includes('WebSocket closed without opened') ||
        msg.includes('failed to connect to websocket')
      ) {
        event.preventDefault();
      }
    });
  }

  window.addEventListener('vite:preloadError', () => {
    try {
      const key = 'dp_chunk_reload';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
