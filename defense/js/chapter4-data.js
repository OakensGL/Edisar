/* v0.6.0 Chapter IV "JOE'S MIDNIGHT CARNIVAL" (Phase 1): levels 30-32, the carnival enemies and the story script.
   Loaded right after chapter3-data.js so every system sees all 32 levels.
   SD.CONFIG.coreLevels keeps the old 29-level counters (sweeps, constellation, daily pool) unchanged until Chapter IV is finished. */
(() => {
  const C = SD.CONFIG;
  C.coreLevels = 29;
  const RS = (o) => Object.assign({ laser: 1, missile: 1, ice: 1, railgun: 1, tesla: 1, pulse: 1 }, o);

  Object.assign(C.enemies, {
    windup: {
      name: 'Wind-Up Soldier', hp: 38, speed: 64, reward: 5, hull: 1, r: 12, rgb: '255,200,90', carn: 1,
      resist: RS({ laser: 1.15, railgun: 0.9 }), weak: ['LASER'], resists: [],
      windBurst: { range: 86, dur: 2.4, mul: 1.35 },
      notes: 'Tin soldier. When it breaks, its spring winds up every ship nearby and speeds them up for a moment.',
    },
    balloon: {
      name: 'Balloon Bomber', hp: 70, speed: 52, reward: 9, hull: 1, r: 15, rgb: '255,90,140', carn: 1,
      resist: RS({ laser: 1.2, missile: 0.8, ice: 0.8, tesla: 1.2 }), weak: ['LASER', 'TESLA'], resists: ['ICE'],
      iceSlowMul: 0.45,
      splitOnDeath: { type: 'balloonlet', count: 3 },
      notes: 'Floats on a bunch of balloons, so ice barely holds it. Pops into three Mini Balloons.',
    },
    balloonlet: {
      name: 'Mini Balloon', hp: 14, speed: 84, reward: 1, hull: 1, r: 8, rgb: '255,120,120', carn: 1,
      resist: RS({ laser: 1.2, missile: 0.7, tesla: 1.2 }), weak: ['LASER', 'TESLA'], resists: ['MISSILES'],
      notes: 'A loose balloon with a grudge. Fast and fragile.',
    },
    horse: {
      name: 'Carousel Horse', hp: 190, speed: 40, reward: 15, hull: 2, r: 19, rgb: '255,170,200', carn: 1,
      resist: RS({ laser: 0.7, missile: 0.6, railgun: 1.1, tesla: 1.35, pulse: 1.35 }), weak: ['TESLA', 'PULSE'], resists: ['MISSILES'],
      iceSlowMul: 0.7,
      gallop: { every: 6.5, dur: 1.2, mul: 1.8 },
      notes: 'Painted armor. Gallops in short bursts. Tesla and Pulse crack the paint, missiles bounce off.',
    },
    ringmaster: {
      name: 'Ringmaster', hp: 130, shield: 90, speed: 34, reward: 20, hull: 2, r: 17, rgb: '255,70,90', carn: 1,
      resist: RS({ laser: 0.9, missile: 1.1, railgun: 1.3, tesla: 1.2, pulse: 1.4 }), weak: ['PULSE', 'RAILGUN'], resists: ['LASER'],
      aura: { range: 130, rate: 3.2, frac: 0.3, max: 3 },
      notes: 'The showman. Every few seconds he throws a shield over up to three ships near him. Take him out first.',
    },
  });

  /* ---------- levels 30-32 ---------- */
  const L4 = (o) => Object.assign({ chapter: 4 }, o);
  C.levels.push(
    L4({
      id: 'ticket', name: 'TICKET BOOTH', short: 'Ticket Booth', variant: 'ticket',
      blurb: "Joe's carnival opens its gates. One long S-shaped midway, and every ticket sold is a ship.",
      fair: { signs: true },
      paths: [
        [[0, 4], [26, 4], [26, 8], [5, 8], [5, 12], [31, 12]],
      ],
      pads: [{tx:3,ty:3},{tx:4,ty:10},{tx:6,ty:5},{tx:7,ty:10},{tx:9,ty:6},{tx:9,ty:11},{tx:11,ty:5},{tx:14,ty:6},{tx:14,ty:11},{tx:17,ty:11},{tx:18,ty:5},{tx:20,ty:5},{tx:21,ty:11},{tx:24,ty:6},{tx:25,ty:11},{tx:27,ty:5},{tx:28,ty:11},{tx:28,ty:6,premium:1,cost:170},{tx:3,ty:10,premium:1,cost:180}],
      hpMul: 3.7, waves: [
        { name: 'TURNSTILE',        groups: [['windup', 24, 0.30], ['scout', 20, 0.14]] },
        { name: 'FIRST BALLOONS',   groups: [['balloon', 8, 0.60], ['windup', 20, 0.26]] },
        { name: 'CROWD CONTROL',    groups: [['scout', 34, 0.13], ['windup', 18, 0.24], ['lancer', 10, 0.30]] },
        { name: 'ARMORED GUESTS',   groups: [['armored', 14, 0.34], ['balloon', 8, 0.55], ['windup', 16, 0.24]] },
        { name: 'CANDY AND GAS',    groups: [['balloon', 12, 0.46], ['shielded', 12, 0.32], ['razor', 26, 0.08]] },
        { name: 'WIND-UP RUSH',     groups: [['windup', 40, 0.14], ['lancer', 16, 0.22], ['bulwark', 4, 0.90]] },
        { name: 'HEAVY RIDE',       groups: [['juggernaut', 5, 1.0], ['armored', 14, 0.30], ['balloon', 10, 0.45], ['mender', 5, 0.56]] },
        { name: 'TICKET SWARM',     groups: [['razor', 34, 0.07], ['windup', 30, 0.14], ['interceptor', 18, 0.12], ['balloon', 8, 0.50]] },
        { name: 'BIG CROWD',        groups: [['armored', 16, 0.28], ['bulwark', 5, 0.82], ['balloon', 12, 0.42], ['windup', 24, 0.20], ['juggernaut', 4, 0.98]] },
        { name: 'GRAND ENTRANCE',   groups: [['windup', 36, 0.14], ['balloon', 16, 0.38], ['armored', 14, 0.30], ['shielded', 14, 0.28], ['juggernaut', 6, 0.90], ['mender', 6, 0.56]] },
      ],
    }),
    L4({
      id: 'ringtoss', name: 'RING TOSS', short: 'Ring Toss', variant: 'ringtoss',
      blurb: 'Giant rings crash onto the midway. Any ship inside a ring gets a shield and a burst of speed.',
      fair: { ring: { first: 8, every: 13, warn: 1.5, life: 6.5, radius: 46, shieldFrac: 0.35, speed: 1.3 } },
      paths: [
        [[0, 4], [10, 4], [10, 9], [22, 9], [22, 11], [31, 11]],
        [[0, 13], [15, 13], [15, 11], [22, 11], [31, 11]],
      ],
      pads: [{tx:3,ty:3},{tx:3,ty:5},{tx:3,ty:12},{tx:3,ty:14},{tx:7,ty:5},{tx:9,ty:6},{tx:9,ty:10},{tx:10,ty:12},{tx:13,ty:11},{tx:15,ty:10},{tx:16,ty:12},{tx:19,ty:10},{tx:21,ty:10},{tx:23,ty:10},{tx:25,ty:10},{tx:28,ty:10},{tx:28,ty:12},{tx:11,ty:6,premium:1,cost:170},{tx:5,ty:12,premium:1,cost:180}],
      hpMul: 3.85, waves: [
        { name: 'FIRST THROW',      groups: [['windup', 26, 0.26], ['scout', 22, 0.14]] },
        { name: 'PRIZE SHIELDS',    groups: [['balloon', 10, 0.55], ['lancer', 14, 0.26], ['windup', 16, 0.24]] },
        { name: 'THE RINGMASTER',   groups: [['ringmaster', 2, 2.4], ['windup', 22, 0.22], ['armored', 10, 0.36]] },
        { name: 'STALL LINE',       groups: [['armored', 16, 0.32], ['shielded', 14, 0.30], ['balloon', 8, 0.50]] },
        { name: 'DOUBLE THROW',     groups: [['ringmaster', 3, 2.0], ['razor', 30, 0.08], ['lancer', 16, 0.22]] },
        { name: 'WIND-UP LANES',    groups: [['windup', 44, 0.13], ['balloon', 12, 0.42], ['bulwark', 5, 0.86]] },
        { name: 'HEAVY PRIZES',     groups: [['juggernaut', 5, 1.0], ['ringmaster', 3, 1.8], ['armored', 14, 0.30], ['mender', 5, 0.56]] },
        { name: 'RING SWARM',       groups: [['razor', 36, 0.07], ['interceptor', 20, 0.12], ['windup', 28, 0.14], ['ringmaster', 2, 2.2]] },
        { name: 'JACKPOT CROWD',    groups: [['armored', 18, 0.28], ['bulwark', 6, 0.80], ['balloon', 14, 0.40], ['ringmaster', 3, 1.8], ['juggernaut', 4, 0.98]] },
        { name: 'GRAND PRIZE',      groups: [['windup', 36, 0.14], ['balloon', 16, 0.36], ['ringmaster', 4, 1.6], ['shielded', 14, 0.28], ['juggernaut', 6, 0.90], ['mender', 6, 0.56]] },
      ],
    }),
    L4({
      id: 'carousel', name: 'CAROUSEL', short: 'Carousel', variant: 'carousel',
      blurb: 'The midway spirals around a haunted carousel. When it spins up, ships speed past and nearby turrets go dizzy.',
      fair: { carousel: { tx: 16, ty: 8, radius: 112, disc: 40, first: 9, every: 12, warn: 1.4, spin: 3.4, boost: 1.5 } },
      paths: [
        [[0, 13], [4, 13], [4, 3], [28, 3], [28, 13], [10, 13], [10, 5], [22, 5], [22, 11], [16, 11]],
      ],
      pads: [{tx:2,ty:11},{tx:5,ty:5},{tx:7,ty:4},{tx:11,ty:4},{tx:11,ty:11},{tx:13,ty:4},{tx:13,ty:8},{tx:13,ty:12},{tx:16,ty:6},{tx:16,ty:10},{tx:19,ty:8},{tx:21,ty:4},{tx:21,ty:12},{tx:25,ty:4},{tx:25,ty:12},{tx:27,ty:5},{tx:27,ty:10},{tx:19,ty:4,premium:1,cost:180},{tx:19,ty:12,premium:1,cost:190}],
      hpMul: 4.0, waves: [
        { name: 'ALL ABOARD',       groups: [['windup', 28, 0.24], ['scout', 24, 0.13], ['balloon', 8, 0.55]] },
        { name: 'PAINTED PONIES',   groups: [['horse', 8, 0.70], ['windup', 20, 0.24]] },
        { name: 'ROUND AND ROUND',  groups: [['lancer', 18, 0.24], ['balloon', 10, 0.46], ['horse', 6, 0.80]] },
        { name: 'BRASS RING',       groups: [['ringmaster', 2, 2.4], ['horse', 8, 0.66], ['armored', 12, 0.34]] },
        { name: 'DIZZY SPELL',      groups: [['razor', 32, 0.08], ['shielded', 14, 0.30], ['horse', 8, 0.62], ['windup', 18, 0.22]] },
        { name: 'STAMPEDE',         groups: [['horse', 14, 0.50], ['interceptor', 18, 0.12], ['balloon', 10, 0.44]] },
        { name: 'HEAVY PLATFORM',   groups: [['juggernaut', 5, 1.0], ['horse', 8, 0.70], ['ringmaster', 3, 1.9], ['mender', 5, 0.56]] },
        { name: 'CALLIOPE SWARM',   groups: [['windup', 42, 0.13], ['razor', 30, 0.08], ['balloon', 12, 0.40], ['horse', 8, 0.62]] },
        { name: 'LAST LAP',         groups: [['armored', 16, 0.28], ['bulwark', 6, 0.80], ['horse', 12, 0.52], ['ringmaster', 3, 1.8], ['juggernaut', 4, 0.98]] },
        { name: 'MERRY-GO-ROUND',   groups: [['windup', 34, 0.14], ['balloon', 16, 0.36], ['horse', 14, 0.46], ['ringmaster', 4, 1.6], ['shielded', 12, 0.28], ['juggernaut', 6, 0.90]] },
      ],
    })
  );

  /* ---------- story script (Oakens never speaks, Nebula is "he", Joe is a collector, not a traitor) ---------- */
  const J = (text, name) => ({ who: 'joe', title: 'BAZOOKA JOE', name: name || 'The Carnival', text, rgb: '255,170,60' });
  const N = (text, name) => ({ who: 'nebula', title: 'DR. NEBULA', name: name || 'The Station', text });
  C.story4 = {
    intro: [
      N("The signal's source is dead ahead. It isn't a distress call after all... it's a music box. Playing a waltz.", 'The Signal'),
      J("Step right up, Doctor! Tickets are free... leaving is the part that costs.", 'The Gates'),
      N("Joe? You built half of our guns. What are you doing out here?", 'The Gates'),
      J("Same thing I always do, Doc. Collecting. The best ships, the best guns, the best villains. I never picked a side.", 'The Collector'),
      N("You never worked for Edisar.", 'The Collector'),
      J("Never worked for him. Never worked for you, either. I work for the collection. And look what I landed!", 'The Collector'),
      J("Meet my star attraction. Say hi, Commander! Don't mind the strings, he's just shy.", 'Star Attraction'),
      N("That's Edisar's flagship. Joe, what did you do to him?", 'Star Attraction'),
      J("Nothing he didn't have coming. And that Starforge Reactor of yours, Doc? Finest piece I ever saw. Win it fair and square. Games first.", 'The Prize'),
      N("It's not a prize, Joe. Oakens... we go in. We shut this circus down.", 'The Prize'),
    ],
    lv30: [
      J("Welcome to the Ticket Booth! Everybody gets a free souvenir. Mostly their last one."),
      N("Hold the line, Oakens. Nobody pays full price for Joe's tickets."),
    ],
    lv31: [
      J("Ring Toss! Land a ring on a ship and it wins a shiny shield. Land it on your turrets... well, nobody ever does."),
      N("Those rings shield and speed up anything inside them. Kill ships before they reach a ring, or burn them while they stand in it."),
    ],
    lv32: [
      J("Round and round we go! The Carousel loves company. It just hates a crowded turret."),
      N("When it spins up, the turrets on its platform go dizzy and ships riding it get a speed boost. Plan around it."),
    ],
    ringTip: N("A Ringmaster! He throws shields over nearby ships. Pulse and Railgun cut straight through him.", 'Ringmaster'),
    horseTip: N("Carousel Horses gallop in bursts. Tesla and Pulse crack their paint. Missiles just bounce off.", 'Carousel Horse'),
    crawlTease: 'TO BE CONTINUED',
  };
})();
