import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';
import './styles/controls.css';

const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (rootEl && rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, appTree);
} else if (rootEl) {
  createRoot(rootEl).render(appTree);
}

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  import.meta.env.PROD
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Non-blocking PWA registration failure ignored gracefully
    });
  });
}
