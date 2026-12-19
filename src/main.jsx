import { render } from 'solid-js/web';
import App from './App.jsx';
import './styles/index.css';
import { PWAInstallPrompt } from './components/PWAInstallPrompt.jsx';

// Register the service worker only for production builds.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const scriptUrl = new URL('/sw.js', window.location.origin);
    const pushApiBase = import.meta.env.VITE_PUSH_API_URL;
    if (pushApiBase) scriptUrl.searchParams.set('pushApi', pushApiBase.replace(/\/$/, ''));
    navigator.serviceWorker.register(scriptUrl.toString(), { scope: '/' }).catch((error) => {
      console.error('Не удалось зарегистрировать service worker:', error);
    });
  });
}

const root = document.getElementById('root');
if (!root) throw new Error('Не найден DOM-элемент #root');

render(
  () => <><App /><PWAInstallPrompt /></>,
  root,
);
