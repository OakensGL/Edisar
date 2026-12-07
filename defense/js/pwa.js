/* PWA: register the service worker and show a one-time install tip on mobile.
   The tip is menu-only (title and other menus). It never covers a match, and
   it stays off in portal builds and after the player dismisses it. */
(() => {
  if (SD.PORTAL) return;
  const STORE = 'starlight-td.installTip';
  const MENUS = { title: 1, levels: 1, armory: 1, arsenal: 1, achievements: 1, daily: 1, skins: 1 };
  const standalone = () =>
    matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true;
  const mobile = () => matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const iOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const force = !SD.PORTAL && /[?&]installtip(?:[=&]|$)/.test(location.search);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (!force && (/[?&]shot=/.test(location.search) || standalone() || !mobile() || (typeof localStorage !== 'undefined' && localStorage.getItem(STORE) === '1'))) return;

  let deferred = null, dismissed = false, armed = !!force || iOS();
  const tip = document.createElement('div');
  tip.id = 'installTip';
  tip.setAttribute('role', 'status');
  tip.innerHTML = '<span id="installMsg"></span><button type="button" id="installBtn" hidden>Install app</button><button type="button" id="installDismiss" aria-label="Dismiss">×</button>';
  document.body.appendChild(tip);
  const msg = tip.querySelector('#installMsg');
  const btn = tip.querySelector('#installBtn');
  const hide = () => {
    dismissed = true;
    tip.classList.remove('show');
    if (!force) { try { localStorage.setItem(STORE, '1'); } catch (e) {} }
  };

  if (iOS()) msg.textContent = 'Tap Share, then Add to Home Screen';
  else msg.textContent = 'Install this game on your home screen';

  function sync() {
    const st = (typeof SD !== 'undefined' && SD.state) || 'title';
    const ok = !!MENUS[st] && !dismissed && !standalone() && armed;
    tip.classList.toggle('show', ok);
  }

  if (!iOS()) {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferred = e;
      btn.hidden = false;
      armed = true;
      sync();
    });
  }
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null;
    hide();
  });
  tip.querySelector('#installDismiss').addEventListener('click', hide);
  window.addEventListener('appinstalled', hide);

  const wrap = (fn) => function (s, opt) { const r = fn.call(this, s, opt); sync(); return r; };
  if (SD.start) SD.start = wrap(SD.start);
  if (SD.Transition && SD.Transition._start) SD.Transition._start = wrap(SD.Transition._start);
  sync();
  SD.PWA = { sync, hide, visible: () => tip.classList.contains('show') };
})();
