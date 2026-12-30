/* Asennus puhelimeen (PWA): service worker, Androidin asennuskehote ja iPhonen ohje. */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* ei offline-tukea */ }); });
  }
  var banner = document.getElementById('installBanner');
  if (!banner) return;
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (standalone) return; // jo asennettu
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var kehote = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); kehote = e; banner.hidden = false;
  });
  window.addEventListener('appinstalled', function () { banner.hidden = true; kehote = null; });

  if (ios) {
    banner.hidden = false;
    var inApp = !/Safari\//.test(ua) || /CriOS|FxiOS|EdgiOS|FBAN|FBAV|Instagram|Line\//.test(ua);
    document.getElementById('installSub').textContent = inApp
      ? 'Avaa sivu Safarissa ja lisää se Koti-valikkoon.'
      : 'Jaa-nappi → Lisää Koti-valikkoon.';
  }

  var dlg = document.getElementById('installDlg');
  function sulje() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  document.getElementById('installClose').addEventListener('click', sulje);
  document.getElementById('installOk').addEventListener('click', sulje);

  banner.addEventListener('click', function () {
    if (kehote) {
      kehote.prompt();
      kehote.userChoice.then(function (r) { if (r && r.outcome === 'accepted') banner.hidden = true; kehote = null; }).catch(function () {});
      return;
    }
    // iPhone tai selain ilman asennuskehotetta: näytetään ohje
    if (ios) document.getElementById('installTitle').textContent = 'Asenna iPhoneen';
    else {
      document.getElementById('installTitle').textContent = 'Asenna puhelimeen';
      dlg.querySelector('.ios-steps').innerHTML = '<li>Avaa selaimen valikko (kolme pistettä).</li><li>Valitse <b>Asenna sovellus</b> tai <b>Lisää aloitusnäytölle</b>.</li>';
    }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
})();
