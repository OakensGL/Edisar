/* Boot, letterbox resize, state machine, main loop. */
(() => {
  const { W, H } = SD;
  const stage = document.getElementById('stage'), cv = document.getElementById('c'), g = cv.getContext('2d');
  const credit = document.getElementById('credit');
  SD.view = { scale: 1 };
  const standalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  function insets() {
    if (!standalone()) return { t: 0, r: 0, b: 0, l: 0 };
    const s = getComputedStyle(document.documentElement), n = v => parseFloat(s.getPropertyValue(v)) || 0;
    return { t: n('--sat'), r: n('--sar'), b: n('--sab'), l: n('--sal') };
  }
  function fit() {
    const ins = insets(), vw = Math.max(1, innerWidth - ins.l - ins.r), vh = Math.max(1, innerHeight - ins.t - ins.b);
    const w = Math.min(vw, vh * 16 / 9), h = w * 9 / 16;
    stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.setProperty('--u', (h / H) + 'px');
    stage.style.left = (ins.l + vw / 2) + 'px'; stage.style.top = (ins.t + vh / 2) + 'px';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); SD.view.scale = cv.width / W; SD.view.css = w / W;
  }
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); fit();
  SD.toLogical = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H }; };
  SD.Input.attach(cv);

  SD.state = 'title';
  SD.game = new SD.Title();
  const shot = SD.PORTAL ? null : /[?&]shot=([a-z0-9]+)/.exec(location.search);
  if (shot && shot[1] === 'crawl') {
    SD.game = new SD.Crawl({ shot: true });
    SD.state = 'crawl';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playCrawl) SD.Audio.playCrawl();
  } else if (shot && /^help\d?$/.test(shot[1])) {
    SD.game = new SD.Title({ shot: 'help', helpPage: +(shot[1].slice(4) || 0) });
    SD.state = 'title';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && shot[1] === 'levelselect') {
    SD.game = new SD.LevelSelect({ shot: true, sector: 0 });
    SD.state = 'levels';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && /^(levelcard1?|levelzoom)$/.test(shot[1])) {
    SD.game = new SD.LevelSelect({ shot: shot[1] });
    SD.state = 'levels';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && (shot[1] === 'levelselect2' || shot[1] === 'riftwake')) {
    SD.game = new SD.LevelSelect({ shot: 'riftwake', sector: 1 });
    SD.state = 'levels';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && /^ach(ievements?|ieve)(story|bosses|siege|combat|daily|secret)?$/.test(shot[1])) {
    const tabName = (/(story|bosses|siege|combat|daily|secret)$/.exec(shot[1]) || [])[1];
    SD.game = new SD.AchievementsScreen({ shot: true, tab: tabName, pick: tabName === 'combat' ? 'flawless-5' : tabName === 'bosses' ? 'mimic-medium' : tabName === 'story' ? 'chapter-2' : undefined });
    SD.state = 'achievements';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && (shot[1] === 'daily' || shot[1] === 'dailyc3')) {
    SD.game = new SD.DailyScreen({ shot: true, ch3: shot[1] === 'dailyc3' });
    SD.state = 'daily';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && /^skin(s|picker)/.test(shot[1])) {
    SD.game = new SD.SkinsScreen({ shot: shot[1] });
    SD.state = 'skins';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && SD.c3ShotRoute && SD.c3ShotRoute(shot[1])) {
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && SD.ftShotRoute && SD.ftShotRoute(shot[1])) {
    if (credit) credit.style.display = 'none';
  } else if (shot && shot[1].indexOf('arsenal') === 0) {
    SD.game = new SD.Arsenal({ shot: shot[1], from: 'title' });
    SD.state = 'arsenal';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && (shot[1] === 'armory' || shot[1] === 'joe' || shot[1] === 'bazooka' || shot[1] === 'bazookajoe' || shot[1] === 'avrillarmory' || shot[1] === 'avrillskin')) {
    const arm = new SD.Armory({ shot: shot[1] === 'armory' ? 'armory' : (shot[1].indexOf('avrill') === 0 ? 'armory' : 'joe') });
    if (shot[1] === 'avrillarmory' || shot[1] === 'avrillskin') {
      arm.progress = Object.assign({}, arm.progress || SD.Progress.load(), {
        unlocked: 9, stars: [3,3,3,3,3,3,3,3,3], siegeStars: 3, avrillStars: 5,
        avrillMedal: 1, avrillTurret: 1, avrillKilled: 1, nebulaSkin: 1, nebulaSkinOn: 1,
      });
    }
    SD.game = arm;
    SD.state = 'armory';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.playTitle) SD.Audio.playTitle();
  } else if (shot && shot[1] !== 'title') {
    SD.game = new SD.Defense({ shot: shot[1] });
    SD.state = 'play';
    if (credit) credit.style.display = 'none';
    if (SD.Audio.stopMusic) SD.Audio.stopMusic({ dur: 0.2 });
  } else {
    const stand = SD.PORTAL ? null : /[?&]stand=(\d+)/.exec(location.search);
    if (stand) {
      SD.game = new SD.Defense({ siege: true, startWave: stand[1] | 0, hero: 'oakens' });
      SD.state = 'play';
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playSiege) SD.Audio.playSiege();
    } else if (SD.Audio.playTitle) {
      SD.Audio.playTitle();
    }
  }

  const _bootStart = (s, opt = {}) => {
    if ((s === 'play' || s === 'level') && !opt.story && !opt.daily && !opt.auto && SD.C3 && SD.C3.gate(opt)) {
      if (credit) credit.style.display = 'none';
      SD.Input.takeDowns(); SD.Input.takeClicks();
      return;
    }
    if (SD.C3 && SD.C3.start(s, opt)) {
      if (credit) credit.style.display = 'none';
      SD.Input.takeDowns(); SD.Input.takeClicks();
      return;
    }
    if (s === 'play' || s === 'level') {
      SD.state = 'play';
      SD.game = new SD.Defense({ levelIndex: opt.index || 0, hero: opt.hero, auto: opt.auto, bought: opt.bought, difficulty: opt.difficulty, daily: !!opt.daily, challenge: opt.challenge, tutorial: !!opt.tutorial });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.stopMusic) SD.Audio.stopMusic();
    } else if (s === 'siege') {
      SD.state = 'play';
      SD.game = new SD.Defense({ siege: true, hero: opt.hero, auto: opt.auto, bought: opt.bought });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.stopMusic) SD.Audio.stopMusic();
    } else if (s === 'levels') {
      SD.state = 'levels';
      SD.game = new SD.LevelSelect();
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'armory') {
      SD.state = 'armory';
      SD.game = new SD.Armory({ from: opt.from });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'arsenal') {
      SD.state = 'arsenal';
      SD.game = new SD.Arsenal({ from: opt.from });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'achievements') {
      SD.state = 'achievements';
      SD.game = new SD.AchievementsScreen({ from: opt.from });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'daily') {
      SD.state = 'daily';
      SD.game = new SD.DailyScreen({ from: opt.from });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'skins') {
      SD.state = 'skins';
      SD.game = new SD.SkinsScreen({ from: opt.from });
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    } else if (s === 'crawl') {
      SD.state = 'crawl';
      SD.game = new SD.Crawl();
      if (credit) credit.style.display = 'none';
      if (SD.Audio.playCrawl) SD.Audio.playCrawl();
    } else {
      SD.state = 'title';
      SD.game = new SD.Title();
      if (credit) credit.style.display = '';
      if (SD.Audio.playTitle) SD.Audio.playTitle();
    }
    SD.Input.takeDowns(); SD.Input.takeClicks();
  };
  SD.Transition._start = _bootStart;
  SD.start = (s, opt = {}) => {
    const shotMode = !!(opt.shot || (!SD.PORTAL && typeof location !== 'undefined' && /(?:^|[?&])shot=/.test(location.search)));
    if (shotMode || !SD.game || !SD.Transition) { _bootStart(s, opt); return; }
    SD.Transition.go(s, opt);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && SD.game && SD.game.pause) SD.game.pause(true); });

  let last = 0, frames = 0;
  if (SD.Ads) SD.Ads.init().then(() => { if (frames >= 30) SD.Ads.loadingStop(); });
  function loop(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (SD.Transition) SD.Transition.tick(dt);
    if (SD.Ads) SD.Ads.tick(dt);
    if (!(SD.Ads && SD.Ads.busy)) SD.game.update(dt);
    else SD.Input.takeClicks();
    const scr = SD.game;
    g.setTransform(SD.view.scale, 0, 0, SD.view.scale, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    scr.draw(g);
    if (SD.Transition) SD.Transition.draw(g);
    if (SD.Ads) { SD.Ads.drawOverlay(g); SD.Ads.syncPlaying(); if (++frames === 30) SD.Ads.loadingStop(); }
    SD.Input.endFrame();
    SD.Audio.tick();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
