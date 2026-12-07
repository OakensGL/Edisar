/* CrazyGames HTML5 SDK v3 wrapper with a safe fallback off-portal.
   - On CrazyGames (portal build, or ?cg=1) the SDK is loaded and initialized.
   - Anywhere else (GitHub Pages, local) ads are simulated with a short countdown
     so rewarded features stay testable. Nothing here can throw into the game. */
(() => {
  const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
  const MIDGAME_MIN_GAP = 240;   // seconds between our own midgame requests
  const MIDGAME_SKIP_FIRST = 1;  // let the first match end of a session pass without an ad
  const SIM_SECONDS = 3;

  const A = {
    env: 'none',          // 'crazygames' | 'local' | 'disabled' | 'none'
    sdk: null,
    ready: false,
    busy: false,          // true while an ad (real or simulated) blocks the game
    sim: null,            // { left, kind, label } while a simulated ad runs
    lastMidgame: -1e9,
    matchEnds: 0,
    playing: false,
    _loadingStopped: false,
    _mutedBefore: null,
    get isCG() { return this.ready && (this.env === 'crazygames' || this.env === 'local'); },
  };
  const now = () => (performance && performance.now ? performance.now() : Date.now()) / 1000;
  const safe = (fn) => { try { return fn(); } catch (e) { return undefined; } };

  function wantSdk() {
    if (SD.PORTAL) return true;
    try { return /[?&]cg=1/.test(location.search); } catch (e) { return false; }
  }

  function attachSdk() {
    const cg = window.CrazyGames && window.CrazyGames.SDK;
    if (!cg) return Promise.resolve(false);
    A.sdk = cg;
    return Promise.resolve()
      .then(() => cg.init())
      .then(() => {
        A.env = cg.environment || 'crazygames';
        A.ready = A.env !== 'disabled';
        if (A.ready) safe(() => cg.game.loadingStart());
        return A.ready;
      })
      .catch(() => { A.env = 'none'; A.ready = false; return false; });
  }

  A.init = function () {
    if (!wantSdk()) return Promise.resolve(false);
    if (window.CrazyGames && window.CrazyGames.SDK) return attachSdk();
    return new Promise(resolve => {
      const s = document.createElement('script');
      s.src = SDK_URL; s.async = true;
      s.onload = () => attachSdk().then(resolve);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
      setTimeout(() => resolve(false), 8000);
    });
  };

  A.loadingStop = function () {
    if (A._loadingStopped) return;
    A._loadingStopped = true;
    if (A.isCG) safe(() => A.sdk.game.loadingStop());
  };

  A.setPlaying = function (on) {
    on = !!on;
    if (on === A.playing) return;
    A.playing = on;
    if (!A.isCG) return;
    safe(() => on ? A.sdk.game.gameplayStart() : A.sdk.game.gameplayStop());
  };

  function muteForAd() {
    if (A._mutedBefore != null || !SD.Audio || !SD.Audio.setMuted) return;
    A._mutedBefore = !!SD.Audio.muted;
    if (!A._mutedBefore) SD.Audio.setMuted(true);
  }
  function unmuteAfterAd() {
    if (A._mutedBefore == null) return;
    if (!A._mutedBefore && SD.Audio && SD.Audio.setMuted) SD.Audio.setMuted(false);
    A._mutedBefore = null;
  }

  // kind: 'rewarded' | 'midgame'. done(ok) is called exactly once.
  A.request = function (kind, done) {
    let fired = false;
    const finish = (ok) => {
      if (fired) return; fired = true;
      A.busy = false; A.sim = null;
      unmuteAfterAd();
      if (done) safe(() => done(ok));
    };
    if (A.busy) { if (done) done(false); return; }
    A.busy = true;
    if (A.isCG) {
      const wasPlaying = A.playing;
      if (wasPlaying) A.setPlaying(false);
      safe(() => A.sdk.ad.requestAd(kind, {
        adStarted: () => muteForAd(),
        adFinished: () => finish(true),
        adError: () => finish(kind === 'midgame'),
      }));
      setTimeout(() => finish(false), 90000);
      return;
    }
    // Off-portal fallback: short simulated "ad" so the feature is testable.
    muteForAd();
    A.sim = { left: SIM_SECONDS, kind, label: kind === 'rewarded' ? 'REWARDED AD (TEST)' : 'AD BREAK (TEST)', done: finish };
  };

  A.rewarded = function (done) { A.request('rewarded', done); };

  // Called at a natural break (level end / defeat). Self-throttled; the SDK throttles too.
  A.midgame = function (done) {
    A.matchEnds++;
    const t = now();
    if (A.matchEnds <= MIDGAME_SKIP_FIRST || t - A.lastMidgame < MIDGAME_MIN_GAP) { if (done) done(false); return false; }
    if (!A.isCG) { if (done) done(false); return false; } // no simulated midgames off-portal
    A.lastMidgame = t;
    A.request('midgame', done);
    return true;
  };

  A.tick = function (dt) {
    if (!A.sim) return;
    A.sim.left -= dt;
    if (A.sim.left <= 0) A.sim.done(true);
  };

  A.drawOverlay = function (g) {
    if (!A.busy) return;
    const W = SD.W, H = SD.H;
    g.save();
    g.setTransform(SD.view.scale, 0, 0, SD.view.scale, 0, 0);
    g.fillStyle = 'rgba(2,2,8,0.86)'; g.fillRect(0, 0, W, H);
    g.restore();
    const k = (SD.mobK && SD.mobK()) || 1;
    if (A.sim) {
      SD.neonText(g, A.sim.label, W / 2, H / 2 - 30, Math.round(22 * Math.min(k, 1.3)), '255,200,120', { blur: 10, fixed: true });
      SD.neonText(g, String(Math.max(1, Math.ceil(A.sim.left))), W / 2, H / 2 + 20, 48, '255,255,255', { blur: 14, fixed: true });
      SD.neonText(g, 'No ad network here, so this is a stand-in timer.', W / 2, H / 2 + 70, Math.round(13 * Math.min(k, 1.5)), '200,210,230', { blur: 4, fixed: true });
    } else {
      SD.neonText(g, 'LOADING AD…', W / 2, H / 2, Math.round(20 * Math.min(k, 1.3)), '200,210,230', { blur: 8, fixed: true });
    }
  };

  // Gameplay state follows the active screen every frame.
  A.syncPlaying = function () {
    const gm = SD.game;
    const on = !A.busy && SD.state === 'play' && gm && !gm.paused && !gm.over && !gm.score && !gm.cutscene && !gm.pickingHero;
    A.setPlaying(on);
  };

  SD.Ads = A;
})();
