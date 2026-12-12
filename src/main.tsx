import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function syncIosStandaloneSafeArea() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (!isIOS) return;

  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
    'padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);';
  document.documentElement.appendChild(probe);
  const cs = window.getComputedStyle(probe);
  const envTop = parseFloat(cs.paddingTop) || 0;
  const envBottom = parseFloat(cs.paddingBottom) || 0;
  probe.remove();

  const isLandscape = window.innerWidth > window.innerHeight;
  const screenEdge = isLandscape ? window.screen.width : window.screen.height;
  const fillsWholeScreen = screenEdge > 0 && window.innerHeight >= screenEdge - 12;

  let topFallback = 0;
  let bottomFallback = 0;

  if (fillsWholeScreen) {
    if (envTop === 0 && !isLandscape) {
      topFallback = screenEdge >= 852 ? 56 : screenEdge >= 812 ? 48 : 22;
    }
    if (envBottom === 0 && screenEdge >= 812) {
      bottomFallback = isLandscape ? 16 : 24;
    }
  }

  document.documentElement.style.setProperty('--ios-safe-top-fallback', `${topFallback}px`);
  document.documentElement.style.setProperty('--ios-safe-bottom-fallback', `${bottomFallback}px`);
}

syncIosStandaloneSafeArea();
window.addEventListener('resize', syncIosStandaloneSafeArea);
window.addEventListener('orientationchange', syncIosStandaloneSafeArea);

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('ServiceWorker registered:', reg.scope);
        reg.update().catch(() => {});
      })
      .catch((err) => console.log('ServiceWorker registration failed:', err));
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
