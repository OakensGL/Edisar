/* FORBIDDEN TECH: a sealed ARMORY branch with three heavy turrets.
   Access: rewarded ads (simulated off-portal), a VIP placeholder, or a star milestone.
   Turrets: SINGULARITY, ANTIMATTER CANNON, BLOOD REACTOR. */
(() => {
  const W = SD.W, H = SD.H;
  const C = () => SD.CONFIG;
  const FT = ['singularity', 'antimatter', 'blood'];
  const RED = '255,60,90';
  const STORE_KEY = 'starlight-td.forbidden';
  const STAR_ALT = 120;      // earned stars that open the seal without ads
  const PER_MAP = 2;         // max of each forbidden turret per map

  /* ------------------------------------------------------------ turret data */
  Object.assign(C().turrets, {
    singularity: {
      name: 'SINGULARITY', short: 'SINGULAR', rgb: '170,90,255',
      cost: 250, upCost: 180, upCost2: 260, unique: PER_MAP, forbidden: 1,
      range: [130, 145, 160], damage: [16, 22, 30], rate: [4.5, 4.0, 3.5],
      radius: [44, 52, 60], duration: [2.0, 2.4, 2.8], pull: [10, 14, 20],
      slow: [0.60, 0.50, 0.40], collapse: [0, 0, 60],
      blurb: 'Drops a pocket black hole',
      upBlurb: 'Wider well, stronger pull', upBlurb2: 'Collapse blast when it closes',
      tip: {
        role: 'Gravity well. Damage per second inside the well.',
        effect: 'Drops a black hole on the lane: ships inside are slowed, dragged back along the route and ground down. MK III wells collapse in a blast. Heavy hulls are dragged less; bosses are only slowed.',
        vs: 'Great vs swarms and fast ships.',
        resist: 'Bosses and Juggernauts barely move.',
      },
    },
    antimatter: {
      name: 'ANTIMATTER CANNON', short: 'A-MATTER', rgb: '150,240,255',
      cost: 270, upCost: 190, upCost2: 280, unique: PER_MAP, forbidden: 1,
      range: [200, 220, 240], damage: [160, 240, 340], rate: [3.2, 2.9, 2.6],
      splash: [0, 0, 40], splashMul: [0, 0, 0.4],
      blurb: 'Slow shot that annihilates shields',
      upBlurb: 'Heavier charge, faster cycle', upBlurb2: 'Annihilation splash',
      tip: {
        role: 'Siege cannon. One huge hit every few seconds.',
        effect: 'Every hit erases the target\'s whole shield first, then lands full damage on the hull. MK III splashes 40% nearby. Very slow, so it wastes shots on tiny ships.',
        vs: 'Great vs Armored, Juggernauts, Shielded ships and bosses.',
        resist: 'Poor vs swarms. Cannot see cloaked ships.',
      },
    },
    blood: {
      name: 'BLOOD REACTOR', short: 'BLOOD', rgb: '255,40,70',
      cost: 240, upCost: 170, upCost2: 250, unique: PER_MAP, forbidden: 1,
      range: [120, 135, 150], damage: [5, 7, 9], rate: [0.25, 0.25, 0.25],
      rampMax: [2.5, 3.0, 3.5], rampRate: [0.6, 0.8, 1.0], bloodMax: [6, 8, 10],
      blurb: 'Beam that grows stronger the longer it bites',
      upBlurb: 'Hotter beam, higher ramp', upBlurb2: 'Deeper blood pool',
      tip: {
        role: 'Ramping beam. Damage per tick (4 ticks per second).',
        effect: 'Locks onto one ship and ramps its damage up to x3.5 while it holds. Each kill in range adds a blood stack (+4% damage, fades after 5s).',
        vs: 'Great vs tanks, Menders and bosses.',
        resist: 'Weak vs swarms: the ramp resets on every new target.',
      },
    },
  });

  // Matchups live in the same resist tables the rest of the game uses.
  const RES = {
    singularity: { scout: 1.25, interceptor: 1.25, swarmer: 1.3, razor: 1.3, juggernaut: 0.75, _boss: 0.7 },
    antimatter: { armored: 1.25, juggernaut: 1.3, shielded: 1.2, mender: 1.2, scout: 0.6, interceptor: 0.6, swarmer: 0.5, razor: 0.5, _boss: 1.15 },
    blood: { juggernaut: 1.25, armored: 1.15, mender: 1.25, interceptor: 0.7, swarmer: 0.7, razor: 0.6, _boss: 1.1 },
  };
  for (const id of Object.keys(C().enemies || {})) {
    const e = C().enemies[id];
    e.resist = e.resist || {};
    for (const k of FT) {
      if (e.resist[k] != null) continue;
      const tbl = RES[k];
      e.resist[k] = tbl[id] != null ? tbl[id] : (e.boss ? tbl._boss : 1);
    }
  }

  /* ------------------------------------------------------- access + store */
  function readState() {
    try { return Object.assign({ ads: 0, vip: 0, joe: 0 }, JSON.parse(SD.store.get(STORE_KEY, '{}') || '{}')); }
    catch (e) { return { ads: 0, vip: 0, joe: 0 }; }
  }
  function writeState(s) { try { SD.store.set(STORE_KEY, JSON.stringify(s)); } catch (e) {} }

  const F = {
    kinds: FT,
    STAR_ALT,
    _shot: null,
    state() { return this._shot ? this._shot : readState(); },
    // CrazyGames forbids chaining several rewarded ads for one reward, so the portal needs one.
    needed() { return (SD.Ads && SD.Ads.isCG) ? 1 : 3; },
    starsOk(p) { return SD.StarShop.earned(p || SD.Progress.load()) >= STAR_ALT; },
    unlocked(p) {
      const s = this.state();
      return !!(s.vip || s.ads >= this.needed() || this.starsOk(p));
    },
    addAd() { if (this._shot) return; const s = readState(); s.ads = Math.min(9, (s.ads | 0) + 1); writeState(s); },
    markJoe() { if (this._shot) return; const s = readState(); s.joe = 1; writeState(s); },
    owns(p, kind) { return SD.StarShop.owns(p, 'ft-' + kind); },
  };
  SD.Forbidden = F;

  /* ------------------------------------------------------ armory items */
  const ITEMS = [
    { id: 'ft-singularity', kind: 'singularity', name: 'SINGULARITY', cost: 14, blurb: 'Unlocks the SINGULARITY turret: a pocket black hole that drags ships back down the lane.' },
    { id: 'ft-antimatter', kind: 'antimatter', name: 'ANTIMATTER CANNON', cost: 16, blurb: 'Unlocks the ANTIMATTER CANNON: erases shields and hits for hundreds.' },
    { id: 'ft-blood', kind: 'blood', name: 'BLOOD REACTOR', cost: 18, blurb: 'Unlocks the BLOOD REACTOR: a beam that ramps up and feeds on kills.' },
  ];
  ITEMS.forEach(it => SD.StarShop.items.push(Object.assign({ col: 'forbidden', forbidden: 1 }, it)));
  const baseLock = SD.StarShop.lockReason.bind(SD.StarShop);
  SD.StarShop.lockReason = function (p, it) {
    if (it && it.forbidden && !F.unlocked(p)) return 'FORBIDDEN  ·  SEALED';
    return baseLock(p, it);
  };

  /* ------------------------------------------------------- input peek */
  if (SD.Input && !SD.Input.peekClicks) {
    // Look at pending taps without consuming them (used by screen wrappers).
    SD.Input.peekClicks = function () {
      const r = this.takeReleased();
      // put them back by re-queueing through a tiny shim
      this._peeked = (this._peeked || []).concat(r);
      return this._peeked.filter(u => u.tap);
    };
    const takeR = SD.Input.takeReleased.bind(SD.Input);
    SD.Input.takeReleased = function () {
      const extra = this._peeked || [];
      this._peeked = [];
      return extra.concat(takeR());
    };
    const endF = SD.Input.endFrame.bind(SD.Input);
    SD.Input.endFrame = function () { this._peeked = []; endF(); };
  }

  /* ------------------------------------------------------- sprites */
  const TSS = 3;
  function part(size, draw, skin) {
    const c = SD.mkCanvas(size * TSS, size * TSS), g = c.getContext('2d');
    g.scale(TSS, TSS); g.translate(size / 2, size / 2); g.lineJoin = 'round'; g.lineCap = 'round';
    if (skin && SD.Skins && SD.Skins.beginBake) SD.Skins.beginBake(g, skin);
    draw(g);
    return { c, size };
  }
  function metal(g, x, y, w, h, r, cols) {
    SD.roundRect(g, x, y, w, h, r);
    const gr = g.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, cols[0]); gr.addColorStop(0.45, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.fill();
    g.strokeStyle = '#0c0a10'; g.lineWidth = 0.8; g.stroke();
  }
  function glowDot(g, x, y, r, rgb, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.35, `rgba(${rgb},${a * 0.85})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  function headSingularity(g, lv) {
    const R = 9 + lv * 1.4;
    metal(g, -5, -R - 10, 10, 10, 2, ['#5a4a6a', '#2a2034', '#0e0a14']);
    const gr = g.createRadialGradient(0, 0, 1, 0, 0, R + 2);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.7, '#14081e'); gr.addColorStop(1, '#6a2aa8');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(190,120,255,0.9)'; g.lineWidth = 1.2;
    for (let i = 0; i < lv; i++) {
      g.save(); g.rotate(i * 1.05); g.scale(1, 0.38);
      g.beginPath(); g.arc(0, 0, R + 4 + i * 2.2, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    glowDot(g, 0, -R - 9, 4, '190,120,255', 0.9);
  }
  function headAntimatter(g, lv) {
    const len = 24 + lv * 3;
    metal(g, -10, -6, 20, 18, 4, ['#9aa6b2', '#4a5662', '#161c22']);
    metal(g, -4.5, -len, 9, len - 2, 2, ['#c8d4de', '#5a6672', '#1a2026']);
    g.fillStyle = 'rgba(150,240,255,0.9)';
    for (let i = 0; i < 2 + lv; i++) g.fillRect(-5.5, -len + 4 + i * 5.5, 11, 1.6);
    glowDot(g, 0, 3, 7, '150,240,255', 0.95);
    glowDot(g, 0, -len, 4, '200,250,255', 0.8);
  }
  function headBlood(g, lv) {
    metal(g, -11, -9, 22, 20, 6, ['#6a3a40', '#341a1e', '#12080a']);
    g.fillStyle = '#1a0a0c'; g.fillRect(-2.5, -22 - lv * 2, 5, 16 + lv * 2);
    g.strokeStyle = 'rgba(255,60,80,0.85)'; g.lineWidth = 1;
    g.strokeRect(-2.5, -22 - lv * 2, 5, 16 + lv * 2);
    glowDot(g, 0, 1, 8 + lv, '255,30,60', 0.95);
    g.fillStyle = 'rgba(255,90,110,0.9)';
    for (let i = 0; i < lv + 1; i++) { const a = -0.6 + i * 0.6; g.fillRect(Math.cos(a) * 10 - 1, Math.sin(a) * 6 + 6, 2, 3); }
    glowDot(g, 0, -23 - lv * 2, 3.5, '255,60,80', 0.9);
  }
  const baseHead = SD.Sprites.turretHead.bind(SD.Sprites);
  const baseBase = SD.Sprites.turretBase.bind(SD.Sprites);
  const baseFlash = SD.Sprites.turretFlash.bind(SD.Sprites);
  SD.Sprites.turretHead = function (kind, level = 1, skin) {
    if (FT.indexOf(kind) < 0) return baseHead(kind, level, skin);
    return part(84, g => {
      if (kind === 'singularity') headSingularity(g, level);
      else if (kind === 'antimatter') headAntimatter(g, level);
      else headBlood(g, level);
    }, skin);
  };
  SD.Sprites.turretBase = function (kind, level = 1, skin) {
    const spr = baseBase(FT.indexOf(kind) >= 0 ? 'nebula' : kind, level, skin);
    if (FT.indexOf(kind) < 0) return spr;
    // forbidden trim: a thin red hazard ring on the dark Nebula plinth
    const g = spr.c.getContext('2d');
    g.save(); g.scale(TSS, TSS); g.translate(spr.size / 2, spr.size / 2);
    const R = level >= 3 ? 20 : level >= 2 ? 18 : 16.5;
    g.strokeStyle = 'rgba(255,50,80,0.75)'; g.lineWidth = 1.2;
    g.setLineDash([3, 2.4]); g.beginPath(); g.arc(0, 0, R - 1.5, 0, Math.PI * 2); g.stroke();
    g.restore();
    return spr;
  };
  SD.Sprites.turretFlash = function (kind, skin) {
    if (FT.indexOf(kind) < 0) return baseFlash(kind, skin);
    const rgb = C().turrets[kind].rgb;
    return part(64, g => { g.globalCompositeOperation = 'lighter'; glowDot(g, 0, 0, 20, rgb, 0.95); }, skin);
  };

  /* ------------------------------------------------------- defense hooks */
  const P = SD.Defense.prototype;

  P.ftOwned = function () {
    if (this._ftShot) return FT.slice();
    const p = this.progress || SD.Progress.load();
    if (this._dailyTypes) return [];
    return FT.filter(k => F.owns(p, k) && F.unlocked(p));
  };
  const baseKinds = P.shopKinds;
  P.shopKinds = function () {
    const base = baseKinds.call(this);
    const ft = this.ftOwned();
    if (!ft.length) { this.ftPage = false; return base; }
    return this.ftPage ? ft : base;
  };
  const baseCanShop = P.canShop;
  P.canShop = function (kind) {
    if (FT.indexOf(kind) >= 0 && this.ftOwned().indexOf(kind) < 0) return false;
    return baseCanShop.call(this, kind);
  };
  const baseUi = P.uiButtons;
  P.uiButtons = function () {
    const btns = baseUi.call(this);
    const ft = this.ftOwned();
    for (const b of btns) {
      if (b.shop && FT.indexOf(b.id) >= 0) {
        const n = this.turrets.filter(t => t.kind === b.id).length;
        if (n >= PER_MAP) { b.sub = 'MAX ' + PER_MAP; b.disabled = true; }
        else if (b.sub === 'USED') { b.sub = this.costOf(b.id) + ' CR'; b.disabled = this.credits < this.costOf(b.id); }
      }
    }
    if (ft.length && !this.over && !this.score) {
      const big = SD.mobK() > 1;
      btns.push({
        id: 'ftpage', x: big ? 96 : 84, y: H - C().hud.bottom - (big ? 26 : 14), w: big ? 176 : 140, h: big ? 44 : 22,
        label: this.ftPage ? '◂ STANDARD' : 'FORBIDDEN ▸', rgb: RED, size: big ? 13 : 11, fixed: big,
        fill: 'rgba(24,4,10,0.92)', drop: true,
        click: () => { this.ftPage = !this.ftPage; this.shop = null; this.shopTip = null; SD.Audio.click(); },
      });
    }
    return btns;
  };
  P.shopBtnAt = function (p, any = false) {
    for (const b of this.uiButtons()) {
      if (b.shop && (any || !b.disabled) && SD.inBtn(b, p)) return b;
    }
    return null;
  };
  const baseRebake = P.rebakeTurrets;
  P.rebakeTurrets = function (skinId) {
    baseRebake.call(this, skinId);
    const skin = this._bakedSkin;
    for (const k of FT) {
      for (let lv = 1; lv <= 3; lv++) {
        this.spr.turret[k + 'Base' + lv] = SD.Sprites.turretBase(k, lv, skin);
        this.spr.turret[k + 'Head' + lv] = SD.Sprites.turretHead(k, lv, skin);
      }
      this.spr.turret[k + 'Flash'] = SD.Sprites.turretFlash(k, skin);
    }
  };
  const baseTip = P.muzzleTip;
  P.muzzleTip = function (t) {
    if (t.kind === 'antimatter') return 26 + t.level * 3;
    if (t.kind === 'blood') return 22 + t.level * 2;
    if (t.kind === 'singularity') return 18;
    return baseTip.call(this, t);
  };

  const baseFire = P.fire;
  P.fire = function (t, e) {
    if (FT.indexOf(t.kind) < 0) return baseFire.call(this, t, e);
    if (t.disabledT > 0 || !e) return;
    t.cool = this.stat(t, 'rate');
    t.ang = Math.atan2(e.y - t.y, e.x - t.x);
    const tip = this.muzzleTip(t);
    const ox = t.x + Math.cos(t.ang) * tip, oy = t.y + Math.sin(t.ang) * tip;
    const dmg = this.stat(t, 'damage');
    if (t.kind === 'singularity') this.ftWell(t, e, ox, oy, dmg);
    else if (t.kind === 'antimatter') this.ftAntimatter(t, e, ox, oy, dmg);
    else this.ftBlood(t, e, ox, oy, dmg);
  };

  P.ftWell = function (t, e, ox, oy, dps) {
    t.flash = 0.2; t.kick = 2;
    this._wells = this._wells || [];
    // lead the target slightly so the well lands on the lane ahead of it
    const lead = Math.min(28, (e.speed || 40) * 0.35);
    const ang = e.ang || 0;
    const x = e.x + Math.cos(ang) * lead, y = e.y + Math.sin(ang) * lead;
    const dur = this.stat(t, 'duration');
    this._wells.push({
      x, y, r: this.stat(t, 'radius'), life: dur, max: dur, dps,
      pull: this.stat(t, 'pull'), slow: this.stat(t, 'slow'), collapse: this.stat(t, 'collapse'),
      rgb: C().turrets.singularity.rgb, acc: 0,
    });
    this.beams.push({ x0: ox, y0: oy, x1: x, y1: y, rgb: '190,120,255', life: 0.16, max: 0.16, thick: 2.2 });
    this.fx.ring(x, y, '170,90,255', 20, 0.3);
    if (SD.Audio.ice) SD.Audio.ice();
  };
  P.ftAntimatter = function (t, e, ox, oy, dmg) {
    t.flash = 0.3; t.kick = 7;
    this.beams.push({ x0: ox, y0: oy, x1: e.x, y1: e.y, rgb: '200,250,255', life: 0.24, max: 0.24, thick: 5 });
    if (e.shield > 0) { e.shield = 0; this.fx.ring(e.x, e.y, '150,240,255', e.r + 20, 0.35); this.floater(e, 'ANNIHILATED', '150,240,255'); }
    this.fx.burst(e.x, e.y, '200,250,255', 18, 170, 0.4, 2.2);
    this.hurt(e, dmg, 'antimatter');
    const sp = this.stat(t, 'splash');
    if (sp > 0) {
      const mul = this.stat(t, 'splashMul') || 0.4;
      this.fx.ring(e.x, e.y, '150,240,255', sp, 0.3);
      for (const o of [...this.enemies]) {
        if (o === e || o.dead || o.hp <= 0) continue;
        if (Math.hypot(o.x - e.x, o.y - e.y) <= sp + o.r) this.hurt(o, dmg * mul, 'antimatter');
      }
    }
    if (SD.Audio.explode) SD.Audio.explode(1.3);
  };
  P.ftBlood = function (t, e, ox, oy, dmg) {
    t.flash = 0.06; t.kick = 0.6;
    const step = this.stat(t, 'rate');
    if (t.bloodTarget === e) t.ramp = Math.min(this.stat(t, 'rampMax'), (t.ramp || 1) + this.stat(t, 'rampRate') * step);
    else { t.bloodTarget = e; t.ramp = 1; }
    const stacks = t.blood || 0;
    const hit = dmg * t.ramp * (1 + 0.04 * stacks);
    const heat = (t.ramp - 1) / Math.max(0.1, this.stat(t, 'rampMax') - 1);
    this.beams.push({ x0: ox, y0: oy, x1: e.x, y1: e.y, rgb: heat > 0.6 ? '255,120,140' : '255,40,70', life: 0.27, max: 0.27, thick: 1.6 + heat * 3.4 });
    const alive = e.hp > 0;
    this.hurt(e, hit, 'blood');
    if (alive && (e.hp <= 0 || e.dead)) {
      t.blood = Math.min(this.stat(t, 'bloodMax'), stacks + 1);
      t.bloodT = 5;
      t.bloodTarget = null;
      this.fx.burst(e.x, e.y, '255,40,70', 12, 120, 0.4, 2);
    }
    if (Math.random() < 0.25 && SD.Audio.laser) SD.Audio.laser();
  };

  const baseSim = P.simStep;
  P.simStep = function (dt) {
    baseSim.call(this, dt);
    for (const t of this.turrets) {
      if (t.kind !== 'blood') continue;
      if (t.bloodT > 0) t.bloodT -= dt;
      else if (t.blood > 0) { t.blood = Math.max(0, t.blood - dt); }
      if (t.bloodTarget && (t.bloodTarget.dead || t.bloodTarget.hp <= 0 || t.target !== t.bloodTarget)) { t.bloodTarget = null; t.ramp = 1; }
    }
    if (!this._wells || !this._wells.length) return;
    for (const w of this._wells) {
      w.life -= dt; w.acc += dt;
      const tick = w.acc >= 0.25;
      for (const e of this.enemies) {
        if (e.dead || e.hp <= 0) continue;
        if (Math.hypot(e.x - w.x, e.y - w.y) > w.r + e.r * 0.5) continue;
        e.slow = Math.min(e.slow || 1, w.slow); e.slowT = Math.max(e.slowT || 0, 0.2);
        if (!e.boss) {
          const heavy = (e.hull || 1) >= 3 ? 0.3 : (e.hull || 1) >= 2 ? 0.6 : 1;
          e.dist = Math.max(0, e.dist - w.pull * heavy * dt);
        }
        if (tick) this.hurt(e, w.dps * w.acc, 'singularity');
      }
      if (tick) w.acc = 0;
      if (w.life <= 0 && w.collapse > 0) {
        this.fx.ring(w.x, w.y, '200,140,255', w.r + 10, 0.35);
        this.fx.burst(w.x, w.y, '170,90,255', 20, 160, 0.45, 2.2);
        for (const e of [...this.enemies]) {
          if (!e.dead && e.hp > 0 && Math.hypot(e.x - w.x, e.y - w.y) <= w.r + e.r) this.hurt(e, w.collapse, 'singularity');
        }
      }
    }
    this._wells = this._wells.filter(w => w.life > 0);
  };

  const baseBuffs = P.drawAvrillBuffs;
  P.drawAvrillBuffs = function (g) {
    if (baseBuffs) baseBuffs.call(this, g);
    for (const w of (this._wells || [])) {
      const a = Math.min(1, w.life / 0.3, (w.max - w.life) / 0.2 + 0.2);
      g.save();
      const gr = g.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
      gr.addColorStop(0, `rgba(0,0,0,${0.85 * a})`);
      gr.addColorStop(0.55, `rgba(40,10,70,${0.55 * a})`);
      gr.addColorStop(1, `rgba(${w.sk || '120,60,220'},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(w.x, w.y, w.r, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(${w.sk || '190,120,255'},${0.6 * a})`; g.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const rr = w.r * (0.35 + ((this.T * 0.9 + i / 3) % 1) * 0.65);
        const s0 = this.T * 3 + i * 2.1;
        g.beginPath(); g.arc(w.x, w.y, w.r - rr + 4, s0, s0 + 2.2); g.stroke();
      }
      g.restore();
    }
    for (const t of this.turrets) {
      if (t.kind !== 'blood' || !(t.blood > 0)) continue;
      const n = Math.ceil(t.blood);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32;
        g.fillStyle = 'rgba(255,40,70,0.9)';
        g.beginPath(); g.arc(t.x + Math.cos(a) * 25, t.y + Math.sin(a) * 25, 1.8, 0, Math.PI * 2); g.fill();
      }
    }
  };

  // Midgame ad requests at a natural break: right after a match ends (win or loss).
  const baseUpdate = P.update;
  P.update = function (dt) {
    const before = !!(this.score || this.over);
    baseUpdate.call(this, dt);
    const after = !!(this.score || this.over);
    if (!before && after && !this.shot && SD.Ads) SD.Ads.midgame();
  };

  /* ------------------------------------------------------- in-play shots */
  const baseShot = P.applyShot;
  P.applyShot = function (id) {
    if (!/^ft(sing|anti|blood|bar|all)/.test(id)) return baseShot.call(this, id);
    baseShot.call(this, 'midwave');
    this._ftShot = true;
    this.banner = null;
    for (const e of this.enemies) e.stunT = 0;
    const pick = id.indexOf('sing') >= 0 ? 'singularity' : id.indexOf('anti') >= 0 ? 'antimatter' : id.indexOf('blood') >= 0 ? 'blood' : null;
    const kinds = pick ? [pick, pick] : FT.slice();
    // swap a few planted turrets for forbidden ones
    const order = this.turrets.slice().sort((a, b) => a.x - b.x);
    const slots = [2, 5, 8].map(i => order[Math.min(order.length - 1, i)]).filter(Boolean);
    slots.forEach((t, i) => { t.kind = kinds[i % kinds.length]; t.level = 3 - (i % 2); t.cool = 0.05 * i; });
    this.rebakeTurrets();
    this.enemies = [];
    const types = pick === 'antimatter'
      ? ['shielded', 'armored', 'juggernaut', 'shielded', 'mender', 'armored', 'shielded', 'juggernaut', 'fighter', 'shielded']
      : pick === 'blood' ? ['juggernaut', 'armored', 'mender', 'juggernaut', 'fighter', 'armored', 'juggernaut', 'mender', 'armored', 'fighter']
      : ['swarmer', 'razor', 'scout', 'interceptor', 'swarmer', 'razor', 'scout', 'fighter', 'swarmer', 'interceptor', 'razor', 'scout', 'swarmer', 'fighter'];
    const span = ((this.path && this.path.total) || 1500) * 0.9;
    types.forEach((tp, i) => { try { this.spawn(tp, 60 + i * span / types.length); } catch (e) {} });
    for (const e of this.enemies) { e.hp = e.max = e.hp * 8; if (e.maxShield) e.shield = e.maxShield = e.maxShield * 3; }
    this.waveActive = true;
    this.groups = [];
    this.credits = 900;
    this.sim(pick === 'antimatter' ? 0.9 : 1.6);
    this.banner = null;
    for (const e of this.enemies) e.stunT = 0.9;
    if (id.indexOf('bar') >= 0) { this.ftPage = true; this.shop = null; }
  };

  /* ------------------------------------------------------- armory page */
  const A = SD.Armory.prototype;
  const css = () => (SD.view && SD.view.css) || 1;
  const fs = (n) => (SD.mobK && SD.mobK() > 1) ? Math.round(Math.max(n, 14 / css())) : n;

  const JOE = [
    "Kid. Close the door. Lock it. ...Okay. You just broke the seal on FORBIDDEN TECH.",
    "This is the most badass tech in the whole damn game. Fleet Command banned it twice. I kept the blueprints.",
    "SINGULARITY: a pocket black hole. Drags ships back down the lane and grinds them while they scream.",
    "ANTIMATTER CANNON: one shot, no shield. Erases the barrier, then hits the hull for real.",
    "BLOOD REACTOR: a beam that gets angrier the longer it bites. Every kill feeds it.",
    "It costs stars and it ain't cheap. Two of each per map, max. Any more and the station melts. Don't tell Nebula.",
  ];
  const BUY_LINES = {
    'ft-singularity': "Black hole online. Don't stand too close, I'm attached to my eyebrows.",
    'ft-antimatter': "Antimatter loaded. If it hums, that's normal. If it sings, run.",
    'ft-blood': "Blood Reactor's warm. Feed it, and it'll love you back. Mostly.",
  };

  A.ftBtnRect = function () {
    const big = SD.mobK() > 1;
    return { x: W - (big ? 96 : 84), y: big ? 68 : 62, w: big ? 176 : 150, h: big ? 34 : 26, label: 'FORBIDDEN TECH', rgb: RED, size: big ? 13 : 12, fixed: big, fill: 'rgba(24,4,10,0.92)', drop: true };
  };
  A.ftLayout = function () {
    const big = SD.mobK() > 1;
    const cw = 300, ch = big ? 268 : 250, y = big ? 236 : 226;
    return {
      back: { x: 70, y: 26, w: 110, h: 30, label: '◂ TREE', rgb: '200,210,230', size: 14, fill: 'rgba(6,8,16,0.88)', drop: true },
      cards: FT.map((k, i) => ({ kind: k, id: 'ft-' + k, x: 182 + i * 330, y, w: cw, h: ch })),
      watch: { x: W / 2 - 170, y: big ? 404 : 392, w: 300, h: big ? 60 : 48, label: '▶ WATCH AD', rgb: '255,200,120', size: big ? 17 : 17, fixed: big, fill: 'rgba(20,10,6,0.92)', drop: true },
      vip: { x: W / 2 + 170, y: big ? 404 : 392, w: 300, h: big ? 60 : 48, label: 'VIP  ·  COMING SOON', rgb: '200,190,210', size: big ? 15 : 15, fixed: big, fill: 'rgba(14,10,18,0.92)', drop: true, disabled: true },
    };
  };
  A.openFT = function () {
    this.ftView = true;
    this.ftScroll = 0;
    SD.Audio.click();
    const s = F.state();
    if (F.unlocked(this.progress) && !s.joe) this.startJoeFT();
  };
  A.startJoeFT = function () {
    this.ftDialog = { i: 0, t: 0 };
    F.markJoe();
  };

  const baseArmUpdate = A.update;
  A.update = function (dt) {
    if (this.ftView) { this.T += dt; this.ftUpdate(dt); return; }
    if (!this.respecAsk) {
      const btn = this.ftBtnRect();
      const hit = SD.Input.peekClicks().some(p => SD.inBtn(btn, p));
      if (hit || SD.Input.hit('KeyF')) { SD.Input.takeClicks(); this.openFT(); return; }
    }
    baseArmUpdate.call(this, dt);
  };
  A.ftUpdate = function (dt) {
    const L = this.ftLayout();
    if (this.ftDialog) {
      this.ftDialog.t += dt;
      const clicks = SD.Input.takeClicks();
      if (SD.Input.hit('Escape')) { this.ftDialog = null; return; }
      if (clicks.length || SD.Input.confirm()) {
        if (this.ftDialog.t > 0.25) { this.ftDialog.i++; this.ftDialog.t = 0; SD.Audio.click(); }
        if (this.ftDialog.i >= JOE.length) this.ftDialog = null;
      }
      return;
    }
    if (SD.Ads && SD.Ads.busy) return;
    if (SD.Input.hit('Escape') || SD.Input.hit('Backspace')) { this.ftView = false; SD.Audio.click(); return; }
    const open = F.unlocked(this.progress);
    for (const p of SD.Input.takeClicks()) {
      if (SD.inBtn(L.back, p)) { this.ftView = false; SD.Audio.click(); return; }
      if (!open) {
        if (SD.inBtn(L.watch, p)) this.ftWatchAd();
        else if (SD.inBtn(L.vip, p)) { if (SD.Audio.deny) SD.Audio.deny(); this.ftNote = { text: 'VIP is not available yet.', life: 2.2 }; }
        continue;
      }
      for (const c of L.cards) {
        if (p.x >= c.x - c.w / 2 && p.x <= c.x + c.w / 2 && p.y >= c.y - c.h / 2 && p.y <= c.y + c.h / 2) this.ftBuy(c.id);
      }
    }
    if (this.ftNote) { this.ftNote.life -= dt; if (this.ftNote.life <= 0) this.ftNote = null; }
  };
  A.ftWatchAd = function () {
    if (!SD.Ads) return;
    SD.Audio.click();
    SD.Ads.rewarded(ok => {
      if (!ok) { this.ftNote = { text: 'No ad available right now. Try again later.', life: 2.6 }; return; }
      const was = F.unlocked(this.progress);
      F.addAd();
      this.progress = SD.Progress.load();
      if (!was && F.unlocked(this.progress)) { this.ftNote = null; if (SD.Audio.upgrade) SD.Audio.upgrade(); this.startJoeFT(); }
      else this.ftNote = { text: 'Seal weakened  ·  ' + F.state().ads + ' / ' + F.needed(), life: 2.4 };
    });
  };
  A.ftBuy = function (id) {
    const p = this.progress;
    if (this.shot) { this.ftFocus = id; return; }
    if (SD.StarShop.owns(p, id)) { this.ftFocus = id; SD.Audio.click(); return; }
    if (SD.StarShop.canBuy(p, id)) {
      SD.StarShop.buy(p, id);
      this.progress = SD.Progress.load();
      this.ftFocus = id;
      this.joeLine = BUY_LINES[id]; this.joePop = 0.4; this.joeLife = 5.5;
      this.ftNote = { text: BUY_LINES[id], life: 4 };
      if (SD.Audio.upgrade) SD.Audio.upgrade();
    } else {
      if (SD.Audio.deny) SD.Audio.deny();
      const it = SD.StarShop.item(id);
      this.ftNote = { text: 'Need ' + (it ? it.cost : '?') + ' ★. You have ' + SD.StarShop.available(p) + '.', life: 2.4 };
    }
  };

  const baseArmDraw = A.draw;
  A.draw = function (g) {
    baseArmDraw.call(this, g);
    if (!this.ftView) {
      const b = this.ftBtnRect();
      SD.drawButton(g, b, SD.Input.mouse.over && SD.inBtn(b, SD.Input.mouse), this.T);
      return;
    }
    this.drawFT(g);
  };

  A.ftSprites = function () {
    if (this._ftSpr) return this._ftSpr;
    const o = {};
    for (const k of FT) {
      const sid = SD.Skins ? SD.Skins.forKind(this.progress, k) : 'default';
      try { o[k] = { base: SD.Sprites.turretBase(k, 3, sid), head: SD.Sprites.turretHead(k, 3, sid) }; } catch (e) { o[k] = null; }
    }
    return (this._ftSpr = o);
  };
  function silhouette(g, spr, x, y, sc) {
    if (!spr) return;
    const s = spr.size * sc;
    const oc = SD.mkCanvas(Math.ceil(s), Math.ceil(s)), og = oc.getContext('2d');
    og.drawImage(spr.c, 0, 0, s, s);
    og.globalCompositeOperation = 'source-in'; og.fillStyle = 'rgba(120,30,50,0.9)'; og.fillRect(0, 0, s, s);
    g.drawImage(oc, x - s / 2, y - s / 2);
  }
  function wrapTxt(g, txt, maxW, size) {
    g.save(); g.font = 'bold ' + size + 'px ' + C().font;
    const words = String(txt).split(/\s+/), out = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && g.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; }
    if (cur) out.push(cur); g.restore(); return out;
  }

  A.drawFT = function (g) {
    const L = this.ftLayout();
    const p = this.progress;
    const open = F.unlocked(p);
    // backdrop
    g.save();
    g.fillStyle = 'rgba(6,0,4,0.985)'; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, 560);
    gr.addColorStop(0, 'rgba(120,0,24,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,40,70,0.08)'; g.lineWidth = 1;
    for (let y = 0; y < H; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
    const jit = Math.sin(this.T * 23) > 0.96 ? 2 : 0;
    SD.neonText(g, 'FORBIDDEN TECH', W / 2 + jit, 30, fs(28), RED, { blur: 16, fixed: true });
    SD.neonText(g, open ? 'SEAL BROKEN  ·  ' + SD.StarShop.available(p) + ' ★ AVAILABLE' : 'SEALED BY FLEET COMMAND', W / 2, 62, fs(13), open ? '255,200,140' : '255,120,130', { blur: 6, fixed: true });
    SD.drawButton(g, L.back, SD.Input.mouse.over && SD.inBtn(L.back, SD.Input.mouse), this.T);

    const spr = this.ftSprites();
    for (const c of L.cards) {
      const conf = C().turrets[c.kind];
      const it = SD.StarShop.item(c.id);
      const owned = SD.StarShop.owns(p, c.id);
      const afford = open && !owned && SD.StarShop.available(p) >= it.cost;
      const x0 = c.x - c.w / 2, y0 = c.y - c.h / 2;
      g.save();
      SD.roundRect(g, x0, y0, c.w, c.h, 12);
      g.fillStyle = owned ? 'rgba(30,6,12,0.92)' : 'rgba(14,4,8,0.9)'; g.fill();
      g.strokeStyle = owned ? `rgba(${conf.rgb},0.9)` : afford ? 'rgba(255,200,120,0.85)' : 'rgba(255,60,90,0.35)';
      g.lineWidth = owned || afford ? 2 : 1.2;
      if (owned || afford) { g.shadowColor = owned ? `rgba(${conf.rgb},0.6)` : 'rgba(255,200,120,0.5)'; g.shadowBlur = 12 * SD.view.scale; }
      g.stroke();
      g.restore();
      const sy = y0 + 62;
      const s = spr[c.kind];
      if (s) {
        if (open) { SD.blit(g, s.base, c.x, sy, 0, 1.25); SD.blit(g, s.head, c.x, sy, -0.5, 1.25); }
        else { silhouette(g, s.base, c.x, sy, 1.2); silhouette(g, s.head, c.x, sy, 1.2); SD.drawLockIcon(g, c.x + 40, sy - 30, 16, RED, 0.9); }
      }
      SD.neonText(g, open ? conf.name : '???', c.x, y0 + 124, fs(16), open ? conf.rgb : '255,90,110', { blur: 8, fixed: true, maxW: c.w - 16 });
      let ty = y0 + 124 + fs(16) + 4;
      const blurb = open ? conf.tip.role : 'Classified. Break the seal to read the file.';
      wrapTxt(g, blurb, c.w - 28, fs(12)).slice(0, 3).forEach(ln => {
        SD.neonText(g, ln, c.x, ty, fs(12), '220,200,210', { blur: 3, fixed: true, alpha: 0.92 });
        ty += fs(12) + 5;
      });
      const label = owned ? 'UNLOCKED  ·  IN YOUR BUILD BAR' : !open ? 'LOCKED' : 'UNLOCK  ·  ' + it.cost + ' ★';
      const rgb = owned ? '120,255,170' : !open ? '255,90,110' : afford ? '255,210,130' : '200,160,170';
      SD.neonText(g, label, c.x, y0 + c.h - 20, fs(13), rgb, { blur: 6, fixed: true, maxW: c.w - 16 });
    }

    if (!open) {
      const s = F.state();
      const need = F.needed();
      const k = SD.mobK() > 1;
      const watch = Object.assign({}, L.watch, { label: '▶ WATCH AD  ' + Math.min(s.ads, need) + ' / ' + need });
      SD.drawButton(g, watch, SD.Input.mouse.over && SD.inBtn(watch, SD.Input.mouse), this.T);
      SD.drawButton(g, L.vip, false, this.T);
      const by = L.watch.y + L.watch.h / 2 + (k ? 22 : 18);
      const alt = 'Optional. Each ad is a short video. Or earn ' + STAR_ALT + ' ★ total to break the seal for free (' + SD.StarShop.earned(p) + ' / ' + STAR_ALT + ').';
      wrapTxt(g, alt, W - 120, fs(12)).forEach((ln, i) => SD.neonText(g, ln, W / 2, by + i * (fs(12) + 6), fs(12), '210,190,200', { blur: 3, fixed: true, alpha: 0.9 }));
    } else if (!this.ftDialog) {
      const by = L.cards[0].y + L.cards[0].h / 2 + (SD.mobK() > 1 ? 26 : 22);
      SD.neonText(g, 'Tap a file to unlock it with ★. Max ' + PER_MAP + ' of each per map. Reset in the ARMORY refunds them.', W / 2, by, fs(12), '210,190,200', { blur: 3, fixed: true, maxW: W - 60, alpha: 0.9 });
    }
    if (this.ftNote && !this.ftDialog) {
      const a = Math.min(1, this.ftNote.life);
      SD.neonText(g, this.ftNote.text, W / 2, H - 16, fs(13), '255,220,160', { blur: 6, fixed: true, alpha: a, maxW: W - 40 });
    }
    if (this.ftDialog) this.drawJoeFT(g);
  };

  A.drawJoeFT = function (g) {
    const d = this.ftDialog;
    const line = JOE[Math.min(d.i, JOE.length - 1)];
    const big = SD.mobK() > 1;
    const body = big ? Math.round(Math.min(24, 15 / css())) : 17;
    const por = big ? 110 : 96;
    const x = 24, w = W - 48, pad = 16;
    const textW = w - pad * 3 - por;
    const lines = wrapTxt(g, line, textW, body);
    const lh = Math.round(body * 1.3);
    const h = Math.max(por + pad * 2, pad * 2 + body + 10 + lines.length * lh + body);
    const y = H - h - 12;
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, W, H);
    SD.roundRect(g, x, y, w, h, 12);
    g.fillStyle = 'rgba(18,6,10,0.96)'; g.fill();
    g.strokeStyle = 'rgba(255,170,80,0.85)'; g.lineWidth = 1.8; g.stroke();
    const im = SD.Portraits && SD.Portraits.joe;
    const px = x + pad, py = y + (h - por) / 2;
    SD.roundRect(g, px, py, por, por, 10); g.save(); g.clip();
    g.fillStyle = '#100808'; g.fillRect(px, py, por, por);
    if (im && im.complete && im.naturalWidth) g.drawImage(im, px, py, por, por);
    g.restore();
    SD.roundRect(g, px, py, por, por, 10); g.strokeStyle = 'rgba(255,170,80,0.9)'; g.lineWidth = 1.6; g.stroke();
    g.restore();
    const tx = px + por + pad;
    let ty = y + pad + body * 0.6;
    SD.neonText(g, 'BAZOOKA JOE  ·  ARMORY', tx, ty, Math.round(body * 0.8), '255,190,90', { blur: 6, align: 'left', fixed: true });
    ty += body + 6;
    lines.forEach((ln, i) => SD.neonText(g, ln, tx, ty + i * lh, body, '245,235,225', { blur: 4, align: 'left', fixed: true }));
    const hint = (SD.Input.touchMode ? 'TAP' : 'CLICK') + '  ·  ' + (d.i + 1) + ' / ' + JOE.length;
    SD.neonText(g, hint, x + w - pad, y + h - pad * 0.7, Math.round(body * 0.65), '220,200,190', { blur: 3, align: 'right', fixed: true, alpha: 0.8 });
  };

  /* ------------------------------------------------------- shot routes */
  SD.ftShotRoute = function (id) {
    if (!/^ft(lock|open|joe)$/.test(id)) return false;
    const arm = new SD.Armory({ shot: 'armory' });
    arm.progress = Object.assign({}, arm.progress, {
      bought: (arm.progress.bought || []).concat(id === 'ftopen' ? ['ft-singularity', 'ft-antimatter'] : []),
    });
    if (id !== 'ftlock') arm.progress.daily = Object.assign({}, arm.progress.daily || {}, { stars: 30 });
    F._shot = { ads: id === 'ftlock' ? 1 : 3, vip: 0, joe: id === 'ftjoe' ? 0 : 1 };
    arm.ftView = true;
    if (id === 'ftjoe') arm.ftDialog = { i: 1, t: 0 };
    if (id === 'ftlock') arm.progress.diffStars = { easy: arm.progress.diffStars.easy, medium: [], hard: [] };
    SD.game = arm;
    SD.state = 'armory';
    return true;
  };
})();
