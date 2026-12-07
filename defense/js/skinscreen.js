/* SKINS screen v2 (v0.5.5): pick one of 3 skins per turret, with a big live preview. */
(() => {
  const W = () => SD.W || 1024, H = () => SD.H || 576;
  const C = () => SD.CONFIG;
  const KINDS = ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse', 'nebula', 'avrill', 'singularity', 'antimatter', 'blood'];
  const FTK = ['singularity', 'antimatter', 'blood'];
  const css = () => (SD.view && SD.view.css) || 1;

  function wrap(g, txt, maxW, size) {
    g.save(); g.font = 'bold ' + size + 'px ' + C().font;
    const words = String(txt).split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    g.restore(); return lines;
  }

  SD.SkinsScreen = class {
    constructor(opt = {}) {
      this.T = 0;
      this.stars = new SD.Starfield(1.05);
      this.shot = opt.shot || false;
      this.from = opt.from === 'armory' ? 'armory' : 'title';
      const rest = this.shot ? String(this.shot).replace(/^skin(s|picker)/, '') : '';
      this.kind = KINDS.find(k => rest.replace(/^lock/, '').indexOf(k) === 0) || 'laser';
      this.lockShot = /lock/.test(rest);
      this.level = /lv(\d)/.test(rest) ? +/lv(\d)/.exec(rest)[1] : 3;
      const eqm = /eq(\d)/.exec(rest);
      this.progress = this.shot ? this.shotProgress(eqm ? +eqm[1] : 0) : SD.Progress.load();
      this.focus = 0;
      this.cache = {};
      this.fx = new SD.Particles();
      this.shots = [];
      this.back = { x: 70, y: 26, w: 100, h: 30, label: 'BACK', rgb: '180,200,255', size: 14, fill: 'rgba(6,8,16,0.88)', drop: true };
      this.layout();
      this.focus = Math.max(0, this.variants().findIndex(v => v.id === SD.Skins.forKind(this.progress, this.kind)));
      if (this.lockShot) this.focus = 3;
    }
    shotProgress(eqIdx) {
      const p = SD.Progress.empty();
      p.unlocked = 9;
      p.achievements = SD.Achievements.empty();
      p.skins = SD.Skins.empty();
      if (!this.lockShot) {
        p.unlocked = 10; p.avrillKilled = 1; p.avrillMedal = 1; p.nebulaSkin = 1;
        p.daily = { stars: 5, streak: 2, lastClear: '2026-12-01', best: {}, lastScore: 1200 };
        p.diffStars.hard = [1, 1, 1, 1, 1, 1, 1, 1, 1];
        SD.Skins.sync(p);
        if (eqIdx > 0) KINDS.forEach(k => { p.skins.eq[k] = SD.Skins.forKindList(k)[eqIdx - 1].id; });
      } else {
        p.unlocked = 5; SD.Skins.sync(p);
      }
      return p;
    }
    conf(k) { return C().turrets[k] || {}; }
    maxLv(k) { return Math.min(3, this.conf(k).maxLevel || 3); }
    layout() {
      const w = W();
      const tw = 86, tg = 6, tx0 = (w - (KINDS.length * tw + (KINDS.length - 1) * tg)) / 2 + tw / 2;
      this.tabs = KINDS.map((k, i) => ({ k, x: tx0 + i * (tw + tg), y: 112, w: tw, h: 70 }));
      const cw = 232, cg = 12, cx0 = (w - (4 * cw + 3 * cg)) / 2 + cw / 2;
      this.cards = [0, 1, 2, 3].map(i => ({ i, x: cx0 + i * (cw + cg), y: 342, w: cw, h: 340 }));
      const mob = SD.mobK && SD.mobK() > 1, bw = mob ? 64 : 50, bh = mob ? 40 : 28;
      this.lvBtns = [1, 2, 3].map((lv, i) => ({ lv, x: w - 16 - bw / 2 - (2 - i) * (bw + 6), y: mob ? 30 : 26, w: bw, h: bh, label: 'MK ' + 'I'.repeat(lv), rgb: '255,220,140', size: 12, fixed: true, fill: 'rgba(6,8,16,0.88)', drop: true }));
    }
    variants() { return [SD.Skins.item('default')].concat(SD.Skins.forKindList(this.kind)).map((it, i) => (i === 0 ? { id: 'default', name: 'DEFAULT', tier: -1, banner: SD.Skins.item('default').banner, it } : { id: it.id, name: it.name, tier: it.tier, banner: it.c1, it })); }
    spr(kind, id, lv) {
      const key = kind + '|' + id + '|' + lv;
      if (!this.cache[key]) {
        try { this.cache[key] = { base: SD.Sprites.turretBase(kind, lv, id), head: SD.Sprites.turretHead(kind, lv, id), flash: SD.Sprites.turretFlash(kind, id) }; }
        catch (e) { this.cache[key] = {}; }
      }
      return this.cache[key];
    }
    goBack() { SD.Audio.click(); if (this.from === 'armory') SD.start('armory', { from: 'title' }); else SD.start('title'); }
    pick(i) {
      const v = this.variants()[i];
      this.focus = i;
      if (this.shot) return;
      if (v.id === 'default') { SD.Skins.unequip(this.progress, this.kind); SD.Audio.click(); return; }
      if (!SD.Skins.isUnlocked(this.progress, v.id)) { if (SD.Audio.deny) SD.Audio.deny(); return; }
      this.progress = SD.Skins.select(this.progress, v.id);
      if (SD.Audio.upgrade) SD.Audio.upgrade(); else SD.Audio.click();
    }
    setKind(k) {
      if (k === this.kind) return;
      this.kind = k; SD.Audio.click();
      this.level = Math.min(this.level, this.maxLv(k));
      this.focus = Math.max(0, this.variants().findIndex(v => v.id === SD.Skins.forKind(this.progress, k)));
      this.shots = [];
    }
    update(dt) {
      this.T += dt;
      this.stars.update(dt);
      this.fx.update(dt);
      const mouse = SD.Input.mouse;
      if (mouse.over && !this.shot) {
        const c = this.cards.find(c => Math.abs(mouse.x - c.x) <= c.w / 2 && Math.abs(mouse.y - c.y) <= c.h / 2);
        if (c) this.focus = c.i;
      }
      if (SD.Input.hit('Escape')) { this.goBack(); return; }
      const ks = KINDS.indexOf(this.kind);
      if (SD.Input.hit('ArrowRight')) this.setKind(KINDS[(ks + 1) % KINDS.length]);
      if (SD.Input.hit('ArrowLeft')) this.setKind(KINDS[(ks + KINDS.length - 1) % KINDS.length]);
      for (const p of SD.Input.takeClicks()) {
        if (SD.inBtn(this.back, p)) { this.goBack(); return; }
        const lb = this.lvBtns.find(b => b.lv <= this.maxLv(this.kind) && SD.inBtn(b, p));
        if (lb) { this.level = lb.lv; SD.Audio.click(); continue; }
        const tb = this.tabs.find(t => SD.inBtn(t, p));
        if (tb) { this.setKind(tb.k); continue; }
        const c = this.cards.find(c => Math.abs(p.x - c.x) <= c.w / 2 && Math.abs(p.y - c.y) <= c.h / 2);
        if (c) this.pick(c.i);
      }
    }
    tipLen(kind, lv) { const G = SD.SkinArt.geom(kind, lv); return Math.abs(G.tipY); }
    drawPreview(g, c, v, open, sel) {
      const sc = 2.2, cx = c.x, cy = c.y - 62;
      const lv = this.level, spr = this.spr(this.kind, v.id, lv);
      const sk = v.id !== 'default' ? v.it : null;
      const ph = this.T + c.i * 0.45;
      const ang = -Math.PI / 2 + Math.sin(ph * 0.7) * 0.9 + Math.cos(ph * 0.31) * 0.5;
      const cyc = 1.7, fp = ((this.T + c.i * 0.38) % cyc);
      const kick = fp < 0.14 ? (1 - fp / 0.14) * 3.5 : 0;
      // stage
      g.save();
      SD.roundRect(g, c.x - c.w / 2 + 6, c.y - c.h / 2 + 6, c.w - 12, 208, 10); g.clip();
      const rgb = sk ? sk.c1 : (this.conf(this.kind).rgb || '120,180,255');
      const bg = g.createRadialGradient(cx, cy + 10, 6, cx, cy + 10, 130);
      bg.addColorStop(0, 'rgba(' + rgb + ',' + (open ? 0.26 : 0.1) + ')'); bg.addColorStop(1, 'rgba(6,8,14,0.0)');
      g.fillStyle = 'rgba(6,8,14,0.9)'; g.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w, 220);
      g.fillStyle = bg; g.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w, 220);
      g.fillStyle = 'rgba(' + rgb + ',0.1)'; g.beginPath(); g.ellipse(cx, cy + 58, 70, 14, 0, 0, Math.PI * 2); g.fill();
      if (sk && sk.tier >= 1) SD.Skins.drawAura(g, sk, cx, cy, this.T, sc, 0);
      if (spr.base) SD.blit(g, spr.base, cx, cy, 0, sc);
      const tip = this.tipLen(this.kind, lv) * sc;
      const hx = cx - Math.cos(ang) * kick * sc, hy = cy - Math.sin(ang) * kick * sc;
      if (spr.head) SD.blit(g, spr.head, hx, hy, ang + Math.PI / 2, sc);
      if (sk && sk.tier === 2) SD.Skins.drawAura(g, sk, cx, cy, this.T, sc, 1);
      if (fp < 0.12 && spr.flash && open) {
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - fp / 0.12;
        SD.blit(g, spr.flash, cx + Math.cos(ang) * tip, cy + Math.sin(ang) * tip, ang + Math.PI / 2, sc);
        g.restore();
      }
      if (fp < 0.2 && open) {
        const k = 1 - fp / 0.2, L = 70;
        g.save(); g.globalCompositeOperation = 'lighter';
        const x0 = cx + Math.cos(ang) * tip, y0 = cy + Math.sin(ang) * tip;
        g.strokeStyle = 'rgba(' + rgb + ',' + (0.85 * k) + ')'; g.lineWidth = 3.2 * k + 0.6; g.shadowColor = 'rgba(' + rgb + ',1)'; g.shadowBlur = 8 * (SD.view ? SD.view.scale : 1);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(ang) * L, y0 + Math.sin(ang) * L); g.stroke();
        g.restore();
      }
      if (fp < 0.02 && open && !c._fired) {
        c._fired = true;
        const x0 = cx + Math.cos(ang) * (tip + 70), y0 = cy + Math.sin(ang) * (tip + 70);
        if (sk) this.fx.skinBurst(x0, y0, sk, 6); else this.fx.burst(x0, y0, rgb, 6, 90, 0.35, 2);
      }
      if (fp > 0.1) c._fired = false;
      this.fx.draw(g);
      if (!open) { g.fillStyle = 'rgba(4,6,10,0.52)'; g.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w, 220); }
      g.restore();
    }
    draw(g) {
      SD.drawSpaceBg(g, 'orbital');
      this.stars.draw(g, this.T);
      const mouse = SD.Input.mouse, w = W();
      SD.drawButton(g, this.back, mouse.over && SD.inBtn(this.back, mouse), this.T);
      SD.neonText(g, 'SKINS', w / 2, 26, 22, '255,220,140', { blur: 10 });
      SD.neonText(g, 'THREE LOOKS FOR EVERY TURRET', w / 2, 50, 12, '200,210,220', { blur: 3, alpha: 0.85, maxW: 420 });
      for (const b of this.lvBtns) { if (b.lv <= this.maxLv(this.kind)) { SD.drawButton(g, Object.assign({}, b, { rgb: b.lv === this.level ? '255,230,150' : '150,160,180' }), b.lv === this.level, this.T); } }
      // turret tabs
      for (const t of this.tabs) {
        const sel = t.k === this.kind, conf = this.conf(t.k), rgb = FTK.indexOf(t.k) >= 0 ? '255,70,100' : (conf.rgb || '180,200,220');
        SD.drawMetalPanel(g, t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 8, { rgb: sel ? rgb : '120,130,150', edge: sel ? 0.9 : 0.3, line: sel ? 1.8 : 1 });
        const sid = SD.Skins.forKind(this.progress, t.k), sp = this.spr(t.k, sid, Math.min(2, this.maxLv(t.k)));
        if (sp.base) SD.blit(g, sp.base, t.x, t.y - 10, 0, 0.62);
        if (sp.head) SD.blit(g, sp.head, t.x, t.y - 10, 0, 0.62);
        SD.neonText(g, (conf.short || conf.name || t.k).toUpperCase(), t.x, t.y + 27, 10, rgb, { blur: 3, alpha: sel ? 1 : 0.75, maxW: t.w - 8 });
        if (sid !== 'default') { const sk = SD.Skins.item(sid); g.fillStyle = 'rgba(' + sk.c1 + ',0.95)'; g.fillRect(t.x - t.w / 2 + 8, t.y - t.h / 2 + 4, t.w - 16, 2.5); }
      }
      // cards
      const vars = this.variants(), eq = SD.Skins.forKind(this.progress, this.kind);
      this.cards.forEach((c, i) => {
        const v = vars[i], open = v.id === 'default' || SD.Skins.isUnlocked(this.progress, v.id), sel = v.id === eq;
        const tier = v.tier >= 0 ? SD.Skins.tiers[v.tier] : null;
        const rgb = v.tier >= 0 ? v.it.c1 : '180,200,220';
        const foc = this.focus === i;
        SD.drawMetalPanel(g, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 12, { rgb: sel || foc ? rgb : '130,140,150', edge: sel ? 0.95 : foc ? 0.65 : open ? 0.35 : 0.2, line: sel ? 2 : 1.15 });
        this.drawPreview(g, c, v, open, sel);
        if (!open) SD.drawLockIcon(g, c.x + c.w / 2 - 24, c.y - c.h / 2 + 24, 10, tier.rgb, 0.95);
        SD.neonText(g, v.name, c.x, c.y + 82, 16, rgb, { blur: 5, alpha: open ? 1 : 0.7, maxW: c.w - 16 });
        SD.neonText(g, tier ? tier.name : 'STOCK', c.x, c.y + 106, 11, tier ? tier.rgb : '170,180,195', { blur: 3, alpha: 0.95, maxW: c.w - 24 });
        if (sel) SD.neonText(g, 'EQUIPPED', c.x, c.y + 138, 13, '110,255,170', { blur: 5, maxW: c.w - 24 });
        else if (!open) SD.neonText(g, 'LOCKED', c.x, c.y + 138, 13, tier.rgb, { blur: 3, alpha: 0.85, maxW: c.w - 24 });
        else SD.neonText(g, 'TAP TO EQUIP', c.x, c.y + 138, 12, rgb, { blur: 3, alpha: 0.8, maxW: c.w - 24 });
      });
      // footer: focused skin info
      const fv = vars[this.focus] || vars[0];
      const fopen = fv.id === 'default' || SD.Skins.isUnlocked(this.progress, fv.id);
      const line1 = fv.id === 'default' ? 'The stock look: ' + (this.conf(this.kind).name || '').toUpperCase() + '.' : (fv.it.tagline || '');
      const tr = fv.tier >= 0 ? SD.Skins.tiers[fv.tier] : null;
      SD.neonText(g, line1, w / 2, H() - 33, 12, fv.tier >= 0 ? fv.it.c1 : '200,210,225', { blur: 3, alpha: 0.95, maxW: w - 40 });
      if (!fopen) SD.neonText(g, 'LOCKED  ·  ' + tr.unlock, w / 2, H() - 14, 11, tr.rgb, { blur: 3, alpha: 0.95, maxW: w - 40 });
      else if (tr) SD.neonText(g, tr.name + ' SKIN  ·  cosmetic only, no stat changes', w / 2, H() - 14, 11, tr.rgb, { blur: 3, alpha: 0.85, maxW: w - 40 });
      SD.drawScanlines(g);
    }
  };

  /* In-match shot: every turret kind on the map wearing tier N (or default), enemies in range. */
  const P = SD.Defense.prototype;
  const baseShot = P.applyShot;
  P.applyShot = function (id) {
    const m = /^skinplay(d|\d)([a-z]*)/.exec(id);
    if (!m) return baseShot.call(this, id);
    baseShot.call(this, 'midwave');
    SD.Skins._force = m[1] === 'd' ? -1 : +m[1];
    const only = m[2] || null;
    const kinds = only ? [only] : KINDS;
    const order = this.turrets.slice().sort((a, b) => a.x - b.x);
    const picks = order.slice(0, KINDS.length);
    picks.forEach((t, i) => { t.kind = kinds[i % kinds.length]; t.level = 3; t.cool = 0.04 * i; });
    this.rebakeTurrets();
    this.banner = null;
    this.enemies = [];
    const types = ['armored', 'shielded', 'juggernaut', 'scout', 'fighter', 'interceptor', 'mender', 'armored', 'swarmer', 'razor', 'fighter', 'shielded', 'juggernaut', 'scout'];
    const span = ((this.path && this.path.total) || 1500) * 0.9;
    types.forEach((tp, i) => { try { this.spawn(tp, 40 + i * span / types.length); } catch (e) {} });
    for (const e of this.enemies) { e.hp = e.max = e.hp * 10; if (e.maxShield) e.shield = e.maxShield = e.maxShield * 4; e.stunT = 0; }
    this.waveActive = true; this.groups = []; this.credits = 900;
    this.sim(1.7);
    for (const e of this.enemies) e.stunT = 0.9;
  };
})();
