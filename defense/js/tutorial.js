/* v0.5.7 Nebula's tutorial: a guided first level with highlights and short bubbles.
   Starts on the first Level 1 until the save has tutorialDone, can be skipped, and is
   replayed from the title (TUTORIAL / U) or the pause menu. Patches SD.Defense like avrill.js.
   Oakens never speaks: Dr. Nebula talks to the player and to Oakens. */
(() => {
  const { W, H, TILE } = SD;
  const C = () => SD.CONFIG;
  const P = SD.Defense.prototype;
  const NEB = '255,110,140';
  const HL = '120,230,255';
  const mctx = document.createElement('canvas').getContext('2d');

  /* ---------- geometry helpers ---------- */
  const rectOf = (b, pad = 0) => b ? { x: b.x - b.w / 2 - pad, y: b.y - b.h / 2 - pad, w: b.w + pad * 2, h: b.h + pad * 2 } : null;
  const btn = (g, id) => rectOf(g.uiButtons().find(b => b.id === id), 3);
  function union(list) {
    const r = list.filter(Boolean);
    if (!r.length) return null;
    const x0 = Math.min(...r.map(a => a.x)), y0 = Math.min(...r.map(a => a.y));
    const x1 = Math.max(...r.map(a => a.x + a.w)), y1 = Math.max(...r.map(a => a.y + a.h));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  const tileRect = (t) => t ? { x: t.tx * TILE - 3, y: t.ty * TILE - 3, w: TILE + 6, h: TILE + 6 } : null;
  const turretRect = (t) => t ? { x: t.x - TILE / 2 - 6, y: t.y - TILE / 2 - 6, w: TILE + 12, h: TILE + 12 } : null;
  function pathSamples(g) {
    const out = [];
    for (const r of (g.paths || [g.path])) {
      const pts = r.pts || [];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 14));
        for (let k = 0; k < n; k++) out.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n });
      }
    }
    return out;
  }
  /* A free pad that the road passes close to: the most road inside Laser range. */
  function pickTile(g) {
    const samples = pathSamples(g);
    const probe = { kind: 'laser', level: 1 };
    const range = g.stat(probe, 'range') || 130;
    let best = null;
    for (const pd of (g.pads || [])) {
      if (pd.premium) continue;
      if (!g.canPlace(pd.tx, pd.ty)) continue;
      const cx = pd.tx * TILE + TILE / 2, cy = pd.ty * TILE + TILE / 2;
      if (cy < 70 || cy > H - 110) continue;
      let n = 0, minD = 1e9;
      for (const s of samples) { const d = Math.hypot(s.x - cx, s.y - cy); if (d <= range * 0.92) n++; if (d < minD) minD = d; }
      if (minD < 26) continue;
      const score = n - Math.abs(cx - 300) * 0.01;
      if (!best || score > best.score) best = { tx: pd.tx, ty: pd.ty, score };
    }
    return best;
  }

  /* ---------- steps ---------- */
  const hasTurret = (g) => g.turrets.length > 0;
  const STEPS = [
    { id: 'welcome', title: 'WELCOME', modal: true, next: "LET'S GO",
      text: () => "Welcome aboard, Oakens. I'm Dr. Nebula and I'll show you how this station holds the line. Nothing attacks until you start a wave, so take your time." },
    { id: 'pick', title: 'BUILD', hl: (g) => btn(g, 'laser'), done: (g) => !!g.shop || hasTurret(g),
      text: () => 'Turrets are your defense. Tap LASER in the build bar to arm it. It is cheap and shoots fast.' },
    { id: 'drop', title: 'PLACE IT', hl: (g) => g.shop ? tileRect(g.tut.tile) : btn(g, 'laser'), done: hasTurret,
      text: (g) => g.shop ? 'Now tap the glowing square beside the road to place it. You can also drag a turret from the bar onto a square.' : 'Pick LASER in the build bar first, then tap the glowing square.' },
    { id: 'paths', title: 'WHY THE ROAD MATTERS', modal: true, path: true, ring: true, hl: () => null,
      avoid: (g) => { const r = (g.path.pts || []); const a = r[0], b = r[r.length - 1]; return [{ x: a.x - 40, y: a.y - 40, w: 110, h: 110 }, { x: b.x - 70, y: b.y - 70, w: 140, h: 140 }]; },
      text: () => 'Ships follow this road from the gate to our station. A turret only fires inside its range ring, so build where the road bends close to it. The longer ships stay in range, the more damage they take.' },
    { id: 'select', title: 'SELECT', hl: (g) => turretRect(g.turrets[0]), skipIf: (g) => !hasTurret(g), done: (g) => !!g.picked,
      text: () => 'Tap your turret to select it. Its range ring and options appear in the bar below.' },
    { id: 'upgrade', title: 'UPGRADE', hl: (g) => g.picked ? btn(g, 'up') : turretRect(g.turrets[0]), skipIf: (g) => !hasTurret(g), done: (g) => g.turrets.some(t => t.level >= 2),
      enter: (g) => {
        if (!g.picked && g.turrets.length) g.picked = g.turrets[0];
        const t = g.picked; if (!t) return;
        const need = g.upCostOf(t) + 10;
        if (g.credits < need) { const add = need - g.credits; g.credits += add; g.banner = { text: 'NEBULA SENT  +' + add + ' CR', life: 2, rgb: NEB }; }
      },
      text: (g) => g.picked ? 'UPGRADE spends credits to make a turret hit harder and reach farther. Tap it now. MK III unlocks a special power.' : 'Tap your turret again, then UPGRADE.' },
    { id: 'sell', title: 'SELL', modal: true, hl: (g) => union([btn(g, 'sell'), btn(g, 'pri')]), skipIf: (g) => !hasTurret(g),
      enter: (g) => { if (!g.picked && g.turrets.length) g.picked = g.turrets[0]; },
      text: () => 'SELL refunds 70% of what you spent, so a misplaced turret costs little. TGT chooses who it shoots first: the lead ship, the toughest, the weakest and so on.' },
    { id: 'economy', title: 'CREDITS', modal: true, hl: () => ({ x: 270, y: 6, w: 140, h: 36 }),
      text: () => "CR is our gold. Every ship you destroy pays credits, and so does calling waves early. Spend it on turrets and upgrades. Gold LOCK pads are premium spots that cost extra credits to open." },
    { id: 'wave', title: 'FIRST WAVE', hl: (g) => btn(g, 'wave'), done: (g) => g.waveActive || g.waveIndex > 0,
      text: () => 'Ready? Tap START WAVE. Ships come in waves, ten per level. Hull is what the station has left. If it hits zero, we lose.' },
    { id: 'early', title: 'CALL IT EARLY', hl: (g) => btn(g, 'wave'), done: (g) => (g._earlySends | 0) > 0 || g.waveIndex >= 3,
      text: (g) => g.canCallNext() ? "Don't wait for the timer: tap the glowing wave button to send the next wave early. You earn bonus credits for the time you save, but only do it when your defense is ready." : 'Ships are inbound. In a moment the wave button will let you call the next wave early for bonus credits.' },
    { id: 'abilities', title: 'MY ABILITIES', hl: (g) => union(g.uiButtons().filter(b => (b.id || '').indexOf('ab-') === 0 || b.id === 'hspecial').map(b => rectOf(b, 3))),
      done: (g) => Object.keys(g.abCd || {}).some(k => g.abCd[k] > 0),
      text: () => 'These are my station abilities. ORBITAL strikes a spot, DRONES hold ships still, EMP strips shields. Tap one, then tap the road. Your pilot also has a SPECIAL. Try one now.' },
    { id: 'speed', title: 'SPEED AND PAUSE', modal: true, hl: (g) => union([btn(g, 'speed'), btn(g, 'pause')]),
      text: () => 'The x button cycles game speed up to x3 when you are confident. PAUSE freezes the action so you can plan. P or Esc also pauses.' },
    { id: 'bar', title: 'THE BUILD BAR', modal: true, hl: (g) => union([{ x: 4, y: H - C().hud.bottom + 4, w: 548, h: C().hud.bottom - 8 }, btn(g, 'ftpage')]),
      text: () => 'Your build bar holds every turret type, and keys 1 to 7 pick them. NEBULA unlocks at level 3. Once you buy Forbidden Tech in the ARSENAL, a FORBIDDEN button flips this bar to a second page of rare, limited turrets.' },
    { id: 'stars', title: 'STARS AND RESEARCH', modal: true, hl: () => ({ x: 40, y: 6, w: 150, h: 36 }),
      text: () => 'Finish a level with most of your hull left to earn up to 3 stars. Spend stars in the ARMORY research tree, Offense, Control and Engineering, for permanent upgrades. Harder difficulties earn more.' },
    { id: 'done', title: 'READY', modal: true, next: 'FINISH', hl: () => null,
      text: () => "That's everything, Oakens. Hold the line and bring the hull home. You can replay this briefing from the title screen or the pause menu." },
  ];
  const IDX = {}; STEPS.forEach((s, i) => { IDX[s.id] = i; });
  const cur = (T) => STEPS[T.i];

  /* ---------- state machine ---------- */
  function goto(g, i) {
    const T = g.tut; if (!T) return;
    T.i = i; T.t = 0; T.pend = null; T.lay = null;
    if (i >= STEPS.length) { finish(g, true); return; }
    const st = STEPS[i];
    if (st.id === 'drop' && !T.tile) T.tile = pickTile(g);
    if (st.id === 'drop') T.tile = pickTile(g) || T.tile;
    if (st.enter) st.enter(g);
  }
  function start(g, at) {
    g.tut = { i: 0, t: 0, tile: null, pend: null, lay: null, skipArm: 0 };
    g.heroHint = null;
    goto(g, at || 0);
  }
  function finish(g, completed) {
    const T = g.tut; if (!T || T.finished) return;
    T.finished = true;
    g.tut = null;
    g.picked = null; g.shop = null;
    if (g.shot) return;
    const p = SD.Progress.load();
    p.tutorialDone = 1;
    if (completed) SD.Achievements.mark(p, 'tutorial');
    SD.Progress.save(p);
    g.progress = p;
    if (completed) {
      g.banner = { text: 'TUTORIAL COMPLETE', life: 2.4, rgb: NEB };
      g.checkAchievements({ tutorial: 1 });
    }
  }
  function live(g) {
    return !!(g.tut && !g.tut.finished && !g.paused && !g.over && !g.score && !g.cutscene && !g.pickingHero && !g.restartAsk);
  }
  function tick(g, dt) {
    const T = g.tut;
    T.t += dt;
    g.heroHint = null;
    if (g.score || g.over) { finish(g, false); return; }
    const st = cur(T);
    if (T.pend != null) { if (T.t >= T.pend) goto(g, T.i + 1); return; }
    if (st.skipIf && st.skipIf(g)) { goto(g, T.i + 1); return; }
    if (st.done && st.done(g)) T.pend = T.t + 0.55;
    if (T.skipArm > 0) T.skipArm -= dt;
  }

  /* ---------- bubble layout ---------- */
  function wrap(text, maxW) {
    const out = []; let line = '';
    for (const w of String(text).split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (mctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }
  function layout(g) {
    const T = g.tut, st = cur(T);
    const tk = SD.mobK(), k = Math.min(tk, 1.3);
    const sz = Math.round(13 * Math.min(tk, 1.45)), lh = Math.round(sz * 1.34);
    const por = Math.round(54 * k), pad = Math.round(11 * k);
    const bw = Math.min(W - 24, tk > 1 ? 580 : 480);
    const bh = Math.round(30 * Math.min(tk, 1.35)) + (tk > 1 ? 4 : 0);
    const textW = bw - pad * 2 - por - 10;
    mctx.font = 'bold ' + sz + 'px ' + (SD.CONFIG.font || 'sans-serif');
    const lines = wrap(st.text(g), textW);
    const bodyH = Math.max(por, sz + 6 + lines.length * lh);
    const h = pad + bodyH + 8 + bh + pad;
    const hl = st.hl ? st.hl(g) : null;
    const top = 88, bottom = H - C().hud.bottom - 6;
    const cands = [
      [W / 2 - bw / 2, top], [12, top], [W - 12 - bw, top],
      [W / 2 - bw / 2, bottom - h], [12, bottom - h], [W - 12 - bw, bottom - h],
      [W / 2 - bw / 2, (top + bottom) / 2 - h / 2], [12, (top + bottom) / 2 - h / 2], [W - 12 - bw, (top + bottom) / 2 - h / 2],
    ];
    if (!T.samples) T.samples = pathSamples(g);
    const exs = [];
    if (hl) exs.push({ x: hl.x - 14, y: hl.y - 14, w: hl.w + 28, h: hl.h + 28 });
    if (st.avoid) st.avoid(g).forEach(a => exs.push(a));
    let best = null;
    for (const c of cands) {
      const r = { x: c[0], y: c[1], w: bw, h };
      let sc = 0;
      for (const ex of exs) if (r.x < ex.x + ex.w && r.x + r.w > ex.x && r.y < ex.y + ex.h && r.y + r.h > ex.y) sc += 1e6;
      for (const s of T.samples) if (s.x > r.x && s.x < r.x + r.w && s.y > r.y && s.y < r.y + r.h) sc += 4;
      for (const t of g.turrets) if (t.x > r.x - 10 && t.x < r.x + r.w + 10 && t.y > r.y - 10 && t.y < r.y + r.h + 10) sc += 60;
      if (!best || sc < best.sc) best = { sc, r };
    }
    const r = best.r;
    const by = r.y + r.h - pad - bh / 2;
    const fs = Math.round(11 * Math.min(tk, 1.35));
    const btns = {};
    if (st.modal) btns.next = { x: r.x + r.w - pad - Math.round(64 * k), y: by, w: Math.round(128 * k), h: bh, label: st.next || 'NEXT', rgb: '80,255,170', size: fs + 1, fixed: true, fill: 'rgba(6,14,12,0.9)' };
    else btns.step = { x: r.x + r.w - pad - Math.round(50 * k), y: by, w: Math.round(100 * k), h: bh, label: 'SKIP STEP', rgb: '200,215,235', size: fs, fixed: true, fill: 'rgba(6,8,16,0.9)' };
    btns.skip = { x: r.x + pad + Math.round(70 * k), y: by, w: Math.round(140 * k), h: bh, label: T.skipArm > 0 ? 'TAP AGAIN TO SKIP' : 'SKIP TUTORIAL', rgb: T.skipArm > 0 ? '255,120,140' : '170,180,200', size: fs - (T.skipArm > 0 ? 1 : 0), fixed: true, fill: 'rgba(6,8,16,0.9)' };
    if (T.skipArm > 0) btns.skip.w = Math.round(170 * k), btns.skip.x = r.x + pad + Math.round(85 * k);
    return { r, hl, lines, sz, lh, por, pad, bh, btns, step: T.i + 1, total: STEPS.length };
  }

  /* ---------- drawing (game = Defense, c = canvas context) ---------- */
  function rrPath(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath();
  }
  const sc = () => (SD.view ? SD.view.scale : 1);
  function drawTut(game, c) {
    const T = game.tut, st = cur(T);
    const L = layout(game);
    T.lay = L;
    const fade = Math.min(1, T.t * 4);
    const pulse = 0.5 + 0.5 * Math.sin(game.T * 5);
    c.save();
    c.globalAlpha = fade;
    c.fillStyle = st.modal ? 'rgba(3,4,12,0.58)' : 'rgba(3,4,12,0.30)';
    c.beginPath(); c.rect(0, 0, W, H);
    if (L.hl) rrPath(c, L.hl.x, L.hl.y, L.hl.w, L.hl.h, 9);
    c.fill('evenodd');
    c.restore();
    if (st.path) drawRoad(game, c, fade);
    if (st.ring) {
      for (const t of game.turrets) {
        c.save(); c.globalAlpha = fade; c.strokeStyle = `rgba(${HL},${0.55 + 0.3 * pulse})`; c.lineWidth = 2; c.setLineDash([8, 7]); c.lineDashOffset = -game.T * 20;
        c.beginPath(); c.arc(t.x, t.y, game.stat(t, 'range'), 0, 6.2832); c.stroke(); c.restore();
      }
    }
    if (L.hl) {
      c.save(); c.globalAlpha = fade;
      c.strokeStyle = `rgba(${HL},${0.7 + 0.3 * pulse})`; c.lineWidth = 2.6;
      c.shadowColor = `rgba(${HL},0.9)`; c.shadowBlur = (8 + 8 * pulse) * sc();
      c.beginPath(); rrPath(c, L.hl.x, L.hl.y, L.hl.w, L.hl.h, 9); c.stroke();
      c.restore();
      drawPointer(game, c, L, fade);
    }
    drawBubble(game, c, L, fade);
  }
  function drawRoad(game, c, fade) {
    for (const r of (game.paths || [game.path])) {
      const pts = r.pts; if (!pts || pts.length < 2) continue;
      c.save(); c.globalAlpha = fade * 0.9; c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = `rgba(${HL},0.22)`; c.lineWidth = 30;
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.strokeStyle = `rgba(${HL},0.95)`; c.lineWidth = 3; c.setLineDash([12, 10]); c.lineDashOffset = -game.T * 60;
      c.shadowColor = `rgba(${HL},0.9)`; c.shadowBlur = 8 * sc();
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.restore();
      const a = pts[0], b = pts[pts.length - 1];
      SD.neonText(c, 'GATE', Math.max(34, Math.min(W - 34, a.x + 6)), Math.max(70, Math.min(H - 110, a.y + 40)), 12, '255,140,220', { alpha: fade, blur: 6 });
      SD.neonText(c, 'STATION', Math.max(40, Math.min(W - 40, b.x - 30)), Math.max(70, Math.min(H - 110, b.y - 40)), 12, '120,220,255', { alpha: fade, blur: 6 });
    }
  }
  function drawPointer(game, c, L, fade) {
    const r = L.hl, b = L.r;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
    const bob = Math.sin(game.T * 7) * 3;
    let px, py, ang;
    if (Math.abs(by - cy) > Math.abs(bx - cx) * 0.4) {
      if (by > cy) { px = cx; py = r.y - 6 - bob; ang = Math.PI / 2; } else { px = cx; py = r.y + r.h + 6 + bob; ang = -Math.PI / 2; }
    } else if (bx > cx) { px = r.x - 6 - bob; py = cy; ang = 0; } else { px = r.x + r.w + 6 + bob; py = cy; ang = Math.PI; }
    c.save(); c.globalAlpha = fade; c.translate(px, py); c.rotate(ang);
    c.fillStyle = `rgba(${HL},0.95)`; c.shadowColor = `rgba(${HL},1)`; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -8); c.lineTo(-13, 8); c.closePath(); c.fill();
    c.restore();
  }
  function drawBubble(game, c, L, fade) {
    const { r, pad, por, sz, lh } = L;
    c.save(); c.globalAlpha = fade; c.translate(0, (1 - fade) * 8);
    SD.drawMetalPanel(c, r.x, r.y, r.w, r.h, 12, { rgb: NEB, edge: 0.8, line: 1.6, top: 'rgba(40,24,40,0.97)', mid: 'rgba(14,10,24,0.97)', bot: 'rgba(8,6,16,0.97)' });
    const px = r.x + pad, py = r.y + pad;
    const im = SD.Portraits && SD.Portraits.nebula;
    c.save();
    SD.roundRect(c, px, py, por, por, 8); c.fillStyle = 'rgba(8,4,20,0.9)'; c.fill(); c.clip();
    if (im && im.complete && im.naturalWidth) c.drawImage(im, px, py, por, por);
    c.restore();
    c.save(); SD.roundRect(c, px, py, por, por, 8); c.strokeStyle = `rgba(${NEB},0.95)`; c.lineWidth = 1.6; c.shadowColor = `rgba(${NEB},0.6)`; c.shadowBlur = 6; c.stroke(); c.restore();
    const tx = px + por + 10;
    const st = cur(game.tut);
    SD.neonText(c, 'DR. NEBULA  ·  ' + st.title, tx, r.y + pad + sz * 0.6, sz, NEB, { fixed: true, align: 'left', blur: 5 });
    SD.neonText(c, L.step + ' / ' + L.total, r.x + r.w - pad, r.y + pad + sz * 0.6, Math.max(9, sz - 3), '170,180,200', { fixed: true, align: 'right', blur: 2, alpha: 0.8 });
    L.lines.forEach((ln, i) => SD.neonText(c, ln, tx, r.y + pad + sz + 6 + lh * (i + 0.5) + 2, sz, '232,238,248', { fixed: true, align: 'left', blur: 3 }));
    const mouse = SD.Input.mouse;
    for (const k of Object.keys(L.btns)) SD.drawButton(c, L.btns[k], mouse.over && SD.inBtn(L.btns[k], mouse), game.T);
    c.restore();
  }

  /* ---------- input ---------- */
  const baseInput = P.handleInput;
  P.handleInput = function () {
    if (!live(this)) return baseInput.call(this);
    const T = this.tut, st = cur(T);
    const L = T.lay || layout(this);
    const rel = SD.Input.takeReleased(), downs = SD.Input.takeDowns();
    const inRect = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    let adv = false;
    if (st.modal && (SD.Input.confirm() || SD.Input.hit('ArrowRight'))) adv = true;
    const keep = [];
    for (const u of rel) {
      if (u.tap && u.button !== 2) {
        if (L.btns.next && SD.inBtn(L.btns.next, u)) { adv = true; continue; }
        if (L.btns.step && SD.inBtn(L.btns.step, u)) { SD.Audio.click(); goto(this, T.i + 1); return; }
        if (SD.inBtn(L.btns.skip, u)) {
          SD.Audio.click();
          if (T.skipArm > 0) { finish(this, false); return; }
          T.skipArm = 3; continue;
        }
      }
      if (inRect(L.r, u) || st.modal) continue;
      keep.push(u);
    }
    if (adv && T.pend == null) { SD.Audio.click(); goto(this, T.i + 1); return; }
    if (st.modal) { if (SD.Input.hit('KeyM')) { SD.Audio.toggleMute(); SD.Audio.click(); } return; }
    const keepDowns = downs.filter(d => !inRect(L.r, d));
    const tr = SD.Input.takeReleased, td = SD.Input.takeDowns;
    SD.Input.takeReleased = () => keep.splice(0);
    SD.Input.takeDowns = () => keepDowns.splice(0);
    try { return baseInput.call(this); } finally { SD.Input.takeReleased = tr; SD.Input.takeDowns = td; }
  };

  const baseUpdate = P.update;
  P.update = function (dt) {
    if (!this.tut || this.tut.finished) return baseUpdate.call(this, dt);
    const isLive = live(this);
    if (isLive) tick(this, dt);
    const hold = isLive && this.tut && cur(this.tut).modal;
    if (!hold) return baseUpdate.call(this, dt);
    const prev = this._freezeSim;
    this._freezeSim = true;
    try { return baseUpdate.call(this, dt); } finally { this._freezeSim = prev; }
  };

  const baseDraw = P.draw;
  P.draw = function (c) {
    baseDraw.call(this, c);
    if (this.tut && !this.tut.finished && live(this)) drawTut(this, c);
  };

  /* ---------- start hooks ---------- */
  function maybeStart(game) {
    if (game.tut || game._tutDone || game.shot || game.auto || game.daily || game.endless || game.levelIndex !== 0) return;
    const p = game.progress || SD.Progress.load();
    if (!game._tutOpt && p.tutorialDone) return;
    game._tutDone = true;
    start(game, 0);
  }
  const baseSpawnHero = P.spawnHero;
  P.spawnHero = function (kind) {
    const r = baseSpawnHero.call(this, kind);
    maybeStart(this);
    return r;
  };

  /* pause menu: replay the tutorial (second tap confirms, it leaves this level) */
  const basePauseButtons = P.pauseButtons;
  P.pauseButtons = function () {
    const b = basePauseButtons.call(this);
    if (b.shake) { b.shake.x = W / 2 - 106; b.shake.w = 204; }
    const armed = this._tutArm && this.T < this._tutArm;
    b.tutorial = { x: W / 2 + 106, y: 456, w: 204, h: 32, label: armed ? 'SURE? LEAVES THIS LEVEL' : 'REPLAY TUTORIAL', rgb: '255,130,160', size: armed ? 11 : 13 };
    return b;
  };
  const baseDrawPause = P.drawPause;
  P.drawPause = function (g) {
    baseDrawPause.call(this, g);
    if (this.restartAsk) return;
    const b = this.pauseButtons(), mouse = SD.Input.mouse;
    SD.drawButton(g, b.tutorial, mouse.over && SD.inBtn(b.tutorial, mouse), this.T);
  };
  const baseClickPause = P.clickPause;
  P.clickPause = function (p) {
    if (!this.restartAsk) {
      const b = this.pauseButtons();
      if (SD.inBtn(b.tutorial, p)) {
        SD.Audio.click();
        if (this._tutArm && this.T < this._tutArm) { SD.timeScale = 1; SD.start('level', { index: 0, tutorial: true }); }
        else this._tutArm = this.T + 3;
        return;
      }
    }
    return baseClickPause.call(this, p);
  };

  /* ---------- screenshot routes ---------- */
  const baseShot = P.applyShot;
  P.applyShot = function (id) {
    const m = /^tut([a-z]+)$/.exec(id);
    if (m && IDX[m[1]] != null) {
      this._armoryBought = [];
      this.setLevel(0); this.reset(); this.spawnHero('oakens');
      this.heroHint = null; this.banner = null; this.bossLine = null;
      this.credits = 180;
      const at = IDX[m[1]];
      start(this, 0);
      if (at >= IDX.paths) {
        const t = pickTile(this);
        if (t) { const tu = this.place(t.tx, t.ty, 'laser', 1); this.credits -= this.costOf('laser'); if (at > IDX.select) this.picked = tu; }
      }
      if (at >= IDX.economy && at < IDX.wave) { this.picked = null; }
      if (at >= IDX.early && at <= IDX.abilities) { this.startWave(); this.sim(at === IDX.early ? 5 : 8); this.callClock = 9; this.banner = null; }
      if (at >= IDX.abilities) { this.picked = null; }
      goto(this, at);
      this._tutShot = true;
      this._freezeSim = true;
      if (m[1] === 'drop') { this.shop = 'laser'; }
      return;
    }
    if (id === 'achtoast') {
      this._armoryBought = [];
      this.setLevel(4); this.reset(); this.spawnHero('oakens');
      this.heroHint = null;
      this.credits = 260;
      const pts = this.nearPads(6); pts.forEach((pd, i) => this.place(pd.tx, pd.ty, ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse'][i % 6], 1 + (i % 3)));
      this.queueAchToasts(['flawless-hard']);
      this._freezeSim = true;
      return;
    }
    return baseShot.call(this, id);
  };

  SD.Tutorial = {
    steps: STEPS,
    done(p) { return !!(p && p.tutorialDone); },
    active(game) { return !!(game && game.tut && !game.tut.finished); },
  };
})();
