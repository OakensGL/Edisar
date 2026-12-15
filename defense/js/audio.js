/* Music (HTMLAudio, crossfaded) + synthesized SFX (WebAudio). Unlocked on first user gesture. */
SD.Audio = (() => {
  let ac = null, master = null, noiseBuf = null, started = false;
  let muted = SD.store.get(SD.CONFIG.storage.muted, '0') === '1';
  let want = null;
  let fades = {};
  let lastTick = 0;

  const TRACKS = {
    title:  { src: 'assets/space-dimensions-retro.ogg', loop: true,  vol: 0.52 },
    crawl:  { src: 'assets/skyfire.ogg',                 loop: false, vol: 0.48, duration: 53.355 },
    fear:   { src: 'assets/without-fear.ogg',            loop: true,  vol: 0.24 },
    battle: { src: 'assets/battle-in-the-stars.ogg',     loop: true,  vol: 0.24 },
    build:  { src: 'assets/brave-pilots.ogg',            loop: true,  vol: 0.32 },
    boss:   { src: 'assets/deathmatch.ogg',              loop: true,  vol: 0.30 },
    siege:  { src: 'assets/evil-sacrifice-archenemies.ogg', loop: true, vol: 0.28 },
    siege2: { src: 'assets/megasong.ogg',                   loop: true, vol: 0.28 },
    siege3: { src: 'assets/phase-zero.ogg',                 loop: true, vol: 0.28 },
    siege4: { src: 'assets/boss-fight-2.ogg',               loop: true, vol: 0.28 },
    avrillCut:   { src: 'assets/epic-boss-battle.ogg', loop: true, vol: 0.30 },
    avrillFight: { src: 'assets/deck-fight.ogg',       loop: true, vol: 0.30 },
    score:  { src: 'assets/space-heroes.ogg',            loop: true,  vol: 0.42 },
    win:    { src: 'assets/victory-tune.ogg',            loop: false, vol: 0.50 },
    lose:   { src: 'assets/defeated.ogg',                loop: false, vol: 0.50 },
    musicbox: { src: 'assets/music-box-spooky-waltz.ogg', loop: true,  vol: 0.46 }, // v0.5.9 hook: Aureolus_Omicron, CC0
    // v0.6.0 Chapter IV: the same CC0 music box, warped. Slower playback with pitch following the speed = out-of-tune lullaby.
    carnivalBuild: { src: 'assets/music-box-spooky-waltz.ogg', loop: true, vol: 0.30, rate: 0.94 },
    carnival:      { src: 'assets/music-box-spooky-waltz.ogg', loop: true, vol: 0.40, rate: 0.86 },
    carnivalSlow:  { src: 'assets/music-box-spooky-waltz.ogg', loop: true, vol: 0.44, rate: 0.74 },
  };
  const players = {};
  function ensure(id) {
    if (players[id]) return players[id];
    const spec = TRACKS[id];
    const a = new Audio();
    a.preload = 'auto';
    a.src = spec.src;
    a.loop = !!spec.loop;
    a.volume = 0;
    if (spec.rate) { a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = spec.rate; a.defaultPlaybackRate = spec.rate; }
    players[id] = a;
    return a;
  }
  if (SD.PORTAL) ensure('title');
  else Object.keys(TRACKS).forEach(ensure);

  function now() { return performance.now(); }

  function unlock() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    started = true;
    applyMute();
    if (lab && lab.pending) { const o = lab.pending; lab = null; if (want === 'musicbox') labStart(o); }
    if (want && !muted) playMusic(want, { restart: false, dur: 0.4 });
  }

  function applyMute() {
    if (master) master.gain.value = muted ? 0 : 0.45;
    for (const id of Object.keys(players)) {
      const p = players[id];
      p.muted = muted;
      if (muted) {
        p.volume = 0;
        try { p.pause(); } catch (e) {}
      }
    }
    if (muted) fades = {};
  }

  function setMuted(m) {
    muted = !!m;
    SD.store.set(SD.CONFIG.storage.muted, muted ? '1' : '0');
    applyMute();
    if (!muted && started && want) playMusic(want, { restart: false, dur: 0.4 });
  }
  function toggleMute() { setMuted(!muted); }

  function fadeTo(id, target, dur) {
    const p = ensure(id);
    fades[id] = { from: p.volume, to: target, t0: now(), dur: Math.max(0.05, dur) * 1000 };
  }

  function playMusic(id, opt = {}) {
    want = id || null;
    if (!id) { stopMusic(opt); return; }
    if (!started || muted) return;
    const spec = TRACKS[id];
    const p = ensure(id);
    p.loop = !!spec.loop;
    const playing = !p.paused && !p.ended;
    if (opt.restart === true) {
      try { p.currentTime = 0; } catch (e) {}
    }
    // One-shot tracks (crawl, jingles) must never auto-restart when they end.
    if (p.ended && !spec.loop && opt.restart !== true) {
      /* leave it finished */
    } else if (!playing || opt.restart === true) {
      const playP = p.play();
      if (playP && playP.catch) playP.catch(() => {});
    }
    const dur = opt.dur ?? 1.0;
    for (const k of Object.keys(players)) {
      fadeTo(k, k === id ? spec.vol : 0, dur);
    }
  }

  function stopMusic(opt = {}) {
    want = null;
    if (!started) return;
    const dur = opt.dur ?? 0.8;
    for (const k of Object.keys(players)) fadeTo(k, 0, dur);
  }

  function playTitle() { playMusic('title'); }
  function stopTitle() { if (want === 'title' || !want) stopMusic(); }
  function playCrawl() { playMusic('crawl', { restart: true }); }
  const SIEGE_TRACKS = ['siege', 'siege2', 'siege3', 'siege4'];
  function siegeTrackId() {
    const g = SD.game;
    const phase = (g && (g.siegePhase | 0)) || 0;
    return SIEGE_TRACKS[((phase % 4) + 4) % 4];
  }
  function playSiege() { playMusic(siegeTrackId(), { dur: 1.0 }); }
  function playAvrillCut() { playMusic('avrillCut', { dur: 1.0, restart: true }); }
  function playAvrillFight() { playMusic('avrillFight', { dur: 1.0, restart: true }); }
  function playWave(index) {
    if (SD.game && SD.game.cutscene) return;
    if (SD.game && SD.game.avrillFight) { playMusic('avrillFight', { dur: 0.8 }); return; }
    // LAST STAND stays on the rotating siege playlist, including flagship waves.
    if (SD.game && SD.game.endless) { playMusic(siegeTrackId(), { dur: 0.8 }); return; }
    if (SD.musicChapter === 4) { playMusic(index % 2 === 0 ? 'carnival' : 'carnivalSlow', { dur: 1.0 }); return; }
    if (index >= 9) playMusic('boss', { dur: 1.0 });
    else playMusic(index % 2 === 0 ? 'fear' : 'battle', { dur: 1.0 });
  }
  function playBuild() {
    if (SD.game && SD.game.cutscene) return;
    if (SD.game && SD.game.avrillFight) { playMusic('avrillFight', { dur: 0.8 }); return; }
    if (SD.game && SD.game.endless) { playMusic(siegeTrackId(), { dur: 0.8 }); return; }
    if (SD.musicChapter === 4) { playMusic('carnivalBuild', { dur: 1.0 }); return; }
    playMusic('build', { dur: 1.0 });
  }
  function playScore() { playMusic('score'); }
  function playWin() { playMusic('win', { restart: true, dur: 0.7 }); }
  function playLose() { playMusic('lose', { restart: true, dur: 0.7 }); }

  function tick() {
    const t = now();
    if (!lastTick) lastTick = t;
    lastTick = t;
    if (started && ac && ac.state === 'suspended' && !muted) ac.resume();
    if (muted) return;
    for (const id of Object.keys(fades)) {
      const f = fades[id], p = players[id];
      if (!p) { delete fades[id]; continue; }
      const u = Math.min(1, (t - f.t0) / f.dur);
      p.volume = Math.max(0, Math.min(1, f.from + (f.to - f.from) * u));
      if (u >= 1) {
        if (f.to <= 0.001) { p.volume = 0; try { if (!p.paused) p.pause(); } catch (e) {} }
        delete fades[id];
      }
    }
    if (started && want && !muted) {
      const spec = TRACKS[want], p = players[want];
      if (p && spec.loop && p.paused) {
        const playP = p.play();
        if (playP && playP.catch) playP.catch(() => {});
        if (p.volume < (spec.vol * 0.5) && !fades[want]) fadeTo(want, spec.vol, 0.4);
      }
    }
  }

  const ok = () => ac && started && !muted;
  function env(g, t0, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(type, f0, f1, dur, peak) {
    const t0 = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    env(g, t0, 0.006, peak, dur); o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, f0, f1, peak, q = 0.8) {
    const t0 = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    env(g, t0, 0.004, peak, dur); s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + dur + 0.02);
  }

  let lastShot = 0;
  const sfx = {
    laser() { if (!ok()) return; const t0 = ac.currentTime; if (t0 - lastShot < 0.04) return; lastShot = t0; tone('square', 1600, 420, 0.06, 0.045); },
    missile() { if (!ok()) return; tone('sawtooth', 240, 880, 0.22, 0.08); },
    ice() { if (!ok()) return; tone('sine', 920, 1400, 0.10, 0.06); tone('triangle', 1400, 700, 0.12, 0.04); },
    explode(size = 1) { if (!ok()) return; noise(0.22 + size * 0.25, 2400, 70, 0.28 + size * 0.14); tone('sine', 150, 40, 0.18 + size * 0.15, 0.2 * size); },
    place() { if (!ok()) return; tone('triangle', 520, 880, 0.12, 0.10); },
    upgrade() { if (!ok()) return; [660, 880, 1175].forEach((f, i) => setTimeout(() => ok() && tone('triangle', f, f * 1.05, 0.1, 0.1), i * 60)); },
    sell() { if (!ok()) return; tone('triangle', 700, 280, 0.16, 0.09); },
    // v0.6.0 carnival cues (synth only, no new files)
    ringWarn() { if (!ok()) return; tone('sine', 1320, 1180, 0.22, 0.05); tone('sine', 990, 880, 0.30, 0.04); },
    ringLand() { if (!ok()) return; tone('sine', 220, 70, 0.30, 0.16); tone('triangle', 1760, 1500, 0.70, 0.07); tone('sine', 2637, 2400, 0.55, 0.04); noise(0.14, 3200, 400, 0.10); },
    carouselWarn() { if (!ok()) return; [523, 622, 523, 466].forEach((f, i) => setTimeout(() => ok() && tone('square', f * 0.97, f * 0.9, 0.16, 0.035), i * 110)); },
    carouselSpin() { if (!ok()) return; [392, 466, 523, 622, 523, 466, 392, 349].forEach((f, i) => setTimeout(() => ok() && (tone('square', f, f * 0.96, 0.14, 0.04), tone('triangle', f / 2, f / 2.1, 0.16, 0.05)), i * 95)); },
    pop() { if (!ok()) return; noise(0.07, 4200, 900, 0.16); tone('sine', 900, 260, 0.08, 0.07); },
    windup() { if (!ok()) return; [0, 1, 2, 3].forEach(i => setTimeout(() => ok() && tone('square', 1500 + i * 220, 1700 + i * 220, 0.03, 0.03), i * 38)); },
    clownHonk() { if (!ok()) return; tone('sawtooth', 340, 300, 0.18, 0.06); tone('square', 170, 150, 0.2, 0.04); },
    deny() { if (!ok()) return; tone('square', 180, 90, 0.16, 0.1); },
    click() { if (!ok()) return; tone('sine', 1180, 1560, 0.04, 0.04); tone('triangle', 820, 980, 0.03, 0.025); },
    achieve() { if (!ok()) return; tone('sine', 880, 1320, 0.12, 0.07); tone('triangle', 1320, 1760, 0.16, 0.05); },
    wave() { if (!ok()) return; tone('sawtooth', 220, 660, 0.35, 0.08); [523, 659, 784].forEach((f, i) => setTimeout(() => ok() && tone('square', f, f, 0.1, 0.05), 120 + i * 80)); },
    leak() { if (!ok()) return; tone('sawtooth', 360, 80, 0.4, 0.16); noise(0.35, 900, 80, 0.25); },
    boss() { if (!ok()) return; noise(1.1, 400, 50, 0.45, 0.5); tone('sine', 70, 32, 1.0, 0.35); },
    win() { if (!ok()) return; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => ok() && tone('triangle', f, f * 1.02, 0.28, 0.12), i * 140)); },
    lose() { if (!ok()) return; tone('sawtooth', 300, 60, 0.8, 0.16); tone('sine', 140, 40, 0.9, 0.2); },
    coin() { if (!ok()) return; tone('triangle', 990, 1320, 0.07, 0.07); },
    heroMissiles() {
      if (!ok()) return;
      noise(0.55, 1800, 180, 0.22);
      tone('sawtooth', 280, 90, 0.45, 0.12);
      for (let i = 0; i < 6; i++) {
        const k = i;
        setTimeout(() => { if (!ok()) return; tone('sawtooth', 420 - k * 28, 880, 0.16, 0.06); noise(0.12, 1600, 300, 0.08); }, k * 55);
      }
    },
    heroLightning() {
      if (!ok()) return;
      noise(0.55, 3200, 90, 0.32, 0.4);
      tone('square', 90, 36, 0.5, 0.16);
      tone('sawtooth', 1400, 220, 0.22, 0.1);
      for (let i = 0; i < 4; i++) {
        const k = i;
        setTimeout(() => { if (!ok()) return; tone('square', 980 - k * 80, 140, 0.1, 0.07); noise(0.1, 2600, 200, 0.12, 0.6); }, 40 + k * 70);
      }
    },
    bossEmp() {
      if (!ok()) return;
      noise(0.45, 2800, 80, 0.28, 0.55);
      tone('square', 70, 28, 0.4, 0.18);
      tone('sawtooth', 980, 180, 0.28, 0.1);
      tone('triangle', 520, 140, 0.22, 0.08);
      for (let i = 0; i < 3; i++) {
        const k = i;
        setTimeout(() => { if (!ok()) return; tone('square', 740 - k * 90, 90, 0.1, 0.06); noise(0.1, 2200, 160, 0.1, 0.5); }, 30 + k * 55);
      }
    },
  };


  /* ---------- v0.5.9 hook: synthesized weapons-lab ambience ----------
     Low machine hum (two detuned oscillators + a slow beat), occasional electric spark
     bursts (filtered noise crackles) and a vital-signs monitor beep about once a second
     that slows down near the end of the hook (unstable patient). All routed through
     `master`, so mute silences it. */
  let lab = null;
  function labStart(opt = {}) {
    if (!ac || !master) { lab = lab || { pending: opt }; return; }
    if (lab && lab.on) return;
    const t0 = ac.currentTime;
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(1, t0 + (opt.fade ?? 2));
    out.connect(master);
    const humG = ac.createGain(); humG.gain.value = 0.16;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    humG.connect(lp).connect(out);
    const oscs = [];
    for (const [f, type, a] of [[48, 'sine', 1], [48.7, 'sine', 0.6], [96, 'triangle', 0.18], [145, 'sine', 0.06]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; g.gain.value = a;
      o.connect(g).connect(humG); o.start(t0); oscs.push(o);
    }
    // slow swell of the hum
    const lfo = ac.createOscillator(), lfoG = ac.createGain();
    lfo.frequency.value = 0.13; lfoG.gain.value = 0.05;
    lfo.connect(lfoG).connect(humG.gain); lfo.start(t0); oscs.push(lfo);
    lab = { on: true, out, oscs, t0, nextSpark: t0 + 1.5 + Math.random() * 2, nextBeep: t0 + 1.0, slowFrom: opt.slowFrom ?? 16, timer: null };
    lab.timer = setInterval(() => labTick(), 60);
  }
  function labTick() {
    if (!lab || !lab.on || !ac) return;
    const now = ac.currentTime, el = now - lab.t0;
    while (lab.nextSpark <= now + 0.25) {
      const ts = Math.max(now, lab.nextSpark);
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const tt = ts + i * (0.02 + Math.random() * 0.05), d = 0.015 + Math.random() * 0.05;
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 3500; f.Q.value = 1.2;
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.exponentialRampToValueAtTime(0.10 + Math.random() * 0.14, tt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, tt + d);
        src.connect(f).connect(g).connect(lab.out); src.start(tt); src.stop(tt + d + 0.02);
      }
      lab.nextSpark += 2.2 + Math.random() * 3.5;
    }
    while (lab.nextBeep <= now + 0.25) {
      const tb = Math.max(now, lab.nextBeep);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 1040;
      g.gain.setValueAtTime(0.0001, tb);
      g.gain.exponentialRampToValueAtTime(0.075, tb + 0.006);
      g.gain.setValueAtTime(0.075, tb + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, tb + 0.11);
      o.connect(g).connect(lab.out); o.start(tb); o.stop(tb + 0.13);
      // ~1 s interval, stretching towards ~2.4 s over the last seconds of the hook
      const slow = Math.max(0, Math.min(1, (el - lab.slowFrom) / 6));
      lab.nextBeep += 0.98 + 1.45 * slow * slow;
    }
  }
  function labStop(dur = 0.7) {
    if (!lab) return;
    if (lab.pending) { lab = null; return; }
    if (!lab.on) return;
    const L = lab; L.on = false;
    clearInterval(L.timer);
    const t = ac.currentTime;
    try {
      L.out.gain.cancelScheduledValues(t);
      L.out.gain.setValueAtTime(Math.max(0.0001, L.out.gain.value), t);
      L.out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    } catch (e) {}
    for (const o of L.oscs) { try { o.stop(t + dur + 0.05); } catch (e) {} }
    setTimeout(() => { try { L.out.disconnect(); } catch (e) {} }, (dur + 0.2) * 1000);
    if (lab === L) lab = null;
  }

  return {
    startLab: (opt) => labStart(opt), stopLab: (d) => labStop(d),
    unlock, toggleMute, setMuted,
    playMusic, stopMusic, playTitle, stopTitle, playCrawl, playSiege, playAvrillCut, playAvrillFight, siegeTrackId, playWave, playBuild, playScore, playWin, playLose,
    trackDuration: (id) => (TRACKS[id] && TRACKS[id].duration) || 0,
    get muted() { return muted; },
    get started() { return started; },
    tick,
    ...sfx,
  };
})();
