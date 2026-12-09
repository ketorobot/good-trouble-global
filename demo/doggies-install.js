(() => {
  const button = document.querySelector('#install-demo');
  const dialog = document.querySelector('#install-help');
  const status = document.querySelector('#offline-state');
  const guide = document.querySelector('#install-guide');
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  guide.textContent = appleMobile
    ? 'In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.'
    : 'Open this page in Chrome or Edge and choose Install from the address bar or browser menu. On Android the menu may say Add to Home screen.';
  let prompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
  });
  window.addEventListener('appinstalled', () => {
    button.hidden = true;
    guide.textContent = 'Dirty Doggies has been added to your apps.';
  });
  button.addEventListener('click', async () => {
    dialog.showModal();
    if (prompt) {
      const request = prompt;
      prompt = null;
      await request.prompt();
    }
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/demo/doggies-worker.js', {scope:'/demo/dirty-doggies'})
      .then(() => navigator.serviceWorker.ready)
      .then(() => { status.textContent = 'Ready offline on this device.'; })
      .catch(() => { status.textContent = 'Offline setup failed. Reopen this page online and try again.'; });
  } else {
    status.textContent = 'Open the demo in Safari, Chrome or Edge to prepare it for offline use.';
  }
})();
