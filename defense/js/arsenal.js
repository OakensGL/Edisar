/* ARSENAL: turret encyclopedia. Stats are read from SD.CONFIG so they stay in sync. */
(() => {
  const KINDS = ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse', 'nebula', 'avrill', 'singularity', 'antimatter', 'blood'];
  const FTK = ['singularity', 'antimatter', 'blood'];
  const FONT = () => (SD.CONFIG && SD.CONFIG.font) || 'monospace';

  function C() { return SD.CONFIG; }
  const W = () => SD.W, H = () => SD.H;

  // On phones, target ~14 CSS px so the page stays readable after letterbox scale.
  function uiK() {
    const css = SD.view && SD.view.css;
    if (!SD.Input || !SD.Input.touchMode || !css || css >= 0.9) return 1;
    return Math.max(1, 14 / (14 * css));
  }
  function sz(n, cap) {
    const k = uiK();
    if (k <= 1) return n;
    return Math.round(Math.min(cap || 28, n * k));
  }
  // Logical px that render at least `cssPx` CSS pixels on a letterboxed phone.
  function minCss(cssPx, desktop) {
    const css = SD.view && SD.view.css;
    if (!SD.Input || !SD.Input.touchMode || !css || css >= 0.9) return desktop;
    return Math.ceil(cssPx / css);
  }

  function pct(from, to) {
    if (from == null || to == null || from === 0 || from === to) return '';
    const n = Math.round(((to - from) / Math.abs(from)) * 100);
    if (!n) return '';
    return (n > 0 ? '+' : '') + n + '%';
  }
  function ratePs(interval) {
    if (!interval) return '—';
    const r = 1 / interval;
    return (r >= 10 ? r.toFixed(1) : r.toFixed(2).replace(/0$/, '')) + '/s';
  }
  function wrap(g, text, maxW, size) {
    g.save();
    g.font = 'bold ' + size + 'px ' + FONT();
    const words = String(text || '').split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && g.measureText(t).width > maxW) { lines.push(cur); cur = w; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    g.restore();
    return lines.length ? lines : [''];
  }
  function niceName(kind) {
    const t = C().turrets[kind];
    return (t && (t.name || t.short)) || String(kind).toUpperCase();
  }

  function nebulaOpen(p) {
    const conf = C().turrets.nebula || {};
    const need = conf.minLevel != null ? conf.minLevel : 2;
    return (p && (p.unlocked | 0) > need);
  }
  function avrillOpen(p) {
    return !!(p && (p.avrillTurret || p.avrillKilled));
  }
  function isOpen(kind, p) {
    if (FTK.indexOf(kind) >= 0) return !!(SD.Forbidden && SD.Forbidden.unlocked(p) && SD.Forbidden.owns(p, kind));
    if (kind === 'nebula') return nebulaOpen(p);
    if (kind === 'avrill') return avrillOpen(p);
    return true;
  }
  function unlockText(kind) {
    const conf = C().turrets[kind] || {};
    if (kind === 'nebula') {
      const lv = (conf.minLevel != null ? conf.minLevel : 2) + 1;
      return 'Reach campaign Level ' + lv + ' to unlock. One per map.';
    }
    if (kind === 'avrill') return 'Clear LAST STAND wave 50 to unlock. One per map.';
    if (FTK.indexOf(kind) >= 0) {
      const it = SD.StarShop && SD.StarShop.item('ft-' + kind);
      return 'FORBIDDEN TECH. Break the seal in the ARMORY, then unlock it for ' + (it ? it.cost : '?') + ' ★. Max 2 per map.';
    }
    return '';
  }

  // Ships this turret hits harder / softer, derived from resist tables + special flags.
  function matchup(kind) {
    const enemies = (C().enemies) || {};
    const strong = [], weak = [], notes = [];
    const seenS = {}, seenW = {};
    const add = (arr, seen, name, why) => {
      if (!name || seen[name]) return;
      seen[name] = 1;
      arr.push(why ? (name + ' (' + why + ')') : name);
    };
    for (const id of Object.keys(enemies)) {
      const e = enemies[id];
      if (!e || e.boss) continue;
      const mul = (e.resist && e.resist[kind] != null) ? e.resist[kind] : 1;
      if (mul >= 1.2) add(strong, seenS, e.name, '×' + mul);
      else if (mul <= 0.75) add(weak, seenW, e.name, '×' + mul);
      if (kind === 'ice') {
        if (e.iceImmune) add(weak, seenW, e.name, 'immune');
        else if ((e.iceSlowMul || 1) >= 1.3) add(strong, seenS, e.name, 'slows hard');
        else if ((e.iceSlowMul || 1) <= 0.5) add(weak, seenW, e.name, 'barely slows');
      }
      if ((kind === 'tesla' || kind === 'pulse') && e.cloak) add(strong, seenS, e.name, 'reveals cloak');
      if ((kind === 'tesla' || kind === 'pulse') && e.shield) add(strong, seenS, e.name, 'breaks shields');
      if (kind === 'railgun' && e.shield && !e.boss) add(weak, seenW, e.name, 'shields first');
    }
    if (kind === 'tesla') notes.push('Arcs punch through shields and reveal Cloaked Shades.');
    if (kind === 'pulse') notes.push('Strips shields and reveals Cloaked Shades. Toxin ticks on the hull after the shield drops.');
    if (kind === 'ice') notes.push('Bosses and heavy hulls strongly resist slow and freeze.');
    if (kind === 'railgun') notes.push('Long-range pierce. Shielded ships shrug off the slug until the shield drops.');
    if (kind === 'nebula') notes.push('Ignores damage resistances and pierces the whole line.');
    if (kind === 'avrill') notes.push('A support turret. Its own bolt is modest; the pink link is the real weapon.');
    if (kind === 'singularity') notes.push('Damage is per second inside the well. Drags ships back along the lane; heavy hulls less, bosses not at all.');
    if (kind === 'antimatter') notes.push('Every hit erases the whole shield first. Cannot see cloaked ships.');
    if (kind === 'blood') notes.push('Damage is per tick (4 per second) and ramps while it holds one target. Kills add blood stacks.');
    return { strong, weak, notes };
  }

  function statRows(conf) {
    const lv = Math.max(1, (conf.damage && conf.damage.length) || (conf.maxLevel) || 1);
    const rows = [];
    const push = (label, arr, fmt, invert) => {
      if (!arr || !arr.length) return;
      const cells = [];
      for (let i = 0; i < lv; i++) {
        const v = arr[Math.min(i, arr.length - 1)];
        const prev = i ? arr[Math.min(i - 1, arr.length - 1)] : null;
        let delta = '';
        if (i && prev != null && prev !== v) {
          if (invert) {
            const a = prev ? 1 / prev : 0, b = v ? 1 / v : 0;
            delta = pct(a, b);
          } else delta = pct(prev, v);
        }
        cells.push({ text: fmt(v, i), delta });
      }
      rows.push({ label, cells });
    };
    const num = v => (v == null ? '—' : String(v));
    push('DAMAGE', conf.damage, num);
    push('RANGE', conf.range, num);
    push('FIRE RATE', conf.rate, v => ratePs(v), true);
    if (conf.splash) push('BLAST RADIUS', conf.splash, num);
    if (conf.splashMul) push('SPLASH', conf.splashMul, v => Math.round(v * 100) + '%');
    if (conf.speed && conf.cluster) push('ROCKET SPEED', conf.speed, num);
    if (conf.cluster) push('CLUSTER', conf.cluster, v => v ? v + ' warheads' : '—');
    if (conf.slow) push('SLOW TO', conf.slow, v => Math.round(v * 100) + '% speed');
    if (conf.slowTime) push('SLOW TIME', conf.slowTime, v => v + 's');
    if (conf.freeze) push('HARD FREEZE', conf.freeze, v => v ? v + 's' : '—');
    if (conf.pierce) push('PIERCE', conf.pierce, v => v >= 99 ? 'whole line' : String(v));
    if (conf.chain) push('CHAIN JUMPS', conf.chain, num);
    if (conf.jump) push('JUMP RANGE', conf.jump, num);
    if (conf.poison) push('TOXIN', conf.poison, v => v + '/tick');
    if (conf.poisonTime) push('TOXIN TIME', conf.poisonTime, v => v + 's');
    if (conf.poisonMax) push('TOXIN STACKS', conf.poisonMax, num);
    if (conf.poisonSpread) push('TOXIN SPREAD', conf.poisonSpread, v => v ? String(v) : '—');
    if (conf.radius) push('WELL RADIUS', conf.radius, num);
    if (conf.duration) push('WELL TIME', conf.duration, v => v + 's');
    if (conf.pull) push('PULL', conf.pull, v => v + ' px/s');
    if (conf.collapse) push('COLLAPSE', conf.collapse, v => v ? String(v) : '—');
    if (conf.rampMax) push('MAX RAMP', conf.rampMax, v => 'x' + v);
    if (conf.rampRate) push('RAMP SPEED', conf.rampRate, v => '+' + v + '/s');
    if (conf.bloodMax) push('BLOOD STACKS', conf.bloodMax, num);
    if (conf.buffDamage) rows.push({ label: 'ALLY DAMAGE', cells: [{ text: '+' + Math.round((conf.buffDamage - 1) * 100) + '%', delta: '' }] });
    if (conf.buffRate) rows.push({ label: 'ALLY FIRE', cells: [{ text: '+' + Math.round((conf.buffRate - 1) * 100) + '%', delta: '' }] });
    if (conf.aura) rows.push({ label: 'AURA', cells: [{ text: String(conf.aura), delta: '' }] });
    return { rows, levels: lv };
  }

  function shipTraits(e) {
    const t = [];
    if (e.shield) t.push('Shield ' + e.shield);
    if (e.cloak) t.push('Cloaked until Tesla or Pulse reveals it');
    if (e.phase) t.push('Phases out of turret lock');
    if (e.iceImmune) t.push('Immune to ice');
    else if ((e.iceSlowMul || 1) >= 1.3) t.push('Ice slows it hard');
    else if ((e.iceSlowMul || 1) <= 0.5) t.push('Resists ice slow');
    if (e.splitOnDeath) {
      const sp = C().enemies[e.splitOnDeath.type];
      t.push('Splits into ' + e.splitOnDeath.count + ' ' + ((sp && sp.name) || e.splitOnDeath.type) + 's');
    }
    if (e.heal) t.push('Heals nearby ships');
    if (e.notes) t.push(e.notes);
    return t;
  }
  function shipCounters(e) {
    const best = [], poor = [];
    const res = e.resist || {};
    KINDS.forEach(k => {
      if (k === 'nebula' || k === 'avrill') return;
      const m = res[k] != null ? res[k] : 1;
      if (m >= 1.2) best.push(niceName(k));
      else if (m <= 0.75) poor.push(niceName(k));
    });
    if (e.cloak) ['TESLA', 'PULSE'].forEach(n => { if (best.indexOf(n) < 0) best.push(n); });
    return { best, poor };
  }
  function regularShips() {
    const out = [];
    const en = C().enemies || {};
    for (const id of Object.keys(en)) {
      const e = en[id];
      if (e && !e.boss) out.push({ id, e });
    }
    return out;
  }

  function drawSilhouette(g, spr, x, y, sc) {
    if (!spr || !spr.c) return;
    const s = Math.max(8, spr.size * sc);
    const oc = SD.mkCanvas(Math.ceil(s), Math.ceil(s));
    const og = oc.getContext('2d');
    // Soft outline so the locked shape reads on a dark panel.
    og.drawImage(spr.c, -3, -3, s + 6, s + 6);
    og.globalCompositeOperation = 'source-in';
    og.fillStyle = 'rgba(160, 190, 230, 0.55)';
    og.fillRect(0, 0, oc.width, oc.height);
    og.globalCompositeOperation = 'source-over';
    const inner = SD.mkCanvas(Math.ceil(s), Math.ceil(s));
    const ig = inner.getContext('2d');
    ig.drawImage(spr.c, 0, 0, s, s);
    ig.globalCompositeOperation = 'source-in';
    ig.fillStyle = 'rgba(70, 88, 120, 0.96)';
    ig.fillRect(0, 0, s, s);
    og.drawImage(inner, 0, 0);
    g.save();
    g.translate(x, y);
    g.drawImage(oc, -s / 2, -s / 2);
    g.restore();
  }
  function drawTurret(g, spr, x, y, sc, locked) {
    if (!spr) return;
    const ang = -0.55;
    if (locked) {
      if (spr.base) drawSilhouette(g, spr.base, x, y, sc);
      if (spr.head) drawSilhouette(g, spr.head, x, y, sc);
    } else {
      if (spr.base) SD.blit(g, spr.base, x, y, 0, sc);
      if (spr.head) SD.blit(g, spr.head, x, y, ang, sc);
    }
  }

  function unlockedProgress() {
    const z = () => [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
    const p = {
      unlocked: 20,
      stars: z(),
      diffStars: { easy: z(), medium: z(), hard: z() },
      difficulty: 'medium',
      siegeStars: 3, avrillStars: 5, avrillMedal: 1, avrillTurret: 1, avrillKilled: 1,
      bought: ['ft-singularity', 'ft-antimatter', 'ft-blood'],
    };
    return SD.migrateDiffStars ? SD.migrateDiffStars(p) : p;
  }

  SD.Arsenal = class {
    constructor(opt = {}) {
      this.T = 0;
      this.stars = new SD.Starfield(1.05);
      this.shot = opt.shot || false;
      this.from = opt.from === 'levels' ? 'levels' : 'title';
      this.tab = 'turrets';
      this.focus = 'laser';
      this.scrollY = 0;
      this.maxScroll = 0;
      this._drag = null;
      const lockShot = this.shot === 'arsenallock' || this.shot === 'arsenallockft';
      this.progress = lockShot
        ? (SD.Progress && SD.Progress.empty ? SD.Progress.empty() : { unlocked: 1, avrillTurret: 0, avrillKilled: 0 })
        : (this.shot ? unlockedProgress() : SD.Progress.load());
      if (lockShot) this.focus = this.shot === 'arsenallockft' ? 'singularity' : 'nebula';
      else if (this.shot === 'arsenalenemies') this.tab = 'enemies';
      else if (this.shot && this.shot.indexOf('arsenal') === 0) {
        const rest = this.shot.slice(7);
        this.focus = KINDS.indexOf(rest) >= 0 ? rest : 'tesla';
        this._pinTable = true;
      }
      this.back = { x: 70, y: 26, w: 100, h: 30, label: 'BACK', rgb: '180,200,255', size: 14, fill: 'rgba(6,8,16,0.88)', drop: true };
      this.turretTab = { x: W() - 210, y: 26, w: 120, h: 30, label: 'TURRETS', rgb: '80,255,210', size: 13, fill: 'rgba(6,8,16,0.88)', drop: true };
      this.enemyTab = { x: W() - 82, y: 26, w: 120, h: 30, label: 'ENEMIES', rgb: '200,220,255', size: 13, fill: 'rgba(6,8,16,0.88)', drop: true };
      this.spr = this.prepSprites();
      this._onWheel = ev => {
        if (SD.game !== this) return;
        this.scrollY += ev.deltaY * 0.45;
        this.clampScroll();
        ev.preventDefault();
      };
      const cv = document.getElementById('c');
      if (cv) cv.addEventListener('wheel', this._onWheel, { passive: false });
    }
    leave() {
      const cv = document.getElementById('c');
      if (cv && this._onWheel) cv.removeEventListener('wheel', this._onWheel);
      SD.start(this.from === 'levels' ? 'levels' : 'title');
    }
    prepSprites() {
      const turret = {};
      KINDS.forEach(k => {
        const skin = (SD.Skins && SD.Progress) ? SD.Skins.forKind(this.progress, k) : 'default';
        const conf = C().turrets[k] || {};
        const lv = Math.min(3, (conf.maxLevel) || 3);
        try { turret[k] = { base: SD.Sprites.turretBase(k, lv, skin), head: SD.Sprites.turretHead(k, lv, skin) }; }
        catch (e) { turret[k] = null; }
      });
      const ships = {};
      regularShips().forEach(({ id }) => {
        try { if (SD.Sprites[id]) ships[id] = SD.Sprites[id](); } catch (e) { ships[id] = null; }
      });
      try { ships.flagship = SD.Sprites.flagship && SD.Sprites.flagship(); } catch (e) {}
      return { turret, ships };
    }

    cardBtns() {
      const n = KINDS.length, gap = n > 8 ? 6 : 8, w = n > 8 ? 86 : 114, h = 96, total = n * w + (n - 1) * gap;
      const x0 = (W() - total) / 2 + w / 2;
      const y = 118;
      return KINDS.map((k, i) => ({
        id: k, x: x0 + i * (w + gap), y, w, h,
        label: (C().turrets[k] || {}).short || k.toUpperCase(),
        rgb: (C().turrets[k] || {}).rgb || '200,220,255',
        locked: !isOpen(k, this.progress),
      }));
    }

    update(dt) {
      this.T += dt;
      if (this.stars && this.stars.update) this.stars.update(dt);
      if (SD.Input.hit('Escape') || SD.Input.hit('Backspace')) { SD.Audio.click(); this.leave(); return; }
      if (SD.Input.hit('KeyA') && !SD.Input.touchMode) { /* stay, A is armory elsewhere */ }
      if (SD.Input.hitAny('ArrowLeft', 'KeyA') && this.tab === 'turrets') {
        const i = Math.max(0, KINDS.indexOf(this.focus) - 1);
        if (KINDS[i] !== this.focus) { this.focus = KINDS[i]; this.scrollY = 0; SD.Audio.click(); }
      }
      if (SD.Input.hitAny('ArrowRight', 'KeyD') && this.tab === 'turrets') {
        const i = Math.min(KINDS.length - 1, KINDS.indexOf(this.focus) + 1);
        if (KINDS[i] !== this.focus) { this.focus = KINDS[i]; this.scrollY = 0; SD.Audio.click(); }
      }
      if (SD.Input.hitAny('ArrowUp', 'KeyW')) { this.scrollY -= 48; this.clampScroll(); }
      if (SD.Input.hitAny('ArrowDown', 'KeyS')) { this.scrollY += 48; this.clampScroll(); }
      if (SD.Input.hit('KeyT') || SD.Input.hit('Digit1')) { this.tab = 'turrets'; this.scrollY = 0; SD.Audio.click(); }
      if (SD.Input.hit('KeyN') || SD.Input.hit('Digit2')) { this.tab = 'enemies'; this.scrollY = 0; SD.Audio.click(); }

      for (const p of SD.Input.takeDowns()) {
        if (this.tab === 'enemies' && p.y > 56) this._drag = { y: p.y, s: this.scrollY, id: p.id };
        else if (this.tab === 'turrets' && p.y > 172) this._drag = { y: p.y, s: this.scrollY, id: p.id };
      }
      if (this._drag) {
        const ptr = [...SD.Input.pointers.values()].find(x => x.id === this._drag.id) || SD.Input.mouse;
        if (ptr) {
          this.scrollY = this._drag.s - (ptr.y - this._drag.y);
          this.clampScroll();
        }
        if (!SD.Input.pointers.size) this._drag = null;
      }
      for (const p of SD.Input.takeClicks()) {
        if (SD.inBtn(this.back, p)) { SD.Audio.click(); this.leave(); return; }
        if (SD.inBtn(this.turretTab, p)) { this.tab = 'turrets'; this.scrollY = 0; SD.Audio.click(); }
        else if (SD.inBtn(this.enemyTab, p)) { this.tab = 'enemies'; this.scrollY = 0; SD.Audio.click(); }
        else if (this.tab === 'turrets') {
          for (const b of this.cardBtns()) {
            if (Math.abs(p.x - b.x) <= b.w / 2 && Math.abs(p.y - b.y) <= b.h / 2) {
              if (this.focus !== b.id) this.scrollY = 0;
              this.focus = b.id; SD.Audio.click();
            }
          }
        }
      }
    }
    clampScroll() {
      this.scrollY = Math.max(0, Math.min(this.maxScroll || 0, this.scrollY));
    }

    draw(g) {
      SD.drawSpaceBg(g);
      if (this.stars) this.stars.draw(g, this.T);
      const mouse = SD.Input.mouse;
      SD.neonText(g, 'ARSENAL', W() / 2, 28, sz(24, 28), '80,255,210', { blur: 12, fixed: true });
      SD.drawButton(g, this.back, mouse.over && SD.inBtn(this.back, mouse), this.T);
      const tSel = this.tab === 'turrets', eSel = this.tab === 'enemies';
      SD.drawButton(g, this.turretTab, tSel || (mouse.over && SD.inBtn(this.turretTab, mouse)), this.T);
      SD.drawButton(g, this.enemyTab, eSel || (mouse.over && SD.inBtn(this.enemyTab, mouse)), this.T);
      if (this.tab === 'turrets') this.drawTurrets(g);
      else this.drawEnemies(g);
      SD.drawScanlines(g);
    }

    drawTurrets(g) {
      const cards = this.cardBtns();
      cards.forEach(b => {
        const sel = b.id === this.focus;
        const rgb = b.rgb;
        g.save();
        SD.roundRect(g, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 10);
        g.fillStyle = sel ? 'rgba(12,18,32,0.92)' : 'rgba(8,10,18,0.78)';
        g.fill();
        g.strokeStyle = sel ? `rgba(${rgb},0.95)` : `rgba(${rgb},0.35)`;
        g.lineWidth = sel ? 2 : 1.2;
        if (sel) { g.shadowColor = `rgba(${rgb},0.55)`; g.shadowBlur = 12 * (SD.view && SD.view.scale || 1); }
        g.stroke();
        g.restore();
        drawTurret(g, this.spr.turret[b.id], b.x, b.y - 10, b.locked ? 0.66 : 0.72, b.locked);
        if (b.locked && SD.drawLockIcon) SD.drawLockIcon(g, b.x + b.w / 2 - 14, b.y - 30, 11, rgb, 0.9);
        if (FTK.indexOf(b.id) >= 0) { g.save(); g.fillStyle = 'rgba(255,40,70,0.85)'; g.fillRect(b.x - b.w / 2 + 6, b.y - b.h / 2 + 5, 14, 3); g.restore(); }
        SD.neonText(g, b.label, b.x, b.y + 34, sz(11, 16), rgb, { blur: 4, alpha: b.locked ? 0.7 : 1, fixed: true, maxW: b.w - 8 });
      });

      const kind = this.focus, conf = C().turrets[kind] || {};
      const locked = !isOpen(kind, this.progress);
      const rgb = conf.rgb || '200,220,255';
      const panelY = 178, panelH = H() - panelY - 16;
      g.save();
      SD.roundRect(g, 20, panelY, W() - 40, panelH, 14);
      g.fillStyle = 'rgba(8,10,20,0.88)'; g.fill();
      g.strokeStyle = `rgba(${rgb},0.45)`; g.lineWidth = 1.4; g.stroke();
      g.restore();

      const clipTop = panelY + 8, clipBot = panelY + panelH - 8;
      g.save();
      g.beginPath();
      g.rect(22, clipTop, W() - 44, clipBot - clipTop);
      g.clip();

      const sprX = 118, sprY = panelY + 108 - this.scrollY;
      drawTurret(g, this.spr.turret[kind], sprX, sprY, locked ? 1.55 : 1.7, locked);
      if (locked && SD.drawLockIcon) SD.drawLockIcon(g, sprX + 36, sprY - 50, 22, rgb, 0.95);

      const tx = 220, maxW = W() - tx - 36;
      let y = panelY + 28 - this.scrollY;
      const title = (conf.name || conf.short || kind.toUpperCase()) + (locked ? '  ·  LOCKED' : '');
      SD.neonText(g, title, tx, y, sz(22, 28), rgb, { blur: 8, align: 'left', fixed: true, maxW: maxW - 8 });
      y += sz(26, 32);
      if (!locked) {
        const cost = conf.cost != null ? conf.cost + ' CR' : '';
        const up = (conf.maxLevel || 3) > 1 && conf.upCost
          ? '  ·  MK II ' + conf.upCost + ' CR  ·  MK III ' + conf.upCost2 + ' CR'
          : ((conf.maxLevel || 3) <= 1 ? '  ·  Unique  ·  cannot be upgraded' : '');
        SD.neonText(g, cost + up, tx, y, sz(13, 18), '220,225,235', { blur: 4, align: 'left', fixed: true, maxW, alpha: 0.9 });
        y += sz(22, 26);
      } else {
        const lock = unlockText(kind);
        wrap(g, lock, maxW, sz(16, 22)).forEach(ln => {
          SD.neonText(g, ln, tx, y, sz(16, 22), '255,200,120', { blur: 6, align: 'left', fixed: true });
          y += sz(22, 26);
        });
        y += 4;
        SD.neonText(g, 'Details unlock with the turret.', tx, y, sz(13, 18), '180,190,210', { blur: 4, align: 'left', fixed: true, alpha: 0.85 });
        this.maxScroll = 0;
        g.restore();
        return;
      }

      const tip = conf.tip || {};
      const role = tip.role || conf.blurb || '';
      if (role) {
        wrap(g, role, maxW, sz(14, 20)).forEach(ln => {
          SD.neonText(g, ln, tx, y, sz(14, 20), '200,220,255', { blur: 4, align: 'left', fixed: true });
          y += sz(20, 24);
        });
      }
      const effect = tip.effect || conf.blurb || '';
      if (effect && effect !== role) {
        wrap(g, effect, maxW, sz(13, 18)).forEach(ln => {
          SD.neonText(g, ln, tx, y, sz(13, 18), '210,220,235', { blur: 3, align: 'left', fixed: true, alpha: 0.95 });
          y += sz(18, 22);
        });
      }

      const vs = matchup(kind);
      y += 6;
      const vsLine = vs.strong.length ? vs.strong.join('   ·   ') : 'No standout bonuses — even damage.';
      wrap(g, 'EFFECTIVE  ·  ' + vsLine, maxW, sz(13, 18)).forEach(ln => {
        SD.neonText(g, ln, tx, y, sz(13, 18), '80,255,180', { blur: 4, align: 'left', fixed: true });
        y += sz(18, 22);
      });
      const wkLine = vs.weak.length ? vs.weak.join('   ·   ') : 'No standout weaknesses.';
      wrap(g, 'WEAK  ·  ' + wkLine, maxW, sz(13, 18)).forEach(ln => {
        SD.neonText(g, ln, tx, y, sz(13, 18), '255,150,140', { blur: 4, align: 'left', fixed: true });
        y += sz(18, 22);
      });
      vs.notes.forEach(n => {
        wrap(g, n, maxW, sz(12, 16)).forEach(ln => {
          SD.neonText(g, ln, tx, y, sz(12, 16), '200,210,230', { blur: 3, align: 'left', fixed: true, alpha: 0.9 });
          y += sz(17, 20);
        });
      });

      y += 8;
      const table = statRows(conf);
      const tableY = y + 4;
      const tableBottom = this.drawTable(g, table, 48, tableY, W() - 96, rgb);
      const contentEnd = (tableBottom || tableY) + this.scrollY;
      this.maxScroll = Math.max(0, contentEnd + 16 - clipBot);
      if (this._pinTable && this.maxScroll > 0) this.scrollY = this.maxScroll;
      g.restore();
      if (this.maxScroll > 0) {
        const listH = clipBot - clipTop;
        const contentH = listH + this.maxScroll;
        const bh = Math.max(28, listH * listH / contentH);
        const t = this.scrollY / (this.maxScroll || 1);
        const by = clipTop + t * (listH - bh);
        g.save();
        g.fillStyle = 'rgba(180,220,255,0.35)';
        SD.roundRect(g, W() - 16, by, 4, bh, 2); g.fill();
        g.restore();
        if (this.scrollY < 4) {
          SD.neonText(g, SD.Input.touchMode ? 'SWIPE TO SCROLL' : 'SCROLL  ·  ARROW KEYS', W() / 2, clipBot - 2, minCss(11, 10), '180,200,220', { blur: 3, alpha: 0.75, fixed: true });
        }
      }
    }

    drawTable(g, table, x, y, w, rgb) {
      const lv = table.levels || 1;
      // Phones: at least ~14 CSS px, same as the body. Never shrink to fit; the panel scrolls.
      const fs = minCss(14, 13), hs = minCss(14, 12), rowH = minCss(20, 22);
      const labelW = minCss(14, 13) > 13 ? 200 : 150;
      const colW = (w - labelW) / Math.max(1, lv);
      const head = ['MK I', 'MK II', 'MK III'];
      SD.neonText(g, 'UPGRADES', x, y, minCss(14, 14), rgb, { blur: 5, align: 'left', fixed: true });
      y += minCss(18, 20);
      for (let i = 0; i < lv; i++) {
        SD.neonText(g, head[i] || ('MK ' + (i + 1)), x + labelW + colW * i + colW / 2, y, hs, '200,220,240', { blur: 3, fixed: true });
      }
      y += minCss(16, 18);
      table.rows.forEach((row, ri) => {
        const yy = y + ri * rowH;
        g.save();
        if (ri % 2 === 0) {
          g.fillStyle = 'rgba(255,255,255,0.035)';
          g.fillRect(x - 6, yy - rowH / 2 + 2, w + 12, rowH);
        }
        g.restore();
        SD.neonText(g, row.label, x, yy, fs, '180,200,220', { blur: 3, align: 'left', fixed: true, maxW: labelW - 8 });
        row.cells.forEach((c, i) => {
          const cx = x + labelW + colW * i + colW / 2;
          const txt = c.delta ? (c.text + '  ' + c.delta) : c.text;
          SD.neonText(g, txt, cx, yy, fs, c.delta && c.delta.charAt(0) === '+' ? '80,255,190' : '230,235,245', { blur: 3, fixed: true, maxW: colW - 8 });
        });
      });
      return y + table.rows.length * rowH;
    }

    drawEnemies(g) {
      const ships = regularShips();
      const cardH = uiK() > 1 ? 118 : 100;
      const gap = 10, cols = 2;
      const listY = 62, listH = H() - listY - 18;
      const colW = (W() - 48 - gap) / 2;
      const rows = Math.ceil(ships.length / cols) + 1; // + bosses card
      const contentH = rows * (cardH + gap);
      this.maxScroll = Math.max(0, contentH - listH + 8);
      this.clampScroll();

      g.save();
      g.beginPath();
      g.rect(16, listY, W() - 32, listH);
      g.clip();

      const items = ships.concat([{ id: 'bosses', e: null }]);
      items.forEach((it, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = 24 + c * (colW + gap);
        const y = listY + 8 + r * (cardH + gap) - this.scrollY;
        if (y + cardH < listY || y > listY + listH) return;
        if (it.id === 'bosses') this.drawBossCard(g, x, y, colW, cardH);
        else this.drawShipCard(g, it, x, y, colW, cardH);
      });
      g.restore();

      if (this.maxScroll > 0) {
        const bh = Math.max(28, listH * listH / contentH);
        const t = this.scrollY / (this.maxScroll || 1);
        const by = listY + t * (listH - bh);
        g.save();
        g.fillStyle = 'rgba(180,220,255,0.35)';
        SD.roundRect(g, W() - 14, by, 4, bh, 2); g.fill();
        g.restore();
        SD.neonText(g, SD.Input.touchMode ? 'SWIPE TO SCROLL' : 'SCROLL  ·  ARROW KEYS', W() / 2, H() - 8, sz(10, 14), '180,200,220', { blur: 3, alpha: 0.7, fixed: true });
      }
    }

    drawShipCard(g, it, x, y, w, h) {
      const e = it.e, rgb = e.rgb || '200,220,255';
      g.save();
      SD.roundRect(g, x, y, w, h, 10);
      g.fillStyle = 'rgba(8,10,20,0.86)'; g.fill();
      g.strokeStyle = `rgba(${rgb},0.45)`; g.lineWidth = 1.2; g.stroke();
      g.restore();
      const spr = this.spr.ships[it.id];
      if (spr) SD.blit(g, spr, x + 44, y + h / 2, 0, Math.min(0.95, (h - 16) / (spr.size || 80)));
      const tx = x + 88;
      SD.neonText(g, e.name, tx, y + 18, sz(14, 20), rgb, { blur: 5, align: 'left', fixed: true, maxW: w - 100 });
      const bits = ['HP ' + e.hp, 'SPD ' + e.speed];
      if (e.shield) bits.push('SHIELD ' + e.shield);
      if (e.reward) bits.push('+' + e.reward + ' CR');
      SD.neonText(g, bits.join('   ·   '), tx, y + 38, sz(11, 15), '200,210,230', { blur: 3, align: 'left', fixed: true, maxW: w - 100, alpha: 0.9 });
      const vs = shipCounters(e);
      const c1 = vs.best.length ? ('BEST  ' + vs.best.join(', ')) : 'No standout counters';
      const c2 = vs.poor.length ? ('RESISTS  ' + vs.poor.join(', ')) : '';
      SD.neonText(g, c1, tx, y + 56, sz(11, 15), '80,255,180', { blur: 3, align: 'left', fixed: true, maxW: w - 100 });
      if (c2) SD.neonText(g, c2, tx, y + 72, sz(11, 15), '255,160,140', { blur: 3, align: 'left', fixed: true, maxW: w - 100 });
      const traits = shipTraits(e);
      if (traits.length) {
        const line = traits[0];
        SD.neonText(g, line, tx, y + h - 14, sz(10, 14), '200,210,230', { blur: 3, align: 'left', fixed: true, maxW: w - 100, alpha: 0.85 });
      }
    }

    drawBossCard(g, x, y, w, h) {
      const rgb = '255,210,120';
      g.save();
      SD.roundRect(g, x, y, w, h, 10);
      g.fillStyle = 'rgba(8,10,20,0.86)'; g.fill();
      g.strokeStyle = `rgba(${rgb},0.5)`; g.lineWidth = 1.2; g.stroke();
      g.restore();
      if (this.spr.ships.flagship) SD.blit(g, this.spr.ships.flagship, x + 48, y + h / 2, 0, 0.42);
      const tx = x + 100;
      SD.neonText(g, 'FLAGSHIPS', tx, y + 20, sz(14, 20), rgb, { blur: 5, align: 'left', fixed: true });
      const line = 'Edisar\'s bosses. They typically resist LASER, take more from RAILGUN, TESLA and PULSE, strongly resist ice slow, and fire an ion EMP that briefly disables nearby turrets.';
      let yy = y + 42;
      wrap(g, line, w - 116, sz(11, 15)).forEach(ln => {
        SD.neonText(g, ln, tx, yy, sz(11, 15), '220,225,235', { blur: 3, align: 'left', fixed: true, alpha: 0.92 });
        yy += sz(16, 20);
      });
    }
  };
})();
