/* Turret skins v2 (v0.5.5): 3 skins per turret, each built on that turret's own art.
   Pipeline: palette remap at bake time (below) + per-skin decals/shape extras (skinart.js)
   + shot / impact colors. Equip is per turret: progress.skins.eq[kind] = skin id.
   Unlocks are tier based (common / rare / legendary) and reuse the old milestones. */
(() => {
  const TIERS = [
    { id: 'common', name: 'COMMON', rgb: '150,205,175', unlock: 'Clear 3 story levels, or complete a Daily Challenge.' },
    { id: 'rare', name: 'RARE', rgb: '90,175,255', unlock: 'Clear all 9 story levels, or 5 Daily Challenges, or win a level flawlessly on Medium/Hard.' },
    { id: 'legendary', name: 'LEGENDARY', rgb: '255,196,80', unlock: 'Clear the first 9 story levels on Hard, or defeat Dark Avrill in LAST STAND.' },
  ];
  /* spec: n name, t tagline, m metal [hue, sat, lightMul, lift, contrast], c1 accent+shot, c2 secondary,
     th head decal theme, bs base style, fx impact style, aS accent saturation, aL accent lift */
  const SPEC = {
    laser: [
      { n: 'AEGIS', t: 'Fleet-parade white with orange command stripes.', m: [215, 0.16, 1.05, 0.22, 1.0], c1: '110,235,255', c2: '255,140,40', th: 'stripes', bs: 'chevron', fx: 'spark' },
      { n: 'SOLAR LANCE', t: 'Brass heat-sink fins and a molten amber beam.', m: [32, 0.5, 0.95, 0.0, 1.05], c1: '255,170,50', c2: '255,235,160', th: 'heatfins', bs: 'flames', fx: 'ember' },
      { n: 'VOID PRISM', t: 'Obsidian hull, floating prism shards, a violet-cyan beam.', m: [275, 0.22, 0.6, -0.14, 1.1], c1: '210,110,255', c2: '90,255,230', th: 'prism', bs: 'glowring', fx: 'prism' },
    ],
    missile: [
      { n: 'HAZARD CREW', t: 'Yellow-and-black warning chevrons on every tube.', m: [48, 0.55, 1.0, 0.02, 1.0], c1: '255,215,40', c2: '30,28,24', th: 'hazard', bs: 'chevron', fx: 'spark' },
      { n: 'OD ORDNANCE', t: 'Olive-drab casing, stenciled markings, red warhead tips.', m: [95, 0.28, 0.75, -0.07, 1.0], c1: '255,80,50', c2: '235,235,205', th: 'warheads', bs: 'studs', fx: 'ember' },
      { n: 'HELLFIRE', t: 'Charred plating split by lava, flames licking the tubes.', m: [15, 0.12, 0.45, -0.12, 1.0], c1: '255,110,20', c2: '255,230,120', th: 'lava', bs: 'flames', fx: 'ember' },
    ],
    ice: [
      { n: 'FROSTBITE', t: 'Pale ice plating with crystal spikes growing off the dish.', m: [195, 0.35, 1.1, 0.14, 1.0], c1: '190,240,255', c2: '255,255,255', th: 'frost', bs: 'crystal', fx: 'frost' },
      { n: 'ARCTIC OPS', t: 'White winter camo with an orange recovery panel.', m: [210, 0.1, 1.0, 0.22, 0.9], c1: '120,210,255', c2: '255,150,60', th: 'camo', bs: 'dots', fx: 'frost' },
      { n: 'ABSOLUTE ZERO', t: 'Deep-indigo shell cracked open by white-blue cold light.', m: [235, 0.45, 0.55, -0.15, 1.0], c1: '120,240,255', c2: '255,255,255', th: 'cracks', bs: 'crystal', fx: 'frost' },
    ],
    railgun: [
      { n: 'COPPERHEAD', t: 'Dark gunmetal with copper-wound rails.', m: [215, 0.08, 0.6, -0.1, 1.0], c1: '255,150,70', c2: '255,200,140', th: 'coil', bs: 'gear', fx: 'spark' },
      { n: 'MAGNETAR', t: 'Electric-blue rails arcing across the gap.', m: [225, 0.35, 0.85, -0.04, 1.0], c1: '90,200,255', c2: '255,255,255', th: 'lightning', bs: 'glowring', fx: 'spark' },
      { n: 'SOLAR FLARE', t: 'White-gold frame, rails glowing red-hot at the tip.', m: [45, 0.5, 1.1, 0.18, 1.0], c1: '255,120,40', c2: '255,240,170', th: 'rays', bs: 'rays', fx: 'ember' },
    ],
    tesla: [
      { n: 'STORMCALLER', t: 'Teal storm-cell coils with a crackling halo.', m: [190, 0.3, 1.0, -0.02, 1.0], c1: '110,240,255', c2: '255,255,255', th: 'lightning', bs: 'glowring', fx: 'spark' },
      { n: 'VOLTAIC BRASS', t: 'Victorian brass windings and amber arcs.', m: [28, 0.5, 0.9, -0.02, 1.0], c1: '255,170,80', c2: '255,215,140', th: 'coil', bs: 'gear', fx: 'spark' },
      { n: 'VOLT PHANTOM', t: 'Black lacquer, lime ghost-orbs circling the sphere.', m: [110, 0.15, 0.45, -0.14, 1.0], c1: '150,255,70', c2: '220,255,160', th: 'orbit', bs: 'dots', fx: 'bio' },
    ],
    pulse: [
      { n: 'TOXIC WASTE', t: 'Hazard-yellow shell stamped with the trefoil.', m: [70, 0.35, 1.0, 0.0, 1.0], c1: '200,255,60', c2: '20,30,10', th: 'trefoil', bs: 'chevron', fx: 'bio' },
      { n: 'DEEP SONAR', t: 'Navy dish ringed with sonar contours.', m: [215, 0.45, 0.7, -0.1, 1.0], c1: '70,200,255', c2: '200,245,255', th: 'rings', bs: 'glowring', fx: 'bloom' },
      { n: 'SUPERNOVA', t: 'A star-core dish throwing golden rays.', m: [40, 0.4, 1.1, 0.15, 1.0], c1: '255,215,110', c2: '255,255,230', th: 'rays', bs: 'rays', fx: 'gold' },
    ],
    nebula: [
      { n: 'ECLIPSE', t: 'Black barrel with a gold corona and trim.', m: [40, 0.08, 0.45, -0.18, 1.0], c1: '255,205,80', c2: '255,245,200', th: 'gold', bs: 'studs', fx: 'gold' },
      { n: 'SAPPHIRE DAWN', t: 'Cold blue plating, swept blade fins, a dawn-white beam.', m: [215, 0.35, 0.8, 0.05, 1.0], c1: '100,190,255', c2: '255,255,255', th: 'blades', bs: 'rays', fx: 'prism' },
      { n: 'DARK NEBULA', t: 'Violet rift-cracks and drifting shards. The old dark skin, remade.', m: [300, 0.2, 0.5, -0.16, 1.0], c1: '190,70,255', c2: '255,150,255', th: 'cracks', bs: 'glowring', fx: 'void' },
    ],
    avrill: [
      { n: 'MONARCH', t: 'Orange-and-black butterfly wings with white spots.', m: [25, 0.25, 0.65, -0.05, 1.0], c1: '255,160,40', c2: '20,16,14', th: 'wings', wing: 'monarch', bs: 'dots', fx: 'bloom' },
      { n: 'AURORA', t: 'Mint-to-violet wings that shimmer like the northern lights.', m: [170, 0.3, 1.0, 0.0, 1.0], c1: '110,255,200', c2: '170,130,255', th: 'wings', wing: 'aurora', bs: 'glowring', fx: 'prism' },
      { n: 'DARK AVRILL', t: 'Midnight moth wings with glowing eyespots. The old dark skin, remade.', m: [325, 0.2, 0.5, -0.12, 1.0], c1: '255,90,200', c2: '255,255,255', th: 'wings', wing: 'eye', bs: 'rays', fx: 'void' },
    ],
    singularity: [
      { n: 'EVENT HORIZON', t: 'Charcoal housing, a white-hot accretion ring.', m: [25, 0.2, 0.5, -0.2, 1.0], c1: '255,150,50', c2: '255,230,170', th: 'rings', bs: 'flames', fx: 'void' },
      { n: 'QUASAR', t: 'Blue-white relativistic jets fore and aft.', m: [210, 0.3, 1.0, 0.0, 1.0], c1: '120,200,255', c2: '255,255,255', th: 'jets', bs: 'rays', fx: 'prism' },
      { n: 'PULSAR', t: 'A spinning spiral galaxy in a pearl-white shell.', m: [170, 0.3, 1.0, 0.1, 1.0], c1: '120,255,230', c2: '255,255,255', th: 'spiral', bs: 'glowring', fx: 'bloom' },
    ],
    antimatter: [
      { n: 'CONTAINMENT', t: 'Radiation-yellow chevrons around the barrel.', m: [50, 0.4, 1.0, -0.02, 1.0], c1: '255,235,80', c2: '25,25,25', th: 'hazard', bs: 'chevron', fx: 'spark' },
      { n: 'POSITRON', t: 'Opposite charges: pink and cyan rings, plus and minus.', m: [320, 0.25, 0.75, -0.08, 1.0], c1: '255,100,220', c2: '120,255,255', th: 'dualrings', bs: 'dots', fx: 'prism' },
      { n: 'ANNIHILATOR', t: 'Black casing split by white-hot red fissures.', m: [355, 0.15, 0.45, -0.16, 1.0], c1: '255,70,60', c2: '255,255,255', th: 'cracks', bs: 'flames', fx: 'ember' },
    ],
    blood: [
      { n: 'VAMPIRE', t: 'Black lacquer, gold filigree and a pair of fangs.', m: [35, 0.22, 0.58, -0.1, 1.05], c1: '230,40,80', c2: '255,210,120', th: 'gold', fangs: 1, bs: 'studs', fx: 'blood' },
      { n: 'PLAGUE', t: 'Sickly green growths and pulsing veins.', m: [85, 0.35, 0.6, -0.12, 1.0], c1: '170,255,70', c2: '230,255,150', th: 'veins', bs: 'dots', fx: 'bio' },
      { n: 'BONE ALTAR', t: 'Bleached ribs and teeth around a furnace of blood.', m: [40, 0.25, 1.05, 0.2, 1.0], c1: '255,60,50', c2: '255,245,225', th: 'bone', bs: 'rays', fx: 'blood' },
    ],
  };
  const KINDS = Object.keys(SPEC);
  const LIST = [{ id: 'default', kind: '*', name: 'DEFAULT', tagline: 'Stock station look.', tier: -1, banner: '180,200,220', unlock: 'Always available.' }];
  const BY_ID = { default: LIST[0] };
  KINDS.forEach(kind => SPEC[kind].forEach((s, i) => {
    const id = kind + '-' + s.n.toLowerCase().replace(/[^a-z]+/g, '');
    const it = Object.assign({}, s, {
      id, kind, tier: i, name: s.n, tagline: s.t, banner: s.c1, unlock: TIERS[i].unlock,
      metalH: s.m[0], metalS: s.m[1], metalLmul: s.m[2], metalLift: s.m[3], metalContrast: s.m[4],
      accentSat: s.aS || 1, accentLift: s.aL || 0,
    });
    LIST.push(it); BY_ID[id] = it;
  }));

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

  const SKIN_STORY = 9;
  function hardSweep(p) {
    const arr = (p && p.diffStars && p.diffStars.hard) || [];
    for (let i = 0; i < SKIN_STORY; i++) if (!((arr[i] | 0) > 0)) return false;
    return true;
  }
  function mediumThree(p) {
    const arr = (p && p.diffStars && p.diffStars.medium) || [];
    for (let i = 0; i < SKIN_STORY; i++) if ((arr[i] | 0) < 3) return false;
    return true;
  }
  const LEGACY = { royal: 2, avrill: 2, dark: 2, carbon: 1, crystal: 1, scrap: 0 };
  function cond(p, tier) {
    if (!p) return false;
    const lg = (p.skins && p.skins.unlocked) || {};
    const daily = p.daily || {};
    if (tier === 0) return (p.unlocked | 0) >= 4 || !!daily.lastClear || (daily.stars | 0) > 0 || !!lg.scrap;
    if (tier === 1) return (p.unlocked | 0) >= 10 || (daily.stars | 0) >= 5 || mediumThree(p) || !!lg.carbon || !!lg.crystal;
    return hardSweep(p) || !!(p.avrillKilled || p.nebulaSkin || p.avrillMedal) || !!lg.royal || !!lg.avrill;
  }
  const tierRef = (i) => ({ id: 'tier-' + TIERS[i].id, name: TIERS[i].name + ' TURRET SKINS', banner: TIERS[i].rgb, kind: '*', tier: i });

  SD.Skins = {
    list: LIST, tiers: TIERS, kinds: KINDS, spec: SPEC,
    _force: null,
    item(id) {
      const s = String(id || '').toLowerCase();
      if (BY_ID[s]) return BY_ID[s];
      if (s.indexOf('tier-') === 0) { const i = TIERS.findIndex(t => 'tier-' + t.id === s); if (i >= 0) return tierRef(i); }
      return LIST[0];
    },
    id(v) { const s = String(v || '').toLowerCase(); return BY_ID[s] ? s : 'default'; },
    forKindList(kind) { return LIST.filter(it => it.kind === kind); },
    empty() { return { current: 'default', unlocked: { default: 1 }, eq: {}, tier: [0, 0, 0] }; },
    migrate(raw, p) {
      const s = this.empty();
      if (raw && typeof raw === 'object') {
        if (raw.unlocked && typeof raw.unlocked === 'object') {
          Object.keys(raw.unlocked).forEach(id => { if (raw.unlocked[id]) s.unlocked[id] = 1; });
        }
        if (Array.isArray(raw.tier)) s.tier = [raw.tier[0] ? 1 : 0, raw.tier[1] ? 1 : 0, raw.tier[2] ? 1 : 0];
        if (raw.eq && typeof raw.eq === 'object') {
          KINDS.forEach(k => { const id = this.id(raw.eq[k]); if (id !== 'default' && BY_ID[id].kind === k) s.eq[k] = id; });
        } else {
          // v0.5.4 and older saved ONE global skin. Keep the look: each turret gets the matching tier.
          let old = String(raw.current || '').toLowerCase();
          if (old === 'dark') old = 'avrill';
          if (LEGACY[old] != null) KINDS.forEach(k => { s.eq[k] = SPEC[k].length ? this.forKindList(k)[LEGACY[old]].id : 'default'; });
          s.legacyCurrent = old;
        }
      } else if (p && (p.turretSkin || (p.nebulaSkin && p.nebulaSkinOn))) {
        const old = p.turretSkin ? String(p.turretSkin).toLowerCase() : 'avrill';
        const ti = LEGACY[old] != null ? LEGACY[old] : 2;
        KINDS.forEach(k => { s.eq[k] = this.forKindList(k)[ti].id; });
      }
      s.unlocked.default = 1;
      return s;
    },
    tierEarned(p, i) {
      return !!(p && p.skins && p.skins.tier && p.skins.tier[i]) || cond(p, i);
    },
    earned(p, id) {
      const it = this.item(id);
      if (it.id === 'default') return true;
      return this.tierEarned(p, it.tier);
    },
    isUnlocked(p, id) { return this.earned(p, id); },
    /* The equipped skin id for one turret kind (or the forced preview skin). */
    forKind(p, kind) {
      const f = this._force;
      if (f != null) {
        if (typeof f === 'number') return f < 0 ? 'default' : (this.forKindList(kind)[f] || LIST[0]).id;
        if (f[kind]) return f[kind];
      }
      const id = this.id(p && p.skins && p.skins.eq && p.skins.eq[kind]);
      const it = BY_ID[id];
      return (id !== 'default' && it.kind === kind && this.isUnlocked(p, id)) ? id : 'default';
    },
    current(p) { return 'default'; },
    conf(pOrId, kind) {
      const id = (pOrId && typeof pOrId === 'object') ? this.forKind(pOrId, kind) : this.id(pOrId);
      return this.item(id);
    },
    /* Backfill tier unlocks from the save. Returns newly earned tier refs for toasts. */
    sync(p, extra) {
      if (!p) return [];
      if (!p.skins) p.skins = this.empty();
      const s = p.skins;
      if (!s.unlocked) s.unlocked = { default: 1 };
      if (!s.eq) s.eq = {};
      if (!Array.isArray(s.tier)) s.tier = [0, 0, 0];
      s.unlocked.default = 1;
      extra = extra || {};
      if (extra.carbon) s.unlocked.carbon = 1;
      const got = [];
      for (let i = 0; i < 3; i++) {
        if (!s.tier[i] && cond(p, i)) { s.tier[i] = 1; got.push('tier-' + TIERS[i].id); }
      }
      return got;
    },
    select(p, id) {
      const it = this.item(id);
      if (it.id === 'default' || !this.isUnlocked(p, it.id)) return p;
      if (!p.skins) p.skins = this.empty();
      if (!p.skins.eq) p.skins.eq = {};
      p.skins.eq[it.kind] = it.id;
      if (SD.Progress && SD.Progress.save) SD.Progress.save(p);
      return p;
    },
    unequip(p, kind) {
      if (!p.skins) p.skins = this.empty();
      if (!p.skins.eq) p.skins.eq = {};
      delete p.skins.eq[kind];
      if (SD.Progress && SD.Progress.save) SD.Progress.save(p);
      return p;
    },
    /* Shot / beam / projectile color for a turret kind under its equipped skin. */
    shotRgb(p, kind, base) {
      const it = this.conf(p, kind);
      return (it && it.id !== 'default' && it.c1) ? it.c1 : base;
    },
    /* Wrap a canvas context so fill/stroke/shadow/gradients remap while a turret is baked. */
    beginBake(g, skinId) {
      const skin = this.item(skinId);
      if (!skin || skin.id === 'default' || !g) return;
      const proto = CanvasRenderingContext2D.prototype;
      if (skin.accentH == null) skin.accentH = rgbToHsl.apply(null, skin.c1.split(',').map(Number))[0];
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
    /* Undo beginBake so decals can be painted with exact colors. */
    endBake(g) {
      ['fillStyle', 'strokeStyle', 'shadowColor', 'createLinearGradient', 'createRadialGradient'].forEach(k => { try { delete g[k]; } catch (e) {} });
    },
    finishBake(spr) { return spr; },
    _parse: parseColor, _hsl: rgbToHsl,
  };
})();
