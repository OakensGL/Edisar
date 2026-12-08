/* v0.5.1 game feel and "one more run" hooks: screen shake, kill combos,
   boss warning, wave-clear readout, next-goal nudges and the title reminder.
   Wraps SD.Defense / SD.Title so the core loop in game.js stays untouched. */
(() => {
  const W = SD.W, H = SD.H;
  const D = SD.Defense.prototype;

  /* ---------- settings ---------- */
  SD.FX = {
    shake: SD.store.get('sd-shake', '1') !== '0',
    toggleShake() { this.shake = !this.shake; SD.store.set('sd-shake', this.shake ? '1' : '0'); return this.shake; },
  };

  /* ---------- screen shake ---------- */
  D.addShake = function (mag, dur) {
    if (this.shot || !SD.FX.shake) return;
    this._shake = Math.min(7, Math.max(this._shake || 0, mag));
    this._shakeT = Math.max(this._shakeT || 0, dur || 0.25);
  };

  /* ---------- combos ---------- */
  const COMBO_BONUS = [[10, 5], [25, 12], [50, 25], [100, 50]];
  const origKill = D.kill;
  D.kill = function (e, paid = true) {
    const live = e && !e.dead;
    origKill.call(this, e, paid);
    if (!live || !paid) return;
    if (e.boss) this.addShake(6, 0.5);
    const now = this.T;
    this._combo = (now - (this._comboAt || -9) <= 1.1) ? (this._combo || 0) + 1 : 1;
    this._comboAt = now;
    this._comboLife = 1.1;
    this._comboPop = 0.18;
    if (this.levelStats) this.levelStats.bestCombo = Math.max(this.levelStats.bestCombo || 0, this._combo);
    const hit = COMBO_BONUS.find(c => c[0] === this._combo);
    if (hit && !this.shot) {
      this.credits += hit[1];
      if (this.levelStats) this.levelStats.earned += hit[1];
      this.fx.float(W / 2, 150, 'COMBO x' + hit[0] + '  +' + hit[1] + ' CR', '255,220,90');
      if (SD.Audio.achieve) SD.Audio.achieve();
    }
  };

  /* ---------- leaks: shake, wave leak count, near-miss snapshot ---------- */
  const origLeak = D.leak;
  D.leak = function (e) {
    if (!e || e.dead) return origLeak.call(this, e);
    const dmg = e.hull || 1;
    this._waveLeaks = (this._waveLeaks || 0) + dmg;
    this._leakTypes = this._leakTypes || {};
    const key = e.boss ? 'boss' : e.type;
    this._leakTypes[key] = (this._leakTypes[key] || 0) + dmg;
    this._combo = 0;
    const hull0 = this.hull;
    origLeak.call(this, e);
    /* Real hull points lost (v0.5.10): per wave run and for the whole level. */
    const lost = Math.max(0, hull0 - this.hull);
    if (lost > 0) {
      this._runLost = (this._runLost || 0) + lost;
      for (const m of [(this._runLeaks = this._runLeaks || {}), (this._leakLog = this._leakLog || {})]) {
        const r = m[e.type] || (m[e.type] = { n: 0, hull: 0 });
        r.n += 1; r.hull += lost;
      }
    }
    this.addShake(e.boss ? 7 : Math.min(5, 2 + dmg), e.boss ? 0.55 : 0.22);
    if (this.hull <= 0 && !this._nearMiss) {
      const boss = this.enemies.find(x => x.boss && !x.dead && x !== e);
      const bossPct = e.boss ? null : (boss ? (boss.hp + (boss.shield || 0)) / Math.max(1, (boss.max || boss.hp) + (boss.maxShield || 0)) : null);
      this._nearMiss = {
        wave: this.waveIndex, total: this.wavesLen ? this.wavesLen() : 10,
        bossPct, leakTypes: Object.assign({}, this._leakTypes),
      };
    }
  };

  /* ---------- wave start: boss warning ---------- */
  const origStart = D.startWave;
  D.startWave = function () {
    const before = this.waveIndex;
    const wasActive = !!this.waveActive;
    const hullNow = this.hull;
    origStart.call(this);
    if (this.waveIndex === before) return;
    /* A wave run starts from idle; early or auto sends stack onto the same run,
       so leaks and hull loss keep counting until everything is cleared. */
    if (!wasActive || this._runHull0 == null) {
      this._waveLeaks = 0; this._runLost = 0; this._runLeaks = {}; this._runHull0 = hullNow;
    }
    const isBoss = !this.endless && this.waveIndex >= this.wavesLen();
    const groups = this.groups || [];
    const bossInGroups = groups.some(gr => C_isBoss(gr.type));
    if ((isBoss || bossInGroups) && !this.shot) { this._bossWarn = 2.6; this.addShake(4, 0.6); }
  };
  function C_isBoss(type) { const d = SD.CONFIG.enemies[type]; return !!(d && d.boss); }

  /* ---------- wave clear readout ---------- */
  const origCleared = D.onWaveCleared;
  D.onWaveCleared = function () {
    const earned = (this.waveStats && this.waveStats.earned) | 0;
    const lostHull = this._runLost | 0;
    const perfect = lostHull === 0 && this.hull >= (this._runHull0 == null ? this.hull : this._runHull0);
    const rows = perfect ? [] : SD.leakRows(this._runLeaks);
    origCleared.call(this);
    if (this.score || this.over || this.shot) return;
    const life = rows.length ? 5.2 : 2.4;
    this._clearInfo = { earned, perfect, lost: lostHull, rows, life, max: life };
    this._runHull0 = null;
    if (perfect) {
      const base = (this.routes && this.routes.base) || this.path.base;
      this.fx.ring(base.x, base.y, '80,255,180', 70, 0.6);
    }
  };

  /* ---------- update / draw ---------- */
  const origUpdate = D.update;
  D.update = function (dt) {
    origUpdate.call(this, dt);
    if (this._freezeSim || this.paused) return;
    const real = dt;
    if (this._shakeT > 0) { this._shakeT -= real; if (this._shakeT <= 0) { this._shakeT = 0; this._shake = 0; } }
    if (this._comboPop > 0) this._comboPop -= real;
    if (this._bossWarn > 0) this._bossWarn -= real;
    if (this._clearInfo) { this._clearInfo.life -= real; if (this._clearInfo.life <= 0) this._clearInfo = null; }
    if (this._combo) { this._comboLife = (this._comboLife || 0) - real; if (this._comboLife <= 0) this._combo = 0; }
  };

  const origDraw = D.draw;
  D.draw = function (g) {
    const s = (this._shakeT > 0 && SD.FX.shake && !this.paused && !this.score && !this.over) ? this._shake * Math.min(1, this._shakeT * 4) : 0;
    if (s > 0.2) {
      g.save();
      g.translate((Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s);
      origDraw.call(this, g);
      g.restore();
    } else origDraw.call(this, g);
    if (this.showcase || this.score || this.over || this.cutscene) return;
    this.drawJuice(g);
  };

  D.drawJuice = function (g) {
    if (this._bossWarn > 0) {
      const t = this._bossWarn, a = Math.min(1, t * 1.5) * (0.55 + 0.45 * Math.abs(Math.sin(this.T * 7)));
      g.save();
      const grd = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      grd.addColorStop(0, 'rgba(255,40,60,0)');
      grd.addColorStop(1, `rgba(255,40,60,${0.32 * a})`);
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
      g.fillStyle = `rgba(40,4,10,${0.75 * Math.min(1, t * 1.5)})`;
      g.fillRect(0, 140, W, 30);
      g.restore();
      SD.neonText(g, '⚠  WARNING  ·  FLAGSHIP INBOUND  ⚠', W / 2, 155, 17, '255,90,100', { blur: 12, alpha: Math.min(1, t * 1.5) });
    }
    if (this._clearInfo && !this.bossLine) {
      const c = this._clearInfo, a = Math.min(1, c.life * 2, ((c.max || 2.4) - c.life) * 4);
      const txt = (c.perfect ? 'PERFECT WAVE  ·  ' : '') + '+' + c.earned + ' CR';
      SD.neonText(g, txt, W / 2, 124, 15, c.perfect ? '80,255,180' : '255,220,90', { blur: 9, alpha: a });
      if (c.rows && c.rows.length) SD.drawLeakPanel(g, c.rows, W / 2, 162, 'HULL LOST  −' + c.lost + '  ·  WHAT GOT THROUGH', a, true);
    }
    if ((this._combo | 0) >= 5) {
      const pop = Math.max(0, this._comboPop || 0) / 0.18;
      const size = 18 + 8 * pop + Math.min(8, this._combo / 8);
      const fade = Math.min(1, (this._comboLife || 0) * 3);
      const rgb = this._combo >= 50 ? '255,120,220' : this._combo >= 25 ? '255,180,80' : '255,230,120';
      SD.neonText(g, 'COMBO x' + this._combo, W - 120, 92, size, rgb, { blur: 12, alpha: Math.max(0, fade) });
    }
  };

  /* ---------- next-goal nudges (results screen) ---------- */
  SD.nextGoals = function (d, s) {
    const p = (d.shot && d.progress) ? d.progress : SD.Progress.load();
    const out = [];
    const diff = s.difficulty || 'easy';
    const order = SD.DIFFICULTY_ORDER || ['easy', 'medium', 'hard'];
    if ((s.stars | 0) < 3) {
      const need = Math.max(1, Math.ceil(0.75 * s.maxHull) - s.hull);
      out.push({ text: 'KEEP ' + need + ' MORE HULL FOR ★★★  ·  RETRY?', rgb: '255,220,120' });
    } else {
      const nxt = order[order.indexOf(diff) + 1];
      const nxtStars = nxt ? (((p.diffStars && p.diffStars[nxt]) || [])[d.levelIndex] | 0) : 3;
      if (nxt && nxtStars < 3 && SD.diffUnlocked(p, d.levelIndex, nxt)) {
        out.push({ text: 'NOW BEAT IT ON ' + nxt.toUpperCase() + '  ·  ' + (3 - nxtStars) + ' MORE ★ UP FOR GRABS', rgb: nxt === 'hard' ? '255,110,110' : '120,190,255' });
      }
    }
    const avail = SD.StarShop.available(p);
    const open = SD.StarShop.items.filter(it => !SD.StarShop.owns(p, it.id) && !SD.StarShop.locked(p, it));
    const cheapest = open.reduce((m, it) => Math.min(m, it.cost), Infinity);
    if (open.length && avail >= cheapest) out.push({ text: avail + ' ★ READY TO SPEND IN THE ARMORY', rgb: '255,220,120' });
    else if (open.length && isFinite(cheapest)) out.push({ text: (cheapest - avail) + ' MORE ★ TO YOUR NEXT ARMORY UPGRADE', rgb: '255,220,120', bar: avail / cheapest });
    // Skin progress bars (first 9 story levels).
    const story = 9;
    const ds = p.diffStars || {};
    if (SD.Skins && !SD.Skins.isUnlocked(p, 'crystal')) {
      const n = Array.from({ length: story }, (_, i) => (((ds.medium || [])[i] | 0) >= 3) ? 1 : 0).reduce((a, b) => a + b, 0);
      if (n > 0 || diff === 'medium') out.push({ text: 'CRYSTAL PLASMA SKIN  ·  ' + n + ' / ' + story + ' LEVELS ★★★ ON MEDIUM', rgb: '160,230,255', bar: n / story });
    }
    if (SD.Skins && !SD.Skins.isUnlocked(p, 'royal')) {
      const n = Array.from({ length: story }, (_, i) => (((ds.hard || [])[i] | 0) > 0) ? 1 : 0).reduce((a, b) => a + b, 0);
      if (n > 0 || diff === 'hard') out.push({ text: 'ROYAL GOLD SKIN  ·  ' + n + ' / ' + story + ' LEVELS CLEARED ON HARD', rgb: '232,196,96', bar: n / story });
    }
    return out.slice(0, 2);
  };

  /* ---------- why you lost hull (v0.5.10) ---------- */
  function counterOf(type) {
    const d = SD.CONFIG.enemies[type] || {};
    return d.weak && d.weak.length ? d.weak.slice(0, 3).join(' · ') : 'ANY TURRET';
  }
  SD.leakRows = function (map) {
    const rows = Object.keys(map || {}).map(k => {
      const d = SD.CONFIG.enemies[k] || {};
      return { type: k, name: String(d.name || k).toUpperCase(), n: map[k].n, hull: map[k].hull, counter: counterOf(k) };
    });
    rows.sort((a, b) => b.hull - a.hull);
    return rows;
  };
  /* Panel of up to three rows: "2x ARMORED  −4 HULL" on the left, counter turrets on the right. */
  /* Panel geometry (v0.5.10b: compact option with its own row height, so the phone text
     boost never makes rows touch). Layout relative to the title baseline y:
     box top = y - topPad, title, gap belowTitle to the first row, then rows of height rh. */
  SD.leakPanelLayout = function (rows, cx, y, opt = {}) {
    const shown = (rows || []).slice(0, 3), extra = (rows || []).slice(3);
    const total = shown.length + (extra.length ? 1 : 0);
    const w = opt.w || 560, rh = opt.rh || 19;
    const topPad = opt.topPad == null ? 14 : opt.topPad, below = opt.belowTitle == null ? 24 : opt.belowTitle;
    const top = y - topPad;
    const lastRow = y + below + (total - 1) * rh;
    return { shown, extra, total, w, rh, top, bottom: lastRow + rh / 2 + 6, cx, y, below };
  };
  SD.drawLeakPanel = function (g, rows, cx, y, title, alpha, backing, opt) {
    if (!rows || !rows.length) return;
    const L = SD.leakPanelLayout(rows, cx, y, opt || {});
    const { shown, extra, w, rh } = L;
    g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
    if (backing) {
      SD.roundRect(g, cx - w / 2, L.top, w, L.bottom - L.top, 8);
      g.fillStyle = 'rgba(8,4,14,0.72)'; g.fill();
      g.strokeStyle = 'rgba(255,90,110,0.45)'; g.lineWidth = 1.2; g.stroke();
    }
    g.restore();
    SD.neonText(g, title, cx, y, 13, '255,110,130', { blur: 6, alpha });
    const lx = cx - w / 2 + 16, rx = cx + w / 2 - 16;
    shown.forEach((r, i) => {
      const yy = y + L.below + i * rh;
      SD.neonText(g, r.n + '×  ' + r.name + '   −' + r.hull + ' HULL', lx, yy, 12, '255,205,215', { blur: 3, align: 'left', alpha, maxW: 300 });
      SD.neonText(g, 'COUNTER  ' + r.counter, rx, yy, 11, '120,255,180', { blur: 3, align: 'right', alpha, maxW: 210 });
    });
    if (extra.length) {
      const n = extra.reduce((a, r) => a + r.hull, 0);
      SD.neonText(g, '+ ' + extra.length + ' MORE TYPE' + (extra.length > 1 ? 'S' : '') + '   −' + n + ' HULL', lx, y + L.below + shown.length * rh, 11, '190,180,200', { blur: 2, align: 'left', alpha });
    }
  };
  const origReset = D.reset;
  D.reset = function () { this._leakLog = {}; this._runLeaks = {}; this._runLost = 0; this._runHull0 = null; return origReset.apply(this, arguments); };

  /* Near-miss and tip lines for the defeat screen. */
  SD.nearMissLines = function (d) {
    const nm = d._nearMiss || { wave: d.waveIndex, total: d.wavesLen ? d.wavesLen() : 10, leakTypes: d._leakTypes || {} };
    const lines = [];
    if (nm.bossPct != null && nm.bossPct < 0.5) lines.push({ text: 'THE FLAGSHIP HAD ONLY ' + Math.max(1, Math.round(nm.bossPct * 100)) + '% LEFT  ·  SO CLOSE', rgb: '255,220,120' });
    else if (nm.wave >= nm.total - 1) lines.push({ text: 'WAVE ' + nm.wave + ' / ' + nm.total + '  ·  ONE MORE PUSH', rgb: '255,220,120' });
    else lines.push({ text: 'REACHED WAVE ' + nm.wave + ' / ' + nm.total, rgb: '200,210,230' });
    const lt = nm.leakTypes || {};
    const top = Object.keys(lt).sort((a, b) => lt[b] - lt[a])[0];
    const avail = SD.StarShop.available((d.shot && d.progress) ? d.progress : SD.Progress.load());
    let tip = null;
    if (top === 'shade') tip = 'TIP: CLOAKED SHADES ONLY SHOW UP FOR TESLA AND PULSE';
    else if (top === 'boss') tip = 'TIP: FLAGSHIPS FLY STRAIGHT AT THE STATION — STACK TURRETS NEAR IT';
    else if (top === 'razor' || top === 'interceptor' || top === 'scout') tip = 'TIP: FAST SHIPS SLIP THROUGH — ICE AND TESLA SLOW AND CHAIN THEM';
    else if (top === 'mender') tip = 'TIP: KILL MENDERS FIRST — SET A TURRET TO STRONGEST';
    else if (top === 'armored' || top === 'juggernaut') tip = 'TIP: RAILGUN AND MISSILES CRACK HEAVY ARMOR';
    if (avail > 0 && !d.daily) tip = avail + ' ARMORY ★ UNSPENT — UPGRADE BEFORE YOU RETRY';
    if (tip) lines.push({ text: tip, rgb: '160,200,255' });
    return lines;
  };

  SD.drawGoalBar = function (g, x, y, w, frac, rgb) {
    g.save();
    SD.roundRect(g, x, y, w, 6, 3); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fill();
    SD.roundRect(g, x, y, Math.max(6, w * Math.max(0, Math.min(1, frac))), 6, 3); g.fillStyle = `rgba(${rgb},0.9)`; g.fill();
    g.restore();
  };

  /* ---------- title: daily reminder ---------- */
  const TP = SD.Title.prototype;
  const origTitleDraw = TP.draw;
  TP.draw = function (g) {
    origTitleDraw.call(this, g);
    if (this.help || this.showCredits) return;
    let p; try { p = SD.Progress.load(); } catch (e) { return; }
    const dly = p.daily || {};
    const today = SD.Daily.todayKey();
    const done = dly.lastClear === today;
    const streak = SD.Daily.liveStreak(dly, today);
    let text, rgb;
    if (done) { text = 'DAILY CLEARED  ·  STREAK ' + streak + '  ·  NEXT IN ' + SD.Daily.countdown(); rgb = '80,255,180'; }
    else if (streak > 0) { text = 'DAILY READY  ·  KEEP YOUR ' + streak + '-DAY STREAK ALIVE'; rgb = '255,200,90'; }
    else { text = 'TODAY\'S DAILY IS READY  ·  CLEAR IT FOR AN ARMORY ★'; rgb = '255,200,90'; }
    const a = done ? 0.8 : 0.75 + 0.25 * Math.sin(this.T * 3);
    g.save(); SD.roundRect(g, W / 2 - 230, 258, 460, 26, 13); g.fillStyle = 'rgba(6,8,16,0.72)'; g.fill(); g.restore();
    SD.neonText(g, text, W / 2, 271, 13, rgb, { blur: 8, alpha: a });
    if (!done) {
      const b = this.dailyBtn;
      g.save(); g.fillStyle = `rgba(255,90,90,${0.7 + 0.3 * Math.sin(this.T * 5)})`;
      g.beginPath(); g.arc(b.x + b.w / 2 - 6, b.y - b.h / 2 + 4, 5, 0, Math.PI * 2); g.fill(); g.restore();
    }
  };
})();
