/* v0.5.2 galaxy map: textured rotating planets, flowing routes, next-level marker,
   level info card, chapter nebulae with parallax, and a zoom into the chosen planet.
   Subclasses the original SD.LevelSelect, so saves and the 2-page chapter switch are unchanged. */
(() => {
  const W = SD.W, H = SD.H;
  const Old = SD.LevelSelect;
  const FONT = () => SD.CONFIG.font;

  const PLANET_RGB = {
    orbital: '90,150,200', belt: '180,150,110', moon: '170,180,190',
    dock: '200,170,90', canyon: '140,120,200', void: '80,90,140',
    wreck: '160,110,80', storm: '90,160,190', apex: '200,120,90',
    veil: '60,180,180', spur: '200,150,90', well: '70,200,130',
    trench: '140,200,230', echo: '170,120,230', horizon: '230,120,70',
    cinder: '230,110,50', knife: '180,200,210', rift: '150,110,230',
    meridian: '190,180,140', umbra: '160,80,230',
    breach: '230,110,110', relay: '255,90,210', cradle: '230,80,180', ghostline: '70,210,200', reunion: '170,190,255',
    mirror: '110,240,210', spine: '220,190,130', citadel: '240,120,70', heart: '255,200,110',
  };
  const FINALE = { 8: 1, 19: 1, 28: 1 };       // L9, L20, L29
  const SIGNATURE = { 2: 1, 5: 1, 14: 1, 22: 1, 25: 1 }; // + Mother Siphon, The Mimic
  const FEATURE_ORDER = ['siphon', 'bulwark', 'lancer', 'splinter', 'shade', 'mender', 'hive', 'wraith', 'razor', 'juggernaut', 'cryo', 'shielded', 'armored'];
  const FEATURE_NAME = { siphon: 'SIPHON', bulwark: 'BULWARK', lancer: 'LANCER', splinter: 'SPLINTER', shade: 'SHADE', mender: 'MENDER', hive: 'HIVE POD', wraith: 'WRAITH', razor: 'RAZOR', juggernaut: 'JUGGERNAUT', cryo: 'CRYO', shielded: 'SHIELDED', armored: 'ARMORED' };
  const NEB = [
    { base: ['#04050e', '#090820'], far: ['60,110,255', '150,80,230', '230,80,170', '240,190,90'], near: ['110,170,255', '190,120,255', '255,150,210'] },
    { base: ['#030a0d', '#06141a'], far: ['40,220,200', '60,230,140', '255,130,60', '210,80,200'], near: ['90,255,230', '120,255,170', '255,170,100'] },
    { base: ['#0e0208', '#1a0412'], far: ['255,60,110', '255,150,60', '200,60,255', '255,210,120'], near: ['255,110,160', '255,190,110', '230,120,255'] },
  ];
  const ROUTE_RGB = ['110,200,255', '110,255,200', '255,130,180'];
  const SEC_START = [0, 9, 20], SEC_END = () => [9, 20, SD.CONFIG.levels.length];
  const secOf = (i) => (i >= 20 ? 2 : i >= 9 ? 1 : 0);

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const ease = u => u * u * (3 - 2 * u);

  /* ---------- best score per level / difficulty ---------- */
  const LB_KEY = 'starlight-td-lvbest';
  SD.LevelBest = {
    load() { try { const v = JSON.parse(SD.store.get(LB_KEY, '{}')); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } },
    get(i, diff) { const v = this.load(); return ((v[i] || {})[diff] | 0); },
    record(i, diff, score) {
      const v = this.load(); v[i] = v[i] || {};
      const isBest = score > (v[i][diff] | 0);
      if (isBest) { v[i][diff] = score; SD.store.set(LB_KEY, JSON.stringify(v)); }
      return isBest;
    },
  };
  const DP = SD.Defense.prototype;
  const origScore = DP.openLevelScore;
  DP.openLevelScore = function () {
    origScore.call(this);
    const s = this.score;
    if (!s || !s.level || s.daily || s.levelScore != null) return;
    s.levelScore = SD.Daily.scoreOf(s);
    s.levelBest = this.shot ? true : SD.LevelBest.record(this.levelIndex, s.difficulty || 'easy', s.levelScore);
  };
  const origDrawScore = DP.drawScore;
  DP.drawScore = function (g) {
    origDrawScore.call(this, g);
    const s = this.score;
    if (!s || !s.level || s.daily || s.levelScore == null) return;
    SD.neonText(g, 'SCORE  ' + s.levelScore, W / 2 + 288, 70, 14, '255,220,120', { blur: 6, align: 'right' });
    if (s.levelBest) SD.neonText(g, 'NEW BEST', W / 2 + 288, 90, 12, '80,255,180', { blur: 8, align: 'right', alpha: 0.7 + 0.3 * Math.sin(this.T * 6) });
  };

  /* ---------- procedural art caches ---------- */
  const texCache = {}, shadeCache = {}, nebCache = {};

  function planetTex(i, rgb, r) {
    const key = i + ':' + r;
    if (texCache[key]) return texCache[key];
    const w = Math.ceil(r * 4), h = Math.ceil(r * 2) + 2;
    const c = SD.mkCanvas(w, h), b = c.getContext('2d');
    const [R, G, B] = rgb.split(',').map(Number);
    const rnd = rng(i * 7919 + 17);
    b.fillStyle = `rgb(${R},${G},${B})`; b.fillRect(0, 0, w, h);
    const banded = i % 3 !== 1;
    if (banded) {
      let y = 0;
      while (y < h) {
        const bh = 3 + rnd() * r * 0.45, light = rnd() > 0.5;
        b.fillStyle = light ? `rgba(255,255,255,${0.05 + rnd() * 0.12})` : `rgba(0,0,20,${0.06 + rnd() * 0.16})`;
        b.fillRect(0, y, w, bh); y += bh;
      }
    }
    const n = banded ? 10 : 22;
    for (let k = 0; k < n; k++) {
      const x = rnd() * w, y = rnd() * h, rad = r * (0.12 + rnd() * (banded ? 0.28 : 0.4)), light = rnd() > 0.45;
      const col = light ? '255,255,255' : '0,0,20';
      const a = (light ? 0.10 : 0.2) + rnd() * 0.1;
      for (const dx of [-w, 0, w]) {
        const gr = b.createRadialGradient(x + dx, y, 0, x + dx, y, rad);
        gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
        b.fillStyle = gr; b.beginPath(); b.arc(x + dx, y, rad, 0, 6.2832); b.fill();
      }
    }
    return (texCache[key] = c);
  }

  function planetShade(rgb, r) {
    const key = rgb + ':' + r;
    if (shadeCache[key]) return shadeCache[key];
    const pad = 8, s = Math.ceil(r * 2) + pad * 2, o = s / 2;
    const c = SD.mkCanvas(s, s), b = c.getContext('2d');
    const gr = b.createRadialGradient(o - r * 0.38, o - r * 0.42, r * 0.05, o, o, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.28)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0)');
    gr.addColorStop(0.72, 'rgba(0,0,16,0.38)');
    gr.addColorStop(1, 'rgba(0,0,14,0.86)');
    b.fillStyle = gr; b.beginPath(); b.arc(o, o, r, 0, 6.2832); b.fill();
    b.strokeStyle = `rgba(${rgb},0.65)`; b.lineWidth = 2.2; b.beginPath(); b.arc(o, o, r - 0.6, 0, 6.2832); b.stroke();
    b.strokeStyle = 'rgba(235,245,255,0.35)'; b.lineWidth = 1; b.beginPath(); b.arc(o, o, r, 3.5, 5.1); b.stroke();
    return (shadeCache[key] = { c, pad });
  }

  function nebulaLayer(kind, ch) {
    const key = kind + ch;
    if (nebCache[key]) return nebCache[key];
    const pal = NEB[ch], w = 560, h = 320;
    const c = SD.mkCanvas(w, h), b = c.getContext('2d');
    const rnd = rng((ch + 1) * 4421 + (kind === 'far' ? 3 : 91));
    if (kind === 'far') {
      const gr = b.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, pal.base[0]); gr.addColorStop(1, pal.base[1]);
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
      b.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 24; k++) {
        const rgb = pal.far[(rnd() * pal.far.length) | 0];
        SD.glow(b, rnd() * w, rnd() * h, 70 + rnd() * 170, 50 + rnd() * 110, rgb, 0.05 + rnd() * 0.09);
      }
      b.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 7; k++) SD.glow(b, rnd() * w, rnd() * h, 80 + rnd() * 120, 22 + rnd() * 30, '1,1,8', 0.32);
    } else {
      b.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 16; k++) {
        const rgb = pal.near[(rnd() * pal.near.length) | 0];
        SD.glow(b, rnd() * w, rnd() * h, 34 + rnd() * 80, 14 + rnd() * 34, rgb, 0.05 + rnd() * 0.08);
      }
    }
    return (nebCache[key] = c);
  }

  function starPoints() {
    const pts = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 0.42 : 1; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    return pts;
  }
  const STAR = starPoints();
  function drawStar(g, x, y, rad, rgb, filled) {
    g.beginPath();
    STAR.forEach((p, k) => k ? g.lineTo(x + p[0] * rad, y + p[1] * rad) : g.moveTo(x + p[0] * rad, y + p[1] * rad));
    g.closePath();
    if (filled) {
      g.fillStyle = `rgba(${rgb},0.22)`; g.save(); g.translate(x, y); g.scale(1.45, 1.45); g.translate(-x, -y); g.fill(); g.restore();
      g.beginPath();
      STAR.forEach((p, k) => k ? g.lineTo(x + p[0] * rad, y + p[1] * rad) : g.moveTo(x + p[0] * rad, y + p[1] * rad));
      g.closePath();
      g.fillStyle = `rgb(${rgb})`; g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.9; g.stroke();
    } else {
      g.strokeStyle = 'rgba(190,200,220,0.42)'; g.lineWidth = 1.2; g.stroke();
    }
  }
  function drawStars(g, x, y, slots, rad, gap) {
    for (let k = 0; k < 3; k++) {
      const id = slots[k];
      drawStar(g, x + (k - 1) * gap, y, rad, id ? SD.DIFFICULTY[id].rgb : '170,180,200', !!id);
    }
  }
  function label(g, txt, x, y, size, rgb, align, alpha) {
    g.save();
    g.font = `bold ${size}px ${FONT()}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(2,3,12,0.85)'; g.lineJoin = 'round';
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.strokeText(txt, x, y); g.fillStyle = `rgb(${rgb})`; g.fillText(txt, x, y);
    g.restore();
  }
  function wrap(g, txt, maxW, size, maxLines) {
    g.save(); g.font = `bold ${SD.mobText(size)}px ${FONT()}`;
    const words = String(txt || '').split(/\s+/), lines = []; let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    g.restore();
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
    return lines;
  }

  /* ---------- level facts ---------- */
  const factCache = {};
  function levelFacts(i) {
    if (factCache[i]) return factCache[i];
    const L = SD.CONFIG.levels[i], E = SD.CONFIG.enemies;
    const seen = {}; let boss = '';
    L.waves.forEach(w => w.groups.forEach(gr => { const d = E[gr[0]]; if (!d) return; if (d.boss) boss = d.name; else seen[gr[0]] = 1; }));
    const feat = FEATURE_ORDER.filter(t => seen[t]).slice(0, 3).map(t => FEATURE_NAME[t]);
    return (factCache[i] = { boss, feat });
  }

  /* ---------- the map ---------- */
  SD.LevelSelect = class extends Old {
    constructor(opt = {}) {
      super(opt);
      const shot = opt.shot;
      this.shot = !!shot;
      this.shotKind = typeof shot === 'string' ? shot : (shot ? 'levelselect' : null);
      if (shot) { this.progress = this.shotProgress2(this.shotKind); this.difficulty = SD.diffId(this.progress.difficulty); }
      this.focus = null;
      this.zoom = null;
      this.par = 0;
      this.nebMix = 0;
      this.skyStars = [[70, 0.010, 4, 0.5, 1.0], [46, 0.026, 9, 1.0, 1.6], [18, 0.055, 16, 1.4, 2.2]].map(L => ({
        f: L[1], v: L[2], list: Array.from({ length: L[0] }, () => ({ x: Math.random() * W, y: Math.random() * H, s: L[3] + Math.random() * (L[4] - L[3]), a: 0.3 + Math.random() * 0.6, tw: Math.random() * 6.28 })),
      }));
      this.playBtn = { x: 0, y: 0, w: 160, h: 58, label: 'PLAY', size: 26, rgb: '255,220,120' };
      this.contBtn = { x: 0, y: 0, w: 190, h: 50, label: 'CONTINUE', size: 20, rgb: '255,220,120' };
      this.starPanel = { x: 745, y: 36, w: 290, h: 56 };
      this.ch1Btn.x = W / 2 - 236; this.ch1Btn.w = 200; this.ch1Btn.label = 'I  ·  LAST STATION';
      this.ch2Btn.x = W / 2 - 20; this.ch2Btn.w = 200; this.ch2Btn.label = 'II  ·  RIFT WAKE';
      this.ch3Btn = { x: W / 2 + 206, y: this.ch2Btn.y, w: 220, h: this.ch2Btn.h, label: "III  ·  NEBULA'S HEART", rgb: '255,130,180', size: this.ch2Btn.size, fill: this.ch2Btn.fill, drop: true };
      this.nebW = [1, 0, 0];
      if (shot) {
        if (this.shotKind === 'levelcard') { this.setSector(1); this.focus = 14; }
        else if (this.shotKind === 'levelcard1') { this.setSector(0); this.focus = 8; }
        else if (this.shotKind === 'levelzoom') { this.setSector(1); this.zoom = { i: 11, t: 0.27, dur: 0.42, frozen: true }; }
        else if (this.shotKind === 'riftwake') this.setSector(1);
        else if (this.shotKind === 'heart') this.setSector(2);
      } else if (opt.sector != null) this.setSector(opt.sector);
      else if (this.nextIdx() >= 20 && this.chapter3Unlocked()) this.setSector(2);
      else if (this.nextIdx() >= 9 && this.chapter2Unlocked()) this.setSector(1);
      this.nebMix = this.sector;
      this.nebW = [0, 1, 2].map(k => (k === this.sector ? 1 : 0));
    }

    shotProgress2(kind) {
      const z = () => Array.from({ length: SD.CONFIG.levels.length }, () => 0);
      const ch2 = kind !== 'levelselect' && kind !== 'levelcard1';
      const n = kind === 'heart' ? 26 : ch2 ? 16 : 7;
      const easy = z().map((_, i) => (i < n - 1 ? (i % 4 === 3 ? 2 : 3) : 0));
      const med = z().map((_, i) => (i < n - 1 && i % 3 !== 2 ? (i % 4 === 0 ? 3 : 2) : 0));
      const hard = z().map((_, i) => (i < n - 1 && i % 5 === 0 ? (i % 2 ? 1 : 2) : 0));
      if (kind === 'levelcard1') { for (let i = 0; i < 8; i++) { easy[i] = 3; } easy[8] = 0; }
      return SD.migrateDiffStars({ unlocked: kind === 'levelcard1' ? 9 : n, stars: easy.slice(), diffStars: { easy, medium: med, hard }, difficulty: 'medium', siegeBest: 24850, siegeBestWave: 22, siegeStars: 2, bought: [], avrillStars: 0 });
    }

    cleared(i) { return SD.starSlots(this.progress, i).some(Boolean); }
    chapter3Unlocked() { return (this.progress.unlocked | 0) >= 21; }
    nextIdx() {
      const top = Math.min(SD.CONFIG.levels.length, this.progress.unlocked | 0);
      for (let i = 0; i < top; i++) if (!this.cleared(i)) return i;
      return Math.max(0, top - 1);
    }

    buildCards() {
      const orbits = [
        [[110, 250], [215, 350], [330, 240], [445, 345], [560, 235], [675, 345], [790, 245], [885, 345], [940, 268]],
        [[70, 245], [158, 345], [246, 240], [334, 345], [422, 235], [510, 345], [598, 240], [686, 345], [774, 245], [862, 345], [945, 268]],
        [[95, 345], [200, 262], [305, 360], [415, 265], [525, 365], [635, 268], [745, 362], [850, 272], [942, 330]],
      ];
      const sec = this.sector | 0;
      const start = SEC_START[sec] || 0, end = SEC_END()[sec] || 9;
      const orbit = orbits[sec] || orbits[0];
      const base = sec === 1 ? 21 : sec === 2 ? 25 : 26;
      this.cards = SD.CONFIG.levels.slice(start, end).map((lv, k) => {
        const i = start + k, pos = orbit[k] || [80 + (k % 6) * 140, 240 + (k % 2) * 140];
        const scale = FINALE[i] ? 1.4 : SIGNATURE[i] ? 1.18 : 1;
        const r = Math.round(base * scale);
        return { i, lv, x: pos[0], y: pos[1], w: r * 3, h: r * 3, r, scale };
      });
      this.segs = [];
      for (let k = 0; k < this.cards.length - 1; k++) {
        const a = this.cards[k], b = this.cards[k + 1];
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), bend = (k % 2 ? 1 : -1) * len * 0.16;
        this.segs.push({ a, b, cx: (a.x + b.x) / 2 - dy / len * bend, cy: (a.y + b.y) / 2 + dx / len * bend, len });
      }
    }

    setSector(s) { this.sector = Math.max(0, Math.min(2, s | 0)); this.buildCards(); this.focus = null; }

    cardOf(i) { return this.cards.find(c => c.i === i) || null; }

    startLevel(c) {
      if (this.zoom) return;
      const diff = SD.clampDiff(this.progress, c.i, this.difficulty);
      SD.Audio.click();
      this.zoom = { i: c.i, t: 0, dur: 0.42, opt: { index: c.i, difficulty: diff } };
    }
    finishZoom() {
      const z = this.zoom; if (!z || z.done || z.frozen) return;
      z.done = true;
      const T = SD.Transition;
      if (T && T._apply) { T._apply('level', z.opt); T.dir = -1; T.t = 0; T.dur = 0.2; T.pending = null; }
      else SD.start('level', z.opt);
    }

    cardRect() { return { x: 366, y: 444, w: 644, h: 124 }; }
    diffRowRect(k) { const r = this.cardRect(); return { x: r.x + 386, y: r.y + 34 + k * 26, w: 190, h: 24 }; }

    update(dt) {
      this.T += dt;
      if (this.zoom) {
        const z = this.zoom;
        if (z.frozen) return;
        const skip = SD.Input.takeClicks().length || SD.Input.hitAny('Enter', 'Space', 'Escape', 'NumpadEnter');
        SD.Input.takeDowns();
        z.t += dt;
        if (skip || z.t >= z.dur) this.finishZoom();
        return;
      }
      for (const s of this.skyStars) for (const st of s.list) { st.x -= s.v * dt; if (st.x < -4) { st.x += W + 8; st.y = Math.random() * H; } }
      const m = SD.Input.mouse;
      const tgt = (m.over && !SD.Input.touchMode) ? (m.x - W / 2) : Math.sin(this.T * 0.25) * 70;
      this.par += (tgt - this.par) * Math.min(1, dt * 3);
      this.nebMix += ((this.sector ? 1 : 0) - this.nebMix) * Math.min(1, dt * 4);
      for (let k = 0; k < 3; k++) this.nebW[k] += ((k === this.sector ? 1 : 0) - this.nebW[k]) * Math.min(1, dt * 4);
      this.mute.label = SD.Audio.muted ? 'SOUND OFF' : 'SOUND ON';
      if (SD.Input.hit('KeyM')) { SD.Audio.toggleMute(); SD.Audio.click(); }
      if (SD.Input.hit('Escape')) { SD.Audio.click(); if (this.focus != null) this.focus = null; else SD.start('title'); return; }
      // Hover opens the card on desktop; it stays until another planet or empty space is picked.
      if (m.over && !SD.Input.touchMode) {
        let over = null;
        for (const c of this.cards) if (Math.hypot(m.x - c.x, m.y - c.y) <= c.r + 12) over = c.i;
        if (over !== this._over) {
          this._over = over;
          if (over != null) { this.focus = over; this.hoverFocus = over; }
        }
      }
      const unl = (i) => i < this.progress.unlocked;
      if (SD.Input.hit('ArrowRight') || SD.Input.hit('ArrowLeft')) {
        const list = this.cards.filter(c => unl(c.i)); if (list.length) {
          const at = list.findIndex(c => c.i === this.focus), dir = SD.Input.hit('ArrowRight') ? 1 : -1;
          this.focus = list[(at < 0 ? (dir > 0 ? 0 : list.length - 1) : (at + dir + list.length) % list.length)].i; SD.Audio.click();
        }
      }
      if (SD.Input.confirm() && this.focus != null && unl(this.focus)) { const c = this.cardOf(this.focus); if (c) { this.startLevel(c); return; } }
      const R = this.cardRect();
      for (const p of SD.Input.takeClicks()) {
        const diffBtn = this.diffBtns.find(b => SD.inBtn(b, p));
        const sp = this.starPanel;
        const inCard = p.x >= R.x && p.x <= R.x + R.w && p.y >= R.y && p.y <= R.y + R.h;
        if (SD.inBtn(this.mute, p)) { SD.Audio.toggleMute(); SD.Audio.click(); }
        else if (SD.inBtn(this.back, p)) { SD.Audio.click(); SD.start('title'); }
        else if (SD.inBtn(this.armoryBtn, p) || SD.inBtn(sp, p)) { SD.Audio.click(); SD.start('armory', { from: 'levels' }); }
        else if (SD.inBtn(this.ch1Btn, p)) { SD.Audio.click(); this.setSector(0); }
        else if (SD.inBtn(this.ch2Btn, p)) {
          if (this.shot || this.chapter2Unlocked()) { SD.Audio.click(); this.setSector(1); } else SD.Audio.deny();
        } else if (SD.inBtn(this.ch3Btn, p)) {
          if (this.shot || this.chapter3Unlocked()) { SD.Audio.click(); this.setSector(2); } else SD.Audio.deny();
        } else if (diffBtn) {
          if (this.shot) { this.difficulty = diffBtn.id; SD.Audio.click(); }
          else { this.progress = SD.Progress.setDifficulty(diffBtn.id); this.difficulty = this.progress.difficulty; SD.Audio.click(); }
        } else if (SD.inBtn(this.siegeCard, p)) {
          if (SD.Progress.siegeUnlocked(this.progress)) { SD.Audio.click(); SD.start('siege'); } else SD.Audio.deny();
        } else if (inCard) this.clickCard(p);
        else {
          let hit = null;
          for (const c of this.cards) if (Math.hypot(p.x - c.x, p.y - c.y) <= c.r + 14) { hit = c; break; }
          if (!hit) { this.focus = null; continue; }
          if (!unl(hit.i)) { this.focus = hit.i; SD.Audio.deny(); continue; }
          // The card was already open (hover on desktop, an earlier tap on touch): this click enters.
          if (this.focus === hit.i && (this.openedAt === hit.i || (!SD.Input.touchMode && this.hoverFocus === hit.i))) { this.startLevel(hit); return; }
          this.focus = hit.i; this.openedAt = hit.i; this.hoverFocus = null; SD.Audio.click();
        }
      }
    }

    clickCard(p) {
      if (this.focus == null) {
        if (SD.inBtn(this.contBtn, p)) {
          const n = this.nextIdx(), c = this.cardOf(n);
          SD.Audio.click();
          if (c) this.startLevel(c); else { this.setSector(secOf(n)); this.focus = n; this.openedAt = n; }
        }
        return;
      }
      const i = this.focus, unlocked = i < this.progress.unlocked;
      if (unlocked && SD.inBtn(this.playBtn, p)) { const c = this.cardOf(i); if (c) this.startLevel(c); return; }
      if (!unlocked && SD.inBtn(this.playBtn, p)) { SD.Audio.deny(); return; }
      SD.DIFFICULTY_ORDER.forEach((id, k) => {
        if (SD.inBtn(this.diffRowRect(k), p) && unlocked && SD.diffUnlocked(this.progress, i, id)) {
          if (this.shot) this.difficulty = id; else { this.progress = SD.Progress.setDifficulty(id); this.difficulty = this.progress.difficulty; }
          SD.Audio.click();
        }
      });
    }

    /* ---------- drawing ---------- */
    drawBackground(g) {
      const px = this.par, wts = this.nebW || [1, 0, 0];
      const put = (img, f, a) => { if (a <= 0.01) return; g.globalAlpha = a; g.drawImage(img, -40 - px * f, -22 - px * f * 0.4, W + 80, H + 44); };
      g.save();
      g.fillStyle = '#04030a'; g.fillRect(0, 0, W, H);
      for (let k = 0; k < 3; k++) put(nebulaLayer('far', k), 0.05, Math.min(1, wts[k]));
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) put(nebulaLayer('near', k), k === 2 ? 0.2 : 0.14, wts[k] * 0.9);
      g.restore();
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const s of this.skyStars) {
        const ox = -this.par * s.f * 8;
        for (const st of s.list) {
          const a = st.a * (0.8 + 0.2 * Math.sin(this.T * 2.4 + st.tw));
          g.fillStyle = `rgba(255,255,255,${a})`;
          const x = ((st.x + ox) % W + W) % W;
          g.fillRect(x, st.y, st.s, st.s);
        }
      }
      g.restore();
    }

    drawRoutes(g) {
      const ch = this.sector | 0;
      const rgb = ROUTE_RGB[ch] || ROUTE_RGB[0];
      for (const s of this.segs) {
        const done = this.cleared(s.a.i);
        g.save();
        g.beginPath(); g.moveTo(s.a.x, s.a.y); g.quadraticCurveTo(s.cx, s.cy, s.b.x, s.b.y);
        if (done) {
          g.lineCap = 'round';
          g.strokeStyle = `rgba(${rgb},0.14)`; g.lineWidth = 8; g.stroke();
          g.strokeStyle = `rgba(${rgb},0.85)`; g.lineWidth = 2.6; g.stroke();
          g.globalCompositeOperation = 'lighter';
          const n = Math.max(3, Math.round(s.len / 60));
          for (let k = 0; k < n; k++) {
            const t = ((this.T * 0.22 + k / n) % 1), u = 1 - t;
            const x = u * u * s.a.x + 2 * u * t * s.cx + t * t * s.b.x, y = u * u * s.a.y + 2 * u * t * s.cy + t * t * s.b.y;
            g.fillStyle = `rgba(${rgb},0.28)`; g.beginPath(); g.arc(x, y, 5, 0, 6.2832); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x, y, 1.9, 0, 6.2832); g.fill();
          }
        } else {
          g.setLineDash([4, 9]); g.lineDashOffset = 0;
          g.strokeStyle = 'rgba(150,165,195,0.3)'; g.lineWidth = 1.6; g.stroke();
        }
        g.restore();
      }
    }

    drawPlanetFx(g, c, locked, hover, isNext) {
      const i = c.i, r = c.r, rgb = PLANET_RGB[c.lv.variant] || '140,160,180';
      const finale = !!FINALE[i], sig = !!SIGNATURE[i];
      g.save();
      g.translate(c.x, c.y);
      const pulse = isNext ? 1 + 0.035 * Math.sin(this.T * 4) : 1;
      const sc = (hover ? 1.07 : 1) * pulse; g.scale(sc, sc);
      if (locked) g.globalAlpha = 0.62;
      if (isNext) {
        const a = 0.34 + 0.16 * Math.sin(this.T * 4);
        SD.glow(g, 0, 0, r * 2.5, r * 2.5, '255,215,120', a);
      } else if (!locked) SD.glow(g, 0, 0, r * 1.9, r * 1.9, rgb, 0.16);
      if (finale || sig) SD.glow(g, 0, 0, r * 2.2, r * 2.2, finale ? '255,90,70' : '255,170,80', locked ? 0.1 : 0.2);
      const ringed = !finale && (i * 5 + 2) % 4 === 0, mooned = (i % 3 === 1) || sig;
      const ringRgb = rgb.split(',').map(v => Math.min(255, +v + 50)).join(',');
      const ring = (a0, a1) => {
        g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.46, -0.38, a0, a1);
        g.strokeStyle = `rgba(${ringRgb},0.55)`; g.lineWidth = Math.max(3, r * 0.17); g.stroke();
        g.strokeStyle = `rgba(255,255,255,0.22)`; g.lineWidth = 1; g.stroke();
      };
      let mx = 0, my = 0, mBack = false, mr = Math.max(3, r * 0.2);
      if (mooned) {
        const ang = this.T * 0.55 + i * 1.7;
        mx = Math.cos(ang) * r * 1.6; my = Math.sin(ang) * r * 0.55 - r * 0.1; mBack = Math.sin(ang) < 0;
      }
      const drawMoon = () => {
        g.fillStyle = 'rgb(200,205,215)'; g.beginPath(); g.arc(mx, my, mr, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(0,0,20,0.4)'; g.beginPath(); g.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.85, 0, 6.2832); g.fill();
      };
      if (mooned && mBack) drawMoon();
      if (ringed) ring(Math.PI, Math.PI * 2);
      // textured, rotating body
      const tex = planetTex(i, rgb, r), speed = locked ? 0 : (3.5 + (i % 4)) * (finale ? 0.6 : 1);
      const off = (this.T * speed + i * 31) % tex.width;
      g.save();
      g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.clip();
      g.drawImage(tex, -r - off, -r); g.drawImage(tex, -r - off + tex.width, -r);
      g.restore();
      const sh = planetShade(rgb, r);
      g.drawImage(sh.c, -r - sh.pad, -r - sh.pad);
      if (locked) { g.fillStyle = 'rgba(4,6,16,0.42)'; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); }
      if (ringed) ring(0, Math.PI);
      if (mooned && !mBack) drawMoon();
      if (finale) {
        g.save(); g.rotate(this.T * 0.25);
        g.setLineDash([7, 9]); g.strokeStyle = `rgba(255,140,90,${locked ? 0.3 : 0.75})`; g.lineWidth = 1.8;
        g.beginPath(); g.arc(0, 0, r + 10, 0, 6.2832); g.stroke();
        g.restore();
      }
      g.restore();
      // number badge
      g.save();
      g.fillStyle = 'rgba(3,5,14,0.62)'; g.beginPath(); g.arc(c.x, c.y, finale ? 12 : 10.5, 0, 6.2832); g.fill();
      g.restore();
      label(g, String(i + 1), c.x, c.y + 0.5, finale ? 15 : 13, locked ? '170,180,195' : '245,248,255', 'center', 1);
      // boss badge
      if (finale || sig) this.drawBossBadge(g, c.x + r * 0.78, c.y - r * 0.78, finale, locked);
    }

    drawBossBadge(g, x, y, finale, locked) {
      const rad = finale ? 13 : 10.5, rgb = finale ? '255,205,90' : '255,120,100';
      g.save();
      g.globalAlpha = locked ? 0.7 : 1;
      g.fillStyle = 'rgba(14,6,10,0.92)'; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill();
      g.strokeStyle = `rgb(${rgb})`; g.lineWidth = finale ? 2.2 : 1.8; g.stroke();
      // skull
      g.fillStyle = `rgb(${rgb})`;
      const s = rad / 10.5;
      g.beginPath(); g.arc(x, y - 1.6 * s, 5 * s, Math.PI, 0); g.lineTo(x + 3.6 * s, y + 2.6 * s); g.lineTo(x - 3.6 * s, y + 2.6 * s); g.closePath(); g.fill();
      g.fillRect(x - 2.4 * s, y + 2.4 * s, 4.8 * s, 2.6 * s);
      g.fillStyle = 'rgb(14,6,10)';
      g.beginPath(); g.arc(x - 1.9 * s, y - 0.8 * s, 1.35 * s, 0, 6.2832); g.arc(x + 1.9 * s, y - 0.8 * s, 1.35 * s, 0, 6.2832); g.fill();
      if (finale) {
        g.fillStyle = `rgb(${rgb})`;
        g.beginPath(); g.moveTo(x - 6, y - rad - 1); g.lineTo(x - 6, y - rad - 7); g.lineTo(x - 2.5, y - rad - 3.5); g.lineTo(x, y - rad - 9);
        g.lineTo(x + 2.5, y - rad - 3.5); g.lineTo(x + 6, y - rad - 7); g.lineTo(x + 6, y - rad - 1); g.closePath(); g.fill();
      }
      g.restore();
    }

    drawNextMarker(g, c) {
      const r = c.r, bob = Math.sin(this.T * 3.4) * 3;
      // expanding beacon ring
      const t = (this.T * 0.9) % 1;
      g.save();
      g.strokeStyle = `rgba(255,220,130,${0.6 * (1 - t)})`; g.lineWidth = 2;
      g.beginPath(); g.arc(c.x, c.y, r + 4 + t * 20, 0, 6.2832); g.stroke();
      // arrow + tag
      const ay = c.y - r - 16 + bob;
      g.fillStyle = 'rgb(255,220,120)'; g.shadowColor = 'rgba(255,200,80,0.9)'; g.shadowBlur = 8;
      g.beginPath(); g.moveTo(c.x - 8, ay - 7); g.lineTo(c.x + 8, ay - 7); g.lineTo(c.x, ay + 4); g.closePath(); g.fill();
      g.restore();
      label(g, 'NEXT', c.x, ay - 19, SD.Input.touchMode ? 13 : 12, '255,225,140', 'center', 1);
      // Oakens' ship parked at the planet
      g.save();
      g.translate(c.x - r - 14, c.y - r * 0.55 + Math.sin(this.T * 2.2) * 2.5);
      g.rotate(-0.25);
      g.scale(1.35, 1.35);
      SD.glow(g, -8, 0, 9, 5, '90,210,255', 0.55 + 0.2 * Math.sin(this.T * 14));
      g.fillStyle = 'rgb(236,242,252)';
      g.beginPath(); g.moveTo(11, 0); g.lineTo(-6, -6); g.lineTo(-3, 0); g.lineTo(-6, 6); g.closePath(); g.fill();
      g.fillStyle = 'rgb(220,60,60)'; g.beginPath(); g.moveTo(-1, -2.2); g.lineTo(-6, -6); g.lineTo(-4.6, -2.2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-1, 2.2); g.lineTo(-6, 6); g.lineTo(-4.6, 2.2); g.closePath(); g.fill();
      g.fillStyle = 'rgb(80,220,255)'; g.beginPath(); g.ellipse(3.2, 0, 2.6, 1.4, 0, 0, 6.2832); g.fill();
      g.restore();
    }

    drawStarCounter(g, mouse) {
      const sp = this.starPanel, x = sp.x - sp.w / 2, y = sp.y - sp.h / 2;
      const p = this.progress;
      const avail = SD.StarShop.available(p), earned = SD.StarShop.earned(p);
      const open = SD.StarShop.items.filter(it => !SD.StarShop.owns(p, it.id) && !SD.StarShop.locked(p, it));
      const cheapest = open.reduce((m, it) => Math.min(m, it.cost), Infinity);
      const ready = open.length && avail >= cheapest;
      const hover = mouse.over && SD.inBtn(sp, mouse);
      SD.drawMetalPanel(g, x, y, sp.w, sp.h, 12, { rgb: ready ? '255,220,120' : '200,170,90', edge: hover || ready ? 0.7 : 0.4, line: 1.3 });
      drawStar(g, x + 24, y + 20, 11, '255,220,110', true);
      SD.neonText(g, String(avail), x + 44, y + 20, 24, '255,225,130', { blur: 8, align: 'left' });
      SD.neonText(g, earned + ' / ' + SD.StarShop.max() + ' EARNED', x + sp.w - 14, y + 19, 12, '200,205,220', { blur: 3, align: 'right', alpha: 0.9 });
      const bw = sp.w - 28, frac = open.length && isFinite(cheapest) ? Math.min(1, avail / cheapest) : 1;
      SD.roundRect(g, x + 14, y + 36, bw, 7, 3.5); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
      SD.roundRect(g, x + 14, y + 36, Math.max(7, bw * frac), 7, 3.5);
      g.fillStyle = ready ? `rgba(255,225,120,${0.75 + 0.25 * Math.sin(this.T * 6)})` : 'rgba(255,200,90,0.85)'; g.fill();
      const txt = !open.length ? 'ARMORY COMPLETE' : ready ? 'UPGRADE READY  ·  OPEN THE ARMORY' : (cheapest - avail) + ' ★ TO NEXT ARMORY UPGRADE';
      SD.neonText(g, txt, x + sp.w / 2, y + 49, 11, ready ? '255,230,140' : '200,205,220', { blur: 3, alpha: 0.95, maxW: sp.w - 16 });
    }

    drawCard(g, mouse) {
      const R = this.cardRect();
      const i = this.focus;
      if (i == null) {
        SD.drawMetalPanel(g, R.x, R.y, R.w, R.h, 14, { rgb: '120,160,220', edge: 0.4, line: 1.2 });
        const n = this.nextIdx(), lv = SD.CONFIG.levels[n];
        SD.neonText(g, 'NEXT UP', R.x + 24, R.y + 28, 13, '255,220,120', { blur: 6, align: 'left' });
        SD.neonText(g, 'LEVEL ' + (n + 1) + '  ·  ' + lv.name, R.x + 24, R.y + 56, 20, '235,240,250', { blur: 6, align: 'left' });
        SD.neonText(g, SD.Input.touchMode ? 'TAP A PLANET FOR DETAILS' : 'HOVER A PLANET FOR DETAILS', R.x + 24, R.y + 88, 13, '170,185,210', { blur: 3, align: 'left' });
        this.contBtn.x = R.x + R.w - 120; this.contBtn.y = R.y + R.h / 2;
        SD.drawButton(g, this.contBtn, mouse.over && SD.inBtn(this.contBtn, mouse), this.T);
        return;
      }
      const lv = SD.CONFIG.levels[i], unlocked = i < this.progress.unlocked, facts = levelFacts(i);
      const rgb = FINALE[i] ? '255,140,90' : SIGNATURE[i] ? '255,180,100' : '120,170,230';
      SD.drawMetalPanel(g, R.x, R.y, R.w, R.h, 14, { rgb, edge: 0.55, line: 1.5 });
      const lx = R.x + 20;
      SD.neonText(g, 'LEVEL ' + (i + 1) + (FINALE[i] ? '  ·  FINALE' : ''), lx, R.y + 17, 11, FINALE[i] ? '255,200,120' : '160,180,215', { blur: 3, align: 'left' });
      SD.neonText(g, lv.name, lx, R.y + 38, 20, unlocked ? '240,245,255' : '175,185,200', { blur: 6, align: 'left' });
      wrap(g, lv.blurb, 262, 12, 2).forEach((ln, k) => SD.neonText(g, ln, lx, R.y + 60 + k * SD.mobText(15), 12, '185,198,220', { blur: 2, align: 'left', alpha: 0.95 }));
      if (unlocked) {
        SD.neonText(g, 'BOSS  ' + (facts.boss || '—').toUpperCase(), lx, R.y + 96, 12, '255,205,110', { blur: 4, align: 'left' });
        let feat = facts.feat.slice();
        g.save(); g.font = `bold 11px ${FONT()}`;
        while (feat.length > 1 && g.measureText('WATCH FOR  ' + feat.join('  ·  ')).width > 262) feat.pop();
        g.restore();
        SD.neonText(g, 'WATCH FOR  ' + (feat.join('  ·  ') || '—'), lx, R.y + 113, 11, '170,230,215', { blur: 3, align: 'left' });
      } else {
        SD.neonText(g, 'BOSS  ???', lx, R.y + 96, 12, '170,175,190', { blur: 2, align: 'left' });
        SD.drawLockIcon(g, lx + 6, R.y + 112, 10, '200,205,215', 0.9);
        SD.neonText(g, 'CLEAR LEVEL ' + i + ' TO UNLOCK', lx + 20, R.y + 113, 11, '200,205,215', { blur: 2, align: 'left' });
      }
      // stars per difficulty
      const best = SD.LevelBest.get(i, SD.clampDiff(this.progress, i, this.difficulty));
      SD.DIFFICULTY_ORDER.forEach((id, k) => {
        const rr = this.diffRowRect(k), conf = SD.DIFFICULTY[id];
        const open = unlocked && SD.diffUnlocked(this.progress, i, id);
        const sel = id === SD.clampDiff(this.progress, i, this.difficulty) && unlocked;
        if (sel) { SD.roundRect(g, rr.x - rr.w / 2, rr.y - rr.h / 2, rr.w, rr.h, 8); g.fillStyle = `rgba(${conf.rgb},0.14)`; g.fill(); g.strokeStyle = `rgba(${conf.rgb},0.7)`; g.lineWidth = 1.2; g.stroke(); }
        SD.neonText(g, conf.name, rr.x - rr.w / 2 + 10, rr.y, 12, open ? conf.rgb : '140,148,165', { blur: 3, align: 'left' });
        if (open) {
          const n = ((this.progress.diffStars[id] || [])[i] | 0);
          for (let s = 0; s < 3; s++) drawStar(g, rr.x - rr.w / 2 + 92 + s * 24, rr.y, 8.5, conf.rgb, s < n);
        } else {
          SD.drawLockIcon(g, rr.x - rr.w / 2 + 88, rr.y, 9, '170,178,195', 0.85);
          SD.neonText(g, id === 'medium' ? 'CLEAR EASY' : 'CLEAR MEDIUM', rr.x - rr.w / 2 + 102, rr.y, 10, '150,158,175', { blur: 2, align: 'left' });
        }
      });
      const bd = SD.clampDiff(this.progress, i, this.difficulty);
      SD.neonText(g, unlocked ? ('BEST SCORE  ' + (best ? best : '—')) + (best ? '  (' + SD.DIFFICULTY[bd].name + ')' : '') : 'BEST SCORE  —', R.x + 300, R.y + 112, 12, '255,220,120', { blur: 4, align: 'left' });
      // PLAY
      const pb = this.playBtn;
      pb.x = R.x + R.w - 82; pb.y = R.y + R.h / 2 - 2; pb.w = 132; pb.h = 66;
      pb.label = unlocked ? 'PLAY' : 'LOCKED'; pb.size = unlocked ? 28 : 18;
      pb.disabled = !unlocked; pb.rgb = unlocked ? '255,220,120' : '150,158,175';
      pb.sub = unlocked ? SD.DIFFICULTY[bd].name : '';
      SD.drawButton(g, pb, unlocked && (mouse.over && SD.inBtn(pb, mouse)), this.T);
    }

    drawScene(g, mouse) {
      this.drawBackground(g);
      this.drawRoutes(g);
      const next = this.nextIdx();
      const touch = SD.Input.touchMode;
      this.cards.forEach(c => {
        const locked = c.i >= this.progress.unlocked;
        const isNext = c.i === next && !locked;
        const hover = !locked && this.focus === c.i;
        this.drawPlanetFx(g, c, locked, hover, isNext);
        label(g, c.lv.short || c.lv.name, c.x, c.y + c.r + 14, touch ? 13 : 12, locked ? '150,160,180' : '225,232,245', 'center', locked ? 0.8 : 1);
        if (locked) SD.drawLockIcon(g, c.x + c.r * 0.7, c.y + c.r * 0.7, 11, '205,212,225', 0.95);
        else drawStars(g, c.x, c.y + c.r + 34, SD.starSlots(this.progress, c.i), touch ? 10.5 : 9.5, touch ? 23 : 22);
        if (isNext) this.drawNextMarker(g, c);
        if (this.focus === c.i) {
          g.save(); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.lineDashOffset = -this.T * 14;
          g.beginPath(); g.arc(c.x, c.y, c.r * 1.12 + 10, 0, 6.2832); g.stroke(); g.restore();
        }
      });
    }

    draw(g) {
      const mouse = SD.Input.mouse, z = this.zoom;
      if (z) {
        const u = Math.min(1, z.t / z.dur), e = u * u * (3 - 2 * u);
        const c = this.cardOf(z.i) || this.cards[0];
        const s = 1 + 4.2 * e * e;
        const cx = W / 2 + (c.x - W / 2) * e, cy = H / 2 + (c.y - H / 2) * e;
        g.save();
        g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-cx, -cy);
        this.drawScene(g, mouse);
        g.restore();
        const fade = ease(Math.max(0, (u - 0.5) / 0.5));
        g.save(); g.fillStyle = `rgba(4,6,12,${fade})`; g.fillRect(0, 0, W, H); g.restore();
        return;
      }
      this.drawScene(g, mouse);
      const top = g.createLinearGradient(0, 0, 0, 160);
      top.addColorStop(0, 'rgba(3,2,12,0.5)'); top.addColorStop(1, 'rgba(3,2,12,0)');
      g.fillStyle = top; g.fillRect(0, 0, W, 160);
      SD.neonText(g, 'STARLIGHT  ·  LAST STATION', 440, 16, 11, '170,190,230', { blur: 4, alpha: 0.8 });
      SD.neonText(g, 'SELECT LEVEL', 440, 40, 24, '255,225,150', { blur: 12 });
      this.drawStarCounter(g, mouse);
      SD.drawButton(g, this.back, mouse.over && SD.inBtn(this.back, mouse), this.T);
      SD.drawButton(g, this.armoryBtn, mouse.over && SD.inBtn(this.armoryBtn, mouse), this.T);
      SD.drawButton(g, this.mute, SD.Audio.muted || (mouse.over && SD.inBtn(this.mute, mouse)), this.T);
      this.diffBtns.forEach(b => SD.drawButton(g, b, b.id === this.difficulty || (mouse.over && SD.inBtn(b, mouse)), this.T));
      const ch2on = this.chapter2Unlocked() || !!this.shot;
      const ch3on = this.chapter3Unlocked() || !!this.shot;
      SD.drawButton(g, this.ch1Btn, this.sector === 0 || (mouse.over && SD.inBtn(this.ch1Btn, mouse)), this.T);
      SD.drawButton(g, this.ch2Btn, this.sector === 1 || (mouse.over && SD.inBtn(this.ch2Btn, mouse)), this.T);
      SD.drawButton(g, this.ch3Btn, this.sector === 2 || (mouse.over && SD.inBtn(this.ch3Btn, mouse)), this.T);
      if (!ch2on) SD.drawLockIcon(g, this.ch2Btn.x + this.ch2Btn.w / 2 - 14, this.ch2Btn.y, 9, '180,190,200', 0.85);
      if (!ch3on) SD.drawLockIcon(g, this.ch3Btn.x + this.ch3Btn.w / 2 - 14, this.ch3Btn.y, 9, '180,190,200', 0.85);
      // pulsing dot on the chapter that holds the next level
      const n = this.nextIdx(), ns = secOf(n);
      if (n >= 0 && ns !== this.sector && (ns === 0 || (ns === 1 && ch2on) || (ns === 2 && ch3on))) {
        const b = ns === 2 ? this.ch3Btn : ns === 1 ? this.ch2Btn : this.ch1Btn;
        g.save(); g.fillStyle = `rgba(255,220,120,${0.65 + 0.35 * Math.sin(this.T * 5)})`;
        g.beginPath(); g.arc(b.x + b.w / 2 - 8, b.y - b.h / 2 + 3, 5, 0, 6.2832); g.fill(); g.restore();
      }
      const secLabel = ['CHAPTER I  ·  LEVELS 1–9', 'CHAPTER II  ·  LEVELS 10–20', "CHAPTER III  ·  NEBULA'S HEART  ·  LEVELS 21–29"][this.sector | 0];
      SD.neonText(g, secLabel, W / 2, 172, 12, ['190,205,230', '90,240,215', '255,150,190'][this.sector | 0], { blur: 4, alpha: 0.9 });
      this.drawCard(g, mouse);
      this.drawSiegeCard(g, mouse);
      SD.drawScanlines(g);
    }
  };
})();
