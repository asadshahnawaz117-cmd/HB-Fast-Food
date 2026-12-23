import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { initVoiceSynthesis } from './utils/voiceSearch';

// Preload system speech voices immediately so the very first Search click speaks clearly
initVoiceSynthesis();

// Register PWA service worker safely without disrupting dev preview
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);
