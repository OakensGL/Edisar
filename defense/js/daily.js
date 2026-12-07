/* Daily Challenge: one seeded story run per local calendar day. */
(() => {
  const MODS = [
    { id: 'types', name: 'LIMITED RACK', blurb: 'Only three turret types may be built.' },
    { id: 'speed', name: 'FAST SHIPS', blurb: 'Every ship, including bosses, moves 50% faster.' },
    { id: 'nosell', name: 'NO SELLING', blurb: 'Turrets cannot be sold this run.' },
    { id: 'halfcredits', name: 'HALF CREDITS', blurb: 'You start with half the usual credits.' },
    { id: 'bosses', name: 'BOSSES ×2', blurb: 'Boss hull is doubled on top of difficulty.' },
    { id: 'noice', name: 'ICE DISABLED', blurb: 'Ice turrets cannot be built.' },
    { id: 'fastwaves', name: 'FAST WAVES', blurb: 'Waves arrive sooner and can be sent earlier.' },
  ];
  const KINDS = ['laser', 'missile', 'ice', 'railgun', 'tesla', 'pulse'];
  const CAP = 30;

  function hash32(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }
  function yesterday(key) {
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - 1);
    return SD.Daily.dateKey(dt);
  }
  function pruneBest(best, keep) {
    const keys = Object.keys(best || {});
    if (keys.length <= keep) return best || {};
    keys.sort();
    const out = {};
    keys.slice(keys.length - keep).forEach(k => { out[k] = best[k]; });
    return out;
  }

  SD.Daily = {
    STAR_CAP: CAP,
    mods: MODS,
    dateKey(d) {
      const x = d || new Date();
      const y = x.getFullYear(), m = x.getMonth() + 1, day = x.getDate();
      return y + '-' + String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    },
    todayKey() { return this.dateKey(new Date()); },
    msToMidnight() {
      const n = new Date();
      return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n;
    },
    countdown(ms) {
      const t = Math.max(0, Math.floor((ms != null ? ms : this.msToMidnight()) / 1000));
      const h = SD.pad(Math.floor(t / 3600)), m = SD.pad(Math.floor((t % 3600) / 60)), s = SD.pad(t % 60);
      return h + ':' + m + ':' + s;
    },
    empty() {
      return { stars: 0, streak: 0, lastClear: '', best: {}, lastScore: 0 };
    },
    migrate(raw) {
      const d = this.empty();
      if (!raw || typeof raw !== 'object') return d;
      d.stars = Math.max(0, Math.min(CAP, raw.stars | 0));
      d.streak = Math.max(0, raw.streak | 0);
      d.lastClear = typeof raw.lastClear === 'string' ? raw.lastClear : '';
      d.best = (raw.best && typeof raw.best === 'object') ? pruneBest(raw.best, 60) : {};
      d.lastScore = Math.max(0, raw.lastScore | 0);
      return d;
    },
    liveStreak(d, key) {
      const day = key || this.todayKey();
      const last = (d && d.lastClear) || '';
      if (last === day) return d.streak | 0;
      if (last === yesterday(day)) return d.streak | 0;
      return 0;
    },
    challenge(key) {
      const date = key || this.todayKey();
      const rnd = rng(hash32('starlight-daily-v1-' + date));
      const levels = (SD.CONFIG && SD.CONFIG.levels) || [];
      const levelIndex = Math.floor(rnd() * Math.max(1, Math.min(20, levels.length)));
      const roll = rnd();
      let difficulty = roll < 0.40 ? 'easy' : roll < 0.75 ? 'medium' : 'hard';
      // v0.5.1: keep the daily a winnable ritual on the toughest maps.
      if (levelIndex >= 14) difficulty = 'easy';
      else if (levelIndex >= 9 && difficulty === 'hard') difficulty = 'medium';
      const pool = MODS.slice();
      const first = pick(pool, rnd);
      const mods = [first];
      if (rnd() < 0.55) {
        // Fast ships stacked on fast waves or half credits was a wave-1 wall.
        const harsh = ['speed', 'fastwaves', 'halfcredits'];
        const rest = pool.filter(m => m.id !== first.id && !(harsh.includes(first.id) && harsh.includes(m.id)));
        mods.push(pick(rest, rnd));
      }
      // Limited rack: three seeded types. If ice is disabled, drop it from the rack.
      let types = null;
      const limited = mods.some(m => m.id === 'types');
      const noice = mods.some(m => m.id === 'noice');
      if (limited) {
        const bag = KINDS.filter(k => !(noice && k === 'ice'));
        types = [];
        while (types.length < 3 && bag.length) {
          const i = Math.floor(rnd() * bag.length);
          types.push(bag.splice(i, 1)[0]);
        }
        types.sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b));
      }
      const level = levels[levelIndex] || { name: 'UNKNOWN', short: 'Unknown' };
      return {
        date, levelIndex, difficulty, mods, types,
        levelName: level.name, short: level.short || level.name,
      };
    },
    today() { return this.challenge(this.todayKey()); },
    scoreOf(run) {
      const kills = (run && run.kills) | 0;
      const earned = (run && run.earned) | 0;
      const hull = (run && run.hull) | 0;
      const early = (run && run.early) | 0;
      const time = Math.max(0, (run && run.time) || 0);
      return Math.max(0, kills * 10 + earned + hull * 50 + early - Math.floor(time));
    },
    bestToday(p, key) {
      const day = key || this.todayKey();
      const best = (p && p.daily && p.daily.best) || {};
      return best[day] | 0;
    },
    clearedToday(p, key) {
      const day = key || this.todayKey();
      return !!(p && p.daily && p.daily.lastClear === day);
    },
    recordClear(p, score, key) {
      if (!p.daily) p.daily = this.empty();
      const day = key || this.todayKey();
      const first = p.daily.lastClear !== day;
      let awarded = 0;
      if (first) {
        p.daily.streak = (p.daily.lastClear === yesterday(day)) ? (p.daily.streak | 0) + 1 : 1;
        p.daily.lastClear = day;
        if ((p.daily.stars | 0) < CAP) {
          p.daily.stars = (p.daily.stars | 0) + 1;
          awarded = 1;
        }
      }
      p.daily.lastScore = score | 0;
      p.daily.best = p.daily.best || {};
      p.daily.best[day] = Math.max(p.daily.best[day] | 0, score | 0);
      p.daily.best = pruneBest(p.daily.best, 60);
      if (SD.Progress && SD.Progress.save) SD.Progress.save(p);
      return { first, awarded, streak: p.daily.streak | 0, best: p.daily.best[day] | 0, stars: p.daily.stars | 0 };
    },
    labelTypes(types) {
      if (!types || !types.length) return 'LIMITED RACK';
      return 'ONLY  ' + types.map(k => (k || '').toUpperCase()).join('  ·  ');
    },
    modTitle(m, chal) {
      if (!m) return '';
      if (m.id === 'types') return this.labelTypes(chal && chal.types);
      return m.name;
    },
  };
})();
