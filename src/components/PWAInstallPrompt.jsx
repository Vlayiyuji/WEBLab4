import { createSignal, onCleanup, onMount, Show } from 'solid-js';

export function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = createSignal(null);
  const [isOffline, setIsOffline] = createSignal(!navigator.onLine);
  const [isInstalled, setIsInstalled] = createSignal(false);

  onMount(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => { setIsInstalled(true); setInstallPrompt(null); };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setIsInstalled(standalone);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    onCleanup(() => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    });
  });

  const install = async () => {
    const promptEvent = installPrompt();
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === 'accepted') setInstallPrompt(null);
  };

  return (
    <>
      <Show when={isOffline()}>
        <div class="pwa-status pwa-status--offline" role="status" aria-live="polite">Вы офлайн. Доступны ранее загруженные страницы и изображения.</div>
      </Show>
      <Show when={!isOffline() && installPrompt() && !isInstalled()}>
        <aside class="pwa-install" aria-label="Установка MineShop">
          <div class="pwa-install__copy"><strong>MineShop как приложение</strong><span>Установите магазин на устройство для быстрого доступа.</span></div>
          <button class="pwa-install__button" type="button" onClick={install}>Установить</button>
          <button class="pwa-install__close" type="button" aria-label="Закрыть" onClick={() => setInstallPrompt(null)}>×</button>
        </aside>
      </Show>
    </>
  );
}
