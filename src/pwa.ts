// Registers the SafeBox service worker (public/sw.js) in production builds.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || '/';
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Installability is a bonus; the app works fine without a service worker.
    });
  });
}
