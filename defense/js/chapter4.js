/* v0.6.0 Chapter IV "JOE'S MIDNIGHT CARNIVAL" (Phase 1): carnival enemies and sprites, the Ring Toss rings,
   the Carousel spin, the carnival palette and the Chapter IV story gate. Patches SD.Defense like chapter3.js. */
(() => {
  const { W, H } = SD;
  const C = () => SD.CONFIG;
  const S4 = () => SD.CONFIG.story4;
  const P = SD.Defense.prototype;
  const FIRST = 29, LAST = 31;           // 0-based: levels 30..32
  const TSS = 3, TILE = 32;
  const CARN = { windup: 1, balloon: 1, balloonlet: 1, horse: 1, ringmaster: 1 };
  const FLIP = { windup: 1, horse: 1, ringmaster: 1 };

  /* ---------- sprites (drawn upright, facing right; no ship rotation) ---------- */
  function part(size, draw, flip) {
    const c = SD.mkCanvas(size * TSS, size * TSS), g = c.getContext('2d');
    g.scale(TSS, TSS); g.translate(size / 2, size / 2);
    if (flip) g.scale(-1, 1);
    g.lineJoin = 'round'; g.lineCap = 'round';
    draw(g, size);
    return { c, size };
  }
  const ell = (g, x, y, rx, ry, fill, stroke, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } };
  const poly = (g, pts, fill, stroke, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } };
  const rr = (g, x, y, w, h, r, fill, stroke, lw) => { SD.roundRect(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } };
  const line = (g, x0, y0, x1, y1, col, lw) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  const glowAt = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };

  const SPR = {
    windup: (flip) => part(44, (g) => {
      // tin soldier with a wind-up key, a cracked porcelain face and one red eye
      rr(g, -7, 10, 5, 9, 1.5, '#1b2a5a', '#0a1030', 0.8); rr(g, 2, 10, 5, 9, 1.5, '#1b2a5a', '#0a1030', 0.8);
      rr(g, -8, 17, 7, 4, 1.5, '#15151c'); rr(g, 1, 17, 7, 4, 1.5, '#15151c');
      line(g, 9, 2, 19, -9, '#6b4a2a', 2.6); poly(g, [[18, -9], [22, -15], [20, -8]], '#d8dde6');
      rr(g, -10, -3, 20, 15, 4, '#c8283c', '#6e0f1c', 1);
      line(g, -8, -2, 8, 11, '#f3e6c4', 1.6); line(g, 8, -2, -8, 11, '#f3e6c4', 1.6);
      for (const y of [0, 4, 8]) ell(g, 0, y, 1.3, 1.3, '#f0c850');
      rr(g, -13, -1, 5, 10, 2, '#c8283c', '#6e0f1c', 0.8); rr(g, 8, -1, 5, 10, 2, '#c8283c', '#6e0f1c', 0.8);
      // key on the back
      line(g, -10, 3, -17, 3, '#c9a43a', 1.6); ell(g, -19, 0, 3, 3, null, '#f0c850', 1.6); ell(g, -19, 6, 3, 3, null, '#f0c850', 1.6);
      ell(g, 0, -10, 6.2, 6.4, '#f2e2cf', '#7a5a46', 0.9);
      line(g, -2, -15, 1, -9, 'rgba(60,20,20,0.7)', 0.8); line(g, 1, -9, 3, -6, 'rgba(60,20,20,0.7)', 0.8);
      ell(g, -2.4, -10.5, 1.2, 1.2, '#191919'); ell(g, 2.6, -10.5, 1.5, 1.5, '#ff2838'); glowAt(g, 2.6, -10.5, 5, '255,40,56', 0.5);
      line(g, -2.4, -6.6, 2.8, -6.6, '#5a2a2a', 0.9);
      rr(g, -6.5, -21, 13, 10, 2, '#1d2f6a', '#0a1030', 1); rr(g, -7.5, -12, 15, 2.2, 1, '#10142a'); ell(g, 0, -17, 2.2, 2.2, '#f0c850');
      line(g, 3, -21, 5, -27, '#e03a4a', 2.2);
    }, false),
    balloon: () => part(64, (g) => {
      // clown on a bunch of balloons, holding a lit bomb
      const bal = [[-13, -21, '#ff5c9a'], [0, -26, '#ffd34a'], [13, -21, '#4ad8ff']];
      for (const b of bal) line(g, b[0], b[1] + 8, 0, 6, 'rgba(240,240,240,0.7)', 0.8);
      for (const b of bal) { ell(g, b[0], b[1], 8, 10, b[2], 'rgba(0,0,0,0.35)', 0.8); ell(g, b[0] - 2.8, b[1] - 3.5, 2.2, 3.2, 'rgba(255,255,255,0.55)'); poly(g, [[b[0] - 1.6, b[1] + 10], [b[0] + 1.6, b[1] + 10], [b[0], b[1] + 12.5]], b[2]); }
      poly(g, [[-9, 12], [9, 12], [6, 21], [-6, 21]], '#7a2dd0', '#2a0a55', 1);
      for (const x of [-4, 0, 4]) ell(g, x, 16.5, 1.2, 1.2, '#ffd34a');
      ell(g, -9, 2.5, 4.6, 4.6, '#2fd06a'); ell(g, 9, 2.5, 4.6, 4.6, '#2fd06a');
      ell(g, 0, 5, 9.5, 9.5, '#f7f3ea', '#7a6a5a', 1);
      ell(g, 0, 5.2, 2.7, 2.7, '#e8203a');
      poly(g, [[-5.4, 1], [-2.2, 2.4], [-5.4, 4]], '#18181c'); poly(g, [[5.4, 1], [2.2, 2.4], [5.4, 4]], '#18181c');
      g.beginPath(); g.moveTo(-6, 8.4); g.quadraticCurveTo(0, 14.5, 6, 8.4); g.lineTo(5, 9.8); g.quadraticCurveTo(0, 12, -5, 9.8); g.closePath(); g.fillStyle = '#d4162e'; g.fill();
      for (const x of [-3.5, -1, 1.5, 4]) line(g, x, 9.2, x + 0.2, 10.4, '#fff', 0.9);
      line(g, 4.4, 10.6, 4.8, 15.4, 'rgba(190,20,30,0.85)', 1.1);
      ell(g, 13, 16, 5.6, 5.6, '#1b1b22', '#000', 0.8); ell(g, 11.5, 14.4, 1.6, 1.6, 'rgba(255,255,255,0.35)');
      line(g, 14.5, 11, 17.5, 7.5, '#a98652', 1.3); glowAt(g, 18, 7, 5, '255,170,60', 0.9); ell(g, 18, 7, 1.4, 1.4, '#fff1b0');
    }),
    balloonlet: () => part(28, (g) => {
      line(g, 0, 5, 1.5, 12, 'rgba(240,240,240,0.7)', 0.8);
      ell(g, 0, -3, 6.2, 7.6, '#ff4f64', 'rgba(60,0,10,0.5)', 0.8); ell(g, -2.2, -5.6, 1.5, 2.3, 'rgba(255,255,255,0.6)');
      poly(g, [[-1.4, 4.2], [1.4, 4.2], [0, 6.4]], '#ff4f64');
    }),
    horse: (flip) => part(72, (g) => {
      // painted carousel horse on a brass pole
      line(g, 0, -30, 0, 28, '#8a6a22', 4.2); line(g, 0, -30, 0, 28, '#f0c850', 2.4);
      for (let y = -26; y < 26; y += 7) line(g, -2.2, y, 2.2, y + 3.5, 'rgba(120,60,10,0.7)', 0.9);
      line(g, -10, 14, -13, 28, '#e9d9bd', 3.2); line(g, 8, 14, 11, 27, '#e9d9bd', 3.2); line(g, -4, 14, -3, 27, '#cdbb9b', 3); line(g, 14, 12, 18, 24, '#cdbb9b', 3);
      for (const x of [-13, 11, -3, 18]) ell(g, x, x === 18 ? 25 : 28, 2.6, 1.8, '#5a3b8a');
      g.beginPath(); g.moveTo(-18, 4); g.quadraticCurveTo(-26, -2, -24, 8); g.quadraticCurveTo(-28, 16, -19, 12); g.closePath(); g.fillStyle = '#7a3fd0'; g.fill();
      ell(g, 0, 5, 20, 10, '#f1e6cf', '#8a7a5a', 1.2);
      ell(g, 0, 3, 8, 5.4, '#e8508a', '#7a1f45', 0.9);
      poly(g, [[10, 0], [20, -16], [27, -14], [24, 2]], '#f1e6cf', '#8a7a5a', 1);
      poly(g, [[22, -18], [34, -12], [35, -6], [25, -8]], '#f1e6cf', '#8a7a5a', 1);
      g.beginPath(); g.moveTo(8, -2); g.quadraticCurveTo(14, -22, 24, -20); g.lineTo(21, -15); g.quadraticCurveTo(15, -14, 12, 0); g.closePath(); g.fillStyle = '#7a3fd0'; g.fill();
      ell(g, 28, -12, 1.7, 1.7, '#ff2a3a'); glowAt(g, 28, -12, 6, '255,40,60', 0.55);
      line(g, 28, -7, 34, -6.5, '#400', 1); for (const x of [29.5, 31.5, 33.2]) line(g, x, -7, x, -4.8, '#fff', 0.8);
      line(g, 21, -20, 25, -26, '#7a3fd0', 2); 
      line(g, -4, 0, 2, 9, 'rgba(70,40,30,0.55)', 0.8); line(g, 12, 6, 16, 10, 'rgba(70,40,30,0.55)', 0.8);
    }, flip),
    ringmaster: (flip) => part(60, (g) => {
      // pale ringmaster, tall red hat, sharp grin
      line(g, 14, 2, 21, 24, '#6b4a2a', 2.2); ell(g, 14, 1, 2.6, 2.6, '#f0c850');
      rr(g, -9, 19, 7, 11, 2, '#14141c'); rr(g, 2, 19, 7, 11, 2, '#14141c');
      poly(g, [[-14, -2], [14, -2], [12, 21], [-12, 21]], '#c8183a', '#5e0a1a', 1.2);
      rr(g, -16, -4, 8, 4, 2, '#f0c850'); rr(g, 8, -4, 8, 4, 2, '#f0c850');
      for (const y of [4, 10, 16]) ell(g, 0, y, 1.4, 1.4, '#f0c850');
      poly(g, [[-4, -3], [0, -1], [4, -3], [4, 1], [0, 0], [-4, 1]], '#18181c');
      ell(g, 0, -11, 8, 8.6, '#efe8e0', '#6a5a50', 1);
      line(g, -5.5, -14.5, -2, -13.8, '#18181c', 1.3); line(g, 5.5, -14.5, 2, -13.8, '#18181c', 1.3);
      ell(g, -3.4, -11.6, 1.5, 1.5, '#18181c'); ell(g, 3.4, -11.6, 1.5, 1.5, '#18181c'); ell(g, 3.4, -11.6, 0.7, 0.7, '#ff3a48');
      g.beginPath(); g.moveTo(-6, -6.5); g.quadraticCurveTo(0, -1.2, 6, -6.5); g.strokeStyle = '#18181c'; g.lineWidth = 1.2; g.stroke();
      for (const x of [-4.5, -2.2, 0, 2.2, 4.5]) poly(g, [[x - 0.8, -6], [x + 0.8, -6], [x, -3.8]], '#fff');
      g.beginPath(); g.moveTo(-1, -8.4); g.quadraticCurveTo(-7, -7.5, -9, -10); g.moveTo(1, -8.4); g.quadraticCurveTo(7, -7.5, 9, -10); g.strokeStyle = '#18181c'; g.lineWidth = 1.5; g.stroke();
      rr(g, -11, -20.5, 22, 3, 1.5, '#18181c');
      rr(g, -7.5, -34, 15, 14.5, 2, '#d41e3c', '#5e0a1a', 1);
      rr(g, -7.5, -23.5, 15, 3.4, 1, '#18181c'); ell(g, 0, -22, 1.6, 1.6, '#f0c850');
      line(g, -3, -31, 3, -31, 'rgba(255,255,255,0.18)', 1.2);
    }, flip),
  };
  const sprCache = {};
  SD.c4Sprite = (k) => {
    if (sprCache[k]) return sprCache[k];
    const flip = /L$/.test(k) && k !== 'balloonlet';
    const base = flip ? k.slice(0, -1) : k;
    if (!SPR[base]) return null;
    return (sprCache[k] = SPR[base](flip));
  };
  const SPRKEYS = ['windup', 'windupL', 'balloon', 'balloonlet', 'horse', 'horseL', 'ringmaster', 'ringmasterL'];
  const origRebake = P.rebakeTurrets;
  P.rebakeTurrets = function () {
    if (this.spr && !this.spr._c4) {
      Object.defineProperty(this.spr, '_c4', { value: true, enumerable: false });
      for (const k of SPRKEYS) Object.defineProperty(this.spr, k, { get: () => SD.c4Sprite(k), enumerable: false, configurable: true });
    }
    return origRebake.apply(this, arguments);
  };

  /* ---------- level state ---------- */
  const origSetLevel = P.setLevel;
  P.setLevel = function (index) {
    origSetLevel.call(this, index);
    const on = !this.endless && this.level && this.level.chapter === 4;
    const fair = (on && this.level.fair) || {};
    SD.musicChapter = on ? 4 : 0;   // read by audio.js to pick the warped music box
    this.c4 = { on: !!on, idx: this.levelIndex | 0, fair, rings: [], ringCd: fair.ring ? fair.ring.first : 0, car: null, tipRing: false, tipHorse: false };
    if (on && fair.carousel) {
      const f = fair.carousel;
      this.c4.car = { x: f.tx * TILE + TILE / 2, y: f.ty * TILE + TILE / 2, state: 'idle', t: 0, cd: f.first, ang: 0, v: 0.7, said: false };
    }
  };

  function sayLine(d, ln, hold) {
    if (!ln || d.shot || d.auto) return;
    const rgb = ln.rgb || (ln.who === 'nebula' ? '255,80,100' : ln.who === 'joe' ? '255,170,60' : '255,205,90');
    const it = { who: ln.who, title: ln.title, name: ln.name || '', text: ln.text, rgb, portrait: ln.who === 'nebula' ? 'nebula' : ln.who === 'joe' ? 'joe' : 'edisar', hold: hold || 5.2 };
    if (d.bossLine && d.bossLine.items) d.bossLine.items.push(it);
    else d.bossLine = { items: [it], i: 0, life: it.hold, max: it.hold };
  }
  const origIntro = P.maybePlayIntro;
  P.maybePlayIntro = function () {
    const c = this.c4;
    if (c && c.on && !this._introPlayed && !this.shot && !this.endless) {
      this._introPlayed = true;
      const lines = S4()['lv' + (this.levelIndex + 1)];
      if (lines) lines.forEach(ln => sayLine(this, ln, 5.6));
      return;
    }
    return origIntro.call(this);
  };

  /* ---------- enemy behaviours ---------- */
  const origMove = P.moveEnemy;
  P.moveEnemy = function (e, dt) {
    if (e.boss || !(e.ringT > 0 || e.windT > 0 || e.carT > 0 || e.gallopT > 0)) return origMove.call(this, e, dt);
    const c = this.c4 || {}, f = c.fair || {};
    let m = 1;
    if (e.ringT > 0) m *= (f.ring && f.ring.speed) || 1.3;
    if (e.windT > 0) m *= (C().enemies.windup.windBurst.mul) || 1.35;
    if (e.carT > 0) m *= (f.carousel && f.carousel.boost) || 1.5;
    if (e.gallopT > 0) m *= C().enemies.horse.gallop.mul;
    const s0 = e.slow;
    e.slow = (s0 || 1) * m;
    const r = origMove.call(this, e, dt);
    e.slow = s0;
    return r;
  };

  const origKill = P.kill;
  P.kill = function (e, paid) {
    const was = e && !e.dead;
    const r = origKill.apply(this, arguments);
    if (!was) return r;
    const def = C().enemies[e.type];
    if (!def || !def.carn || paid === false) return r;
    if (def.windBurst) {
      let n = 0;
      for (const o of this.enemies) {
        if (o === e || o.dead || o.boss || o.hp <= 0) continue;
        if (Math.hypot(o.x - e.x, o.y - e.y) <= def.windBurst.range) { o.windT = def.windBurst.dur; n++; }
      }
      this.fx.ring(e.x, e.y, '255,205,90', def.windBurst.range * 0.7, 0.35);
      if (n && SD.Audio.windup) SD.Audio.windup();
    }
    if ((e.type === 'balloon' || e.type === 'balloonlet') && SD.Audio.pop) { this.fx.burst(e.x, e.y, '255,90,130', 8, 90, 0.35, 1.6); SD.Audio.pop(); }
    return r;
  };

  P.c4Aura = function (e, a, dt) {
    if (e.auraBeams) { for (const b of e.auraBeams) b.life -= dt; e.auraBeams = e.auraBeams.filter(b => b.life > 0); }
    e.auraCd = (e.auraCd == null ? 1.0 : e.auraCd) - dt;
    if (e.auraCd > 0) return;
    e.auraCd = a.rate;
    const list = this.enemies.filter(o => o !== e && !o.dead && o.hp > 0 && !o.boss && o.type !== 'ringmaster' && Math.hypot(o.x - e.x, o.y - e.y) <= a.range);
    list.sort((p, q) => (p.shield || 0) / (p.max || 1) - (q.shield || 0) / (q.max || 1));
    let n = 0;
    for (const o of list) {
      if (n >= a.max) break;
      const cap = Math.max(o.maxShield || 0, o.max * 0.8);
      if ((o.shield || 0) >= cap * 0.95) continue;
      const grant = Math.max(24, a.frac * o.max);
      o.shield = Math.min(cap, (o.shield || 0) + grant);
      o.maxShield = Math.max(o.maxShield || 0, o.shield);
      (e.auraBeams = e.auraBeams || []).push({ x: o.x, y: o.y, life: 0.5, max: 0.5 });
      this.fx.ring(o.x, o.y, '255,120,150', o.r + 6, 0.3);
      n++;
    }
  };

  function ptAt(route, dist) {
    const segs = route.seg;
    let s = segs[segs.length - 1];
    for (const q of segs) if (dist < q.start + q.len) { s = q; break; }
    const u = Math.max(0, Math.min(1, (dist - s.start) / (s.len || 1)));
    return { x: s.a.x + (s.b.x - s.a.x) * u, y: s.a.y + (s.b.y - s.a.y) * u };
  }

  P.c4NewRing = function (c, f) {
    const live = this.enemies.filter(o => !o.dead && !o.boss && o.hp > 0 && o.dist > 20);
    let route, dist;
    if (live.length) {
      const o = live[Math.floor(Math.random() * live.length)];
      route = o.route || this.path; dist = Math.min(route.total * 0.9, o.dist + 50 + Math.random() * 90);
    } else {
      const ps = this.paths || [this.path]; route = ps[Math.floor(Math.random() * ps.length)]; dist = route.total * (0.3 + Math.random() * 0.5);
    }
    const p = ptAt(route, dist);
    c.rings.push({ x: p.x, y: p.y, r: f.radius, t: 0, landed: false, hit: 0 });
    if (SD.Audio.ringWarn) SD.Audio.ringWarn();
  };

  P.c4Rings = function (dt, c) {
    const f = c.fair.ring;
    if (!f) return;
    if (this.enemies.length) {
      c.ringCd -= dt;
      if (c.ringCd <= 0) { c.ringCd = f.every; this.c4NewRing(c, f); }
    }
    for (const r of c.rings) {
      r.t += dt;
      if (!r.landed && r.t >= f.warn) {
        r.landed = true;
        this.fx.ring(r.x, r.y, '255,215,110', r.r * 1.5, 0.45);
        this.fx.burst(r.x, r.y, '255,200,90', 14, 120, 0.4, 2);
        if (SD.Audio.ringLand) SD.Audio.ringLand();
      }
      if (!r.landed) continue;
      for (const e of this.enemies) {
        if (e.dead || e.boss || e.hp <= 0) continue;
        if (Math.hypot(e.x - r.x, e.y - r.y) > r.r) continue;
        e.ringT = 0.3;
        if (e.c4ring !== r) {
          e.c4ring = r;
          const grant = Math.max(20, f.shieldFrac * e.max);
          e.shield = (e.shield || 0) + grant;
          e.maxShield = Math.max(e.maxShield || 0, e.shield);
          if (r.hit++ < 3 && this.floater) this.floater(e, 'RING SHIELD', '255,215,110');
        }
      }
    }
    c.rings = c.rings.filter(r => r.t < f.warn + f.life);
  };

  P.c4Carousel = function (dt, c) {
    const f = c.fair.carousel, car = c.car;
    if (!f || !car) return;
    car.t += dt;
    if (car.state === 'idle') {
      if (this.enemies.length) car.cd -= dt;
      if (car.cd <= 0) { car.state = 'warn'; car.t = 0; if (SD.Audio.carouselWarn) SD.Audio.carouselWarn(); this.fx.float(car.x, car.y - 62, 'THE CAROUSEL STIRS', '255,120,170'); }
    } else if (car.state === 'warn') {
      if (car.t >= f.warn) { car.state = 'spin'; car.t = 0; car.said = false; if (SD.Audio.carouselSpin) SD.Audio.carouselSpin(); this.fx.ring(car.x, car.y, '255,120,200', f.radius, 0.5); }
    } else if (car.state === 'spin') {
      for (const e of this.enemies) {
        if (e.dead || e.boss || e.hp <= 0) continue;
        if (Math.hypot(e.x - car.x, e.y - car.y) <= f.radius) e.carT = 0.3;
      }
      for (const t of this.turrets) {
        if (Math.hypot(t.x - car.x, t.y - car.y) > f.radius) continue;
        if (!(t.disabledT > 0)) { this.fx.float(t.x, t.y - 16, 'DIZZY', '255,150,220'); }
        t.disabledT = Math.max(t.disabledT || 0, 0.5);
        t.disabledMax = Math.max(0.9, t.disabledMax || 0);
        t.disabledTint = '';
        t.target = null;
      }
      if (car.t >= f.spin) { car.state = 'idle'; car.t = 0; car.cd = f.every; }
    }
    const goal = car.state === 'spin' ? 7.5 : car.state === 'warn' ? 2.6 : 0.7;
    car.v += (goal - car.v) * Math.min(1, dt * 3);
    car.ang += car.v * dt;
  };

  const origStep = P.simStep;
  P.simStep = function (dt) {
    origStep.call(this, dt);
    const c = this.c4;
    if (!c || !c.on || this.endless || this.over || this.score) return;
    const E = C().enemies;
    for (const e of this.enemies) {
      if (e.dead || e.hp <= 0) continue;
      const def = E[e.type];
      if (!def || !def.carn) { if (e.ringT > 0) e.ringT -= dt; if (e.carT > 0) e.carT -= dt; if (e.windT > 0) e.windT -= dt; continue; }
      if (e.ringT > 0) e.ringT -= dt;
      if (e.windT > 0) e.windT -= dt;
      if (e.carT > 0) e.carT -= dt;
      if (e.gallopT > 0) e.gallopT -= dt;
      if (def.gallop) {
        e.gallopCd = (e.gallopCd == null ? def.gallop.every * (0.3 + Math.random() * 0.7) : e.gallopCd) - dt;
        if (e.gallopCd <= 0) { e.gallopCd = def.gallop.every; e.gallopT = def.gallop.dur; }
      }
      if (def.aura) this.c4Aura(e, def.aura, dt);
      if (e.type === 'ringmaster' && !c.tipRing && !this.shot && S4().ringTip) { c.tipRing = true; sayLine(this, S4().ringTip, 5.2); }
      if (e.type === 'horse' && !c.tipHorse && !this.shot && S4().horseTip) { c.tipHorse = true; sayLine(this, S4().horseTip, 5.2); }
    }
    this.c4Rings(dt, c);
    this.c4Carousel(dt, c);
  };

  /* ---------- ending label for the last level of Phase 1 ---------- */
  const origScore = P.openLevelScore;
  P.openLevelScore = function () {
    origScore.call(this);
    if (this.score && this.score.level && !this.score.daily && this.levelIndex === LAST && this.nextBtn) this.nextBtn.label = 'TO BE CONTINUED';
  };

  /* ---------- Chapter IV story gate ---------- */
  const origGate = SD.C3.gate;
  SD.C3.gate = function (opt) {
    const idx = opt.index | 0;
    if (idx === FIRST && !SD.Story.seen('ch4')) {
      SD.state = 'story';
      const beats = [{ card: 1, kicker: 'CHAPTER IV', title: "JOE'S MIDNIGHT CARNIVAL", sub: 'The signal was a music box.', rgb: '255,200,90', hold: 4.0 }].concat(S4().intro);
      const then = () => { SD.Story.mark('ch4'); SD.start('level', Object.assign({}, opt, { story: true })); };
      SD.game = new SD.StoryScene({ beats, art: 'assets/hook-lair.jpg', tint: '60,0,36', then });
      if (SD.Audio.playMusic) SD.Audio.playMusic('carnivalBuild', { dur: 1.0, restart: true });
      return true;
    }
    return origGate.call(this, opt);
  };

  /* ---------- drawing ---------- */
  const BG = {
    ticket:   { base: ['#1a0818', '#2a0c20', '#10040f'], glows: [[512, 70, 380, 160, '255,200,80', 0.16], [150, 420, 300, 220, '255,70,140', 0.14], [900, 430, 280, 200, '140,255,90', 0.07]] },
    ringtoss: { base: ['#12061e', '#220a2a', '#0a0412'], glows: [[256, 200, 300, 220, '255,80,160', 0.15], [800, 380, 320, 230, '190,100,255', 0.14], [512, 60, 360, 130, '255,215,100', 0.10]] },
    carousel: { base: ['#10061a', '#1c0a2a', '#08030f'], glows: [[528, 272, 330, 250, '190,120,255', 0.18], [160, 120, 260, 200, '255,70,130', 0.12], [900, 460, 280, 200, '255,210,90', 0.11]] },
  };
  const bgCache = {};
  const BULB = ['255,80,100', '255,210,90', '150,255,110', '200,120,255'];
  const hashi = (i) => { let x = (i * 2654435761) >>> 0; x ^= x >>> 13; return (x >>> 0) % 1000 / 1000; };
  function buildBg(variant) {
    const spec = BG[variant];
    const c = SD.mkCanvas(W, H), b = c.getContext('2d');
    const gr = b.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, spec.base[0]); gr.addColorStop(0.55, spec.base[1]); gr.addColorStop(1, spec.base[2]);
    b.fillStyle = gr; b.fillRect(0, 0, W, H);
    // big-top canopy: radial stripes from above the screen
    for (let k = 0; k < 32; k += 2) {
      const a0 = Math.PI * (0.18 + 0.64 * k / 32), a1 = Math.PI * (0.18 + 0.64 * (k + 1) / 32);
      b.fillStyle = 'rgba(255,60,90,0.05)';
      b.beginPath(); b.moveTo(W / 2, -260); b.lineTo(W / 2 + Math.cos(a0) * 1400, -260 + Math.sin(a0) * 1400); b.lineTo(W / 2 + Math.cos(a1) * 1400, -260 + Math.sin(a1) * 1400); b.closePath(); b.fill();
    }
    for (const q of spec.glows) SD.glow(b, q[0], q[1], q[2], q[3], q[4], q[5]);
    let s = 7; for (let i = 0; i < variant.length; i++) s = (s * 31 + variant.charCodeAt(i)) >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let k = 0; k < 90; k++) { b.fillStyle = 'rgba(255,255,255,' + (0.12 + rnd() * 0.45) + ')'; b.fillRect(rnd() * W, rnd() * H, 1, 1); }
    // confetti dust
    for (let k = 0; k < 46; k++) { b.fillStyle = 'rgba(' + BULB[(rnd() * 4) | 0] + ',0.28)'; b.save(); b.translate(rnd() * W, 60 + rnd() * 420); b.rotate(rnd() * 6); b.fillRect(-2, -1, 4, 2); b.restore(); }
    // pennant strings (static)
    for (const [y0, sag, dir] of [[58, 12, 1], [480, 9, -1]]) {
      b.strokeStyle = 'rgba(230,210,190,0.28)'; b.lineWidth = 1;
      b.beginPath(); for (let x = 0; x <= W; x += 8) { const y = y0 + dir * 0 + sag * Math.sin(x / W * Math.PI * 4 - 0.4); x ? b.lineTo(x, y) : b.moveTo(x, y); } b.stroke();
      for (let x = 20, i = 0; x < W; x += 34, i++) {
        const y = y0 + sag * Math.sin(x / W * Math.PI * 4 - 0.4);
        b.fillStyle = 'rgba(' + BULB[i % 4] + ',0.34)';
        b.beginPath(); b.moveTo(x - 8, y); b.lineTo(x + 8, y); b.lineTo(x, y + 17 * (dir > 0 ? 1 : -1)); b.closePath(); b.fill();
      }
    }
    return c;
  }
  const origBg = SD.drawSpaceBg;
  SD.drawSpaceBg = function (g, variant) {
    if (!BG[variant]) return origBg.apply(this, arguments);
    if (!bgCache[variant]) bgCache[variant] = buildBg(variant);
    g.drawImage(bgCache[variant], 0, 0);
    // flickering bulbs along both strings; a few are burnt out
    const T = (SD.game && SD.game.T) || 0;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [y0, sag] of [[58, 12], [480, 9]]) {
      for (let x = 10, i = 0; x < W; x += 34, i++) {
        const y = y0 + sag * Math.sin(x / W * Math.PI * 4 - 0.4) - 3;
        const dead = hashi(i * 7 + y0) < 0.14;
        const a = dead ? (Math.sin(T * 17 + i * 3.1) > 0.93 ? 0.8 : 0.05) : 0.5 + 0.42 * Math.sin(T * 2.6 + i * 1.7 + y0);
        const rgb = BULB[(i + (y0 > 100 ? 2 : 0)) % 4];
        g.fillStyle = 'rgba(' + rgb + ',' + (0.16 * a) + ')'; g.beginPath(); g.arc(x, y, 9, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(' + rgb + ',' + a + ')'; g.beginPath(); g.arc(x, y, 2.6, 0, 6.2832); g.fill();
      }
    }
    g.restore();
  };

  const origDrawPath = P.drawPath;
  P.drawPath = function (g) {
    origDrawPath.call(this, g);
    const c = this.c4;
    if (!c || !c.on) return;
    const T = this.T || 0;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
    for (const route of (this.paths || [this.path])) {
      const pts = route.pts;
      const trace = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); };
      g.strokeStyle = 'rgba(255,236,210,0.07)'; g.lineWidth = 24; trace(); g.stroke();
      g.setLineDash([13, 13]); g.lineDashOffset = -T * 18;
      g.strokeStyle = 'rgba(255,70,120,0.26)'; g.lineWidth = 22; trace(); g.stroke();
      g.strokeStyle = 'rgba(255,215,110,0.5)'; g.lineWidth = 2; g.lineDashOffset = -T * 18 + 6; trace(); g.stroke();
      g.setLineDash([]);
    }
    g.restore();
    if (c.car) this.c4DrawCarousel(g, c, T);
  };

  P.c4DrawCarousel = function (g, c, T) {
    const f = c.fair.carousel, car = c.car;
    const spin = car.state === 'spin', warn = car.state === 'warn';
    g.save();
    // danger zone
    g.setLineDash([7, 9]); g.lineDashOffset = -T * 14;
    const flash = warn ? (0.5 + 0.5 * Math.sin(T * 14)) : 0;
    g.strokeStyle = spin ? 'rgba(255,110,200,' + (0.55 + 0.25 * Math.sin(T * 10)) + ')' : warn ? 'rgba(255,90,110,' + (0.3 + 0.5 * flash) + ')' : 'rgba(190,120,255,0.22)';
    g.lineWidth = spin || warn ? 2.6 : 1.5;
    g.beginPath(); g.arc(car.x, car.y, f.radius, 0, 6.2832); g.stroke(); g.setLineDash([]);
    if (spin || warn) { g.fillStyle = spin ? 'rgba(255,90,190,0.08)' : 'rgba(255,70,90,' + (0.04 + 0.05 * flash) + ')'; g.beginPath(); g.arc(car.x, car.y, f.radius, 0, 6.2832); g.fill(); }
    g.translate(car.x, car.y);
    const R = f.disc;
    glowAt(g, 0, 0, R + 30, spin ? '255,110,200' : '190,120,255', spin ? 0.34 : 0.16);
    ell(g, 0, 0, R + 6, R + 6, '#26102f', '#d9b24a', 2);
    g.save(); g.rotate(car.ang);
    const N = 12;
    for (let k = 0; k < N; k++) {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, k * 6.2832 / N, (k + 1) * 6.2832 / N); g.closePath();
      g.fillStyle = k % 2 ? '#f1e3c4' : '#c8223e'; g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.8; for (let k = 0; k < N; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * 6.2832 / N) * R, Math.sin(k * 6.2832 / N) * R); g.stroke(); }
    for (let k = 0; k < 4; k++) {
      const a = k * 1.5708, hx = Math.cos(a) * R * 0.62, hy = Math.sin(a) * R * 0.62;
      ell(g, hx, hy, 6.5, 4.2, '#f7ecd6', '#6a4a3a', 0.8); ell(g, hx + Math.cos(a) * 4, hy + Math.sin(a) * 4, 2.4, 2.4, '#f7ecd6', '#6a4a3a', 0.8);
      ell(g, hx + Math.cos(a) * 5.2, hy + Math.sin(a) * 5.2, 0.8, 0.8, '#ff2a3a');
    }
    g.restore();
    for (let k = 0; k < N; k++) {
      const a = k * 6.2832 / N + car.ang * 0.2, on = spin ? (Math.sin(T * 18 + k) > 0) : (Math.sin(T * 3 + k * 1.9) > -0.2);
      ell(g, Math.cos(a) * (R + 2), Math.sin(a) * (R + 2), 2.1, 2.1, on ? '#ffe28a' : '#5a4a2a');
    }
    ell(g, 0, 0, 6, 6, '#f0c850', '#8a6a22', 1.2); ell(g, -1.6, -1.8, 1.8, 1.8, 'rgba(255,255,255,0.7)');
    g.restore();
  };

  const origEmpFx = P.drawEmpFx;
  P.drawEmpFx = function (g) {
    origEmpFx.call(this, g);
    const c = this.c4;
    if (!c || !c.on || !c.rings.length) return;
    const f = c.fair.ring, T = this.T || 0;
    g.save();
    for (const r of c.rings) {
      if (!r.landed) {
        const u = Math.min(1, r.t / f.warn);
        g.setLineDash([6, 6]); g.lineDashOffset = -T * 20;
        g.strokeStyle = 'rgba(255,215,110,' + (0.3 + 0.45 * u) + ')'; g.lineWidth = 2;
        g.beginPath(); g.arc(r.x, r.y, r.r, 0, 6.2832); g.stroke(); g.setLineDash([]);
        const fall = (1 - u) * (1 - u);
        g.fillStyle = 'rgba(0,0,0,' + (0.12 * u) + ')'; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 6.2832); g.fill();
        this.c4DrawRing(g, r.x, r.y - fall * 170, r.r * (1 + fall * 0.8), 0.25 + 0.55 * u, T);
      } else {
        const lt = r.t - f.warn, fade = lt > f.life - 1 ? Math.max(0, f.life - lt) : 1;
        g.fillStyle = 'rgba(255,215,110,' + (0.07 * fade) + ')'; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 6.2832); g.fill();
        this.c4DrawRing(g, r.x, r.y, r.r, fade, T);
      }
    }
    g.restore();
  };
  P.c4DrawRing = function (g, x, y, rad, a, T) {
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, a));
    g.lineCap = 'butt';
    const N = 28, rot = T * 0.4;
    for (let k = 0; k < N; k++) {
      g.beginPath(); g.arc(x, y, rad, rot + k * 6.2832 / N, rot + (k + 1) * 6.2832 / N + 0.02);
      g.strokeStyle = k % 2 ? '#fff0d6' : '#ff4f6e'; g.lineWidth = 7; g.stroke();
    }
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,215,110,0.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rad + 5, 0, 6.2832); g.stroke();
    g.beginPath(); g.arc(x, y, rad - 5, 0, 6.2832); g.stroke();
    g.restore();
  };

  const origDrawEnemy = P.drawEnemy;
  P.drawEnemy = function (g, e) {
    if (e.dead) return;
    if (e.ringT > 0) SD.glow(g, e.x, e.y, e.r + 14, e.r + 14, '255,215,110', 0.34);
    if (e.windT > 0) SD.glow(g, e.x, e.y, e.r + 12, e.r + 12, '255,200,90', 0.28);
    if (e.carT > 0) SD.glow(g, e.x, e.y, e.r + 12, e.r + 12, '255,150,230', 0.26);
    if (e.gallopT > 0) SD.glow(g, e.x, e.y, e.r + 10, e.r + 10, '255,255,255', 0.22);
    if (e.auraBeams && e.auraBeams.length) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of e.auraBeams) { const al = Math.max(0, b.life / b.max); g.strokeStyle = 'rgba(255,110,150,' + (0.55 * al) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(e.x, e.y - 8); g.lineTo(b.x, b.y); g.stroke(); }
      g.restore();
    }
    if (!CARN[e.type]) return origDrawEnemy.call(this, g, e);
    const T = this.T || 0, d = e.dist || 0;
    const y0 = e.y, a0 = e.ang, s0 = e.sprite;
    if (Math.abs(Math.cos(a0)) > 0.2) e.c4left = Math.cos(a0) < 0;
    let bob = 0, tilt = 0;
    if (e.type === 'windup') { bob = -Math.abs(Math.sin(d * 0.2)) * 2.6; tilt = Math.sin(d * 0.2) * 0.14; }
    else if (e.type === 'balloon' || e.type === 'balloonlet') { bob = Math.sin(T * 3 + d * 0.02) * 3.5 - 4; tilt = Math.sin(T * 2 + d * 0.03) * 0.08; }
    else if (e.type === 'horse') { bob = Math.sin(d * 0.11) * 2.8; tilt = Math.sin(d * 0.11 + 1) * 0.05; }
    else { bob = Math.sin(d * 0.13) * 1.6; tilt = Math.sin(d * 0.13) * 0.05; }
    e.y = y0 + bob; e.ang = e.c4left ? -tilt : tilt;
    e.sprite = e.type + (e.c4left && FLIP[e.type] ? 'L' : '');
    const r = origDrawEnemy.call(this, g, e);
    e.y = y0; e.ang = a0; e.sprite = s0;
    return r;
  };
})();
