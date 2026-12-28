import { loadOperatorPreferences } from './utils/operatorPreferences.js';
import { installCustomerBoundary } from './utils/customerSession.js';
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

import { prepare, isDirectory } from './locales/runtime.js';
import { extractLangFromPathname } from './context/LanguageContext.jsx';

let root;
installCustomerBoundary(() => root?.unmount(), loadOperatorPreferences().autoClearMinutes);

prepare(extractLangFromPathname(location.pathname) || 'en', isDirectory(location.pathname)).then(() => {
if (rootEl && rootEl.hasChildNodes()) {
  root = hydrateRoot(rootEl, appTree);
} else if (rootEl) {
  root = createRoot(rootEl);
  root.render(appTree);
}

});

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  import.meta.env.PROD
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {
      // Non-blocking PWA registration failure ignored gracefully
    });
  });
}
