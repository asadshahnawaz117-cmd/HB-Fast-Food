import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { StoreProvider } from './context/StoreContext';
import { initVoiceSynthesis } from './utils/voiceSearch';
import { initPWAInstallListener } from './hooks/usePWAInstall';

// Capture browser install prompt immediately so it is never missed before mount
initPWAInstallListener();

// Preload system speech voices immediately so the very first Search click speaks clearly
initVoiceSynthesis();

// Register PWA service worker and check for fresh icon/manifest updates immediately
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      void registration.update();
    }
  },
});

// When Vite HMR is disabled, VitePWA's dev-ready hot signal is skipped; register dev-sw explicitly
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register('/dev-sw.js?dev-sw', { scope: '/', type: 'classic' })
      .catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StoreProvider>
    <App />
  </StoreProvider>
);
