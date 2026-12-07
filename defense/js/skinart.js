/* Turret skin art (v0.5.5): per-turret decals, shape extras, impact FX and ambient glow.
   Everything is baked once into the turret sprites (cached), so in-match cost stays low. */
(() => {
  const TAU = Math.PI * 2;
  const A = (c, a) => 'rgba(' + c + ',' + a + ')';
  function rng(seed) {
    let a = 2166136261;
    for (let i = 0; i < seed.length; i++) { a ^= seed.charCodeAt(i); a = Math.imul(a, 16777619); }
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function glow(g, x, y, r, c, a) {
    a = a == null ? 0.8 : a;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, A('255,255,255', a)); gr.addColorStop(0.35, A(c, a * 0.8)); gr.addColorStop(1, A(c, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  }
  const onBody = (g, fn) => { g.save(); g.globalCompositeOperation = 'source-atop'; fn(); g.restore(); };
  const behind = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-over'; fn(); g.restore(); };
  const add = (g, fn) => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
  function path(g, pts, close) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    if (close) g.closePath();
  }
  function poly(g, pts, fill, stroke, lw) {
    path(g, pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 0.8; g.stroke(); }
  }
  function neon(g, pts, c, w, a) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
    path(g, pts); g.strokeStyle = A(c, a * 0.5); g.lineWidth = w * 2.6; g.stroke();
    g.strokeStyle = A(c, a); g.lineWidth = w; g.stroke();
    g.strokeStyle = A('255,255,255', a * 0.75); g.lineWidth = w * 0.4; g.stroke();
    g.restore();
  }
  function flame(g, x, y, h, w, c1, c2) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [k, c] of [[1, c1], [0.55, c2]]) {
      const gr = g.createLinearGradient(x, y, x, y - h * k);
      gr.addColorStop(0, A(c, 0.9)); gr.addColorStop(1, A(c, 0));
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x, y - h * k);
      g.quadraticCurveTo(x + w * k, y - h * k * 0.35, x, y);
      g.quadraticCurveTo(x - w * k, y - h * k * 0.35, x, y - h * k); g.fill();
    }
    g.restore();
  }
  function diamond(g, x, y, w, h, c1, c2) {
    const gr = g.createLinearGradient(x, y - h, x, y + h);
    gr.addColorStop(0, A(c2, 1)); gr.addColorStop(1, A(c1, 1));
    poly(g, [[x, y - h], [x + w, y], [x, y + h], [x - w, y]], gr, A('255,255,255', 0.8), 0.5);
  }

  /* ---------------------------------------------------------- geometry */
  function geom(kind, lv) {
    const G = { bars: [], body: { x0: -9, x1: 9, y0: 0, y1: 12 }, core: { x: 0, y: -10, r: 5 }, tipY: -30, dish: null };
    const B = (x, y0, y1, w) => ({ x, y0, y1, w });
    switch (kind) {
      case 'laser': {
        const tall = lv >= 2, top = tall ? -32 : -26, bw = tall ? 7.2 : 6.2;
        if (lv >= 3) { G.bars = [B(-6.4, -36, 2, 6.6), B(6.4, -36, 2, 6.6)]; G.tipY = -36; G.core = { x: 0, y: -35, r: 4 }; G.body = { x0: -14, x1: 14, y0: -2, y1: 14 }; }
        else { G.bars = [B(0, top + 2, 8, bw)]; G.tipY = top + 2; G.core = { x: 0, y: top + 2, r: 4 }; G.body = { x0: -10, x1: 10, y0: -2, y1: 12 }; }
        break;
      }
      case 'missile': {
        const xs = lv >= 3 ? [-16, -8, 0, 8, 16] : lv >= 2 ? [-12, -4, 4, 12] : [-6, 6];
        const y0 = lv >= 3 ? -30 : -26, y1 = lv >= 3 ? -4 : -2, w = lv >= 2 ? 6.4 : 7.2;
        G.bars = xs.map(x => B(x, y0, y1, w)); G.tipY = y0; G.core = { x: 0, y: y0, r: 3 };
        const hw = lv >= 3 ? 22 : lv >= 2 ? 17 : 13;
        G.body = { x0: -hw, x1: hw, y0: lv >= 3 ? -6 : -4, y1: lv >= 3 ? 14 : 12 };
        break;
      }
      case 'ice': {
        const rx = lv >= 2 ? 15 : 12;
        G.dish = { x: 0, y: -10, rx, ry: rx * 0.55 }; G.core = { x: 0, y: -10, r: lv >= 2 ? 7.5 : 5.5 };
        G.tipY = lv >= 3 ? -28 : -16; G.body = { x0: -11, x1: 11, y0: 0, y1: 14 };
        break;
      }
      case 'railgun': {
        const top = lv >= 3 ? -46 : lv >= 2 ? -40 : -34, rw = lv >= 3 ? 3.2 : 2.6;
        G.bars = [B(-4.2, top, 8, rw), B(4.2, top, 8, rw)]; G.tipY = top; G.core = { x: 0, y: top + 1, r: 3.5 };
        G.body = { x0: -10, x1: 10, y0: -2, y1: 14 };
        break;
      }
      case 'tesla': {
        const xs = lv >= 3 ? [-9, 0, 9] : lv >= 2 ? [-6, 6] : [0];
        const r = lv >= 3 ? 8 : lv >= 2 ? 6.5 : 5.5;
        G.bars = xs.map(x => B(x, -18, 4, 8)); G.core = { x: 0, y: -22, r }; G.tipY = -22 - r; G.body = { x0: -9, x1: 9, y0: 2, y1: 14 };
        break;
      }
      case 'nebula':
        G.bars = [B(0, -34, 6, 14)]; G.tipY = -38; G.core = { x: 0, y: -30, r: 6 }; G.body = { x0: -10, x1: 10, y0: 6, y1: 18 };
        break;
      case 'pulse': {
        const R = lv >= 3 ? 18 : lv >= 2 ? 15 : 12;
        G.dish = { x: 0, y: -6, rx: R, ry: R }; G.core = { x: 0, y: -6, r: lv >= 3 ? 8 : 5.5 }; G.tipY = -6 - R; G.body = { x0: -8, x1: 8, y0: 4, y1: 14 };
        break;
      }
      case 'avrill':
        G.bars = [B(0, -22, 4, 12)]; G.tipY = -26; G.core = { x: 0, y: -8, r: 7 }; G.body = { x0: -9, x1: 9, y0: 5, y1: 17 };
        break;
      case 'singularity': {
        const R = 9 + lv * 1.4;
        G.core = { x: 0, y: 0, r: R }; G.tipY = -R - 12; G.bars = [B(0, -R - 10, -R, 10)]; G.dish = { x: 0, y: 0, rx: R, ry: R };
        G.body = { x0: -5, x1: 5, y0: -R - 10, y1: -R };
        break;
      }
      case 'antimatter': {
        const len = 24 + lv * 3;
        G.bars = [B(0, -len, -2, 9)]; G.tipY = -len; G.core = { x: 0, y: 3, r: 7 }; G.body = { x0: -10, x1: 10, y0: -6, y1: 12 };
        break;
      }
      case 'blood':
        G.bars = [B(0, -22 - lv * 2, -6, 5)]; G.tipY = -22 - lv * 2; G.core = { x: 0, y: 1, r: 8 + lv }; G.body = { x0: -11, x1: 11, y0: -9, y1: 11 };
        break;
    }
    return G;
  }
  function regions(G) {
    const r = G.bars.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y0, y1: b.y1 }));
    r.push(G.body);
    if (G.dish) r.push({ x0: G.dish.x - G.dish.rx * 0.8, x1: G.dish.x + G.dish.rx * 0.8, y0: G.dish.y - G.dish.ry * 1.4, y1: G.dish.y + G.dish.ry * 1.4 });
    return r;
  }

  /* ----------------------------------------------------------- themes */
  const TH = {};
  TH.stripes = (g, s, lv, k, G) => {
    onBody(g, () => {
      g.fillStyle = A(s.c2, 0.95);
      for (const b of G.bars) {
        g.fillRect(b.x - b.w * 0.3, b.y0 + 2, 0.9, b.y1 - b.y0 - 4);
        g.fillRect(b.x + b.w * 0.3 - 0.9, b.y0 + 2, 0.9, b.y1 - b.y0 - 4);
        g.fillRect(b.x - b.w / 2, b.y0 + 5, b.w, 2);
        g.fillRect(b.x - b.w / 2, b.y0 + 12, b.w, 1);
      }
      const bd = G.body, my = (bd.y0 + bd.y1) / 2;
      g.fillRect(bd.x0, my - 1, bd.x1 - bd.x0, 2);
      g.fillStyle = 'rgba(10,20,40,0.55)'; g.fillRect(bd.x0, my + 1, bd.x1 - bd.x0, 0.8);
      g.fillStyle = A(s.c1, 0.9); g.fillRect(-1.2, bd.y0 + 1, 2.4, 2);
    });
    glow(g, G.core.x, G.core.y, 7, s.c1, 0.7);
  };
  TH.heatfins = (g, s, lv, k, G) => {
    behind(g, () => {
      for (const b of G.bars) for (let i = 0; i < 4; i++) {
        const y = b.y0 + 8 + i * 6;
        for (const sx of [-1, 1]) {
          const x = b.x + sx * b.w / 2;
          poly(g, [[x, y], [x + sx * (4.8 - i * 0.5), y + 3.2], [x, y + 5.2]], 'rgb(46,28,12)', A(s.c1, 0.95), 0.9);
        }
      }
    });
    onBody(g, () => {
      for (const b of G.bars) {
        const gr = g.createLinearGradient(0, b.y0, 0, b.y1);
        gr.addColorStop(0, A(s.c2, 0.9)); gr.addColorStop(0.5, A(s.c1, 0.55)); gr.addColorStop(1, A(s.c1, 0));
        g.fillStyle = gr; g.fillRect(b.x - 1, b.y0, 2, b.y1 - b.y0);
        g.fillStyle = A(s.c1, 0.9); g.fillRect(b.x - b.w / 2, b.y0 + 6, b.w, 1.2);
      }
    });
    for (const b of G.bars) glow(g, b.x, b.y0, 7, s.c1, 0.85);
  };
  TH.prism = (g, s, lv, k, G) => {
    onBody(g, () => {
      g.lineWidth = 0.6;
      for (const b of G.bars) for (const sx of [-1, 1]) {
        const gr = g.createLinearGradient(0, b.y0, 0, b.y1);
        gr.addColorStop(0, A(s.c2, 0.95)); gr.addColorStop(1, A(s.c1, 0.5));
        g.strokeStyle = gr; g.beginPath(); g.moveTo(b.x + sx * b.w * 0.42, b.y0 + 1); g.lineTo(b.x + sx * b.w * 0.42, b.y1 - 2); g.stroke();
      }
    });
    for (const b of G.bars) for (const sx of [-1, 1]) {
      const x = b.x + sx * (b.w / 2 + 4.6), y = b.y0 + 5 + (sx > 0 ? 3 : 0);
      glow(g, x, y, 5, sx > 0 ? s.c1 : s.c2, 0.5);
      diamond(g, x, y, 1.9, 4.2, s.c1, s.c2);
      diamond(g, b.x + sx * (b.w / 2 + 2.6), y + 9, 1.1, 2.4, s.c2, s.c1);
    }
    glow(g, G.core.x, G.core.y, 8, s.c1, 0.8);
  };
  TH.hazard = (g, s, lv, k, G) => {
    onBody(g, () => {
      for (const b of G.bars) {
        const bands = k === 'antimatter' ? [b.y0 + 4, b.y0 + 15, b.y0 + 26] : [b.y0 + 4, b.y0 + 16];
        for (const y0 of bands) {
          if (y0 + 5 > b.y1) continue;
          g.fillStyle = A(s.c2, 0.95); g.fillRect(b.x - b.w / 2, y0, b.w, 5);
          g.fillStyle = A(s.c1, 1);
          for (let x = b.x - b.w / 2 - 6; x < b.x + b.w / 2 + 2; x += 4.4) poly(g, [[x, y0 + 5], [x + 2.2, y0 + 5], [x + 5.4, y0], [x + 3.2, y0]], A(s.c1, 1));
        }
      }
      const bd = G.body, y = bd.y1 - 4.2;
      g.fillStyle = A(s.c2, 0.95); g.fillRect(bd.x0, y, bd.x1 - bd.x0, 3);
      for (let x = bd.x0 - 3; x < bd.x1; x += 4.4) poly(g, [[x, y + 3], [x + 2.2, y + 3], [x + 4.6, y], [x + 2.4, y]], A(s.c1, 1));
    });
    if (k === 'antimatter') { glow(g, G.core.x, G.core.y, 9, s.c1, 0.7); glow(g, 0, G.tipY, 6, s.c1, 0.7); }
  };
  TH.warheads = (g, s, lv, k, G) => {
    for (const b of G.bars) {
      const y = b.y0;
      poly(g, [[b.x - b.w * 0.44, y + 1.5], [b.x, y - 8.5], [b.x + b.w * 0.44, y + 1.5]], A(s.c1, 1), 'rgb(50,10,6)', 0.7);
      g.strokeStyle = A('255,255,255', 0.6); g.lineWidth = 0.6; path(g, [[b.x - 0.8, y - 1], [b.x - 0.2, y - 6]]); g.stroke();
      onBody(g, () => {
        g.fillStyle = A(s.c2, 0.92); g.fillRect(b.x - b.w / 2, y + 7, b.w, 1.3);
        g.fillStyle = A(s.c2, 0.8); g.fillRect(b.x - b.w * 0.3, y + 13, b.w * 0.6, 1); g.fillRect(b.x - b.w * 0.3, y + 15.4, b.w * 0.4, 1);
      });
    }
    onBody(g, () => {
      const bd = G.body, my = (bd.y0 + bd.y1) / 2;
      g.fillStyle = A(s.c2, 0.85); g.fillRect(-5, my - 1.4, 10, 2.8);
      g.fillStyle = 'rgba(30,40,20,0.9)'; g.fillRect(-4, my - 0.5, 2, 1); g.fillRect(-1, my - 0.5, 3, 1); g.fillRect(3, my - 0.5, 1, 1);
    });
  };
  function cracks(g, s, lv, k, G, n, thick) {
    const R = rng(s.id + lv), regs = regions(G);
    onBody(g, () => {
      for (let i = 0; i < n; i++) {
        const rg = regs[Math.floor(R() * regs.length)];
        let x = rg.x0 + R() * (rg.x1 - rg.x0), y = rg.y0 + R() * (rg.y1 - rg.y0);
        const pts = [[x, y]];
        let a = R() * TAU;
        for (let j = 0; j < 4; j++) { a += (R() - 0.5) * 1.8; x += Math.cos(a) * (2 + R() * 3.2); y += Math.sin(a) * (2 + R() * 3.2); pts.push([x, y]); }
        g.lineJoin = 'round';
        path(g, pts); g.strokeStyle = A(s.c1, 0.55); g.lineWidth = thick * 2.4; g.stroke();
        g.strokeStyle = A(s.c1, 1); g.lineWidth = thick * 1.2; g.stroke();
        g.strokeStyle = A(s.c2, 0.9); g.lineWidth = thick * 0.45; g.stroke();
      }
    });
  }
  TH.lava = (g, s, lv, k, G) => {
    cracks(g, s, lv, k, G, 5 + lv * 2, 0.9);
    for (const b of G.bars) {
      flame(g, b.x, b.y0 + 1, 8 + lv, 2.6, s.c1, s.c2);
      glow(g, b.x, b.y0 + 1, 5, s.c1, 0.8);
    }
  };
  TH.cracks = (g, s, lv, k, G) => {
    cracks(g, s, lv, k, G, 6 + lv * 2, k === 'antimatter' ? 0.8 : 0.9);
    if (k === 'ice') {
      // snowflake emblem on the yoke
      const bd = G.body, y = bd.y1 - 3;
      g.strokeStyle = A('255,255,255', 0.9); g.lineWidth = 0.7;
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; path(g, [[Math.cos(a) * 3.2, y + Math.sin(a) * 3.2], [-Math.cos(a) * 3.2, y - Math.sin(a) * 3.2]]); g.stroke(); }
      glow(g, 0, -10, 9, s.c1, 0.65);
    }
    if (k === 'antimatter') { glow(g, G.core.x, G.core.y, 9, s.c1, 0.8); glow(g, 0, G.tipY, 6, s.c1, 0.8); }
    if (k === 'nebula') {
      for (const sx of [-1, 1]) { diamond(g, sx * 11.5, -12, 1.6, 4.2, s.c1, s.c2); diamond(g, sx * 9.5, -26, 1.1, 3, s.c2, s.c1); glow(g, sx * 11.5, -12, 5, s.c1, 0.5); }
      glow(g, 0, -38, 9, s.c1, 0.8);
    }
  };
  TH.frost = (g, s, lv, k, G) => {
    const d = G.dish, R = rng(s.id + lv);
    behind(g, () => {
      for (let i = 0; i < 11; i++) {
        const a = i * TAU / 11 + 0.2, len = 4 + R() * 5.5;
        const px = d.x + Math.cos(a) * d.rx, py = d.y + Math.sin(a) * d.ry * 1.1;
        const ox = Math.cos(a), oy = Math.sin(a) * 0.9;
        const gr = g.createLinearGradient(px, py, px + ox * len, py + oy * len);
        gr.addColorStop(0, A(s.c1, 1)); gr.addColorStop(1, A(s.c2, 1));
        poly(g, [[px - oy * 1.9, py + ox * 1.9], [px + ox * len, py + oy * len], [px + oy * 1.9, py - ox * 1.9]], gr, A('255,255,255', 0.7), 0.5);
      }
    });
    onBody(g, () => {
      g.fillStyle = A('255,255,255', 0.75);
      for (let i = 0; i < 14; i++) g.fillRect(d.x + (R() - 0.5) * d.rx * 1.7, d.y + (R() - 0.5) * d.ry * 1.9, 0.9, 0.9);
      g.strokeStyle = A(s.c2, 0.8); g.lineWidth = 0.9;
      g.beginPath(); g.ellipse(d.x, d.y, d.rx - 0.8, d.ry - 0.8, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    });
    glow(g, d.x, d.y, 10, s.c1, 0.6);
  };
  TH.camo = (g, s, lv, k, G) => {
    const R = rng(s.id + lv), regs = regions(G);
    onBody(g, () => {
      for (let i = 0; i < 14; i++) {
        const rg = regs[Math.floor(R() * regs.length)];
        const x = rg.x0 + R() * (rg.x1 - rg.x0), y = rg.y0 + R() * (rg.y1 - rg.y0);
        g.fillStyle = i % 3 ? 'rgba(120,140,160,0.55)' : 'rgba(255,255,255,0.5)';
        g.beginPath(); g.ellipse(x, y, 2 + R() * 3.2, 1.4 + R() * 2.2, R() * 3, 0, TAU); g.fill();
      }
      const bd = G.body;
      g.fillStyle = A(s.c2, 0.95); g.fillRect(bd.x0 + 1.5, bd.y0 + 3.5, 6, 3);
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(bd.x0 + 3.9, bd.y0 + 4, 1.2, 2); g.fillRect(bd.x0 + 3.5, bd.y0 + 4.6, 2, 0.8);
      g.fillStyle = A(s.c2, 0.9); g.fillRect(-2.2, bd.y1 - 3, 4.4, 1.6);
    });
    glow(g, G.core.x, G.core.y, 8, s.c1, 0.55);
  };
  TH.coil = (g, s, lv, k, G) => {
    onBody(g, () => {
      for (const b of G.bars) {
        const y0 = k === 'railgun' ? b.y0 + 6 : b.y0 + 2, y1 = k === 'railgun' ? b.y1 - 8 : b.y1 - 2;
        const step = k === 'railgun' ? 3.4 : 2.5;
        for (let y = y0; y < y1; y += step) {
          g.strokeStyle = A(s.c1, 1); g.lineWidth = k === 'railgun' ? 1.3 : 1.5;
          path(g, [[b.x - b.w / 2, y + 1], [b.x + b.w / 2, y - 1]]); g.stroke();
          g.strokeStyle = A(s.c2, 0.75); g.lineWidth = 0.5;
          path(g, [[b.x - b.w / 2, y + 0.2], [b.x + b.w / 2, y - 1.6]]); g.stroke();
        }
      }
    });
    if (k === 'railgun') {
      for (const y of [G.tipY + 12, G.tipY + 22, G.tipY + 32]) { g.fillStyle = 'rgb(220,214,200)'; g.fillRect(-3.4, y, 6.8, 2.2); g.fillStyle = A(s.c1, 1); g.fillRect(-3.4, y + 0.8, 6.8, 0.8); }
      glow(g, 0, G.tipY, 6, s.c1, 0.75);
    } else {
      const c = G.core;
      g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(0, -16.5, 10.5, 2.6, 0, 0, TAU); g.stroke();
      g.strokeStyle = A(s.c2, 0.85); g.lineWidth = 0.55;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(0, c.y, c.r * (0.45 + Math.abs(i) * 0.45), c.r + 0.5, 0, 0, TAU); g.stroke(); }
      g.beginPath(); g.moveTo(-c.r - 0.5, c.y); g.lineTo(c.r + 0.5, c.y); g.stroke();
    }
  };
  TH.lightning = (g, s, lv, k, G) => {
    const R = rng(s.id + lv);
    if (G.bars.length >= 2 && k === 'railgun') {
      const b0 = G.bars[0], b1 = G.bars[1];
      for (let y = G.tipY + 6; y < 4; y += 8) {
        const pts = [[b0.x + 1, y]];
        for (let i = 1; i < 4; i++) pts.push([b0.x + (b1.x - b0.x) * i / 4, y + (i % 2 ? -2.2 : 2.2) * (0.6 + R())]);
        pts.push([b1.x - 1, y]);
        neon(g, pts, s.c1, 0.8, 0.9);
      }
      glow(g, 0, G.tipY, 7, s.c1, 0.8);
    } else {
      const c = G.core;
      for (let i = 0; i < 6; i++) {
        let a = i * TAU / 6 + R() * 0.5, x = c.x + Math.cos(a) * c.r, y = c.y + Math.sin(a) * c.r;
        const pts = [[x, y]];
        for (let j = 0; j < 3; j++) { a += (R() - 0.5) * 1.3; x += Math.cos(a) * (3 + R() * 2.5); y += Math.sin(a) * (3 + R() * 2.5); pts.push([x, y]); }
        neon(g, pts, s.c1, 0.8, 0.95);
      }
      add(g, () => { g.strokeStyle = A(s.c1, 0.6); g.lineWidth = 0.8; g.beginPath(); g.arc(c.x, c.y, c.r + 2.2, 0, TAU); g.stroke(); });
      glow(g, c.x, c.y, c.r + 4, s.c1, 0.75);
    }
  };
  TH.rays = (g, s, lv, k, G) => {
    if (G.dish && k === 'pulse') {
      const d = G.dish;
      behind(g, () => {
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16, len = d.rx + (i % 2 ? 6 : 10), w = 0.17;
          const gr = g.createRadialGradient(d.x, d.y, d.rx * 0.8, d.x, d.y, len);
          gr.addColorStop(0, A(s.c2, 1)); gr.addColorStop(1, A(s.c1, 0.35));
          poly(g, [[d.x + Math.cos(a - w) * d.rx * 0.85, d.y + Math.sin(a - w) * d.rx * 0.85], [d.x + Math.cos(a) * len, d.y + Math.sin(a) * len], [d.x + Math.cos(a + w) * d.rx * 0.85, d.y + Math.sin(a + w) * d.rx * 0.85]], gr);
        }
      });
      onBody(g, () => { g.strokeStyle = A(s.c2, 0.9); g.lineWidth = 1; g.beginPath(); g.arc(d.x, d.y, d.rx - 1, 0, TAU); g.stroke(); });
      glow(g, d.x, d.y, d.rx * 0.9, s.c1, 0.6);
    } else {
      // railgun: red-hot rails and a star at the muzzle
      onBody(g, () => {
        for (const b of G.bars) {
          const gr = g.createLinearGradient(0, b.y0, 0, b.y1);
          gr.addColorStop(0, A(s.c2, 1)); gr.addColorStop(0.35, A(s.c1, 0.95)); gr.addColorStop(0.75, A(s.c1, 0.2)); gr.addColorStop(1, A(s.c1, 0));
          g.fillStyle = gr; g.fillRect(b.x - b.w / 2, b.y0, b.w, b.y1 - b.y0);
        }
      });
      add(g, () => {
        g.strokeStyle = A(s.c2, 0.9); g.lineWidth = 0.8;
        for (const [dx, dy] of [[0, 1], [1, 0], [0.7, 0.7], [0.7, -0.7]]) path(g, [[-dx * 8, G.tipY - dy * 8], [dx * 8, G.tipY + dy * 8]]), g.stroke();
      });
      for (const b of G.bars) glow(g, b.x, b.y0 + 3, 6, s.c1, 0.7);
      glow(g, 0, G.tipY, 8, s.c1, 0.9);
    }
  };
  TH.rings = (g, s, lv, k, G) => {
    if (k === 'singularity') {
      const c = G.core, rr = c.r + 6;
      g.save(); g.rotate(-0.4);
      add(g, () => {
        g.beginPath(); g.ellipse(0, 0, rr, rr * 0.34, 0, 0, TAU);
        g.strokeStyle = A(s.c1, 0.45); g.lineWidth = 5; g.stroke();
        g.strokeStyle = A(s.c1, 1); g.lineWidth = 2.4; g.stroke();
        g.strokeStyle = A(s.c2, 0.95); g.lineWidth = 0.9; g.stroke();
        g.beginPath(); g.ellipse(0, 0, rr + 4, (rr + 4) * 0.34, 0, 0, TAU);
        g.strokeStyle = A(s.c1, 0.5); g.lineWidth = 0.8; g.stroke();
      });
      g.restore();
    } else {
      const d = G.dish;
      onBody(g, () => {
        g.lineWidth = 0.9;
        [0.3, 0.55, 0.8].forEach((f, i) => { g.strokeStyle = A(i === 1 ? s.c2 : s.c1, 0.95); g.beginPath(); g.arc(d.x, d.y, d.rx * f, 0, TAU); g.stroke(); });
        g.strokeStyle = A(s.c2, 0.5); path(g, [[d.x - d.rx, d.y], [d.x + d.rx, d.y]]); g.stroke(); path(g, [[d.x, d.y - d.rx], [d.x, d.y + d.rx]]); g.stroke();
        g.fillStyle = A(s.c1, 0.28); g.beginPath(); g.moveTo(d.x, d.y); g.arc(d.x, d.y, d.rx * 0.9, -1.2, -0.45); g.closePath(); g.fill();
      });
      glow(g, d.x, d.y, d.rx * 0.8, s.c1, 0.55);
    }
  };
  TH.trefoil = (g, s, lv, k, G) => {
    const d = G.dish, r1 = d.rx * 0.66, r0 = d.rx * 0.2;
    onBody(g, () => {
      g.fillStyle = A(s.c2, 0.92);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + i * TAU / 3;
        g.beginPath(); g.arc(d.x, d.y, r1, a - Math.PI / 6, a + Math.PI / 6); g.arc(d.x, d.y, r0, a + Math.PI / 6, a - Math.PI / 6, true); g.closePath(); g.fill();
      }
      g.beginPath(); g.arc(d.x, d.y, d.rx * 0.12, 0, TAU); g.fill();
      g.strokeStyle = A(s.c2, 0.75); g.lineWidth = 1.1; g.beginPath(); g.arc(d.x, d.y, d.rx * 0.78, 0, TAU); g.stroke();
    });
    glow(g, d.x, d.y, d.rx * 0.95, s.c1, 0.4);
  };
  TH.gold = (g, s, lv, k, G) => {
    if (k === 'nebula') {
      onBody(g, () => {
        g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.6;
        for (const y of [-8, -16, -24]) { g.beginPath(); g.ellipse(0, y, 8, 2.4, 0, 0, TAU); g.stroke(); }
        g.lineWidth = 0.7; g.strokeStyle = A(s.c2, 0.85);
        for (const sx of [-1, 1]) { path(g, [[sx * 5.6, 4], [sx * 5.6, -32]]); g.stroke(); }
      });
      g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 12, 8.4, 0, TAU); g.stroke();
      add(g, () => { g.strokeStyle = A(s.c2, 0.95); g.lineWidth = 1.5; g.beginPath(); g.arc(0, -38, 8, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); });
      glow(g, 0, -38, 13, s.c1, 0.8);
    } else {
      onBody(g, () => {
        g.strokeStyle = A(s.c1, 0.95); g.lineWidth = 0.9; g.lineCap = 'round';
        for (const sx of [-1, 1]) {
          g.beginPath(); g.moveTo(sx * 9.5, 8); g.bezierCurveTo(sx * 4, 8, sx * 8, -1, sx * 3, -3); g.stroke();
          g.beginPath(); g.moveTo(sx * 9.5, -6); g.bezierCurveTo(sx * 7, -3, sx * 9, 4, sx * 5, 6); g.stroke();
        }
        const b = G.bars[0];
        g.fillStyle = A(s.c1, 1); g.fillRect(b.x - b.w / 2, b.y1 - 5, b.w, 1.4);
        g.fillStyle = A(s.c2, 0.8); g.fillRect(b.x - b.w / 2, b.y0 + 4, b.w, 0.9);
      });
      const b = G.bars[0], y = b.y0;
      for (const sx of [-1, 1]) poly(g, [[sx * 3.4, y + 1.5], [sx * 2.6, y + 9.5], [sx * 1.1, y + 1.5]], 'rgb(255,250,235)', 'rgb(90,40,40)', 0.6);
      glow(g, 0, G.core.y, G.core.r + 4, s.c1, 0.5);
    }
  };
  TH.blades = (g, s, lv, k, G) => {
    behind(g, () => {
      for (const sx of [-1, 1]) {
        const gr = g.createLinearGradient(sx * 7, 0, sx * 17, -20);
        gr.addColorStop(0, 'rgb(16,30,56)'); gr.addColorStop(1, A(s.c1, 1));
        poly(g, [[sx * 7, 8], [sx * 15, -4], [sx * 16.5, -18], [sx * 12, -28], [sx * 7.5, -33]], gr, A(s.c2, 0.9), 0.9);
        g.strokeStyle = A(s.c1, 0.9); g.lineWidth = 0.6; path(g, [[sx * 8, 2], [sx * 13, -8], [sx * 14, -20]]); g.stroke();
      }
    });
    onBody(g, () => {
      g.fillStyle = A(s.c2, 0.85);
      for (const y of [-6, -18, -28]) g.fillRect(-5, y, 10, 0.9);
    });
    glow(g, 0, -38, 10, s.c1, 0.85);
    glow(g, 0, 12, 8, s.c1, 0.5);
  };
  TH.wings = (g, s, lv, k, G) => {
    for (const sx of [-1, 1]) {
      g.save(); g.translate(sx * 11, -6); g.rotate(sx * 0.25);
      onBody(g, () => {
        const wing = s.wing;
        if (wing === 'monarch') {
          g.fillStyle = A(s.c1, 1); g.beginPath(); g.ellipse(0, 0, 6.6, 10.4, 0, 0, TAU); g.fill();
          g.strokeStyle = A(s.c2, 1); g.lineWidth = 0.9;
          for (let i = -2; i <= 2; i++) { path(g, [[i * 0.8, 9], [i * 3, -2], [i * 3.4, -9]]); g.stroke(); }
          g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, 0, 6.4, 10.2, 0, 0, TAU); g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.95)';
          for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.52; g.beginPath(); g.arc(Math.cos(a) * 5.2, Math.sin(a) * 8.4, 0.75, 0, TAU); g.fill(); }
        } else if (wing === 'aurora') {
          const gr = g.createLinearGradient(0, -10, 0, 10);
          gr.addColorStop(0, A(s.c1, 1)); gr.addColorStop(0.55, A('120,170,255', 1)); gr.addColorStop(1, A(s.c2, 1));
          g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 6.6, 10.4, 0, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.6;
          for (let i = 0; i < 3; i++) { g.beginPath(); for (let t = -9; t <= 9; t += 1.5) g.lineTo(Math.sin(t * 0.55 + i * 1.7) * 3.4, t); g.stroke(); }
        } else {
          g.fillStyle = 'rgba(22,6,30,0.95)'; g.beginPath(); g.ellipse(0, 0, 6.6, 10.4, 0, 0, TAU); g.fill();
          g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, 6.4, 10.2, 0, 0, TAU); g.stroke();
          g.strokeStyle = A(s.c1, 0.9); g.lineWidth = 1.1; g.beginPath(); g.arc(0, -2, 3.7, 0, TAU); g.stroke();
          g.fillStyle = A(s.c2, 1); g.beginPath(); g.arc(0, -2, 2, 0, TAU); g.fill();
          g.fillStyle = 'rgb(20,4,26)'; g.beginPath(); g.arc(0, -2, 0.9, 0, TAU); g.fill();
          g.fillStyle = A(s.c1, 0.7); g.beginPath(); g.arc(0, 5.8, 1.1, 0, TAU); g.fill();
        }
      });
      g.restore();
    }
    glow(g, 0, -8, 9, s.c1, 0.7);
  };
  TH.jets = (g, s, lv, k, G) => {
    const c = G.core;
    add(g, () => {
      for (const [dir, len] of [[-1, c.r + 26], [1, c.r + 20]]) {
        const gr = g.createLinearGradient(0, 0, 0, dir * len);
        gr.addColorStop(0, A('255,255,255', 1)); gr.addColorStop(0.3, A(s.c1, 0.9)); gr.addColorStop(1, A(s.c1, 0));
        g.fillStyle = gr;
        poly(g, [[-2.1, 0], [0, dir * len], [2.1, 0]], gr);
        g.fillStyle = A(s.c2, 0.9); g.fillRect(-0.45, dir > 0 ? 0 : -len * 0.8, 0.9, len * 0.8);
      }
      g.beginPath(); g.ellipse(0, 0, c.r + 3.5, (c.r + 3.5) * 0.28, 0, 0, TAU); g.strokeStyle = A(s.c1, 0.7); g.lineWidth = 1; g.stroke();
    });
    glow(g, 0, 0, c.r + 5, s.c1, 0.7);
  };
  TH.spiral = (g, s, lv, k, G) => {
    const c = G.core;
    onBody(g, () => {
      g.fillStyle = 'rgba(8,24,30,0.55)'; g.beginPath(); g.arc(0, 0, c.r, 0, TAU); g.fill();
    });
    add(g, () => {
      for (let arm = 0; arm < 3; arm++) {
        g.beginPath();
        for (let r = 1.5; r <= c.r + 1.5; r += 0.7) { const a = arm * TAU / 3 + r * 0.42; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        g.strokeStyle = A(s.c1, 0.5); g.lineWidth = 3; g.stroke();
        g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = A('255,255,255', 0.8); g.lineWidth = 0.5; g.stroke();
      }
    });
    glow(g, 0, 0, c.r * 0.7, s.c2, 0.9);
    glow(g, 0, G.tipY + 2, 6, s.c1, 0.8);
  };
  TH.dualrings = (g, s, lv, k, G) => {
    onBody(g, () => {
      const b = G.bars[0];
      for (let y = b.y0 + 4, i = 0; y < b.y1 - 3; y += 4.4, i++) { g.fillStyle = A(i % 2 ? s.c2 : s.c1, 1); g.fillRect(b.x - b.w / 2, y, b.w, 1.7); }
      const bd = G.body, my = (bd.y0 + bd.y1) / 2;
      g.fillStyle = A(s.c1, 1); g.fillRect(-7.6, my - 0.6, 4, 1.2); g.fillRect(-6.2, my - 2, 1.2, 4);
      g.fillStyle = A(s.c2, 1); g.fillRect(3.6, my - 0.6, 4, 1.2);
    });
    glow(g, G.core.x, G.core.y, 9, s.c1, 0.6);
    glow(g, 0, G.tipY, 6, s.c2, 0.8);
  };
  TH.veins = (g, s, lv, k, G) => {
    const R = rng(s.id + lv), c = G.core;
    onBody(g, () => {
      for (let i = 0; i < 7; i++) {
        let a = R() * TAU, x = c.x, y = c.y;
        const pts = [[x, y]];
        for (let j = 0; j < 4; j++) { a += (R() - 0.5) * 1.2; x += Math.cos(a) * (3 + R() * 3); y += Math.sin(a) * (3 + R() * 3); pts.push([x, y]); }
        g.lineJoin = 'round'; path(g, pts);
        g.strokeStyle = A(s.c1, 0.5); g.lineWidth = 2.4; g.stroke();
        g.strokeStyle = A(s.c1, 1); g.lineWidth = 1; g.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const x = (R() - 0.5) * 18, y = -8 + R() * 18;
        g.fillStyle = A(s.c1, 0.95); g.beginPath(); g.arc(x, y, 1.1 + R() * 1.2, 0, TAU); g.fill();
        g.fillStyle = A(s.c2, 0.9); g.beginPath(); g.arc(x - 0.4, y - 0.4, 0.45, 0, TAU); g.fill();
      }
    });
    behind(g, () => {
      for (const [x, y, r] of [[-11.5, 3, 2.6], [11.8, -1, 2.2], [-10.5, -6, 1.7], [11, 7, 1.9]]) {
        g.fillStyle = 'rgb(46,72,16)'; g.strokeStyle = A(s.c1, 0.95); g.lineWidth = 0.8;
        g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
      }
    });
    glow(g, c.x, c.y, c.r + 3, s.c1, 0.6);
  };
  TH.bone = (g, s, lv, k, G) => {
    onBody(g, () => {
      g.strokeStyle = A(s.c2, 1); g.lineWidth = 1.5; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, -4 + i * 4.2, 10.4 - i * 0.4, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); }
      const b = G.bars[0];
      g.fillStyle = A(s.c2, 0.95);
      for (let y = b.y0 + 2; y < b.y1 - 2; y += 3.2) g.fillRect(b.x - b.w / 2, y, b.w, 1.3);
    });
    const b = G.bars[0];
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) {
      const y = b.y0 + 3 + i * 6;
      poly(g, [[sx * 2.6, y + 4], [sx * 6.4, y - 1], [sx * 4.6, y + 5.4]], A(s.c2, 1), 'rgb(80,50,40)', 0.6);
    }
    onBody(g, () => {
      g.fillStyle = A(s.c2, 1); g.beginPath(); g.arc(0, 1.5, 3.4, 0, TAU); g.fill(); g.fillRect(-2, 3, 4, 2.8);
      g.fillStyle = 'rgb(46,10,10)'; g.beginPath(); g.arc(-1.3, 1.2, 0.9, 0, TAU); g.arc(1.3, 1.2, 0.9, 0, TAU); g.fill();
    });
    glow(g, G.core.x, G.core.y - 3, G.core.r + 3, s.c1, 0.8);
  };
  TH.orbit = (g, s, lv, k, G) => {
    const c = G.core;
    behind(g, () => { for (let i = -1; i <= 1; i++) flame(g, i * 5, c.y - c.r + 2, 14 - Math.abs(i) * 4, 2.8, s.c1, s.c2); });
    add(g, () => { g.strokeStyle = A(s.c2, 0.45); g.lineWidth = 0.7; g.beginPath(); g.ellipse(c.x, c.y, c.r + 7, (c.r + 7) * 0.4, 0.3, 0, TAU); g.stroke(); });
    [-0.6, 2.2, 4.1].forEach((a, i) => {
      const x = c.x + Math.cos(a) * (c.r + 7), y = c.y + Math.sin(a) * (c.r + 7) * 0.5;
      add(g, () => { g.strokeStyle = A(s.c1, 0.4); g.lineWidth = 1.4; g.beginPath(); g.arc(c.x, c.y, c.r + 7, a - 0.6, a); g.stroke(); });
      glow(g, x, y, 4.2, s.c1, 0.9);
    });
    onBody(g, () => { g.strokeStyle = A(s.c2, 0.85); g.lineWidth = 0.6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(c.x, c.y, Math.abs(i) * c.r * 0.5 + 0.8, c.r, 0, 0, TAU); g.stroke(); } });
    glow(g, c.x, c.y, c.r + 3, s.c1, 0.75);
  };

  /* ------------------------------------------------------ base styles */
  const BS = {};
  BS.chevron = (g, s, R) => { for (let i = 0; i < 16; i++) { g.strokeStyle = A(i % 2 ? s.c2 : s.c1, 1); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R - 2.5, i * TAU / 16, (i + 1) * TAU / 16); g.stroke(); } };
  BS.studs = (g, s, R) => { for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; g.fillStyle = A(s.c1, 1); g.beginPath(); g.arc(Math.cos(a) * (R - 1.7), Math.sin(a) * (R - 1.7), 1.25, 0, TAU); g.fill(); g.fillStyle = A(s.c2, 0.9); g.beginPath(); g.arc(Math.cos(a) * (R - 1.9), Math.sin(a) * (R - 1.9) - 0.3, 0.45, 0, TAU); g.fill(); } };
  BS.crystal = (g, s, R) => behind(g, () => { for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.3, l = i % 2 ? 4.5 : 7; const gr = g.createLinearGradient(Math.cos(a) * R, Math.sin(a) * R, Math.cos(a) * (R + l), Math.sin(a) * (R + l)); gr.addColorStop(0, A(s.c1, 1)); gr.addColorStop(1, A(s.c2, 1)); poly(g, [[Math.cos(a - 0.17) * (R - 1), Math.sin(a - 0.17) * (R - 1)], [Math.cos(a) * (R + l), Math.sin(a) * (R + l)], [Math.cos(a + 0.17) * (R - 1), Math.sin(a + 0.17) * (R - 1)]], gr, A('255,255,255', 0.6), 0.4); } });
  BS.glowring = (g, s, R) => add(g, () => { g.strokeStyle = A(s.c1, 0.4); g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, R - 2.4, 0, TAU); g.stroke(); g.strokeStyle = A(s.c1, 1); g.lineWidth = 1.1; g.stroke(); g.strokeStyle = A(s.c2, 0.8); g.lineWidth = 0.4; g.stroke(); });
  BS.rays = (g, s, R) => behind(g, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, l = i % 2 ? 4 : 6.8; poly(g, [[Math.cos(a - 0.1) * (R - 1), Math.sin(a - 0.1) * (R - 1)], [Math.cos(a) * (R + l), Math.sin(a) * (R + l)], [Math.cos(a + 0.1) * (R - 1), Math.sin(a + 0.1) * (R - 1)]], A(i % 2 ? s.c1 : s.c2, 0.95)); } });
  BS.flames = (g, s, R) => { for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.2; flame(g, Math.cos(a) * (R - 0.5), Math.sin(a) * (R - 0.5), 6.5, 1.8, s.c1, s.c2); } };
  BS.gear = (g, s, R) => behind(g, () => { for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.fillStyle = 'rgb(38,36,40)'; g.strokeStyle = A(s.c1, 0.95); g.lineWidth = 0.6; g.fillRect(R - 1, -1.7, 4.6, 3.4); g.strokeRect(R - 1, -1.7, 4.6, 3.4); g.restore(); } });
  BS.dots = (g, s, R) => { g.fillStyle = A(s.c2, 0.95); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.arc(Math.cos(a) * (R - 2.7), Math.sin(a) * (R - 2.7), 0.85, 0, TAU); g.fill(); } g.strokeStyle = A(s.c1, 0.7); g.lineWidth = 0.8; g.beginPath(); g.arc(0, 0, R - 5.6, 0, TAU); g.stroke(); };

  /* ------------------------------------------------------ sprite wrap */
  const SK = SD.Skins;
  function decorate(spr, sk, part, kind, level) {
    const g = spr.c.getContext('2d');
    SK.endBake(g);
    const ss = spr.c.width / spr.size;
    g.save();
    g.setTransform(ss, 0, 0, ss, spr.c.width / 2, spr.c.height / 2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash([]);
    try {
      if (part === 'head') { const fn = TH[sk.th]; if (fn) fn(g, sk, level, kind, geom(kind, level)); }
      else if (part === 'base') { const fn = BS[sk.bs]; if (fn) fn(g, sk, level >= 3 ? 20 : level >= 2 ? 18 : 16.5); }
    } catch (e) { /* art must never break the game */ }
    g.restore();
    return spr;
  }
  const cache = new Map();
  function wrap(name, part) {
    const orig = SD.Sprites[name];
    SD.Sprites[name] = function (kind, a, b) {
      const level = part === 'flash' ? 1 : (a || 1);
      let skin = part === 'flash' ? a : b;
      let sk = SK.item(skin);
      if (sk.id !== 'default' && sk.kind !== kind) { sk = SK.item('default'); skin = 'default'; }
      const key = name + '|' + kind + '|' + level + '|' + sk.id;
      let hit = cache.get(key);
      if (hit) return hit;
      const spr = part === 'flash' ? orig.call(SD.Sprites, kind, sk.id) : orig.call(SD.Sprites, kind, level, sk.id);
      if (sk.id !== 'default' && part !== 'flash') decorate(spr, sk, part, kind, level);
      if (cache.size > 220) cache.delete(cache.keys().next().value);
      cache.set(key, spr);
      return spr;
    };
  }
  if (SD.Sprites && !SD.Sprites._skinWrapped) {
    wrap('turretBase', 'base'); wrap('turretHead', 'head'); wrap('turretFlash', 'flash');
    SD.Sprites._skinWrapped = true;
  }
  SD.SkinArt = { geom, TH, BS, glow, decorate };

  /* --------------------------------------------------- impact particles */
  const PP = SD.Particles && SD.Particles.prototype;
  if (PP && !PP._skin) {
    PP._skin = true;
    const upd = PP.update, drw = PP.draw;
    PP.update = function (dt) {
      upd.call(this, dt);
      const L = this.sk;
      if (L && L.length) {
        for (const p of L) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gy || 0) * dt; p.vx *= 1 - 2.2 * dt; p.vy *= 1 - (p.gy ? 0.6 : 2.2) * dt; p.life -= dt; }
        this.sk = L.filter(p => p.life > 0);
      }
    };
    PP.draw = function (g) {
      drw.call(this, g);
      const L = this.sk;
      if (!L || !L.length) return;
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const p of L) {
        const a = Math.min(1, p.life / p.max * 1.8);
        g.fillStyle = 'rgba(' + p.c + ',' + a + ')'; g.strokeStyle = g.fillStyle;
        if (p.sh === 'dia') { g.beginPath(); g.moveTo(p.x, p.y - p.s); g.lineTo(p.x + p.s * 0.65, p.y); g.lineTo(p.x, p.y + p.s); g.lineTo(p.x - p.s * 0.65, p.y); g.closePath(); g.fill(); }
        else if (p.sh === 'spk') { g.lineWidth = 1.3; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); g.stroke(); }
        else { g.beginPath(); g.arc(p.x, p.y, p.s * 0.6, 0, TAU); g.fill(); }
      }
      g.restore();
    };
    PP.skinBurst = function (x, y, sk, n, dirAng) {
      const st = FXS[sk.fx] || FXS.spark;
      this.sk = this.sk || [];
      if (this.sk.length > 90) return;
      for (let i = 0; i < n; i++) {
        let a = Math.random() * TAU, v = st.v * (0.4 + Math.random() * 0.8);
        if (dirAng != null) a = dirAng + (Math.random() - 0.5) * 1.3;
        let px = x, py = y, vx = Math.cos(a) * v, vy = Math.sin(a) * v - (st.up || 0);
        if (st.inward) { px = x + Math.cos(a) * 14; py = y + Math.sin(a) * 14; vx = -Math.cos(a) * v; vy = -Math.sin(a) * v; }
        this.sk.push({ x: px, y: py, vx, vy, gy: st.gy, life: st.life * (0.7 + Math.random() * 0.5), max: st.life, c: i % 2 ? sk.c2 : sk.c1, s: st.s * (0.7 + Math.random() * 0.7), sh: st.sh });
      }
      if (st.ring) this.ring(x, y, sk.c1, st.ring, 0.3);
    };
  }
  const FXS = {
    ember: { v: 70, up: 30, gy: -50, life: 0.55, s: 2.6, sh: 'circ' },
    frost: { v: 60, gy: 38, life: 0.62, s: 3.4, sh: 'dia', ring: 12 },
    spark: { v: 190, life: 0.2, s: 2, sh: 'spk' },
    prism: { v: 85, life: 0.5, s: 3.6, sh: 'dia', ring: 10 },
    bio: { v: 55, gy: -24, life: 0.75, s: 3.8, sh: 'circ' },
    bloom: { v: 40, life: 0.5, s: 3, sh: 'circ', ring: 22 },
    gold: { v: 85, life: 0.5, s: 3.2, sh: 'dia' },
    void: { v: 70, life: 0.3, s: 3, sh: 'circ', inward: 1, ring: 14 },
    blood: { v: 80, gy: 170, life: 0.6, s: 3.2, sh: 'circ' },
  };

  /* ------------------------------------------------------ ambient aura */
  const auraTex = {};
  SK.aura = function (sk) {
    if (auraTex[sk.id]) return auraTex[sk.id];
    const c = SD.mkCanvas(64, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, A(sk.c1, 0.55)); gr.addColorStop(0.5, A(sk.c1, 0.2)); gr.addColorStop(1, A(sk.c1, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (auraTex[sk.id] = c);
  };
  SK.drawAura = function (g, sk, x, y, T, scale, pass) {
    scale = scale || 1;
    const tex = this.aura(sk);
    if (pass === 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = (sk.tier === 2 ? 0.55 : 0.32) + 0.14 * Math.sin(T * 2.4 + x * 0.05);
      const r = (sk.tier === 2 ? 30 : 25) * scale;
      g.drawImage(tex, x - r, y - r, r * 2, r * 2);
      g.restore();
    } else if (sk.tier === 2) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const a = T * 1.7 + i * TAU / 3 + x * 0.03, r = (21 + 2 * Math.sin(T * 3 + i)) * scale;
        g.fillStyle = A(i === 0 ? sk.c2 : sk.c1, 0.9);
        g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, 1.25 * scale, 0, TAU); g.fill();
      }
      g.restore();
    }
  };

  /* ---------------------------------------------------- defense hooks */
  const ALL = ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse', 'nebula', 'avrill', 'singularity', 'antimatter', 'blood'];
  const P = SD.Defense.prototype;
  P.rebakeTurrets = function () {
    this.spr = this.spr || {};
    this.spr.turret = this.spr.turret || {};
    const p = this.progress || SD.Progress.load();
    const map = {};
    for (const k of ALL) {
      const id = SK.forKind(p, k);
      map[k] = id !== 'default' ? SK.item(id) : null;
      for (let lv = 1; lv <= 3; lv++) {
        this.spr.turret[k + 'Base' + lv] = SD.Sprites.turretBase(k, lv, id);
        this.spr.turret[k + 'Head' + lv] = SD.Sprites.turretHead(k, lv, id);
      }
      this.spr.turret[k + 'Flash'] = SD.Sprites.turretFlash(k, id);
    }
    this._skinMap = map;
    this._bakedSkin = 'per-turret';
  };
  const white = (c) => { const m = String(c).split(','); return m.length === 3 && +m[0] > 225 && +m[1] > 225 && +m[2] > 225; };
  const baseFire = P.fire;
  P.fire = function (t, e) {
    const sk = this._skinMap && this._skinMap[t.kind];
    if (!sk) return baseFire.call(this, t, e);
    const nb = this.beams.length, ns = this.shots.length, na = this.arcs ? this.arcs.length : 0, np = this.pulses ? this.pulses.length : 0, nw = this._wells ? this._wells.length : 0;
    baseFire.call(this, t, e);
    for (let i = nb; i < this.beams.length; i++) { const b = this.beams[i]; if (!white(b.rgb)) b.rgb = sk.c1; }
    for (let i = ns; i < this.shots.length; i++) this.shots[i].rgb = sk.c1;
    if (this.arcs) for (let i = na; i < this.arcs.length; i++) this.arcs[i].rgb = sk.c1;
    if (this.pulses) for (let i = np; i < this.pulses.length; i++) this.pulses[i].rgb = sk.c1;
    if (this._wells) for (let i = nw; i < this._wells.length; i++) this._wells[i].sk = sk.c1;
    if (this.fx && this.fx.skinBurst && !this._noSkinFx) {
      const tip = this.muzzleTip ? this.muzzleTip(t) : 18;
      this.fx.skinBurst(t.x + Math.cos(t.ang) * tip, t.y + Math.sin(t.ang) * tip, sk, 3, t.ang);
    }
  };
  const baseHurt = P.hurt;
  P.hurt = function (e, dmg, kind) {
    const hp0 = e && e.hp;
    baseHurt.call(this, e, dmg, kind);
    const sk = this._skinMap && kind && this._skinMap[kind];
    if (!sk || !e || e.hp === hp0 || !this.fx || !this.fx.skinBurst) return;
    const last = this._skFx || (this._skFx = {});
    if (this.T - (last[kind] || -1) < 0.09) return;
    last[kind] = this.T;
    this.fx.skinBurst(e.x, e.y, sk, e.hp <= 0 ? 6 : 3);
  };
  const baseDrawTurretAt = P.drawTurretAt;
  P.drawTurretAt = function (g, t, scale) {
    const sk = this._skinMap && this._skinMap[t.kind];
    if (!sk || sk.tier < 1) return baseDrawTurretAt.call(this, g, t, scale);
    SK.drawAura(g, sk, t.x, t.y, this.T || 0, scale, 0);
    baseDrawTurretAt.call(this, g, t, scale);
    SK.drawAura(g, sk, t.x, t.y, this.T || 0, scale, 1);
  };
})();
