/* Turret skin sets: bake-time metal/accent remaps of the canvas turret art. */
(() => {
  const LIST = [
    {
      id: 'default',
      name: 'DEFAULT',
      tagline: 'Stock station steel, each turret keeps its own accent glow.',
      unlock: 'Starting loadout',
      banner: '180,200,220',
    },
    {
      id: 'royal',
      name: 'ROYAL GOLD',
      tagline: 'Polished brass armor with amber lamp glow.',
      unlock: 'Clear all 9 story levels on Hard.',
      banner: '232,196,96',
      metalH: 42, metalS: 0.58, metalContrast: 1.12, metalLift: 0.03, metalLmul: 1.02,
      accentH: 44, accentSat: 1.05, accentLift: 0.04,
    },
    {
      id: 'avrill',
      name: 'DARK AVRILL',
      tagline: 'Matte black hull with magenta cores, same family as the dark Nebula skin.',
      unlock: 'Defeat Dark Avrill in LAST STAND.',
      banner: '255,70,200',
      metalH: 325, metalS: 0.22, metalContrast: 0.92, metalLift: -0.10, metalLmul: 0.55,
      accentH: 320, accentSat: 1.12, accentLift: 0.06,
    },
    {
      id: 'carbon',
      name: 'STEALTH CARBON',
      tagline: 'Matte graphite plates, flattened contrast, dim cool-grey lamps.',
      unlock: 'Clear a story level on Medium or Hard without losing hull.',
      banner: '150,170,190',
      metalH: 220, metalS: 0.07, metalContrast: 0.72, metalLift: -0.08, metalLmul: 0.68,
      accentH: 200, accentSat: 0.38, accentLmul: 0.72, accentLift: -0.04,
    },
    {
      id: 'scrap',
      name: 'SCRAPYARD',
      tagline: "Joe's workshop: rusted bronze plates, oil-dark recesses, cyan tool-light accents.",
      unlock: 'Complete a Daily Challenge.',
      banner: '210,140,70',
      metalH: 28, metalS: 0.48, metalContrast: 1.05, metalLift: -0.05, metalLmul: 0.88,
      accentH: 192, accentSat: 0.95, accentLift: 0.02,
      dirt: true,
    },
    {
      id: 'crystal',
      name: 'CRYSTAL PLASMA',
      tagline: 'Ice-chrome plating with pale cyan plasma cores.',
      unlock: 'Complete 5 Daily Challenges, or 3-star all 9 story levels on Medium.',
      banner: '140,230,255',
      metalH: 198, metalS: 0.32, metalContrast: 1.16, metalLift: 0.08, metalLmul: 1.06,
      accentH: 188, accentSat: 1.08, accentLift: 0.07,
    },
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function parseColor(c) {
    if (typeof c !== 'string') return null;
    const s = c.trim();
    let m;
    if ((m = /^#([0-9a-f]{3})$/i.exec(s))) {
      const n = m[1];
      return [parseInt(n[0] + n[0], 16), parseInt(n[1] + n[1], 16), parseInt(n[2] + n[2], 16), 1];
    }
    if ((m = /^#([0-9a-f]{6})$/i.exec(s))) {
      const n = m[1];
      return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), 1];
    }
    if ((m = /^#([0-9a-f]{8})$/i.exec(s))) {
      const n = m[1];
      return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), parseInt(n.slice(6, 8), 16) / 255];
    }
    if ((m = /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/i.exec(s))) {
      return [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]];
    }
    if ((m = /^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/.exec(s))) return [+m[1], +m[2], +m[3], 1];
    return null;
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    const d = max - min;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        default: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function formatRgba(r, g, b, a) {
    if (a >= 0.999) return `rgb(${r},${g},${b})`;
    return `rgba(${r},${g},${b},${a})`;
  }
  function remapColor(value, skin) {
    if (!skin || skin.id === 'default') return value;
    const p = parseColor(value);
    if (!p) return value;
    let [r, g, b, a] = p;
    const [h, s, l] = rgbToHsl(r, g, b);
    if (s < 0.16 && l > 0.88) return value;
    if (l < 0.07) {
      const [nr, ng, nb] = hslToRgb(skin.metalH, (skin.metalS || 0) * 0.35, l * 0.9 + 0.01);
      return formatRgba(nr, ng, nb, a);
    }
    if (s < 0.32) {
      const ns = (skin.metalS || 0) * (0.35 + s * 1.5);
      let nl = (l - 0.5) * (skin.metalContrast ?? 1) + 0.5 + (skin.metalLift || 0);
      nl = clamp(nl * (skin.metalLmul ?? 1), 0, 1);
      const [nr, ng, nb] = hslToRgb(skin.metalH, ns, nl);
      return formatRgba(nr, ng, nb, a);
    }
    const ns = Math.min(1, s * (skin.accentSat ?? 1));
    let nl = l * (skin.accentLmul ?? 1) + (skin.accentLift || 0);
    nl = clamp(nl, 0, 1);
    const [nr, ng, nb] = hslToRgb(skin.accentH, ns, nl);
    return formatRgba(nr, ng, nb, a);
  }
  function hash32(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hardSweep(p) {
    const arr = (p && p.diffStars && p.diffStars.hard) || [];
    const n = (SD.CONFIG && SD.CONFIG.levels && SD.CONFIG.levels.length) || 9;
    for (let i = 0; i < n; i++) if (!((arr[i] | 0) > 0)) return false;
    return n > 0;
  }
  function mediumThree(p) {
    const arr = (p && p.diffStars && p.diffStars.medium) || [];
    const n = (SD.CONFIG && SD.CONFIG.levels && SD.CONFIG.levels.length) || 9;
    for (let i = 0; i < n; i++) if ((arr[i] | 0) < 3) return false;
    return n > 0;
  }

  SD.Skins = {
    list: LIST,
    item(id) {
      const s = String(id || '').toLowerCase();
      if (s === 'dark') return LIST.find(it => it.id === 'avrill');
      return LIST.find(it => it.id === s) || LIST[0];
    },
    id(v) {
      const s = String(v || '').toLowerCase();
      if (s === 'dark') return 'avrill';
      return LIST.some(it => it.id === s) ? s : 'default';
    },
    empty() { return { current: 'default', unlocked: { default: 1 } }; },
    migrate(raw, p) {
      const s = this.empty();
      if (raw && typeof raw === 'object') {
        if (raw.unlocked && typeof raw.unlocked === 'object') {
          Object.keys(raw.unlocked).forEach(id => { if (raw.unlocked[id]) s.unlocked[this.id(id)] = 1; });
        }
        s.current = this.id(raw.current);
      } else if (p && p.turretSkin) {
        s.current = this.id(p.turretSkin);
      } else if (p && p.nebulaSkin && p.nebulaSkinOn) {
        s.current = 'avrill';
      }
      s.unlocked.default = 1;
      return s;
    },
    earned(p, id) {
      if (id === 'default') return true;
      if (id === 'royal') return hardSweep(p);
      if (id === 'avrill') return !!(p && (p.avrillKilled || p.nebulaSkin || p.avrillMedal));
      if (id === 'carbon') return !!(p && p.skins && p.skins.unlocked && p.skins.unlocked.carbon);
      if (id === 'scrap') return !!(p && p.daily && (p.daily.lastClear || (p.daily.stars | 0) > 0));
      if (id === 'crystal') return ((p && p.daily && p.daily.stars) | 0) >= 5 || mediumThree(p);
      return false;
    },
    isUnlocked(p, id) {
      const sid = this.id(id);
      if (sid === 'default') return true;
      return !!(p && p.skins && p.skins.unlocked && p.skins.unlocked[sid]) || this.earned(p, sid);
    },
    current(p) {
      const id = this.id(p && p.skins && p.skins.current);
      return this.isUnlocked(p, id) ? id : 'default';
    },
    conf(pOrId) {
      const id = (pOrId && typeof pOrId === 'object') ? this.current(pOrId) : this.id(pOrId);
      return this.item(id);
    },
    /* Backfill unlocks from existing save fields. Returns newly unlocked ids. */
    sync(p, extra) {
      if (!p) return [];
      if (!p.skins) p.skins = this.empty();
      if (!p.skins.unlocked) p.skins.unlocked = { default: 1 };
      p.skins.unlocked.default = 1;
      extra = extra || {};
      if (extra.carbon) p.skins.unlocked.carbon = 1;
      const got = [];
      for (const it of LIST) {
        if (p.skins.unlocked[it.id]) continue;
        if (this.earned(p, it.id) || (it.id === 'carbon' && extra.carbon)) {
          p.skins.unlocked[it.id] = 1;
          got.push(it.id);
        }
      }
      if (p.skins.current && !this.isUnlocked(p, p.skins.current)) p.skins.current = 'default';
      return got;
    },
    select(p, id) {
      const sid = this.id(id);
      if (!this.isUnlocked(p, sid)) return p;
      if (!p.skins) p.skins = this.empty();
      p.skins.current = sid;
      if (sid === 'avrill') { p.nebulaSkinOn = 1; if (p.nebulaSkin) p.nebulaSkinOn = 1; }
      else if (sid === 'default') p.nebulaSkinOn = 0;
      if (SD.Progress && SD.Progress.save) SD.Progress.save(p);
      return p;
    },
    /* Remap a 'r,g,b' shot/muzzle color to the active skin accent. */
    shotRgb(p, kind, base) {
      const skin = this.conf(p);
      if (!skin || skin.id === 'default') return base;
      const src = (base && String(base).indexOf(',') >= 0) ? base : (skin.banner || base);
      const out = remapColor(src, skin);
      const parsed = parseColor(out);
      if (!parsed) return base;
      return parsed[0] + ',' + parsed[1] + ',' + parsed[2];
    },
    /* Wrap a canvas context so fill/stroke/shadow/gradients remap while a turret is baked. */
    beginBake(g, skinId) {
      const skin = this.item(skinId);
      if (!skin || skin.id === 'default' || !g) return;
      const proto = CanvasRenderingContext2D.prototype;
      const remap = (v) => (typeof v === 'string' ? remapColor(v, skin) : v);
      function wrapStyle(prop) {
        const desc = Object.getOwnPropertyDescriptor(proto, prop);
        if (!desc || !desc.get || !desc.set) return;
        Object.defineProperty(g, prop, {
          configurable: true,
          get() { return desc.get.call(this); },
          set(v) { desc.set.call(this, remap(v)); },
        });
      }
      wrapStyle('fillStyle');
      wrapStyle('strokeStyle');
      wrapStyle('shadowColor');
      const wrapGrad = (orig) => function (...args) {
        const gr = orig.apply(this, args);
        const add = gr.addColorStop.bind(gr);
        gr.addColorStop = (off, c) => add(off, remap(c));
        return gr;
      };
      g.createLinearGradient = wrapGrad(g.createLinearGradient.bind(g));
      g.createRadialGradient = wrapGrad(g.createRadialGradient.bind(g));
    },
    applyDirt(canvas, seed) {
      if (!canvas) return canvas;
      const w = canvas.width, h = canvas.height;
      const g = canvas.getContext('2d');
      const img = g.getImageData(0, 0, w, h);
      const d = img.data;
      const rnd = mulberry32(typeof seed === 'number' ? seed : hash32(String(seed || 'scrap')));
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue;
        const n = rnd();
        if (n < 0.18) {
          const k = 0.72 + n * 0.4;
          d[i] = Math.min(255, d[i] * k + 18);
          d[i + 1] = Math.max(0, d[i + 1] * (k * 0.82));
          d[i + 2] = Math.max(0, d[i + 2] * (k * 0.55));
        } else if (n > 0.86) {
          const k = 0.78;
          d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
        }
      }
      g.putImageData(img, 0, 0);
      return canvas;
    },
    finishBake(spr, kind, level, skinId) {
      const skin = this.item(skinId);
      if (spr && spr.c && skin && skin.dirt) this.applyDirt(spr.c, skin.id + ':' + kind + ':' + (level || 1));
      return spr;
    },
  };
})();
