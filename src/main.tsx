import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import './index.css';
import App from './App';
import { liberarAudio } from './lib/feedback';

// iOS só libera áudio dentro de um gesto. Retomamos o AudioContext a cada toque
// (o iOS o suspende quando o app vai para segundo plano), para o bipe do cronômetro tocar.
for (const evento of ['touchend', 'pointerdown', 'click'] as const) {
  document.addEventListener(evento, liberarAudio, { passive: true, capture: true });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* fora de HTTPS ou em sandbox: segue sem modo offline */
    });
  });
}
