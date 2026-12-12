/* Compartir la aplicación e instalarla como app (PWA). */
(() => {
  const $ = id => document.getElementById(id);
  const shareBtn = $('btnShare'), installBtn = $('btnInstall'), iosDlg = $('iosInstall'), toast = $('toast');

  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.remove('opacity-0');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.add('opacity-0'), 2200);
  };

  /* ---------- Tooltips en pantallas táctiles: mantener pulsado ---------- */
  document.querySelectorAll('[data-tip]').forEach(el => {
    let t;
    el.addEventListener('touchstart', () => { t = setTimeout(() => el.classList.add('tip-on'), 450); }, { passive: true });
    const off = () => { clearTimeout(t); setTimeout(() => el.classList.remove('tip-on'), 1200); };
    el.addEventListener('touchend', off);
    el.addEventListener('touchcancel', off);
  });

  /* ---------- Compartir ---------- */
  const shareUrl = () => location.protocol.startsWith('http')
    ? location.origin + location.pathname
    : document.querySelector('link[rel=canonical]').href;

  shareBtn.onclick = async () => {
    const data = { title: document.title, text: 'Simulador de ensayos mecánicos de materiales', url: shareUrl() };
    if (navigator.share) {
      try { await navigator.share(data); } catch (_) { /* cancelado */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      showToast('Enlace copiado al portapapeles');
    } catch (_) {
      prompt('Copia el enlace:', data.url);
    }
  };

  /* ---------- Instalar ---------- */
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;

  const show = on => installBtn.classList.toggle('hidden', !on);

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    show(true);
  });
  window.addEventListener('appinstalled', () => { deferred = null; show(false); showToast('Aplicación instalada'); });

  if (isIOS && !standalone()) show(true);

  installBtn.onclick = async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      if (outcome === 'accepted') show(false);
    } else if (isIOS) {
      iosDlg.showModal();
    }
  };
  $('iosClose').onclick = () => iosDlg.close();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
