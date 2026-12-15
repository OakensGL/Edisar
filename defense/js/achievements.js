/* Achievements catalog, backfill, unlocks, icons, and toasts. */
(() => {
  // Chapter IV levels do not count toward the old 29-level sweeps until the chapter is finished (SD.CONFIG.coreLevels).
  const LEVELS = () => { const l = (SD.CONFIG && SD.CONFIG.levels) || []; const n = SD.CONFIG && SD.CONFIG.coreLevels; return n ? l.slice(0, n) : l; };
  const BOSS = [
    ['boss-orbital', 'ORBITAL WRECK', 'Defeat the boss of Orbital Station.'],
    ['boss-belt', 'BELT BREAKER', 'Defeat the boss of Asteroid Belt.'],
    ['boss-moon', 'MOONFALL', 'Defeat the boss of Moon Base.'],
    ['boss-dock', 'DRYDOCK DOWN', 'Defeat the boss of Solar Drydock.'],
    ['boss-gates', 'TWIN FALLS', 'Defeat the boss of Twin Gates.'],
    ['boss-eclipse', 'RIM SILENCE', 'Defeat the boss of Eclipse Rim.'],
    ['boss-wreck', 'YARD CLEAR', 'Defeat the boss of Wreck Yard.'],
    ['boss-storm', 'NEEDLE POINT', 'Defeat the boss of Storm Needle.'],
    ['boss-shatter', 'SHATTERED', 'Defeat the boss of Shatter Gate.'],
    ['boss-veil', 'VEIL CUT', 'Defeat the boss of Veil Reef.'],
    ['boss-spur', 'SPUR BROKEN', 'Defeat the boss of Bone Spur.'],
    ['boss-well', 'WELL DRY', 'Defeat the boss of Nursewell.'],
    ['boss-trench', 'GLASS FALLS', 'Defeat the boss of Glass Trench.'],
    ['boss-echo', 'ECHO FADE', 'Defeat the boss of Twin Echo.'],
    ['boss-horizon', 'ASH WATCH', 'Defeat the boss of Ash Horizon.'],
    ['boss-cinder', 'SHOAL FIRE', 'Defeat the boss of Cinder Shoals.'],
    ['boss-knife', 'KNIFE DOWN', 'Defeat the boss of Knife Wake.'],
    ['boss-rift', 'RIFT CLOSED', 'Defeat the boss of Triple Rift.'],
    ['boss-meridian', 'VICE BREAK', 'Defeat the boss of Iron Meridian.'],
    ['boss-umbra', 'LONG WATCH', 'Defeat the boss of Umbral Reach.'],
    ['boss-mother', 'STARVED BROOD', 'Defeat the Mother Siphon in The Cradle.', 22],
    ['boss-mimic', 'NOTHING TO COPY', 'Defeat The Mimic in Mirror Yards.', 25],
    ['nebulas-heart', "THE STARFORGE", 'Defeat Edisar Starlight in the final battle.', 28],
  ];

  const LIST = [
    { id: 'first-clear', name: 'FIRST LIGHT', hint: 'Clear any story level.', cat: 'story', rgb: '255,220,120' },
    { id: 'sweep-easy', name: 'EASY SWEEP', hint: 'Clear all 29 story levels on Easy.', cat: 'story', rgb: '255,220,120', bar: 'sweep-easy', goal: 29 },
    { id: 'sweep-medium', name: 'MEDIUM SWEEP', hint: 'Clear all 29 story levels on Medium.', cat: 'story', rgb: '80,170,255', bar: 'sweep-medium', goal: 29 },
    { id: 'sweep-hard', name: 'HARD SWEEP', hint: 'Clear all 29 story levels on Hard. Clearing the first 9 on Hard unlocks the LEGENDARY turret skins.', cat: 'story', rgb: '255,70,80', bar: 'sweep-hard', goal: 29 },
    { id: 'three-star', name: 'THREE-STAR', hint: 'Earn 3 stars on any story level.', cat: 'story', rgb: '255,220,120' },
    { id: 'constellation', name: 'CONSTELLATION', hint: 'Earn 3 stars on every story level. 3-starring the first 9 on Medium unlocks the RARE turret skins.', cat: 'story', rgb: '255,220,140', bar: 'constellation', goal: 29 },
  ];
  BOSS.forEach((b, i) => {
    LIST.push({ id: b[0], name: b[1], hint: b[2], cat: 'boss', rgb: b[3] != null ? '255,170,210' : '200,210,230', level: b[3] != null ? b[3] : i });
  });
  LIST.push(
    { id: 'siege-10', name: 'TENTH WAVE', hint: 'Reach wave 10 in LAST STAND.', cat: 'siege', rgb: '255,200,120', bar: 'siege', goal: 10 },
    { id: 'siege-25', name: 'DEEP WATCH', hint: 'Reach wave 25 in LAST STAND.', cat: 'siege', rgb: '255,180,100', bar: 'siege', goal: 25 },
    { id: 'siege-50', name: 'THE GATE', hint: 'Reach wave 50 in LAST STAND.', cat: 'siege', rgb: '255,80,160', bar: 'siege', goal: 50 },
    { id: 'siege-75', name: 'LONG SIEGE', hint: 'Reach wave 75 in LAST STAND.', cat: 'siege', rgb: '255,140,90', bar: 'siege', goal: 75 },
    { id: 'siege-100', name: 'CENTURION', hint: 'Reach wave 100 in LAST STAND.', cat: 'siege', rgb: '255,220,140', bar: 'siege', goal: 100 },
    { id: 'dark-avrill', name: 'DARK AVRILL', hint: 'Defeat Dark Avrill in LAST STAND. Unlocks the LEGENDARY turret skins.', cat: 'siege', rgb: '255,80,180' },
    { id: 'kills-1000', name: 'ACE GUNNER', hint: 'Destroy 1,000 ships.', cat: 'combat', rgb: '255,160,80', bar: 'kills', goal: 1000 },
    { id: 'mk3', name: 'MAXED OUT', hint: 'Upgrade a turret to MK III.', cat: 'combat', rgb: '255,220,90' },
    { id: 'full-rack', name: 'FULL RACK', hint: 'Build every standard turret type.', cat: 'combat', rgb: '80,200,255', bar: 'types', goal: 6 },
    { id: 'flawless', name: 'FLAWLESS', hint: 'Win a story level without losing hull. On Medium or Hard, unlocks the RARE turret skins.', cat: 'combat', rgb: '80,255,180' },
    { id: 'specialist', name: 'SPECIALIST', hint: 'Win a story level using only one turret type.', cat: 'combat', rgb: '180,200,255' },
    { id: 'avrill-online', name: 'AVRILL ONLINE', hint: 'Place the Avrill Turret.', cat: 'combat', rgb: '255,140,200' },
    { id: 'capstone', name: 'KEYSTONE', hint: 'Buy an ARMORY capstone.', cat: 'armory', rgb: '255,180,90' },
    { id: 'daily-clear', name: 'DAILY DUTY', hint: 'Complete a Daily Challenge. Unlocks the COMMON turret skins. Five daily clears unlock the RARE ones.', cat: 'daily', rgb: '255,210,120' },
    { id: 'daily-streak-7', name: 'WEEK ON WATCH', hint: 'Clear Daily Challenges on 7 days in a row.', cat: 'daily', rgb: '255,200,90', bar: 'streak', goal: 7 },
    { id: 'firewall', name: 'FIREWALL', hint: 'Win a Chapter III level with Siphon Drones without Nebula ever being hacked.', cat: 'combat', rgb: '255,90,210' },
    { id: 'tutorial', name: 'BOOT CAMP', hint: "Finish Dr. Nebula's tutorial on Level 1.", cat: 'story', rgb: '255,130,160' },
    { id: 'chapter-1', name: 'SECTOR ONE', hint: 'Clear levels 1 to 10 on any difficulty.', cat: 'story', rgb: '120,210,255', bar: 'chapter-1', goal: 10 },
    { id: 'chapter-2', name: 'SECTOR TWO', hint: 'Clear levels 11 to 20 on any difficulty.', cat: 'story', rgb: '170,150,255', bar: 'chapter-2', goal: 10 },
    { id: 'chapter-3', name: 'SECTOR THREE', hint: "Clear levels 21 to 29 on any difficulty.", cat: 'story', rgb: '255,120,200', bar: 'chapter-3', goal: 9 },
    { id: 'ft-first', name: 'FORBIDDEN HANDS', hint: 'Build a Forbidden Tech turret in a match.', cat: 'combat', rgb: '255,60,90' },
    { id: 'toolkit', name: 'FULL TOOLKIT', hint: "Use ORBITAL, DRONES and EMP in the same level.", cat: 'combat', rgb: '120,230,255' },
    { id: 'flawless-5', name: 'SPOTLESS', hint: 'Win a story level without losing hull on 5 different levels.', cat: 'combat', rgb: '90,255,190', bar: 'flawless', goal: 5 },
    { id: 'flawless-hard', name: 'UNTOUCHABLE', hint: 'Win a story level on Hard without losing any hull.', cat: 'combat', rgb: '255,80,100' },
    { id: 'skins-all', name: 'FULL WARDROBE', hint: 'Earn all three turret skin tiers: common, rare and legendary.', cat: 'combat', rgb: '232,196,96', bar: 'skins', goal: 3 },
    { id: 'mimic-medium', name: 'MIRROR SHATTERED', hint: 'Defeat The Mimic in Mirror Yards on Medium or Hard.', cat: 'boss', rgb: '255,170,210', level: 25, minDiff: 'medium' },
    { id: 'edisar-medium', name: 'ASCENDANT DOWN', hint: 'Defeat Edisar in the final battle on Medium or Hard.', cat: 'boss', rgb: '255,170,210', level: 28, minDiff: 'medium' },
    { id: 'edisar-hard', name: 'LAST LIGHT', hint: "Defeat Edisar Starlight in The Starforge on Hard.", cat: 'boss', rgb: '255,90,120', level: 28, minDiff: 'hard' },
    { id: 'daily-streak-3', name: 'THREE-PEAT', hint: 'Clear Daily Challenges on 3 days in a row.', cat: 'daily', rgb: '255,210,120', bar: 'streak3', goal: 3 },
    { id: 'daily-10', name: 'REGULAR', hint: 'Complete 10 Daily Challenges.', cat: 'daily', rgb: '255,190,90', bar: 'dailyclears', goal: 10 },
    { id: 'ft-win', name: 'ILLEGAL VICTORY', hint: 'Win a story level with Forbidden Tech on the field.', cat: 'secret', rgb: '255,60,90', secret: true },
    { id: 'close-call', name: 'CLOSE CALL', hint: 'Win a story level with 1 hull remaining.', cat: 'secret', rgb: '255,90,110', secret: true },
    { id: 'early-bird', name: 'EARLY BIRD', hint: 'Win a story level after sending at least 8 waves early.', cat: 'secret', rgb: '80,220,255', secret: true },
  );

  function swept(p, diff) {
    const arr = (p && p.diffStars && p.diffStars[diff]) || [];
    const n = LEVELS().length || arr.length || 9;
    let c = 0;
    for (let i = 0; i < n; i++) if ((arr[i] | 0) > 0) c++;
    return { c, n };
  }
  function threeCount(p) {
    const n = LEVELS().length || ((p && p.stars && p.stars.length) || 9);
    let c = 0;
    for (let i = 0; i < n; i++) if (((p.stars && p.stars[i]) | 0) >= 3) c++;
    return { c, n };
  }
  function clearedAt(p, i) {
    const ds = (p && p.diffStars) || {};
    return ((ds.easy && ds.easy[i]) | 0) > 0 || ((ds.medium && ds.medium[i]) | 0) > 0 || ((ds.hard && ds.hard[i]) | 0) > 0;
  }
  function chapterCount(p, from, to) {
    let c = 0;
    for (let i = from; i < to; i++) if (clearedAt(p, i)) c++;
    return c;
  }
  function skinTiers(p) {
    if (!SD.Skins || !SD.Skins.tierEarned) return 0;
    let c = 0;
    for (let i = 0; i < 3; i++) if (SD.Skins.tierEarned(p, i)) c++;
    return c;
  }
  function dailyClears(p) {
    const b = p && p.daily && p.daily.best;
    return b && typeof b === 'object' ? Object.keys(b).length : 0;
  }
  const FT_KINDS = ['singularity', 'antimatter', 'blood'];
  function ownsCap(p) {
    if (!p) return false;
    if (SD.StarShop && SD.StarShop.ownsCap) {
      return !!(SD.StarShop.ownsCap(p, 'offense-cap') || SD.StarShop.ownsCap(p, 'control-cap') || SD.StarShop.ownsCap(p, 'engineering-cap'));
    }
    const b = p.bought || [];
    return b.some(id => id === 'offense-cap' || id === 'control-cap' || id === 'engineering-cap' || (id && String(id).indexOf('-mk4') >= 0));
  }

  SD.Achievements = {
    list: LIST,
    item(id) { return LIST.find(it => it.id === id) || null; },
    empty() { return { unlocked: {}, stats: { kills: 0, types: [], mk3: 0, avrillPlaced: 0 } }; },
    migrate(raw) {
      const a = this.empty();
      if (!raw || typeof raw !== 'object') return a;
      if (raw.unlocked && typeof raw.unlocked === 'object') {
        Object.keys(raw.unlocked).forEach(id => { if (raw.unlocked[id]) a.unlocked[id] = raw.unlocked[id]; });
      }
      const s = raw.stats || {};
      a.stats.kills = Math.max(0, s.kills | 0);
      a.stats.types = Array.isArray(s.types) ? s.types.filter(k => typeof k === 'string') : [];
      a.stats.mk3 = s.mk3 ? 1 : 0;
      a.stats.avrillPlaced = s.avrillPlaced ? 1 : 0;
      if (s.tutorial) a.stats.tutorial = 1;
      if (s.ft) a.stats.ft = 1;
      if (Array.isArray(s.flawlessLv)) a.stats.flawlessLv = s.flawlessLv.map(n => n | 0).filter((n, i, arr) => n >= 0 && arr.indexOf(n) === i);
      return a;
    },
    isUnlocked(p, id) { return !!(p && p.achievements && p.achievements.unlocked && p.achievements.unlocked[id]); },
    visible(p) {
      return LIST.filter(it => !it.secret || this.isUnlocked(p, it.id));
    },
    totals(p) {
      const secrets = LIST.filter(it => it.secret);
      const found = secrets.filter(it => this.isUnlocked(p, it.id)).length;
      const denom = LIST.length - secrets.length + found;
      const have = LIST.filter(it => this.isUnlocked(p, it.id)).length;
      return { have, denom, all: LIST.length, secrets: found };
    },
    progress(p, it) {
      if (!it || !it.bar) return null;
      const st = (p && p.achievements && p.achievements.stats) || {};
      if (it.bar === 'sweep-easy') return swept(p, 'easy').c;
      if (it.bar === 'sweep-medium') return swept(p, 'medium').c;
      if (it.bar === 'sweep-hard') return swept(p, 'hard').c;
      if (it.bar === 'constellation') return threeCount(p).c;
      if (it.bar === 'kills') return Math.min(it.goal, st.kills | 0);
      if (it.bar === 'types') return Math.min(it.goal, (st.types || []).length);
      if (it.bar === 'siege') return Math.min(it.goal, (p && p.siegeBestWave) | 0);
      if (it.bar === 'chapter-1') return chapterCount(p, 0, 10);
      if (it.bar === 'chapter-2') return chapterCount(p, 10, 20);
      if (it.bar === 'chapter-3') return chapterCount(p, 20, 29);
      if (it.bar === 'flawless') return Math.min(it.goal, (st.flawlessLv || []).length);
      if (it.bar === 'skins') return skinTiers(p);
      if (it.bar === 'dailyclears') return Math.min(it.goal, dailyClears(p));
      if (it.bar === 'streak3') return Math.min(it.goal, (SD.Daily && p && p.daily) ? SD.Daily.liveStreak(p.daily) : ((p && p.daily && p.daily.streak) | 0));
      if (it.bar === 'streak') return Math.min(it.goal, (SD.Daily && p && p.daily) ? SD.Daily.liveStreak(p.daily) : ((p && p.daily && p.daily.streak) | 0));
      return 0;
    },
    met(p, it, ctx) {
      ctx = ctx || {};
      const st = (p && p.achievements && p.achievements.stats) || {};
      const id = it.id;
      if (id === 'first-clear') return swept(p, 'easy').c + swept(p, 'medium').c + swept(p, 'hard').c > 0 || !!ctx.win;
      const nStory = LEVELS().length || 20;
      if (id === 'sweep-easy') return swept(p, 'easy').c >= nStory;
      if (id === 'sweep-medium') return swept(p, 'medium').c >= nStory;
      if (id === 'sweep-hard') return swept(p, 'hard').c >= nStory;
      if (id === 'three-star') return threeCount(p).c > 0 || (ctx.win && (ctx.stars | 0) >= 3);
      if (id === 'constellation') return threeCount(p).c >= nStory;
      if (it.level != null && it.minDiff) {
        const i = it.level;
        const ds = (p && p.diffStars) || {};
        const hard = ((ds.hard && ds.hard[i]) | 0) > 0;
        const med = ((ds.medium && ds.medium[i]) | 0) > 0;
        const okNow = !!(ctx.win && !ctx.daily && ctx.levelIndex === i && (ctx.difficulty === 'hard' || (it.minDiff === 'medium' && ctx.difficulty === 'medium')));
        return hard || (it.minDiff === 'medium' && med) || okNow;
      }
      if (it.level != null) {
        const i = it.level;
        const ds = (p && p.diffStars) || {};
        return ((ds.easy && ds.easy[i]) | 0) > 0 || ((ds.medium && ds.medium[i]) | 0) > 0 || ((ds.hard && ds.hard[i]) | 0) > 0 || !!(ctx.win && ctx.levelIndex === i);
      }
      if (id === 'siege-10') return ((p && p.siegeBestWave) | 0) >= 10 || (ctx.siegeWave | 0) >= 10;
      if (id === 'siege-25') return ((p && p.siegeBestWave) | 0) >= 25 || (ctx.siegeWave | 0) >= 25;
      if (id === 'siege-50') return ((p && p.siegeBestWave) | 0) >= 50 || (ctx.siegeWave | 0) >= 50;
      if (id === 'siege-75') return ((p && p.siegeBestWave) | 0) >= 75 || (ctx.siegeWave | 0) >= 75;
      if (id === 'siege-100') return ((p && p.siegeBestWave) | 0) >= 100 || (ctx.siegeWave | 0) >= 100;
      if (id === 'dark-avrill') return !!(p && p.avrillKilled) || !!ctx.avrill;
      if (id === 'kills-1000') return (st.kills | 0) >= 1000;
      if (id === 'mk3') return !!(st.mk3) || !!ctx.mk3;
      if (id === 'full-rack') return (st.types || []).length >= 6;
      if (id === 'flawless') return !!ctx.flawless || !!st.flawless;
      if (id === 'firewall') return !!ctx.firewall;
      if (id === 'specialist') return !!ctx.specialist || !!st.specialist;
      if (id === 'avrill-online') return !!(st.avrillPlaced) || !!ctx.avrillPlaced;
      if (id === 'capstone') return ownsCap(p);
      if (id === 'daily-clear') return !!(p && p.daily && p.daily.lastClear) || !!ctx.daily;
      if (id === 'daily-streak-7') return ((p && p.daily && p.daily.streak) | 0) >= 7 || (ctx.streak | 0) >= 7;
      if (id === 'tutorial') return !!ctx.tutorial || !!st.tutorial;
      if (id === 'chapter-1') return chapterCount(p, 0, 10) >= 10;
      if (id === 'chapter-2') return chapterCount(p, 10, 20) >= 10;
      if (id === 'chapter-3') return chapterCount(p, 20, 29) >= 9;
      if (id === 'ft-first') return !!st.ft || !!ctx.ft;
      if (id === 'ft-win') return !!ctx.win && !!ctx.usedFt;
      if (id === 'toolkit') return !!ctx.toolkit;
      if (id === 'flawless-5') return (st.flawlessLv || []).length >= 5;
      if (id === 'flawless-hard') return !!ctx.win && !ctx.daily && !!ctx.flawless && ctx.difficulty === 'hard';
      if (id === 'skins-all') return skinTiers(p) >= 3;
      if (id === 'daily-streak-3') return ((p && p.daily && p.daily.streak) | 0) >= 3 || (ctx.streak | 0) >= 3;
      if (id === 'daily-10') return dailyClears(p) >= 10;
      if (id === 'close-call') return !!ctx.closeCall;
      if (id === 'early-bird') return !!ctx.earlyBird;
      return false;
    },
    /* Backfill from existing save fields. No toasts. Returns whether anything new unlocked. */
    sync(p) {
      if (!p) return false;
      if (!p.achievements) p.achievements = this.empty();
      const now = Date.now();
      let added = false;
      for (const it of LIST) {
        if (this.isUnlocked(p, it.id)) continue;
        if (this.met(p, it, {})) {
          p.achievements.unlocked[it.id] = now;
          added = true;
        }
      }
      return added;
    },
    unlockFrom(p, ctx) {
      if (!p) return [];
      if (!p.achievements) p.achievements = this.empty();
      ctx = ctx || {};
      if (ctx.win && ctx.flawless && !ctx.daily && ctx.levelIndex != null) {
        const lv = p.achievements.stats.flawlessLv || (p.achievements.stats.flawlessLv = []);
        if (lv.indexOf(ctx.levelIndex) < 0) lv.push(ctx.levelIndex);
      }
      const now = Date.now();
      const got = [];
      for (const it of LIST) {
        if (this.isUnlocked(p, it.id)) continue;
        if (this.met(p, it, ctx)) {
          p.achievements.unlocked[it.id] = now;
          got.push(it.id);
        }
      }
      return got;
    },
    addKills(p, n) {
      if (!p.achievements) p.achievements = this.empty();
      p.achievements.stats.kills = (p.achievements.stats.kills | 0) + (n | 0);
    },
    addType(p, kind) {
      if (!p.achievements) p.achievements = this.empty();
      if (FT_KINDS.indexOf(kind) >= 0) p.achievements.stats.ft = 1;
      const types = p.achievements.stats.types || (p.achievements.stats.types = []);
      if (kind && ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse'].indexOf(kind) >= 0 && types.indexOf(kind) < 0) types.push(kind);
    },
    mark(p, key) {
      if (!p.achievements) p.achievements = this.empty();
      p.achievements.stats[key] = 1;
    },
  };

  SD.drawAchIcon = function (g, it, x, y, s, rgb, locked) {
    const a = locked ? 0.45 : 1;
    g.save();
    g.translate(x, y);
    g.globalAlpha = a;
    g.strokeStyle = `rgba(${rgb},0.95)`;
    g.fillStyle = `rgba(${rgb},0.85)`;
    g.lineWidth = 1.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const id = (it && it.id) || '';
    if (id.indexOf('sweep-') === 0 || id === 'first-clear' || id === 'three-star' || id === 'constellation' || id.indexOf('chapter-') === 0) {
      g.beginPath();
      g.moveTo(0, -s * 0.55); g.lineTo(s * 0.18, -s * 0.12); g.lineTo(s * 0.58, -s * 0.12);
      g.lineTo(s * 0.24, s * 0.12); g.lineTo(s * 0.36, s * 0.55); g.lineTo(0, s * 0.28);
      g.lineTo(-s * 0.36, s * 0.55); g.lineTo(-s * 0.24, s * 0.12); g.lineTo(-s * 0.58, -s * 0.12);
      g.lineTo(-s * 0.18, -s * 0.12); g.closePath();
      locked ? g.stroke() : (g.globalAlpha *= 0.35, g.fill(), g.globalAlpha /= 0.35, g.stroke());
    } else if (id === 'tutorial') {
      g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(0, -s * 0.2); g.lineTo(0, s * 0.06); g.stroke();
      g.beginPath(); g.arc(0, s * 0.24, 1.5, 0, Math.PI * 2); g.fill();
    } else if (id === 'ft-first' || id === 'ft-win') {
      g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.48); }
      g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.2, -s * 0.2); g.lineTo(s * 0.2, s * 0.2); g.moveTo(s * 0.2, -s * 0.2); g.lineTo(-s * 0.2, s * 0.2); g.stroke();
    } else if (id === 'toolkit') {
      for (let k = -1; k <= 1; k++) { g.beginPath(); g.arc(k * s * 0.34, 0, s * 0.15, 0, Math.PI * 2); k === 0 ? g.fill() : g.stroke(); }
      g.beginPath(); g.moveTo(-s * 0.5, s * 0.34); g.lineTo(s * 0.5, s * 0.34); g.stroke();
    } else if (id === 'skins-all') {
      g.beginPath(); g.arc(0, 0, s * 0.44, 0, Math.PI * 2); g.stroke();
      [[-0.2, -0.12], [0.18, -0.16], [0.02, 0.2]].forEach(d => { g.beginPath(); g.arc(d[0] * s, d[1] * s, s * 0.09, 0, Math.PI * 2); g.fill(); });
    } else if (id === 'flawless-5' || id === 'flawless-hard') {
      g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.18, 0.02 * s); g.lineTo(-0.04 * s, s * 0.2); g.lineTo(s * 0.28, -s * 0.22); g.stroke();
    } else if (id.indexOf('boss-') === 0 || id === 'mimic-medium' || id.indexOf('edisar-') === 0) {
      g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.2, s * 0.08); g.lineTo(0, -s * 0.28); g.lineTo(s * 0.2, s * 0.08); g.closePath(); g.stroke();
    } else if (id.indexOf('siege-') === 0) {
      g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(s * 0.38, s * 0.45); g.lineTo(-s * 0.38, s * 0.45); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(0, -s * 0.18); g.lineTo(0, s * 0.22); g.stroke();
    } else if (id === 'dark-avrill' || id === 'avrill-online') {
      g.beginPath(); g.arc(0, -s * 0.08, s * 0.28, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.42, s * 0.42); g.lineTo(0, s * 0.08); g.lineTo(s * 0.42, s * 0.42); g.stroke();
    } else if (id === 'kills-1000') {
      g.beginPath(); g.moveTo(-s * 0.45, s * 0.2); g.lineTo(s * 0.45, s * 0.2); g.lineTo(s * 0.2, -s * 0.45); g.lineTo(-s * 0.2, -s * 0.45); g.closePath(); g.stroke();
      g.beginPath(); g.arc(0, 0.02 * s, s * 0.12, 0, Math.PI * 2); g.fill();
    } else if (id === 'mk3' || id === 'full-rack' || id === 'specialist') {
      g.beginPath(); g.arc(0, s * 0.12, s * 0.32, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(0, -s * 0.08); g.stroke();
    } else if (id === 'flawless') {
      g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.18, 0.02 * s); g.lineTo(-0.04 * s, s * 0.2); g.lineTo(s * 0.28, -s * 0.22); g.stroke();
    } else if (id === 'capstone' || id === 'daily-clear' || id === 'daily-streak-7' || id === 'daily-streak-3' || id === 'daily-10') {
      g.beginPath();
      g.moveTo(0, -s * 0.5); g.lineTo(s * 0.4, 0); g.lineTo(0, s * 0.5); g.lineTo(-s * 0.4, 0); g.closePath();
      locked ? g.stroke() : (g.globalAlpha *= 0.3, g.fill(), g.globalAlpha /= 0.3, g.stroke());
    } else if (id === 'close-call') {
      g.beginPath(); g.arc(0, 0, s * 0.4, 0.15 * Math.PI, 1.85 * Math.PI); g.stroke();
      g.beginPath(); g.arc(0, s * 0.22, 1.4, 0, Math.PI * 2); g.fill();
    } else if (id === 'early-bird') {
      g.beginPath(); g.moveTo(-s * 0.4, s * 0.1); g.lineTo(s * 0.45, 0); g.lineTo(-s * 0.4, -s * 0.1); g.closePath(); g.fill();
      g.beginPath(); g.arc(-s * 0.1, 0, s * 0.22, 0, Math.PI * 2); g.stroke();
    } else {
      g.beginPath(); g.arc(0, 0, s * 0.36, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  };

  SD.drawAchBar = function (g, x, y, w, h, u, rgb) {
    g.save();
    SD.roundRect(g, x, y, w, h, h / 2);
    g.fillStyle = 'rgba(8,10,16,0.7)'; g.fill();
    g.strokeStyle = `rgba(${rgb},0.35)`; g.lineWidth = 1; g.stroke();
    const p = Math.max(0, Math.min(1, u));
    if (p > 0) {
      g.save();
      SD.roundRect(g, x, y, w, h, h / 2); g.clip();
      g.fillStyle = `rgba(${rgb},0.7)`;
      g.fillRect(x, y, w * p, h);
      g.restore();
    }
    g.restore();
  };
})();
