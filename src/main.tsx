import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/components.css';
import { i18nReady } from './i18n/index.ts';
import { App } from './app/App.tsx';
import { registerServiceWorker, watchConnectivity, watchInstall } from './app/pwa.ts';

watchConnectivity();
watchInstall();

void i18nReady.then(() => {
  createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});

void registerServiceWorker();
