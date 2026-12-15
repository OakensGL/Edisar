/* v0.5.6 Chapter III "THE STARFORGE": Siphon hacks on Nebula, Avrill's firewall,
   the Mother Siphon and Mimic bosses, the three-phase Edisar finale, story scenes,
   the ending crawl, credits and the sequel signal. Patches SD.Defense like avrill.js. */
(() => {
  const { W, H } = SD;
  const C = () => SD.CONFIG;
  const S = () => SD.CONFIG.story3;
  const P = SD.Defense.prototype;
  const FIRST = 20, AVRILL_AT = 24, FINAL = 28;
  const HACK_RGB = '255,80,210';

  /* ---------- story flags (own key, saves stay untouched) ---------- */
  const SKEY = 'starlight-td-story';
  SD.Story = {
    load() { try { const v = JSON.parse(SD.store.get(SKEY, '{}')); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } },
    seen(k) { return !!this.load()[k]; },
    mark(k) { const v = this.load(); v[k] = Date.now(); SD.store.set(SKEY, JSON.stringify(v)); },
  };

  /* ---------- sprites: recolored hulls from the existing art ---------- */
  function shiftCanvas(src, deg, sat, light) {
    const c = SD.mkCanvas(src.width, src.height), g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    if (deg == null && sat === 1 && light === 1) return c;
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    const rot = (deg || 0) / 360;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      let r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      let h = 0, s = 0, l = (mx + mn) / 2;
      if (mx !== mn) {
        const dd = mx - mn;
        s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
        h = mx === r ? (gg - b) / dd + (gg < b ? 6 : 0) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4;
        h /= 6;
      }
      if (s > 0.08) h = rot; s = Math.min(1, s * sat); l = Math.min(1, l * light);
      if (s === 0) { r = gg = b = l; } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
        r = f(h + 1 / 3); gg = f(h); b = f(h - 1 / 3);
      }
      d[i] = r * 255; d[i + 1] = gg * 255; d[i + 2] = b * 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  function recolor(base, deg, sat, light, grow, overlay) {
    const c = shiftCanvas(base.c, deg, sat, light);
    if (overlay) {
      const g = c.getContext('2d'), k = c.width / base.size;
      g.save(); g.scale(k, k); g.translate(base.size / 2, base.size / 2); overlay(g, base.size); g.restore();
    }
    return { c, size: base.size * (grow || 1) };
  }
  const glowDot = (g, x, y, r, rgb, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  };
  const SPR = {
    siphon: () => recolor(SD.Sprites.mender(), 315, 1.25, 1.02, 1, (g) => {
      g.globalCompositeOperation = 'lighter';
      glowDot(g, 0, 0, 16, HACK_RGB, 0.55);
      g.strokeStyle = 'rgba(255,150,235,0.9)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(10, 0); g.lineTo(26, 0); g.stroke();
      g.beginPath(); g.arc(26, 0, 6, -1.2, 1.2); g.stroke();
      glowDot(g, 27, 0, 6, '255,200,245', 0.8);
    }),
    lancer: () => recolor(SD.Sprites.interceptor(), 195, 1.1, 1.05, 1.3, (g) => {
      g.globalCompositeOperation = 'lighter';
      glowDot(g, 14, 0, 7, '140,230,255', 0.6);
    }),
    bulwark: () => recolor(SD.Sprites.shielded(), 30, 1.15, 1.06, 1.35, (g, s) => {
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(255,190,110,0.75)'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, s * 0.24, -1.0, 1.0); g.stroke();
      glowDot(g, 0, 0, 10, '255,180,90', 0.45);
    }),
    c3b21: () => recolor(SD.Sprites.flagship11(), 5, 1.1, 1.02),
    c3b22: () => recolor(SD.Sprites.flagship14(), 315, 1.2, 1.02, 1, (g) => { g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 30, HACK_RGB, 0.45); }),
    c3b23: () => recolor(SD.Sprites.flagship9(), 320, 1.25, 1.04, 1, (g) => { g.globalCompositeOperation = 'lighter'; glowDot(g, -10, 0, 40, HACK_RGB, 0.5); glowDot(g, 40, 0, 14, '255,200,245', 0.6); }),
    c3b24: () => recolor(SD.Sprites.flagship12(), 175, 1.1, 1.0),
    c3b25: () => recolor(SD.Sprites.flagship16(), 265, 0.9, 0.9, 1, (g) => { g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 26, '170,120,255', 0.4); }),
    c3b26: () => recolor(SD.Sprites.flagship18(), 160, 1.2, 1.05, 1, (g) => { g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 34, '120,255,220', 0.45); }),
    c3b27: () => recolor(SD.Sprites.flagship19(), 40, 1.2, 1.04),
    c3b28: () => recolor(SD.Sprites.flagship17(), 18, 1.2, 1.02, 1, (g) => { g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 30, '255,120,80', 0.4); }),
    edisarPrime: () => recolor(SD.Sprites.flagship20(), 45, 1.25, 1.15, 1, (g) => {
      g.globalCompositeOperation = 'lighter';
      glowDot(g, 0, 0, 44, '255,205,90', 0.4);
      glowDot(g, 60, 0, 16, '255,240,190', 0.6);
    }),
    edisarPrime2: () => recolor(SD.Sprites.flagship20(), 348, 1.3, 1.05, 1, (g) => {
      g.globalCompositeOperation = 'lighter';
      glowDot(g, 0, 0, 52, '255,60,90', 0.6);
      glowDot(g, 0, 0, 18, '255,220,230', 0.9);
      g.strokeStyle = 'rgba(255,90,120,0.8)'; g.lineWidth = 1.6;
      for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.lineTo(Math.cos(a) * 44, Math.sin(a) * 30); g.stroke(); }
    }),
    edisarPrime3: () => recolor(SD.Sprites.flagship20(), 6, 1.4, 0.8, 1, (g) => {
      g.globalCompositeOperation = 'lighter';
      glowDot(g, 0, 0, 70, '255,40,20', 0.55);
      g.strokeStyle = 'rgba(255,150,60,0.95)'; g.lineWidth = 2;
      const cracks = [[-70, -14, -20, -4, 10, -20], [-50, 18, 0, 6, 40, 22], [20, -10, 60, -2, 90, -8], [-90, 4, -60, 0, -30, 12]];
      for (const c of cracks) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.lineTo(c[4], c[5]); g.stroke(); }
      glowDot(g, 0, 0, 22, '255,230,180', 0.9);
    }),
  };
  const sprCache = {};
  SD.c3Sprite = (k) => sprCache[k] || (SPR[k] ? (sprCache[k] = SPR[k]()) : null);
  const origRebake = P.rebakeTurrets;
  P.rebakeTurrets = function () {
    if (this.spr && !this.spr._c3) {
      Object.defineProperty(this.spr, '_c3', { value: true, enumerable: false });
      for (const k of Object.keys(SPR)) Object.defineProperty(this.spr, k, { get: () => SD.c3Sprite(k), enumerable: false, configurable: true });
    }
    return origRebake.apply(this, arguments);
  };

  /* ---------- level state ---------- */
  const origSetLevel = P.setLevel;
  P.setLevel = function (index) {
    origSetLevel.call(this, index);
    const idx = this.levelIndex | 0;
    const ch3 = !this.endless && this.level && this.level.chapter === 3;
    this.c3 = {
      on: ch3, idx,
      avrill: ch3 && idx >= AVRILL_AT && !this.daily,
      sawSiphon: false, hacked: false, tipShown: false,
      overrideCd: 14, maxHack: 0, hackFlash: 0,
    };
  };
  const ensureC3 = (d) => d.c3 || (d.c3 = { on: false, idx: d.levelIndex | 0, avrill: false, overrideCd: 14, maxHack: 0, hackFlash: 0 });

  function sayLine(d, ln, hold) {
    if (!ln || d.shot || d.auto) return;
    const rgb = ln.rgb || (ln.who === 'nebula' ? '255,80,100' : ln.who === 'avrill' ? '180,220,255' : '255,205,90');
    const it = { who: ln.who, title: ln.title, name: ln.name || '', text: ln.text, rgb, portrait: ln.who === 'avrill' ? 'avrill' : ln.who === 'nebula' ? 'nebula' : ln.who === 'joe' ? 'joe' : 'edisar', hold: hold || 4.8 };
    if (d.bossLine && d.bossLine.items) d.bossLine.items.push(it);
    else d.bossLine = { items: [it], i: 0, life: it.hold, max: it.hold };
  }

  const origIntro = P.maybePlayIntro;
  P.maybePlayIntro = function () {
    const before = this._introPlayed;
    origIntro.call(this);
    const c = ensureC3(this);
    if (c.avrill && !before && !this.shot && !c.fwSaid) { c.fwSaid = true; sayLine(this, S().firewall, 4.6); }
  };

  /* ---------- hack / drain ---------- */
  P.c3HackTarget = function (e) {
    let best = null, bd = 1e9;
    for (const t of this.turrets) {
      if (t.kind !== 'nebula') continue;
      const dd = Math.hypot(t.x - e.x, t.y - e.y);
      if (dd < bd) { bd = dd; best = t; }
    }
    if (best) return { kind: 'turret', t: best, x: best.x, y: best.y };
    const h = this.hero;
    if (h && h.kind === 'nebula' && !h.dead) return { kind: 'hero', x: h.x, y: h.y };
    for (const t of this.turrets) {
      const dd = Math.hypot(t.x - e.x, t.y - e.y);
      if (dd < bd) { bd = dd; best = t; }
    }
    if (best) return { kind: 'spill', t: best, x: best.x, y: best.y };
    return null;
  };

  P.c3FireHack = function (e, hk) {
    const c = ensureC3(this);
    const dur = (hk.dur || 6) * (c.avrill ? 0.6 : 1);
    const tgt = this.c3HackTarget(e);
    const bolts = [];
    let what = '';
    const neb = this.turrets.filter(t => t.kind === 'nebula');
    if (neb.length) {
      for (const t of neb) { t.disabledT = Math.max(t.disabledT || 0, dur); t.disabledMax = dur; t.disabledTint = 'avrill'; t.target = null; bolts.push({ x: t.x, y: t.y }); }
      what = 'NEBULA TURRET HACKED';
    }
    const h = this.hero;
    if (h && h.kind === 'nebula' && !h.dead) { h.hackT = dur; h.hackMax = dur; bolts.push({ x: h.x, y: h.y }); what = neb.length ? 'NEBULA HACKED' : 'NEBULA HERO HACKED'; }
    if (!bolts.length && tgt && tgt.t) {
      const t = tgt.t, sd = dur * 0.6;
      t.disabledT = Math.max(t.disabledT || 0, sd); t.disabledMax = sd; t.disabledTint = 'avrill'; t.target = null;
      bolts.push({ x: t.x, y: t.y }); what = 'TURRET HACKED';
    }
    if (!bolts.length) return;
    c.hacked = true; c.hackFlash = 0.9;
    if (!this.empFx) this.empFx = [];
    this.empFx.push({ x: e.x, y: e.y, r: 70, life: 0.6, max: 0.6, tint: 'avrill', bolts });
    this.fx.ring(e.x, e.y, HACK_RGB, 60, 0.5);
    this.fx.burst(e.x, e.y, HACK_RGB, 20, 140, 0.5, 2.2);
    for (const b of bolts) this.fx.burst(b.x, b.y, HACK_RGB, 12, 90, 0.45, 2);
    this.banner = { text: what + '  ·  ' + dur.toFixed(0) + 's', life: 2.2, rgb: HACK_RGB };
    if (SD.Audio.bossEmp) SD.Audio.bossEmp(); else if (SD.Audio.boss) SD.Audio.boss();
  };

  P.c3TickHack = function (e, hk, dt) {
    const c = ensureC3(this);
    if (!c.sawSiphon && !e.boss) {
      c.sawSiphon = true;
      if (!c.tipShown && !this.shot) { c.tipShown = true; sayLine(this, S().hackTip, 5.6); }
    }
    const held = e.stunT > 0 || e.freezeT > 0 || e.holdT > 0;
    e.hackHeld = held;
    e.hackTgt = this.c3HackTarget(e);
    if (held || !e.hackTgt) return;
    if (!e.boss && e.dist < 24) return;
    const rate = c.avrill ? 0.6 : 1;
    e.hack = (e.hack || 0) + dt * rate / (hk.time || 9);
    if (e.hack >= 1) { e.hack = 0; this.c3FireHack(e, hk); }
  };

  P.c3AvrillOverride = function (dt) {
    const c = ensureC3(this);
    if (!c.avrill) return;
    c.overrideCd -= dt;
    if (c.overrideCd > 0) return;
    let best = null;
    for (const e of this.enemies) if (!e.dead && (e.hack || 0) > 0.35 && (!best || e.hack > best.hack)) best = e;
    if (!best) { c.overrideCd = 1.5; return; }
    c.overrideCd = 20;
    best.hack = 0;
    this.fx.ring(best.x, best.y, '255,140,230', 54, 0.5);
    this.fx.burst(best.x, best.y, '200,230,255', 14, 110, 0.4, 2);
    if (this.floater) this.floater(best, 'AVRILL OVERRIDE', '255,170,235');
  };

  /* ---------- boss mechanics ---------- */
  P.c3Brood = function (e, br, dt) {
    e.broodCd = (e.broodCd == null ? br.cd * 0.6 : e.broodCd - dt);
    if (e.broodCd > 0) return;
    e.broodCd = br.cd;
    const live = this.enemies.filter(x => !x.dead && x.type === br.type).length;
    if (live >= 5) return;
    const routeD = e.flightPace ? e.dist / e.flightPace : e.dist;
    for (let k = 0; k < (br.n || 1); k++) { const s = this.spawn(br.type, Math.max(10, routeD - 20 - k * 30), e.pathI || 0); if (s) this.fx.ring(s.x, s.y, HACK_RGB, 30, 0.4); }
    if (this.floater) this.floater(e, 'BROOD', HACK_RGB);
  };

  const KIND_NAME = { laser: 'LASER', missile: 'MISSILES', ice: 'ICE', railgun: 'RAILGUN', tesla: 'TESLA', pulse: 'PULSE', nebula: 'NEBULA', avrill: 'AVRILL' };
  const origHurt = P.hurt;
  P.hurt = function (e, dmg, kind) {
    if (e && (e.mimicOn) && kind && e.hp > 0) { e.mimicDmg = e.mimicDmg || {}; e.mimicDmg[kind] = (e.mimicDmg[kind] || 0) + dmg; }
    return origHurt.apply(this, arguments);
  };
  P.c3Mimic = function (e, cd, dt) {
    e.mimicOn = true;
    e.mimicCd = (e.mimicCd == null ? cd * 0.5 : e.mimicCd - dt);
    if (e.mimicCd > 0) return;
    e.mimicCd = cd;
    const dm = e.mimicDmg || {};
    const kind = Object.keys(dm).sort((a, b) => dm[b] - dm[a])[0];
    e.mimicDmg = {};
    if (!kind) return;
    const base = C().enemies[e.type].resist || {};
    e.resist = Object.assign({}, base);
    e.resist[kind] = Math.min(base[kind] != null ? base[kind] : 1, 1) * 0.5;
    e.mimicKind = kind;
    this.fx.ring(e.x, e.y, '120,255,220', 80, 0.5);
    if (this.floater) this.floater(e, 'ADAPTED: ' + (KIND_NAME[kind] || kind.toUpperCase()), '120,255,220');
  };

  // Final phase 2: copies a turret's attack and fires it back at your grid.
  P.c3Mirror = function (e, dt) {
    e.mirrorCd = (e.mirrorCd == null ? 3 : e.mirrorCd - dt);
    if (e.mirrorCd > 0) return;
    e.mirrorCd = 5.2;
    const kinds = [...new Set(this.turrets.filter(t => !(t.disabledT > 0)).map(t => t.kind))];
    if (!kinds.length) return;
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const hits = this.turrets.filter(t => t.kind === kind && !(t.disabledT > 0))
      .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, 2);
    const rgb = (C().turrets[kind] && C().turrets[kind].rgb) || '255,120,160';
    for (const t of hits) {
      t.disabledT = 2.6; t.disabledMax = 2.6; t.disabledTint = 'avrill'; t.target = null;
      this.beams.push({ x0: e.x, y0: e.y, x1: t.x, y1: t.y, rgb, life: 0.35, max: 0.35, thick: 4 });
      this.fx.burst(t.x, t.y, rgb, 12, 90, 0.4, 2);
    }
    if (!this.empFx) this.empFx = [];
    this.empFx.push({ x: e.x, y: e.y, r: 60, life: 0.5, max: 0.5, tint: 'avrill', bolts: hits.map(t => ({ x: t.x, y: t.y })) });
    if (this.floater) this.floater(e, 'MIRROR: ' + (KIND_NAME[kind] || kind.toUpperCase()), '255,120,160');
    if (SD.Audio.bossEmp) SD.Audio.bossEmp();
  };

  P.c3FinalPhase = function (e, dt) {
    const pct = e.hp / Math.max(1, e.max);
    const want = pct > 0.66 ? 1 : pct > 0.33 ? 2 : 3;
    const cur = e.c3Phase || 1;
    if (want > cur) {
      e.c3Phase = want;
      e.sprite = want >= 3 ? 'edisarPrime3' : 'edisarPrime2';
      this.fx.burst(e.x, e.y, '255,80,90', 40, 240, 0.9, 3);
      this.fx.ring(e.x, e.y, '255,200,120', 100, 0.8);
      if (this.addShake) this.addShake(6, 0.6);
      this._bossWarn = 2.6;
      if (want === 2) {
        e.mimicOn = true;
        e.shield = Math.max(e.shield || 0, (e.maxShield || 0) * 0.35);
        this.banner = { text: 'PHASE 2  ·  STOLEN NEBULA TECH', life: 2.8, rgb: '255,90,120' };
      } else {
        e.speed = (e.speed || 12) * 1.2;
        e.shield = Math.max(e.shield || 0, (e.maxShield || 0) * 0.25);
        this.banner = { text: 'PHASE 3  ·  HULL FUSION', life: 2.8, rgb: '255,60,40' };
      }
      const lines = want === 2 ? S().phase2 : S().phase3;
      const music = want === 2 ? 'siege4' : 'avrillCut';
      if (!this.shot && !this.auto && this.beginCutscene) {
        if (SD.Audio.playMusic) SD.Audio.playMusic('avrillCut', { dur: 0.6 });
        this.beginCutscene('c3phase' + want, lines, { tint: 'red', onDone: function () { if (SD.Audio.playMusic) SD.Audio.playMusic(music, { dur: 0.8, restart: true }); } });
      } else if (!this.shot && SD.Audio.playMusic) SD.Audio.playMusic(music, { dur: 0.8 });
    }
    const ph = e.c3Phase || 1;
    if (ph >= 2) { this.c3Mimic(e, 7, dt); this.c3Mirror(e, dt); }
    if (ph >= 3) {
      e.escortCd = (e.escortCd == null ? 4 : e.escortCd - dt);
      if (e.escortCd <= 0) {
        e.escortCd = 10;
        const routeD = e.flightPace ? e.dist / e.flightPace : e.dist;
        const lanes = (this.paths || [this.path]).length;
        for (let k = 0; k < 3; k++) this.spawn('lancer', Math.max(0, routeD * 0.5 - k * 24), k % lanes);
        if (Math.random() < 0.6) this.spawn('bulwark', 0, Math.floor(Math.random() * lanes));
      }
    }
  };

  /* ---------- per-step hook ---------- */
  const origStep = P.simStep;
  P.simStep = function (dt) {
    origStep.call(this, dt);
    if (this.endless || this.over || this.score) return;
    const c = ensureC3(this);
    if (c.hackFlash > 0) c.hackFlash -= dt;
    let mx = 0;
    const E = C().enemies;
    for (const e of this.enemies) {
      if (e.dead || e.hp <= 0) continue;
      const def = E[e.type];
      if (!def) continue;
      if (def.hack) { this.c3TickHack(e, def.hack, dt); mx = Math.max(mx, e.hack || 0); }
      if (def.brood) this.c3Brood(e, def.brood, dt);
      if (def.mimic) this.c3Mimic(e, def.mimic.cd, dt);
      if (def.final) this.c3FinalPhase(e, dt);
      if (this.cutscene) break;
    }
    c.maxHack = mx;
    this.c3AvrillOverride(dt);
  };

  // hero frozen while hacked
  const origHero = P.updateHero;
  P.updateHero = function (dt) {
    const h = this.hero;
    if (h && h.hackT > 0 && !h.dead) {
      h.hackT -= dt;
      if (h.specialCd > 0) h.specialCd -= dt;
      if (Math.random() < dt * 8) this.fx.burst(h.x, h.y, HACK_RGB, 3, 50, 0.3, 1.4);
      return;
    }
    return origHero.call(this, dt);
  };

  // final boss down: Nebula takes the Starforge Reactor back
  const origKill = P.kill;
  P.kill = function (e, paid) {
    const was = e && !e.dead;
    const r = origKill.apply(this, arguments);
    if (!was) return r;
    const def = C().enemies[e.type];
    if (def && def.final && !this._c3Victory) {
      this._c3Victory = true;
      for (const o of this.enemies) if (!o.dead && o !== e) { this.fx.burst(o.x, o.y, '255,220,150', 8, 80, 0.4, 1.6); origKill.call(this, o, false); }
      this.groups = [];
      this.fx.burst(e.x, e.y, '255,220,120', 80, 320, 1.4, 4);
      this.fx.ring(e.x, e.y, '255,90,110', 160, 1.2);
      if (!this.shot && !this.auto && this.beginCutscene) {
        if (SD.Audio.playMusic) SD.Audio.playMusic('score', { dur: 1.2 });
        this.beginCutscene('c3victory', S().victory, { tint: 'gold' });
      }
    } else if (def && def.hack && !e.boss && paid !== false && this.floater) this.floater(e, 'LINK CUT', '255,170,235');
    return r;
  };

  /* ---------- twist after the Chapter II finale ---------- */
  const origScore = P.openLevelScore;
  P.openLevelScore = function () {
    if (!this.over && !this.score && !this.shot && !this.auto && !this.daily && !this.endless &&
        this.levelIndex === FIRST - 1 && !this._twistDone && !SD.Story.seen('twist') && this.beginCutscene) {
      this._twistDone = true;
      if (SD.Audio.playAvrillCut) SD.Audio.playAvrillCut();
      this.beginCutscene('c3twist', S().twist, { tint: 'purple', onDone: function () { SD.Story.mark('twist'); origScore.call(this); } });
      return;
    }
    origScore.call(this);
    if (this.score && this.score.level && !this.score.daily && this.levelIndex === FINAL && this.nextBtn) {
      this.nextBtn.label = 'THE END';
    }
  };
  const origClose = P.closeLevelScore;
  P.closeLevelScore = function (toNext) {
    if (this.score && this.score.level && !this.score.daily && this.levelIndex === FINAL && toNext) {
      this.score = null;
      SD.start('ending');
      return;
    }
    return origClose.call(this, toNext);
  };

  const origAch = P.checkAchievements;
  P.checkAchievements = function (ctx) {
    const c = this.c3;
    if (ctx && ctx.win && c && c.on && c.sawSiphon && !c.hacked) ctx.firewall = true;
    return origAch.call(this, ctx);
  };

  /* ---------- drawing ---------- */
  P.c3DrawLinks = function (g) {
    const E = C().enemies;
    for (const e of this.enemies) {
      if (e.dead || e.hp <= 0 || !E[e.type] || !E[e.type].hack) continue;
      const p = Math.max(0, Math.min(1, e.hack || 0));
      const t = e.hackTgt;
      const rr = e.r * (e.scale || 1) + 8;
      g.save();
      if (t && p > 0.02 && !e.hackHeld) {
        g.globalCompositeOperation = 'lighter';
        g.setLineDash([6, 6]); g.lineDashOffset = this.T * 40;
        g.strokeStyle = `rgba(${HACK_RGB},${0.25 + 0.55 * p})`; g.lineWidth = 1.2 + 2.6 * p;
        g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(t.x, t.y); g.stroke();
        g.setLineDash([]);
        const n = 3;
        for (let k = 0; k < n; k++) {
          const u = 1 - ((this.T * 0.9 + k / n) % 1);
          const x = e.x + (t.x - e.x) * u, y = e.y + (t.y - e.y) * u;
          g.fillStyle = `rgba(255,190,240,${0.5 + 0.4 * p})`; g.beginPath(); g.arc(x, y, 2 + 2 * p, 0, 6.2832); g.fill();
        }
        g.strokeStyle = `rgba(${HACK_RGB},${0.4 + 0.5 * p})`; g.lineWidth = 2;
        g.beginPath(); g.arc(t.x, t.y, 20 + 3 * Math.sin(this.T * 8), 0, 6.2832); g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(30,6,24,0.8)'; g.lineWidth = 4.5;
      g.beginPath(); g.arc(e.x, e.y, rr, 0, 6.2832); g.stroke();
      g.strokeStyle = e.hackHeld ? 'rgba(150,220,255,0.95)' : `rgba(${HACK_RGB},0.95)`; g.lineWidth = 3;
      g.beginPath(); g.arc(e.x, e.y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke();
      g.restore();
      if (e.hackHeld) SD.neonText(g, 'HELD', e.x, e.y - rr - 8, 10, '150,220,255', { blur: 4 });
    }
    const h = this.hero;
    if (h && h.hackT > 0 && !h.dead) {
      const pct = Math.max(0, Math.min(1, h.hackT / (h.hackMax || 6)));
      g.save();
      g.beginPath(); g.arc(h.x, h.y, 22, 0, 6.2832); g.fillStyle = 'rgba(40,4,24,0.55)'; g.fill();
      g.strokeStyle = `rgba(${HACK_RGB},0.95)`; g.lineWidth = 2.6;
      g.beginPath(); g.arc(h.x, h.y, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); g.stroke();
      g.restore();
      SD.neonText(g, 'HACKED', Math.max(46, Math.min(W - 46, h.x)), Math.max(60, h.y - 36), 11, HACK_RGB, { blur: 6 });
    }
  };
  const origFloaters = P.drawFloaters;
  P.drawFloaters = function (g) {
    if (!this.endless) this.c3DrawLinks(g);
    return origFloaters.apply(this, arguments);
  };

  const origHud = P.drawHud;
  P.drawHud = function (g) {
    origHud.apply(this, arguments);
    const c = this.c3;
    if (!c || this.endless || this.score || this.cutscene) return;
    const mk = SD.mobK() > 1;
    const y = mk ? 132 : 122;
    if (c.maxHack > 0.01) {
      const p = Math.min(1, c.maxHack), w = mk ? 440 : 300, hh = mk ? 30 : 22, x = W / 2 - w / 2;
      g.save();
      SD.roundRect(g, x, y - hh / 2, w, hh, hh / 2);
      g.fillStyle = 'rgba(24,4,20,0.88)'; g.fill();
      SD.roundRect(g, x, y - hh / 2, Math.max(hh, w * p), hh, hh / 2);
      g.fillStyle = `rgba(${HACK_RGB},${0.28 + 0.25 * p})`; g.fill();
      SD.roundRect(g, x, y - hh / 2, w, hh, hh / 2);
      g.strokeStyle = `rgba(${HACK_RGB},${p > 0.75 ? 0.6 + 0.4 * Math.sin(this.T * 10) : 0.8})`; g.lineWidth = 1.5; g.stroke();
      g.restore();
      SD.neonText(g, 'NEBULA HACK ' + Math.round(p * 100) + '%  ·  KILL OR FREEZE THE SIPHONS', W / 2, y + 1, mk ? 14 : 11, '255,220,245', { blur: 5, maxW: w - 16 });
    }
    if (c.avrill) {
      const ay = c.maxHack > 0.01 ? y + (mk ? 24 : 20) : y;
      SD.neonText(g, 'AVRILL FIREWALL ONLINE  ·  HACKS -40%', W / 2, ay, mk ? 11 : 10, '255,170,235', { blur: 4, alpha: 0.85 });
    }
  };

  const origBossBar = P.drawBossBar;
  P.drawBossBar = function (g) {
    origBossBar.apply(this, arguments);
    const boss = (this.enemies || []).find(e => e.boss && !e.dead && e.hp > 0);
    if (!boss || !C().enemies[boss.type] || !C().enemies[boss.type].final) return;
    const x = 424, y = 50, w = 420;
    const ph = boss.c3Phase || 1;
    g.save();
    g.strokeStyle = 'rgba(255,230,140,0.95)'; g.lineWidth = 2;
    for (const t of [0.33, 0.66]) { const tx = Math.round(x + 10 + (w - 20) * t) + 0.5; g.beginPath(); g.moveTo(tx, y + 13); g.lineTo(tx, y + 27); g.stroke(); }
    g.restore();
    SD.neonText(g, 'PHASE ' + ph + ' / 3', x + w - 10, y + 10, 10, ph >= 3 ? '255,90,60' : ph >= 2 ? '255,120,160' : '255,220,140', { blur: 5, align: 'right' });
  };

  /* ---------- story scene (interstitials between chapters) ---------- */
  const imgCache = {};
  const img = (src) => { if (imgCache[src]) return imgCache[src]; const im = new Image(); im.src = src; return (imgCache[src] = im); };
  const SPEAK_RGB = { edisar: '255,205,90', nebula: '255,80,100', avrill: '180,220,255', joe: '255,170,60' };
  const SPEAK_POR = { edisar: 'edisar', nebula: 'nebula', avrill: 'avrill', joe: 'joe' };

  function wrapText(g, text, maxW, font) {
    g.save(); g.font = font;
    const words = String(text || '').split(/\s+/), out = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
    if (cur) out.push(cur);
    g.restore(); return out;
  }

  SD.StoryScene = class {
    constructor(opt = {}) {
      this.T = 0; this.bt = 0; this.i = 0;
      this.opt = opt;
      this.shot = !!opt.shot;
      this.beats = opt.beats || [];
      this.art = img(opt.art || 'assets/crawl-bg.jpg');
      this.stars = new SD.Starfield(1.2);
      this.leaving = null;
      if (opt.at != null) { this.i = opt.at; this.bt = 1.2; this.T = 3; }
    }
    beat() { return this.beats[this.i]; }
    next() {
      if (this.i < this.beats.length - 1) { this.i++; this.bt = 0; }
      else this.finish();
    }
    finish() {
      if (this.leaving != null || this.shot) return;
      this.leaving = 0.001;
    }
    update(dt) {
      this.T += dt; this.bt += dt; this.stars.update(dt);
      if (this.shot) return;
      if (this.leaving != null) {
        this.leaving += dt;
        if (this.leaving >= 0.5) { this.leaving = 9; if (this.opt.then) this.opt.then(); else SD.start('levels'); }
        return;
      }
      if (SD.Input.hit('KeyM')) { SD.Audio.toggleMute(); SD.Audio.click(); }
      if (SD.Input.hit('Escape')) { SD.Audio.click(); this.finish(); return; }
      const taps = SD.Input.takeClicks().length;
      if (this.bt > 0.35 && (taps || SD.Input.confirm() || SD.Input.hit('Space'))) { SD.Audio.click(); this.next(); }
      const b = this.beat();
      if (b && b.card && this.bt > (b.hold || 3.6)) this.next();
    }
    draw(g) {
      const im = this.art;
      if (im && im.complete && im.naturalWidth) {
        const z = 1.04 + 0.03 * Math.sin(this.T * 0.12);
        const w = W * z, h = H * z;
        g.drawImage(im, (W - w) / 2 - Math.sin(this.T * 0.08) * 10, (H - h) / 2, w, h);
      } else { SD.drawSpaceBg(g, 'heart'); this.stars.draw(g, this.T); }
      const tint = this.opt.tint || '30,0,40';
      const vg = g.createLinearGradient(0, 0, 0, H);
      vg.addColorStop(0, `rgba(${tint},0.55)`); vg.addColorStop(0.5, 'rgba(0,0,0,0.22)'); vg.addColorStop(1, 'rgba(0,0,0,0.78)');
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      const b = this.beat();
      if (b && b.card) this.drawCard(g, b);
      else if (b) this.drawLine(g, b);
      const mk = SD.mobK() > 1;
      SD.neonText(g, (this.i + 1) + ' / ' + this.beats.length, W - 22, 22, 11, '220,210,240', { blur: 3, align: 'right', alpha: 0.75 });
      if (!this.shot || this.opt.hint) {
        const hint = SD.Input.touchMode ? 'TAP TO CONTINUE' : 'CLICK / SPACE TO CONTINUE  ·  ESC TO SKIP';
        SD.neonText(g, hint, W / 2, H - (mk ? 20 : 16), 11, '230,220,255', { blur: 5, alpha: 0.6 + 0.2 * Math.sin(this.T * 3) });
      }
      const fade = Math.max(Math.max(0, 1 - this.T / 0.6), this.leaving != null ? Math.min(1, this.leaving / 0.5) : 0);
      if (fade > 0) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
      SD.drawScanlines(g);
    }
    drawCard(g, b) {
      const a = Math.min(1, this.bt / 0.6);
      const rgb = b.rgb || '255,140,180';
      g.save(); g.globalAlpha = 0.55 * a; g.fillStyle = 'rgba(4,2,10,1)'; g.fillRect(0, H / 2 - 92, W, 184); g.restore();
      g.save(); g.globalAlpha = a; g.strokeStyle = `rgba(${rgb},0.7)`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(W / 2 - 300, H / 2 - 82); g.lineTo(W / 2 + 300, H / 2 - 82); g.moveTo(W / 2 - 300, H / 2 + 82); g.lineTo(W / 2 + 300, H / 2 + 82); g.stroke(); g.restore();
      if (b.kicker) SD.neonText(g, b.kicker, W / 2, H / 2 - 54, 16, '230,220,255', { blur: 6, alpha: a });
      SD.neonText(g, b.title, W / 2, H / 2 - 6, 48, rgb, { blur: 22, alpha: a, maxW: W - 80 });
      if (b.sub) SD.neonText(g, b.sub, W / 2, H / 2 + 48, 15, '235,230,245', { blur: 5, alpha: a * 0.95, maxW: W - 120 });
    }
    drawLine(g, b) {
      const a = Math.min(1, this.bt / 0.3);
      const mk = SD.mobK() > 1;
      const rgb = b.rgb || SPEAK_RGB[b.who] || '220,220,255';
      const por = mk ? 132 : 120;
      const bodySz = mk ? Math.round(Math.min(26, 16 / (SD.view.css || 1))) : 18;
      const pw = mk ? W - 40 : 820, pad = 18;
      const font = `bold ${bodySz}px ${C().font}`;
      const lines = wrapText(g, b.text, pw - por - pad * 3, font).slice(0, mk ? 4 : 4);
      const lh = Math.round(bodySz * 1.3);
      const ph = Math.max(por + pad * 2, pad * 2 + bodySz + 14 + lines.length * lh);
      const x = (W - pw) / 2, y = H - ph - (mk ? 40 : 36);
      g.save(); g.globalAlpha = a;
      SD.roundRect(g, x, y, pw, ph, 12); g.fillStyle = 'rgba(10,4,18,0.9)'; g.fill();
      g.strokeStyle = `rgba(${rgb},0.85)`; g.lineWidth = 1.6; g.stroke();
      const im = SD.Portraits && SD.Portraits[SPEAK_POR[b.who] || 'nebula'];
      const px = x + pad, py = y + (ph - por) / 2;
      g.save(); SD.roundRect(g, px, py, por, por, 10); g.fillStyle = 'rgba(8,4,20,0.9)'; g.fill(); g.clip();
      if (im && im.complete && im.naturalWidth) g.drawImage(im, px, py, por, por);
      g.restore();
      SD.roundRect(g, px, py, por, por, 10); g.strokeStyle = `rgba(${rgb},0.95)`; g.lineWidth = 2; g.stroke();
      g.restore();
      const tx = px + por + pad;
      const head = b.name ? b.title + '  ·  ' + String(b.name).toUpperCase() : b.title;
      SD.neonText(g, head, tx, y + pad + 8, mk ? Math.round(bodySz * 0.8) : 14, rgb, { blur: 6, alpha: a, align: 'left', fixed: true });
      lines.forEach((ln, k) => SD.neonText(g, ln, tx, y + pad + 14 + bodySz * 0.6 + (k + 1) * lh - lh * 0.35, bodySz, '242,236,248', { blur: 4, alpha: a, align: 'left', fixed: true }));
    }
  };

  /* ---------- credits + sequel signal ---------- */
  const CREDITS = [
    ['h', 'EDISAR: TOWER DEFENSE'],
    ['s', 'Chapter III  ·  The Starforge'],
    ['g'],
    ['t', 'CREATED BY'], ['n', 'Juan Carlos Garcia'],
    ['t', 'GAME DESIGN & ART DIRECTION'], ['n', 'Juan Carlos Garcia'],
    ['g'],
    ['t', 'CAST'],
    ['n', 'Oakens  —  the pilot who never says a word'],
    ['n', 'Dr. Nebula'], ['n', 'Commander Edisar Starlight'], ['n', 'Avrill "Supernova"'], ['n', 'Bazooka Joe'],
    ['g'],
    ['t', 'ILLUSTRATIONS'], ['n', 'Oakens & Dr. Nebula station art  ·  Edisar, Avrill, Bazooka Joe portraits'],
    ['n', 'Chapter III ending art  ·  Bazooka Joe\'s weapons lair'],
    ['g'],
    ['t', 'MUSIC'],
    ['n', 'Matthew Pablo  ·  Space Dimensions'],
    ['n', 'Oblidivm  ·  Space Shooter Music'],
    ['n', 'ISAo  ·  The Evil Sacrifice Archenemies'],
    ['n', 'Emma_MA  ·  Megasong'], ['n', 'Snabisch  ·  Phase Zero'], ['n', 'Ansimuz  ·  Boss Fight 2'],
    ['n', 'Juhani Junkala / SubspaceAudio  ·  Epic Boss Battle'], ['n', 'GTDStudio (Palrom)  ·  Deck Fight Theme'],
    ['n', 'Aureolus_Omicron  ·  Music Box 1: Spooky Waltz (CC0)'],
    ['s', 'CC-BY licensed, via OpenGameArt.org  ·  full list in CREDITS.txt'],
    ['g'],
    ['t', 'SET IN THE UNIVERSE OF'], ['h2', 'PROJECT STARLIGHT'],
    ['g'],
    ['h2', 'THANK YOU FOR PLAYING'],
    ['s', 'LAST STAND and the Daily Challenge are still waiting for you.'],
  ];
  /* One bottom line: "BAZOOKA JOE:" in Joe's orange, the quote in warm white. Shrinks to fit. */
  function drawJoeLine(g, cx, y, alpha) {
    const F = SD.CONFIG.font;
    const a = 'BAZOOKA JOE: ', b = '"Don\'t worry, Commander. We\'re going to have so much fun together."';
    let size = SD.mobText(20);
    g.save();
    g.font = `bold ${size}px ${F}`;
    const wa = g.measureText(a).width, wb = g.measureText(b).width;
    const maxW = W - 50;
    if (wa + wb > maxW) { size = Math.max(9, size * maxW / (wa + wb)); g.font = `bold ${size}px ${F}`; }
    const wa2 = g.measureText(a).width, tot = wa2 + g.measureText(b).width;
    const x0 = cx - tot / 2;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.shadowColor = `rgba(0,0,0,${0.95 * alpha})`; g.shadowBlur = 10;
    g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = `rgba(0,0,0,${0.7 * alpha})`;
    g.strokeText(a, x0, y); g.strokeText(b, x0 + wa2, y);
    g.shadowBlur = 0;
    g.fillStyle = `rgba(255,170,60,${alpha})`; g.shadowColor = `rgba(255,150,40,${0.8 * alpha})`; g.shadowBlur = 12 * ((SD.view && SD.view.scale) || 1);
    g.fillText(a, x0, y);
    g.fillStyle = `rgba(255,225,190,${alpha})`; g.shadowColor = `rgba(255,200,140,${0.5 * alpha})`; g.shadowBlur = 8 * ((SD.view && SD.view.scale) || 1);
    g.fillText(b, x0 + wa2, y);
    g.restore();
  }

  /* v0.5.9: Bazooka Joe's weapons lair (optional art). If it fails to load, the hook falls back to the radio-signal screen. */
  let lairImg = null, lairState = 'idle';
  function loadLair() {
    if (lairState !== 'idle') return;
    lairState = 'loading';
    const im = new Image();
    im.onload = () => { lairImg = im; lairState = 'ok'; };
    im.onerror = () => { lairState = 'fail'; };
    im.src = 'assets/hook-lair.jpg';
  }
  const HOOK_END = 22; // hook auto-leaves at 22 s
  SD.Credits = class {
    constructor(opt = {}) {
      loadLair();
      this.T = opt.at || 0; this.shot = !!opt.shot; this.mode = opt.mode || 'credits';
      this.stars = new SD.Starfield(1.4);
      this.leaving = null;
      let y = 0; this.rows = [];
      for (const r of CREDITS) {
        const k = r[0];
        const gap = k === 'g' ? 26 : k === 'h' ? 56 : k === 'h2' ? 46 : k === 't' ? 30 : 30;
        if (k === 't') y += 10;
        this.rows.push({ k, text: r[1] || '', y });
        y += gap;
      }
      this.len = y;
      this.speed = 42;
      this.hookT = 0;
      if (this.mode === 'hook') this.hookT = opt.at || 7;
    }
    update(dt) {
      this._sdt = SD.steadyDt ? SD.steadyDt(dt) : dt;
      this.T += this._sdt; this.stars.update(this._sdt);
      if (this.mode === 'hook') this.hookT += dt;
      if (this.shot) return;
      if (this.leaving != null) { this.leaving += dt; if (this.leaving > 0.7) { this.leaving = -99; SD.start('title'); } return; }
      if (SD.Input.hit('KeyM')) { SD.Audio.toggleMute(); SD.Audio.click(); }
      const tap = SD.Input.takeClicks().length || SD.Input.confirm() || SD.Input.hit('Space') || SD.Input.hit('Escape');
      if (this.mode === 'credits') {
        const done = (this.T * this.speed) > this.len + H * 0.6;
        if ((tap && this.T > 0.6) || done) { SD.Audio.click(); this.mode = 'hook'; this.hookT = 0; this.startHookAudio(); }
      } else if ((tap && this.hookT > 1.2) || this.hookT > HOOK_END) { SD.Audio.click(); this.leaving = 0.001; if (SD.Audio.stopMusic) SD.Audio.stopMusic({ dur: 0.7 }); if (SD.Audio.stopLab) SD.Audio.stopLab(0.7); }
      if (this.mode === 'hook' && !this._hookAudio && !this.shot) this.startHookAudio(); // shot=c3hook route starts in hook mode
    }
    startHookAudio() {
      this._hookAudio = true;
      if (SD.Audio.playMusic) SD.Audio.playMusic('musicbox', { dur: 1.5, restart: true });
      if (SD.Audio.startLab) SD.Audio.startLab({ fade: 2.0, slowFrom: HOOK_END - 6 });
    }
    draw(g) {
      SD.drawSpaceBg(g, this.mode === 'hook' ? 'void' : 'heart');
      if (this.mode !== 'hook' || !lairImg) this.stars.draw(g, this.T);
      if (this.mode === 'credits') this.drawCredits(g); else this.drawHook(g);
      const hint = SD.Input.touchMode ? 'TAP TO CONTINUE' : 'CLICK / SPACE TO CONTINUE';
      if (!this.shot) SD.neonText(g, hint, W / 2, H - 16, 11, '220,220,255', { blur: 4, alpha: 0.55 });
      const f = Math.max(Math.max(0, 1 - this.T / 0.8), this.leaving != null && this.leaving > 0 ? Math.min(1, this.leaving / 0.7) : 0);
      if (f > 0) { g.fillStyle = `rgba(0,0,0,${f})`; g.fillRect(0, 0, W, H); }
      SD.drawScanlines(g);
    }
    creditsLayer() {
      const k = ((SD.view && SD.view.scale) || 1).toFixed(4), mk = SD.mobK();
      const key = k + '|' + mk.toFixed(3);
      if (this._layer && this._layerKey === key) return this._layer;
      const F = SD.CONFIG.font;
      const lines = [];
      for (const r of this.rows) {
        if (r.k === 'g') continue;
        let size, rgb, blur, alpha = 1, maxW = 0, white = 0.16;
        if (r.k === 'h') { size = 36; rgb = '255,210,120'; blur = 16; maxW = W - 60; }
        else if (r.k === 'h2') { size = 26; rgb = '255,140,190'; blur = 12; maxW = W - 60; }
        else if (r.k === 't') { size = 13; rgb = '150,200,255'; blur = 5; }
        else if (r.k === 's') { size = 13; rgb = '200,200,220'; blur = 3; alpha = 0.85; maxW = W - 80; }
        else { size = 17; rgb = '240,238,250'; blur = 4; maxW = W - 80; }
        size = SD.mobText(size);
        const text = r.text, yTop = r.y - size / 2; // neonText centres vertically on y
        lines.push({
          y: yTop, x: W / 2, font: `bold ${size}px ${F}`, size,
          paint: (x, px, py) => {
            let sz = size;
            x.font = `bold ${sz}px ${F}`;
            if (maxW) { const tw = x.measureText(text).width; if (tw > maxW) { sz = Math.max(6, sz * maxW / tw); x.font = `bold ${sz}px ${F}`; } }
            const yy = py + size / 2;
            x.textBaseline = 'middle';
            x.shadowColor = `rgba(${rgb},${alpha})`; x.shadowBlur = blur * ((SD.view && SD.view.scale) || 1);
            x.fillStyle = `rgba(${rgb},${alpha})`; x.fillText(text, px, yy);
            x.shadowBlur = 0; x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255,255,255,${white * alpha})`; x.fillText(text, px, yy);
            x.globalCompositeOperation = 'source-over';
            x.textBaseline = 'top';
          },
        });
      }
      this._layer = new SD.ScrollText(lines, (cy) => Math.max(0, Math.min(1, Math.min((cy - 30) / 60, (H - 30 - cy) / 60))), { centreFrac: 0.5, pad: 40 });
      this._layerKey = key;
      return this._layer;
    }
    drawCredits(g) {
      const target = this.T * this.speed;
      if (!this._scrollPos) this._scrollPos = new SD.ScrollPos();
      const s = this.shot ? target : this._scrollPos.step(target, this._sdt || 0);
      this.creditsLayer().draw(g, H - 40 - s);
    }
    drawHook(g) {
      if (lairImg) this.drawHookLair(g); else this.drawHookRadio(g);
    }
    /* v0.5.9 art hook: Joe's weapons lair, slow push-in, Joe's line in the dark bottom strip, then TO BE CONTINUED. */
    drawHookLair(g) {
      const t = this.hookT;
      const ease = 1 - Math.pow(1 - Math.min(1, t / HOOK_END), 1.6);
      const z = 1.0 + 0.10 * ease;                 // slow push-in
      const dw = W * z, dh = H * z;
      const cx = W * 0.5, cy = H * 0.46;           // focus a little above centre (faces)
      g.save();
      g.beginPath(); g.rect(0, 0, W, H); g.clip();
      g.drawImage(lairImg, cx - dw / 2, cy - dh / 2, dw, dh);
      g.restore();
      const fade = Math.min(1, t / 1.6);           // art fades in from black
      if (fade < 1) { g.fillStyle = `rgba(0,0,0,${1 - fade})`; g.fillRect(0, 0, W, H); }
      // bottom strip is already dark in the art; reinforce it for contrast
      const bg = g.createLinearGradient(0, H * 0.62, 0, H);
      bg.addColorStop(0, 'rgba(0,0,0,0)');
      bg.addColorStop(0.45, 'rgba(0,0,0,0.55)');
      bg.addColorStop(1, 'rgba(0,0,0,0.86)');
      g.fillStyle = bg; g.fillRect(0, H * 0.62, W, H * 0.38);
      const ap = (k) => Math.max(0, Math.min(1, (t - k) / 0.9));
      const joeA = ap(2.2);
      if (joeA > 0) {
        drawJoeLine(g, W / 2, 452, joeA);
      }
      const tcA = ap(5.2);
      if (tcA > 0) SD.neonText(g, 'TO BE CONTINUED', W / 2, 524, SD.mobText(40), '255,215,120', { blur: 22, alpha: tcA });
    }
    /* Fallback when the lair art is missing: the radio-signal screen. */
    drawHookRadio(g) {
      const t = this.hookT;
      const cx = W / 2, cy = 180;
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const rr = ((t * 60 + k * 80) % 240);
        g.strokeStyle = `rgba(120,200,255,${Math.max(0, 0.5 - rr / 480)})`; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, rr, 0, 6.2832); g.stroke();
      }
      g.strokeStyle = 'rgba(140,220,255,0.9)'; g.lineWidth = 2; g.beginPath();
      for (let x = -260; x <= 260; x += 4) {
        const amp = Math.exp(-((x / 160) ** 2)) * 26 * (0.6 + 0.4 * Math.sin(t * 3));
        const y = cy + 118 + Math.sin(x * 0.09 + t * 9) * amp * (Math.sin(t * 1.7) > -0.2 ? 1 : 0.2);
        if (x === -260) g.moveTo(cx + x, y); else g.lineTo(cx + x, y);
      }
      g.stroke(); g.restore();
      SD.glow(g, cx, cy, 30, 30, '160,220,255', 0.5 + 0.3 * Math.sin(t * 5));
      const ap = (k) => Math.max(0, Math.min(1, (t - k) / 0.8));
      SD.neonText(g, 'INCOMING SIGNAL  ·  ORIGIN UNKNOWN', W / 2, 56, 15, '150,210,255', { blur: 8, alpha: ap(0.2) * (0.75 + 0.25 * Math.sin(t * 6)) });
      SD.neonText(g, '"...whoever holds the Starforge... we know where you are. We are coming."', W / 2, 360, 15, '220,230,250', { blur: 5, alpha: ap(1.6), maxW: W - 80 });
      SD.neonText(g, 'TO BE CONTINUED', W / 2, 420, 44, '255,215,120', { blur: 22, alpha: ap(3.4) });
      SD.neonText(g, 'A NEW THREAT RISES', W / 2, 470, 13, '255,170,210', { blur: 6, alpha: ap(5) * 0.85 });
    }
  };

  /* ---------- crawl text for the ending ---------- */
  SD.c3EndingCrawl = () => ({ title: S().crawlTitle, paras: S().crawl, after: 'credits', ending: true });

  /* ---------- scene gate: story scenes before L21, L25 and L29 ---------- */
  const beatsFor = (key) => {
    const st = S();
    if (key === 'ch3') {
      const out = [];
      if (!SD.Story.seen('twist')) {
        out.push({ card: 1, kicker: 'AFTER UMBRAL REACH', title: 'THE TRUTH', sub: 'Edisar finally says what he came for.', rgb: '255,205,90', hold: 3.2 });
        st.twist.forEach(l => out.push(l));
      }
      out.push({ card: 1, kicker: 'CHAPTER III', title: "THE STARFORGE", sub: 'Oakens takes the war to Edisar.', rgb: '255,110,160', hold: 3.8 });
      st.ch3.forEach(l => out.push(l));
      return { beats: out, art: 'assets/crawl-bg.jpg', tint: '40,0,30' };
    }
    if (key === 'avrill') return { beats: [{ card: 1, kicker: 'TRANSMISSION', title: 'AN OLD FRIEND', sub: 'A familiar signal on the long-range array.', rgb: '180,220,255', hold: 3.4 }].concat(st.avrill), art: 'assets/title-bg.jpg', tint: '20,10,50' };
    if (key === 'final') return { beats: [{ card: 1, kicker: 'FINAL BATTLE', title: 'THE STARLIGHT ASCENDANT', sub: 'Edisar\'s flagship. Everything he stole is aboard.', rgb: '255,205,90', hold: 3.6 }].concat(st.final), art: 'assets/crawl-bg.jpg', tint: '50,10,0' };
    return null;
  };
  SD.c3Beats = beatsFor;
  SD.C3 = {
    gate(opt) {
      const idx = opt.index | 0;
      const key = idx === FIRST ? 'ch3' : idx === AVRILL_AT ? 'avrill' : idx === FINAL ? 'final' : null;
      if (!key || SD.Story.seen(key)) return false;
      const spec = beatsFor(key);
      if (!spec) return false;
      SD.state = 'story';
      const then = () => {
        SD.Story.mark(key);
        if (key === 'ch3') SD.Story.mark('twist');
        SD.start('level', Object.assign({}, opt, { story: true }));
      };
      SD.game = new SD.StoryScene({ beats: spec.beats, art: spec.art, tint: spec.tint, then });
      if (SD.Audio.playMusic) SD.Audio.playMusic(key === 'avrill' ? 'avrillCut' : key === 'final' ? 'siege' : 'score', { dur: 1.0 });
      return true;
    },
    start(s, opt) {
      if (s === 'ending') {
        SD.Story.mark('ending');
        SD.state = 'crawl';
        SD.game = new SD.Crawl(SD.c3EndingCrawl());
        if (SD.Audio.playCrawl) SD.Audio.playCrawl();
        return true;
      }
      if (s === 'credits') {
        SD.state = 'credits';
        SD.game = new SD.Credits({});
        if (SD.Audio.playMusic) SD.Audio.playMusic('score', { dur: 1.2 });
        return true;
      }
      return false;
    },
  };

  /* ---------- screenshot routes ---------- */
  SD.c3ShotRoute = function (id) {
    if (id === 'heart') { SD.game = new SD.LevelSelect({ shot: 'heart' }); SD.state = 'levels'; return true; }
    if (id === 'c3chapter' || id === 'c3avrill' || id === 'c3final' || id === 'c3story') {
      const key = id === 'c3avrill' ? 'avrill' : id === 'c3final' ? 'final' : 'ch3';
      const spec = beatsFor(key);
      const at = id === 'c3chapter' ? spec.beats.findIndex(b => b.card && b.title === "THE STARFORGE") : id === 'c3avrill' ? 3 : id === 'c3story' ? spec.beats.length - 1 : 0;
      SD.game = new SD.StoryScene({ beats: spec.beats, art: spec.art, tint: spec.tint, shot: true, at: Math.max(0, at), hint: true });
      SD.state = 'story'; return true;
    }
    if (id === 'c3crawl') {
      const c = new SD.Crawl(Object.assign(SD.c3EndingCrawl(), { shot: true }));
      c.T = c.T_START + Math.max(0, c.TEXT_Y0 - 170) / c.SPEED;
      SD.game = c; SD.state = 'crawl'; return true;
    }
    if (id === 'c3credits') { SD.game = new SD.Credits({ shot: true, at: 4.2 }); SD.state = 'credits'; return true; }
    if (id === 'c3hook') { SD.game = new SD.Credits({ shot: true, mode: 'hook', at: 7 }); SD.state = 'credits'; return true; }
    return false;
  };

  const baseShot = P.applyShot;
  P.applyShot = function (id) {
    const m = /^c3(twist|hack|hackhero|boss1|boss2|boss3|win|lv)(\d*)$/.exec(id);
    if (!m) return baseShot.call(this, id);
    const kind = m[1];
    const idx = kind === 'twist' ? FIRST - 1 : kind === 'hack' || kind === 'hackhero' ? 21 : kind === 'lv' ? (+m[2] || 21) - 1 : FINAL;
    this._armoryBought = [];
    this.difficulty = 'easy';
    this.setLevel(idx); this.reset();
    this.spawnHero(kind === 'hackhero' ? 'nebula' : (kind === 'twist' ? 'oakens' : 'nebula'));
    const pads = (this.pads || []).filter(p => !p.premium);
    const kinds = ['railgun', 'nebula', 'tesla', 'missile', 'laser', 'ice', 'pulse', 'railgun', 'missile', 'tesla', 'laser', 'pulse'];
    pads.slice(0, kind === 'hackhero' ? 9 : 12).forEach((p, i) => this.place(p.tx, p.ty, kind === 'hackhero' && kinds[i] === 'nebula' ? 'laser' : kinds[i % kinds.length], 2 + (i % 2)));
    this.rebakeTurrets();
    this.credits = 640; this.pickingHero = false; this.heroHint = null; this.bossLine = null;
    this.waveIndex = 5; this.waveActive = true; this.groups = [];
    const span = (this.path && this.path.total) || 1500;
    if (kind === 'twist') {
      this.waveIndex = 10; this.waveActive = false; this.enemies = [];
      this.fx.burst(820, 330, '255,200,120', 60, 260, 1.2, 4);
      this.beginCutscene('c3twist', S().twist, { tint: 'purple' });
      this.holdCutsceneLine(1);
      return;
    }
    if (kind === 'hack' || kind === 'hackhero') {
      this.enemies = [];
      const s1 = this.spawn('siphon', span * 0.32, 0), s2 = this.spawn('siphon', span * 0.55, 1);
      ['lancer', 'armored', 'lancer', 'bulwark', 'fighter', 'shielded'].forEach((t, i) => this.spawn(t, span * (0.12 + i * 0.12), i % 2));
      for (const e of this.enemies) e.stunT = 9;
      s1.stunT = 0; s2.stunT = 0;
      s1.hack = 0.78; s2.hack = 0.44;
      if (kind === 'hackhero') { this.hero.hackT = 4.2; this.hero.hackMax = 6; }
      else for (const t of this.turrets) if (t.kind === 'nebula') { t.disabledT = 3.6; t.disabledMax = 6; t.disabledTint = 'avrill'; }
      this.sim(0.6);
      for (const e of this.enemies) if (e.type !== 'siphon') e.stunT = 9;
      this.c3.maxHack = Math.max(s1.hack || 0, s2.hack || 0);
      this.banner = null; this.bossLine = null;
      return;
    }
    if (kind === 'lv') {
      this.enemies = [];
      const w = this.level.waves[Math.min(8, this.level.waves.length - 1)];
      const types = w.groups.map(g => g[0]).filter(t => !C().enemies[t].boss);
      for (let i = 0; i < 14; i++) this.spawn(types[i % types.length], span * (0.05 + i * 0.06), i % this.paths.length);
      for (const e of this.enemies) e.stunT = 9;
      this.sim(0.5);
      this.bossLine = null; this.banner = null;
      return;
    }
    if (kind === 'win') {
      this.enemies = [];
      const b = this.spawn('edisarPrime', span * 0.6, 0);
      b.c3Phase = 3; b.sprite = 'edisarPrime3';
      this.bossLine = null;
      b.hp = 1; this.hurt(b, 999, 'railgun');
      this.holdCutsceneLine && this.cutscene && this.holdCutsceneLine(0);
      return;
    }
    // final boss phases
    this.waveIndex = 10; this.enemies = [];
    const ph = +kind.slice(-1);
    const b = this.spawn('edisarPrime', span * (ph === 1 ? 0.3 : ph === 2 ? 0.45 : 0.58), 1);
    ['armored', 'lancer', 'mender', 'lancer', 'siphon'].forEach((t, i) => this.spawn(t, span * (0.14 + i * 0.1), i % 3));
    b.hp = b.max * (ph === 1 ? 0.86 : ph === 2 ? 0.55 : 0.21);
    if (ph >= 2) { b.c3Phase = ph; b.sprite = ph >= 3 ? 'edisarPrime3' : 'edisarPrime2'; b.mimicOn = true; b.mirrorCd = 0.3; b.mimicKind = 'railgun'; }
    if (ph >= 3) b.escortCd = 0.2;
    for (const e of this.enemies) if (!e.boss) e.stunT = 9;
    this.sim(ph >= 2 ? 0.9 : 0.5);
    for (const e of this.enemies) if (!e.boss) e.stunT = 9;
    this.bossLine = null;
    this.banner = ph === 1 ? { text: 'EDISAR STARLIGHT', life: 2.0, rgb: '255,205,90' } : ph === 2 ? { text: 'PHASE 2  ·  STOLEN NEBULA TECH', life: 2.0, rgb: '255,90,120' } : { text: 'PHASE 3  ·  HULL FUSION', life: 2.0, rgb: '255,60,40' };
    if (ph === 2 && this.floater) this.floater(b, 'MIRROR: RAILGUN', '255,120,160');
  };

  /* ---------- map backdrops for the new sectors ---------- */
  const BG = {
    breach:   { base: ['#120608', '#1a0a10', '#0c0408'], glows: [[200, 160, 300, 220, '255,90,110', 0.15], [840, 400, 300, 220, '255,150,80', 0.13], [512, 80, 340, 140, '255,180,120', 0.10]] },
    relay:    { base: ['#10040e', '#180816', '#0a030a'], glows: [[180, 140, 280, 220, '255,80,210', 0.16], [860, 420, 300, 220, '180,60,255', 0.13], [512, 300, 220, 160, '255,140,230', 0.08]] },
    cradle:   { base: ['#0e030c', '#16061a', '#08020a'], glows: [[512, 300, 360, 260, '255,70,190', 0.16], [140, 100, 240, 200, '120,40,200', 0.12], [900, 480, 240, 200, '255,90,150', 0.12]] },
    ghostline:{ base: ['#030a0c', '#061216', '#02080a'], glows: [[200, 140, 300, 220, '60,220,200', 0.14], [840, 420, 300, 220, '255,80,200', 0.10], [512, 60, 360, 120, '120,255,230', 0.08]] },
    reunion:  { base: ['#06061a', '#0c0a24', '#050414'], glows: [[200, 160, 300, 240, '180,220,255', 0.14], [840, 380, 300, 240, '255,120,220', 0.13], [512, 80, 340, 140, '140,160,255', 0.10]] },
    mirror:   { base: ['#03100e', '#071a16', '#020a08'], glows: [[256, 150, 260, 200, '120,255,220', 0.14], [768, 420, 260, 200, '120,255,220', 0.14], [512, 288, 200, 200, '255,255,255', 0.05]] },
    spine:    { base: ['#120e06', '#1a1408', '#0c0904'], glows: [[200, 120, 280, 200, '230,200,140', 0.13], [840, 400, 300, 220, '255,140,60', 0.13], [512, 288, 420, 60, '255,220,160', 0.08]] },
    citadel:  { base: ['#140604', '#1e0a06', '#0c0402'], glows: [[880, 288, 360, 280, '255,120,60', 0.18], [160, 120, 260, 200, '255,60,40', 0.12], [512, 60, 360, 140, '255,190,90', 0.10]] },
    heart:    { base: ['#14020a', '#1e0410', '#0a0206'], glows: [[900, 230, 380, 300, '255,205,90', 0.18], [200, 380, 320, 240, '255,50,90', 0.16], [512, 60, 380, 140, '255,120,180', 0.10]] },
  };
  const bgCache = {};
  const origBg = SD.drawSpaceBg;
  SD.drawSpaceBg = function (g, variant) {
    const spec = BG[variant];
    if (!spec) return origBg.apply(this, arguments);
    if (!bgCache[variant]) {
      const c = SD.mkCanvas(W, H), b = c.getContext('2d');
      const gr = b.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, spec.base[0]); gr.addColorStop(0.55, spec.base[1]); gr.addColorStop(1, spec.base[2]);
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      for (const q of spec.glows) SD.glow(b, q[0], q[1], q[2], q[3], q[4], q[5]);
      let s = 0;
      for (let i = 0; i < variant.length; i++) s = (s * 31 + variant.charCodeAt(i)) >>> 0;
      const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let k = 0; k < 140; k++) { b.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.55})`; const z = rnd() < 0.85 ? 1 : 2; b.fillRect(rnd() * W, rnd() * H, z, z); }
      if (variant === 'heart') {
        const hg = b.createRadialGradient(900, 230, 10, 900, 230, 170);
        hg.addColorStop(0, 'rgba(255,230,160,0.30)'); hg.addColorStop(1, 'rgba(120,20,40,0)');
        b.fillStyle = hg; b.beginPath(); b.arc(900, 230, 170, 0, 6.2832); b.fill();
      }
      bgCache[variant] = c;
    }
    g.drawImage(bgCache[variant], 0, 0);
  };
})();
