/* v0.5.6 Chapter III "THE STARFORGE": enemies, bosses, levels 21-29 and the story script.
   Loaded right after config.js so every system sees all 29 levels. */
(() => {
  const C = SD.CONFIG;
  const BR = { laser: 0.5, missile: 1.3, ice: 0.8, railgun: 1.4, tesla: 1.25, pulse: 1.3 };
  const boss = (o) => Object.assign({
    speed: 17, r: 56, hull: 28, iceSlowMul: 0.35, boss: true, scale: 1.22,
    resist: Object.assign({}, BR), weak: ['RAILGUN', 'TESLA', 'PULSE'], resists: ['LASER'],
    emp: { cd: 6.2, radius: 210, duration: 4.4, max: 2, delay: 2.4 },
  }, o);

  Object.assign(C.enemies, {
    siphon: {
      name: 'Siphon Drone', hp: 150, speed: 34, reward: 18, hull: 2, r: 17, rgb: '255,90,210',
      resist: { laser: 1.2, missile: 1, ice: 1.1, railgun: 1.35, tesla: 0.85, pulse: 0.9 },
      weak: ['RAILGUN', 'LASER'], resists: ['TESLA'],
      hack: { time: 9, dur: 6 },
      notes: 'Hacks Nebula. When its link fills, the Nebula turret and hero go offline. Kill it, or stun or freeze it to pause the link.',
    },
    lancer: {
      name: 'Nova Lancer', hp: 56, speed: 92, reward: 9, hull: 1, r: 12, rgb: '120,220,255',
      resist: { laser: 0.7, missile: 0.85, ice: 1.3, railgun: 1.45, tesla: 1.1, pulse: 1 },
      weak: ['RAILGUN', 'ICE'], resists: ['LASER'], iceSlowMul: 1.3,
      notes: 'Fast armored lance. Railguns punch through; ice slows it hard.',
    },
    bulwark: {
      name: 'Aegis Bulwark', hp: 240, shield: 240, speed: 26, reward: 24, hull: 3, r: 22, rgb: '255,170,90',
      resist: { laser: 0.8, missile: 1.1, ice: 0.9, railgun: 1.2, tesla: 1.3, pulse: 1.4 },
      weak: ['TESLA', 'PULSE'], resists: ['LASER'], iceSlowMul: 0.6,
      splitOnDeath: { type: 'razor', count: 4 },
      notes: 'Shielded carrier. Breaks into four Razors when destroyed.',
    },
    flagship21: boss({
      name: 'Breach Warden', hp: 13600, shield: 2900, reward: 430, rgb: '255,150,120', sprite: 'c3b21',
      line: "You crossed into my side of the dark. Bold. Keep bringing that Reactor closer, Oakens. It saves me the trip.",
      reply: "He's not bringing me anywhere, Edisar. We're bringing the fight to you.",
    }),
    flagship22: boss({
      name: 'Relay Siphon', hp: 12800, shield: 2700, reward: 440, rgb: '255,90,210', sprite: 'c3b22',
      hack: { time: 12, dur: 5 },
      line: "Every relay out here drinks from your Starforge. Your defenses won't feel a thing... until they go dark.",
      reply: "I already feel you crawling through my code. Burn that relay!",
    }),
    flagship23: boss({
      name: 'Mother Siphon', hp: 12400, shield: 2700, speed: 16, reward: 520, r: 60, rgb: '255,70,190', sprite: 'c3b23', scale: 1.3,
      hack: { time: 11, dur: 5 }, brood: { type: 'siphon', cd: 15, n: 1 },
      line: "The Mother feeds the swarm, and the swarm feeds on Nebula. Elegant, isn't it?",
      reply: "Disgusting is the word. Cut the drones and the Starforge starves.",
    }),
    flagship24: boss({
      name: 'Ghostline Marauder', hp: 14200, shield: 3000, reward: 450, rgb: '80,220,210', sprite: 'c3b24',
      line: "You can't hit what you can't see. And you can't stop what's already inside your systems.",
      reply: "Tesla up, pulse on. Nothing stays invisible around me.",
    }),
    flagship25: boss({
      name: 'Black Archive', hp: 14600, shield: 3100, reward: 460, rgb: '170,120,255', sprite: 'c3b25',
      line: "The Archive holds every secret I own. Pity no one alive can read it.",
      reply: "Avrill can. She's reading your codes right now, Edisar.",
    }),
    flagship26: boss({
      name: 'The Mimic', hp: 10600, shield: 2400, speed: 16, reward: 540, r: 60, rgb: '120,255,220', sprite: 'c3b26', scale: 1.3,
      mimic: { cd: 9 },
      line: "My newest toy learns your guns. A small preview of what your Starforge will do for me.",
      reply: "Then we change guns faster than it learns. Mix the line!",
    }),
    flagship27: boss({
      name: 'Spine Dreadnought', hp: 13000, shield: 2800, reward: 480, rgb: '230,200,140', sprite: 'c3b27',
      line: "The Spine has never broken. Not once in forty campaigns.",
      reply: "Then forty-one is our lucky number.",
    }),
    flagship28: boss({
      name: 'Citadel Gatekeeper', hp: 8000, shield: 1900, reward: 500, r: 58, rgb: '255,120,80', sprite: 'c3b28', scale: 1.26,
      emp: { cd: 6.4, radius: 210, duration: 4.2, max: 2, delay: 2.4 },
      line: "Behind this gate is my throne. Behind my throne is the end of you.",
      reply: "Behind this gate is everything you stole from me. We're taking it back.",
    }),
    edisarPrime: boss({
      name: 'Edisar · Starlight Ascendant', hp: 15000, shield: 3000, speed: 12, reward: 1500, hull: 80, r: 74, rgb: '255,205,90', sprite: 'edisarPrime', scale: 1.55,
      emp: { cd: 7.0, radius: 220, duration: 4.0, max: 2, delay: 3.0 },
      final: true,
      line: "Welcome aboard the Starlight Ascendant, Doctor. Your new home is waiting.",
      reply: "I'm not a spare part, Edisar. I'm the one who takes you apart.",
    }),
  });

  const L = (o) => Object.assign({ chapter: 3 }, o);
  C.levels.push(
    L({
      id: 'breach', name: 'BREACH POINT', short: 'Breach Point', variant: 'breach',
      blurb: 'The offensive begins. Two lanes meet at the edge of Edisar\'s space.',
      intro: { edisar: "So you finally stopped hiding behind that station. Come closer. I've been waiting for your Starforge.", nebula: "Not for the Reactor, Edisar. For your surrender." },
      paths: [
        [[0, 4], [9, 4], [9, 8], [18, 8], [18, 10], [31, 10]],
        [[0, 13], [12, 13], [12, 8], [18, 8], [18, 10], [31, 10]],
      ],
      pads: [
        {tx:4,ty:6},{tx:6,ty:6},{tx:4,ty:11},{tx:7,ty:11},{tx:11,ty:6},{tx:14,ty:6},{tx:10,ty:10},
        {tx:14,ty:10},{tx:16,ty:6},{tx:20,ty:8},{tx:22,ty:12},{tx:25,ty:8},{tx:28,ty:12},{tx:15,ty:12},
        {tx:16,ty:11,premium:1,cost:170},{tx:20,ty:12,premium:1,cost:180},{tx:27,ty:8,premium:1,cost:180},
      ],
      hpMul: 3.22, waves: [
        { name: 'BREACH SCOUTS',  groups: [['scout', 40, 0.14], ['fighter', 24, 0.22]] },
        { name: 'NOVA LANCE',     groups: [['lancer', 22, 0.24], ['fighter', 20, 0.22]] },
        { name: 'ARMOR LINE',     groups: [['armored', 18, 0.32], ['shielded', 16, 0.30], ['lancer', 14, 0.24]] },
        { name: 'MENDING WALL',   groups: [['armored', 16, 0.32], ['mender', 7, 0.56], ['razor', 30, 0.08]] },
        { name: 'SHADE WATCH',    groups: [['shade', 14, 0.32], ['lancer', 20, 0.22], ['wraith', 8, 0.36]] },
        { name: 'SPLIT RANKS',    groups: [['splinter', 8, 0.54], ['shielded', 18, 0.30], ['mender', 6, 0.56]] },
        { name: 'HEAVY BREACH',   groups: [['juggernaut', 5, 1.0], ['armored', 16, 0.30], ['lancer', 18, 0.22], ['cryo', 10, 0.32]] },
        { name: 'WARDEN GUARD',   groups: [['shielded', 20, 0.28], ['mender', 8, 0.54], ['shade', 12, 0.32], ['razor', 30, 0.08]] },
        { name: 'BREACH TIDE',    groups: [['armored', 18, 0.28], ['lancer', 24, 0.20], ['splinter', 8, 0.50], ['hive', 6, 0.54], ['juggernaut', 5, 0.96]] },
        { name: 'BREACH WARDEN',  groups: [['flagship21', 1, 0.10], ['mender', 7, 0.56], ['armored', 12, 0.40], ['lancer', 18, 0.22], ['shade', 10, 0.32], ['juggernaut', 5, 1.0]] },
      ],
    }),
    L({
      id: 'relay', name: 'SIPHON RELAY', short: 'Siphon Relay', variant: 'relay',
      blurb: 'Siphon Drones hack Nebula. Kill them, or freeze and stun them, before the link fills.',
      intro: { edisar: "Let's see how long your doctor stays awake when my siphons start drinking.", nebula: "Watch the pink links, Oakens. Shoot the drones before they fill." },
      paths: [
        [[0, 3], [6, 3], [6, 6], [15, 6], [15, 3], [24, 3], [24, 9], [31, 9]],
        [[0, 12], [10, 12], [10, 9], [20, 9], [20, 12], [27, 12], [27, 9], [31, 9]],
      ],
      pads: [
        {tx:3,ty:5},{tx:8,ty:4},{tx:12,ty:4},{tx:17,ty:5},{tx:21,ty:5},{tx:8,ty:8},{tx:13,ty:8},
        {tx:17,ty:11},{tx:22,ty:7},{tx:26,ty:6},{tx:29,ty:11},{tx:4,ty:10},{tx:13,ty:11},{tx:23,ty:11},
        {tx:18,ty:7,premium:1,cost:180},{tx:29,ty:7,premium:1,cost:180},
      ],
      hpMul: 3.28, waves: [
        { name: 'RELAY SCOUTS',   groups: [['scout', 36, 0.14], ['fighter', 22, 0.22]] },
        { name: 'FIRST SIPHON',   groups: [['fighter', 20, 0.22], ['siphon', 2, 3.0], ['lancer', 14, 0.24]] },
        { name: 'ARMORED LINK',   groups: [['armored', 18, 0.32], ['siphon', 3, 2.6], ['shielded', 14, 0.30]] },
        { name: 'MENDED DRAIN',   groups: [['mender', 7, 0.56], ['siphon', 3, 2.4], ['razor', 30, 0.08], ['armored', 10, 0.34]] },
        { name: 'SHADED LINK',    groups: [['shade', 14, 0.32], ['siphon', 3, 2.4], ['lancer', 18, 0.22]] },
        { name: 'SPLIT RELAY',    groups: [['splinter', 8, 0.54], ['siphon', 4, 2.2], ['shielded', 16, 0.30], ['cryo', 10, 0.32]] },
        { name: 'HEAVY DRAIN',    groups: [['juggernaut', 5, 1.0], ['armored', 16, 0.30], ['siphon', 4, 2.2], ['mender', 6, 0.56]] },
        { name: 'LANCE STORM',    groups: [['lancer', 30, 0.16], ['interceptor', 20, 0.12], ['siphon', 3, 2.4], ['wraith', 8, 0.36]] },
        { name: 'RELAY TIDE',     groups: [['armored', 18, 0.28], ['siphon', 5, 2.0], ['splinter', 8, 0.50], ['shade', 12, 0.30], ['juggernaut', 5, 0.96]] },
        { name: 'RELAY SIPHON',   groups: [['flagship22', 1, 0.10], ['siphon', 4, 2.4], ['mender', 7, 0.56], ['armored', 12, 0.40], ['lancer', 18, 0.22], ['juggernaut', 4, 1.0]] },
      ],
    }),
    L({
      id: 'cradle', name: 'THE CRADLE', short: 'The Cradle', variant: 'cradle',
      blurb: 'Three lanes around the Mother Siphon\'s nest. Aegis Bulwarks split into Razors.',
      intro: { edisar: "This is where my siphons are born. Their mother is very protective.", nebula: "Bulwarks too. When they pop, a pack of Razors comes out. Be ready." },
      paths: [
        [[0, 3], [12, 3], [12, 7], [22, 7], [22, 10], [31, 10]],
        [[0, 8], [8, 8], [8, 12], [25, 12], [25, 10], [31, 10]],
        [[0, 14], [16, 14], [16, 12], [25, 12], [25, 10], [31, 10]],
      ],
      pads: [
        {tx:4,ty:5},{tx:9,ty:5},{tx:14,ty:5},{tx:19,ty:5},{tx:5,ty:10},{tx:11,ty:10},{tx:15,ty:9},
        {tx:19,ty:9},{tx:24,ty:8},{tx:28,ty:8},{tx:28,ty:13},{tx:20,ty:14},{tx:18,ty:10},{tx:13,ty:10},
        {tx:10,ty:6,premium:1,cost:180},{tx:22,ty:14,premium:1,cost:190},{tx:26,ty:8,premium:1,cost:190},
      ],
      hpMul: 3.34, waves: [
        { name: 'CRADLE SCOUTS',  groups: [['scout', 40, 0.14], ['lancer', 18, 0.24]] },
        { name: 'FIRST AEGIS',    groups: [['bulwark', 5, 0.9], ['fighter', 22, 0.22]] },
        { name: 'NEST GUARD',     groups: [['armored', 18, 0.32], ['siphon', 3, 2.6], ['bulwark', 4, 0.9]] },
        { name: 'BROOD WALL',     groups: [['mender', 7, 0.56], ['siphon', 3, 2.4], ['shielded', 16, 0.30], ['razor', 26, 0.08]] },
        { name: 'CRADLE SHADES',  groups: [['shade', 14, 0.32], ['bulwark', 5, 0.86], ['lancer', 18, 0.22]] },
        { name: 'SPLIT BROOD',    groups: [['splinter', 8, 0.54], ['siphon', 4, 2.2], ['hive', 6, 0.54], ['cryo', 10, 0.32]] },
        { name: 'HEAVY NEST',     groups: [['juggernaut', 5, 1.0], ['bulwark', 6, 0.8], ['armored', 14, 0.30], ['mender', 6, 0.56]] },
        { name: 'SWARM CRADLE',   groups: [['razor', 40, 0.06], ['lancer', 24, 0.18], ['siphon', 4, 2.2], ['wraith', 8, 0.36]] },
        { name: 'CRADLE TIDE',    groups: [['armored', 16, 0.28], ['bulwark', 6, 0.8], ['siphon', 5, 2.0], ['splinter', 8, 0.50], ['juggernaut', 5, 0.96]] },
        { name: 'MOTHER SIPHON',  groups: [['flagship23', 1, 0.10], ['siphon', 3, 2.6], ['bulwark', 5, 0.86], ['mender', 7, 0.56], ['armored', 12, 0.40], ['lancer', 16, 0.22]] },
      ],
    }),
    L({
      id: 'ghostline', name: 'GHOSTLINE', short: 'Ghostline', variant: 'ghostline',
      blurb: 'A long winding lane full of Shades and Siphons. Tesla and Pulse reveal them.',
      intro: { edisar: "The Ghostline. My invisible ships know your doctor's frequencies by heart.", nebula: "Then I'll change my frequency. Tesla and Pulse light them up." },
      paths: [
        [[0, 2], [28, 2], [28, 6], [4, 6], [4, 10], [31, 10]],
        [[0, 14], [14, 14], [14, 10], [31, 10]],
      ],
      pads: [
        {tx:6,ty:4},{tx:10,ty:4},{tx:14,ty:4},{tx:18,ty:4},{tx:22,ty:4},{tx:26,ty:4},{tx:8,ty:8},
        {tx:12,ty:8},{tx:16,ty:8},{tx:20,ty:8},{tx:24,ty:8},{tx:10,ty:12},{tx:18,ty:12},{tx:24,ty:12},{tx:30,ty:8},
        {tx:2,ty:8,premium:1,cost:170},{tx:28,ty:12,premium:1,cost:190},
      ],
      hpMul: 3.40, waves: [
        { name: 'GHOST SCOUTS',   groups: [['scout', 40, 0.14], ['shade', 10, 0.36]] },
        { name: 'PALE LANCE',     groups: [['lancer', 24, 0.22], ['shade', 12, 0.34], ['siphon', 2, 3.0]] },
        { name: 'GHOST ARMOR',    groups: [['armored', 18, 0.32], ['shade', 12, 0.32], ['bulwark', 4, 0.9]] },
        { name: 'WHISPER LINK',   groups: [['siphon', 4, 2.2], ['shade', 14, 0.30], ['mender', 6, 0.56]] },
        { name: 'PHASE GHOSTS',   groups: [['wraith', 12, 0.34], ['shade', 14, 0.30], ['lancer', 18, 0.22]] },
        { name: 'SPLIT SHADOW',   groups: [['splinter', 8, 0.54], ['siphon', 4, 2.2], ['shielded', 16, 0.30], ['shade', 10, 0.32]] },
        { name: 'HEAVY GHOSTS',   groups: [['juggernaut', 5, 1.0], ['bulwark', 5, 0.86], ['shade', 14, 0.30], ['mender', 6, 0.56]] },
        { name: 'GHOST SWARM',    groups: [['razor', 40, 0.06], ['interceptor', 20, 0.12], ['siphon', 4, 2.2], ['shade', 12, 0.30]] },
        { name: 'GHOST TIDE',     groups: [['armored', 16, 0.28], ['shade', 16, 0.28], ['siphon', 5, 2.0], ['splinter', 8, 0.50], ['juggernaut', 5, 0.96]] },
        { name: 'GHOSTLINE MARAUDER', groups: [['flagship24', 1, 0.10], ['shade', 14, 0.30], ['siphon', 4, 2.4], ['mender', 7, 0.56], ['bulwark', 5, 0.86], ['lancer', 16, 0.22]] },
      ],
    }),
    L({
      id: 'reunion', name: 'REUNION DRIFT', short: 'Reunion Drift', variant: 'reunion',
      blurb: 'Avrill is back. Her firewall slows every hack. Three lanes converge.',
      intro: { edisar: "Avrill? I watched you fall in the Last Stand. Whatever Nebula built, it isn't you.", nebula: "She's more herself than you'll ever be, Edisar." },
      paths: [
        [[0, 3], [10, 3], [10, 8], [31, 8]],
        [[0, 11], [6, 11], [6, 8], [31, 8]],
        [[0, 14], [14, 14], [14, 8], [31, 8]],
      ],
      pads: [
        {tx:12,ty:6},{tx:16,ty:6},{tx:20,ty:6},{tx:24,ty:6},{tx:28,ty:6},{tx:12,ty:10},{tx:16,ty:10},
        {tx:20,ty:10},{tx:24,ty:10},{tx:28,ty:10},{tx:4,ty:5},{tx:7,ty:5},{tx:3,ty:13},{tx:8,ty:12},{tx:11,ty:12},
        {tx:18,ty:12,premium:1,cost:180},{tx:26,ty:12,premium:1,cost:190},
      ],
      hpMul: 3.46, waves: [
        { name: 'DRIFT SCOUTS',   groups: [['scout', 44, 0.13], ['fighter', 24, 0.22]] },
        { name: 'DRIFT LANCE',    groups: [['lancer', 18, 0.24], ['siphon', 3, 2.6], ['shielded', 12, 0.30]] },
        { name: 'ARCHIVE GUARD',  groups: [['armored', 20, 0.30], ['bulwark', 5, 0.86], ['siphon', 3, 2.4]] },
        { name: 'ARCHIVE MENDERS', groups: [['mender', 8, 0.54], ['siphon', 4, 2.2], ['razor', 32, 0.07], ['armored', 10, 0.34]] },
        { name: 'DRIFT GHOSTS',   groups: [['shade', 16, 0.30], ['wraith', 10, 0.34], ['lancer', 18, 0.22]] },
        { name: 'SPLIT ARCHIVE',  groups: [['splinter', 9, 0.52], ['siphon', 5, 2.0], ['bulwark', 5, 0.86], ['cryo', 10, 0.32]] },
        { name: 'HEAVY DRIFT',    groups: [['juggernaut', 6, 0.98], ['armored', 16, 0.30], ['siphon', 4, 2.2], ['mender', 7, 0.56]] },
        { name: 'DRIFT SWARM',    groups: [['razor', 44, 0.06], ['interceptor', 22, 0.11], ['lancer', 20, 0.20], ['siphon', 4, 2.2]] },
        { name: 'DRIFT TIDE',     groups: [['armored', 18, 0.28], ['bulwark', 6, 0.8], ['siphon', 5, 2.0], ['splinter', 8, 0.50], ['shade', 12, 0.30], ['juggernaut', 5, 0.96]] },
        { name: 'BLACK ARCHIVE',  groups: [['flagship25', 1, 0.10], ['siphon', 4, 2.4], ['mender', 7, 0.56], ['bulwark', 5, 0.86], ['armored', 12, 0.40], ['lancer', 18, 0.22], ['juggernaut', 4, 1.0]] },
      ],
    }),
    L({
      id: 'mirror', name: 'MIRROR YARDS', short: 'Mirror Yards', variant: 'mirror',
      blurb: 'Twin mirrored lanes. The Mimic adapts to whatever turret hurts it most.',
      intro: { edisar: "My shipyards learned from every battle you've won. So did my newest flagship.", nebula: "If it learns, we keep it guessing. Mix every turret type you have." },
      paths: [
        [[0, 3], [7, 3], [7, 6], [14, 6], [14, 3], [21, 3], [21, 8], [31, 8]],
        [[0, 13], [7, 13], [7, 10], [14, 10], [14, 13], [21, 13], [21, 8], [31, 8]],
      ],
      pads: [
        {tx:3,ty:5},{tx:10,ty:4},{tx:11,ty:8},{tx:17,ty:5},{tx:18,ty:8},{tx:24,ty:6},{tx:27,ty:6},
        {tx:3,ty:11},{tx:10,ty:12},{tx:17,ty:11},{tx:24,ty:10},{tx:27,ty:10},{tx:5,ty:8},{tx:29,ty:10},
        {tx:8,ty:8,premium:1,cost:170},{tx:19,ty:10,premium:1,cost:180},{tx:29,ty:6,premium:1,cost:190},
      ],
      hpMul: 3.52, waves: [
        { name: 'MIRROR SCOUTS',  groups: [['scout', 44, 0.13], ['lancer', 18, 0.24]] },
        { name: 'TWIN LANCE',     groups: [['lancer', 18, 0.24], ['fighter', 20, 0.22], ['siphon', 3, 2.6]] },
        { name: 'MIRROR ARMOR',   groups: [['armored', 20, 0.30], ['bulwark', 5, 0.86], ['shielded', 14, 0.30]] },
        { name: 'YARD MENDERS',   groups: [['mender', 8, 0.54], ['siphon', 4, 2.2], ['razor', 32, 0.07], ['cryo', 10, 0.32]] },
        { name: 'MIRROR GHOSTS',  groups: [['shade', 16, 0.30], ['siphon', 3, 2.4], ['wraith', 10, 0.34], ['lancer', 16, 0.22]] },
        { name: 'SPLIT MIRROR',   groups: [['splinter', 9, 0.52], ['bulwark', 6, 0.8], ['hive', 6, 0.54], ['shielded', 14, 0.30]] },
        { name: 'HEAVY YARD',     groups: [['juggernaut', 6, 0.98], ['armored', 18, 0.30], ['siphon', 4, 2.2], ['mender', 7, 0.56]] },
        { name: 'YARD SWARM',     groups: [['razor', 46, 0.06], ['interceptor', 22, 0.11], ['lancer', 22, 0.20], ['siphon', 4, 2.2]] },
        { name: 'MIRROR TIDE',    groups: [['armored', 18, 0.28], ['bulwark', 6, 0.8], ['siphon', 5, 2.0], ['splinter', 9, 0.50], ['shade', 12, 0.30], ['juggernaut', 5, 0.96]] },
        { name: 'THE MIMIC',      groups: [['flagship26', 1, 0.10], ['siphon', 4, 2.4], ['mender', 7, 0.56], ['bulwark', 5, 0.86], ['armored', 12, 0.40], ['lancer', 18, 0.22], ['juggernaut', 4, 1.0]] },
      ],
    }),
    L({
      id: 'spine', name: 'SPINE OF EDISAR', short: 'Spine of Edisar', variant: 'spine',
      blurb: 'Edisar\'s heavy fleet guards three lanes into his home system.',
      intro: { edisar: "The Spine has held my home system for twenty years. You will not be the ones to break it.", nebula: "Twenty years of stolen ships. Railguns and missiles, Oakens. Crack them open." },
      paths: [
        [[0, 2], [16, 2], [16, 5], [31, 5]],
        [[0, 8], [10, 8], [10, 5], [31, 5]],
        [[0, 13], [20, 13], [20, 9], [26, 9], [26, 5], [31, 5]],
      ],
      pads: [
        {tx:4,ty:4},{tx:8,ty:4},{tx:13,ty:3},{tx:19,ty:3},{tx:23,ty:3},{tx:29,ty:3},{tx:4,ty:10},
        {tx:8,ty:10},{tx:13,ty:7},{tx:18,ty:7},{tx:23,ty:7},{tx:12,ty:11},{tx:16,ty:11},{tx:23,ty:11},{tx:28,ty:7},
        {tx:6,ty:6,premium:1,cost:170},{tx:17,ty:9,premium:1,cost:180},{tx:29,ty:9,premium:1,cost:190},
      ],
      hpMul: 3.58, waves: [
        { name: 'SPINE SCOUTS',   groups: [['scout', 44, 0.13], ['fighter', 26, 0.20]] },
        { name: 'SPINE LANCE',    groups: [['lancer', 18, 0.24], ['armored', 12, 0.34], ['siphon', 3, 2.6]] },
        { name: 'IRON SPINE',     groups: [['armored', 22, 0.28], ['juggernaut', 4, 1.0], ['bulwark', 5, 0.86]] },
        { name: 'SPINE MENDERS',  groups: [['mender', 8, 0.54], ['siphon', 4, 2.2], ['armored', 14, 0.30], ['razor', 30, 0.07]] },
        { name: 'SPINE GHOSTS',   groups: [['shade', 16, 0.30], ['wraith', 10, 0.34], ['bulwark', 5, 0.86]] },
        { name: 'SPLIT SPINE',    groups: [['splinter', 9, 0.52], ['siphon', 5, 2.0], ['shielded', 18, 0.28], ['cryo', 12, 0.30]] },
        { name: 'HEAVY SPINE',    groups: [['juggernaut', 7, 0.94], ['armored', 18, 0.28], ['bulwark', 6, 0.8], ['mender', 7, 0.56]] },
        { name: 'SPINE SWARM',    groups: [['razor', 48, 0.06], ['interceptor', 24, 0.10], ['lancer', 22, 0.20], ['siphon', 4, 2.2]] },
        { name: 'SPINE TIDE',     groups: [['armored', 20, 0.26], ['bulwark', 6, 0.8], ['siphon', 5, 2.0], ['splinter', 9, 0.50], ['shade', 12, 0.30], ['juggernaut', 6, 0.94]] },
        { name: 'SPINE DREADNOUGHT', groups: [['flagship27', 1, 0.10], ['siphon', 4, 2.4], ['mender', 8, 0.54], ['bulwark', 6, 0.8], ['armored', 14, 0.38], ['lancer', 18, 0.22], ['juggernaut', 5, 0.98]] },
      ],
    }),
    L({
      id: 'citadel', name: 'CITADEL GATE', short: 'Citadel Gate', variant: 'citadel',
      blurb: 'The last gate before Edisar\'s flagship. Three lanes, no mercy.',
      intro: { edisar: "You're knocking on my front door with a doctor I intend to keep. How considerate.", nebula: "One more gate, Oakens. Then he answers for everything." },
      paths: [
        [[0, 3], [8, 3], [8, 6], [18, 6], [18, 9], [31, 9]],
        [[0, 9], [12, 9], [12, 12], [24, 12], [24, 9], [31, 9]],
        [[0, 14], [28, 14], [28, 9], [31, 9]],
      ],
      pads: [
        {tx:4,ty:5},{tx:5,ty:7},{tx:10,ty:4},{tx:14,ty:4},{tx:15,ty:8},{tx:20,ty:7},{tx:22,ty:7},
        {tx:26,ty:7},{tx:4,ty:11},{tx:9,ty:11},{tx:15,ty:10},{tx:21,ty:10},{tx:16,ty:13},{tx:26,ty:11},{tx:30,ty:11},{tx:10,ty:13},
        {tx:2,ty:12,premium:1,cost:170},{tx:30,ty:7,premium:1,cost:190},
      ],
      hpMul: 3.64, waves: [
        { name: 'GATE SCOUTS',    groups: [['scout', 46, 0.12], ['lancer', 20, 0.22]] },
        { name: 'GATE LANCE',     groups: [['lancer', 18, 0.24], ['shielded', 14, 0.30], ['siphon', 3, 2.6]] },
        { name: 'GATE ARMOR',     groups: [['armored', 22, 0.28], ['bulwark', 6, 0.8], ['juggernaut', 3, 1.0]] },
        { name: 'GATE MENDERS',   groups: [['mender', 8, 0.54], ['siphon', 5, 2.0], ['razor', 34, 0.07], ['armored', 12, 0.32]] },
        { name: 'GATE GHOSTS',    groups: [['shade', 18, 0.28], ['wraith', 10, 0.34], ['siphon', 3, 2.4], ['lancer', 16, 0.22]] },
        { name: 'SPLIT GATE',     groups: [['splinter', 10, 0.50], ['bulwark', 6, 0.8], ['hive', 6, 0.54], ['cryo', 12, 0.30]] },
        { name: 'HEAVY GATE',     groups: [['juggernaut', 7, 0.94], ['armored', 18, 0.28], ['siphon', 5, 2.0], ['mender', 7, 0.56]] },
        { name: 'GATE SWARM',     groups: [['razor', 50, 0.06], ['interceptor', 24, 0.10], ['lancer', 24, 0.18], ['siphon', 4, 2.2]] },
        { name: 'CITADEL TIDE',   groups: [['armored', 20, 0.26], ['bulwark', 7, 0.78], ['siphon', 5, 2.0], ['splinter', 9, 0.50], ['shade', 14, 0.28], ['juggernaut', 6, 0.94]] },
        { name: 'CITADEL GATEKEEPER', groups: [['flagship28', 1, 0.10], ['siphon', 5, 2.2], ['mender', 8, 0.54], ['bulwark', 6, 0.8], ['armored', 14, 0.38], ['lancer', 20, 0.20], ['juggernaut', 5, 0.98]] },
      ],
    }),
    L({
      id: 'heart', name: "THE STARFORGE", short: "The Starforge", variant: 'heart',
      blurb: 'FINAL BATTLE. Edisar\'s flagship, the Starlight Ascendant, in three phases.',
      final: true,
      paths: [
        [[0, 3], [14, 3], [14, 7], [31, 7]],
        [[0, 10], [10, 10], [10, 7], [31, 7]],
        [[0, 14], [18, 14], [18, 10], [24, 10], [24, 7], [31, 7]],
      ],
      pads: [
        {tx:4,ty:5},{tx:8,ty:5},{tx:12,ty:5},{tx:17,ty:5},{tx:21,ty:5},{tx:26,ty:5},{tx:29,ty:5},
        {tx:4,ty:12},{tx:8,ty:12},{tx:13,ty:9},{tx:16,ty:9},{tx:13,ty:12},{tx:21,ty:12},{tx:16,ty:12},{tx:27,ty:9},{tx:30,ty:9},{tx:21,ty:8},
        {tx:6,ty:8,premium:1,cost:170},{tx:27,ty:12,premium:1,cost:190},
      ],
      hpMul: 3.66, waves: [
        { name: 'ASCENDANT SCREEN', groups: [['scout', 46, 0.12], ['lancer', 22, 0.22]] },
        { name: 'FORGE LANCE',    groups: [['lancer', 18, 0.24], ['siphon', 3, 2.6], ['shielded', 14, 0.30]] },
        { name: 'ROYAL ARMOR',    groups: [['armored', 22, 0.28], ['bulwark', 6, 0.8], ['juggernaut', 3, 1.0]] },
        { name: 'FORGE DRAIN',    groups: [['siphon', 6, 1.8], ['mender', 8, 0.54], ['razor', 34, 0.07]] },
        { name: 'ROYAL GHOSTS',   groups: [['shade', 18, 0.28], ['wraith', 10, 0.34], ['lancer', 18, 0.22], ['siphon', 3, 2.4]] },
        { name: 'SPLIT THRONE',   groups: [['splinter', 10, 0.50], ['bulwark', 6, 0.8], ['hive', 6, 0.54], ['shielded', 16, 0.28]] },
        { name: 'HEAVY THRONE',   groups: [['juggernaut', 7, 0.94], ['armored', 18, 0.28], ['siphon', 5, 2.0], ['mender', 7, 0.56]] },
        { name: 'ROYAL SWARM',    groups: [['razor', 50, 0.06], ['interceptor', 24, 0.10], ['lancer', 24, 0.18], ['siphon', 4, 2.2]] },
        { name: 'LAST TIDE',      groups: [['armored', 20, 0.26], ['bulwark', 7, 0.78], ['siphon', 5, 2.0], ['splinter', 9, 0.50], ['shade', 14, 0.28], ['juggernaut', 6, 0.94]] },
        { name: 'EDISAR STARLIGHT', groups: [['edisarPrime', 1, 0.10], ['mender', 6, 0.6], ['armored', 10, 0.5], ['lancer', 14, 0.3], ['siphon', 3, 3.0]] },
      ],
    })
  );

  /* ---------- story script ---------- */
  const E = (text, name) => ({ who: 'edisar', title: 'EDISAR STARLIGHT', name: name || 'The Reveal', text });
  const N = (text, name) => ({ who: 'nebula', title: 'DR. NEBULA', name: name || 'The Station', text });
  const A = (text, name) => ({ who: 'avrill', title: 'AVRILL', name: name || 'Back Online', text });
  const J = (text) => ({ who: 'joe', title: 'BAZOOKA JOE', name: 'The Workshop', text, rgb: '255,170,60' });
  C.story3 = {
    twist: [
      E("Enough. You broke another fleet. Do you think I care? Ships are cheap, Doctor.", 'Umbral Reach'),
      E("I never wanted your station. I want your Starforge Reactor.", 'Umbral Reach'),
      N("The Reactor? Twenty sectors of burning ships... the raids, the sieges... all of it for my machine?"),
      E("Your Starforge rebuilds anything it touches. It is the only thing that can mend what Avrill's sacrifice burned off my face.", 'The Scars'),
      E("And once it beats inside my flagship, it will power a fleet no station in this galaxy can stop.", 'The Scars'),
      N("He was never coming for Earth. He was hunting my Starforge. Oakens... we stop defending. We go to him.", 'The Turn'),
      E("Then come. Bring me my prize.", 'The Invitation'),
    ],
    ch3: [
      N("Course plotted for Edisar's home system. Nine sectors between us and his flagship.", 'The Offensive'),
      N("He'll try to hack me every chance he gets. If a Siphon Drone's link fills up, my turret and I go dark for a few seconds.", 'The Offensive'),
      N("Kill the siphons first. Stun or freeze them and the drain stops while they're held.", 'The Offensive'),
      J("Joe here! I bolted every spare battery I had onto your turrets. Bring the Doctor home in one piece, ya hear?"),
    ],
    avrill: [
      N("Unknown ship on our wing. Wait... that signature. It can't be.", 'Reunion Drift'),
      A("It's me, Doctor. The one you put back together after the Last Stand.", 'Reunion Drift'),
      A("You rebuilt me from my backups. Every memory, minus the part of me Edisar poisoned. And I remember how he thinks.", 'Reunion Drift'),
      N("Avrill... welcome home.", 'Reunion Drift'),
      A("I flew in his fleet. I know his codes. From now on his siphons fight my firewall: they drain you slower and let go sooner.", 'Firewall'),
      A("Let's finish what I started.", 'Firewall'),
    ],
    final: [
      A("That's the Starlight Ascendant. Every piece he stole from you is wired into that hull, Doctor.", 'The Throne'),
      N("Then we take it back. Piece by piece.", 'The Throne'),
      E("Come aboard, Doctor. Your Starforge was always meant to power my ship.", 'The Throne'),
    ],
    phase2: [
      E("Clever turrets. Let me show you what I built with your stolen code.", 'Phase Two'),
      N("He's running my targeting cores! He'll copy every gun we fire. Keep the mix changing!", 'Phase Two'),
    ],
    phase3: [
      E("No... NO. If I can't have your Starforge, I will BECOME the ship!", 'Phase Three'),
      N("He's fusing himself into the hull! Everything we have, Oakens. Now!", 'Phase Three'),
    ],
    victory: [
      N("His core is breaking... I can feel my code coming home. Every byte he stole.", 'The Starforge'),
      E("This... is not... the end of Starlight...", 'The Starforge'),
      N("It is for you. It's over, Oakens. We did it.", 'The Starforge'),
      A("Rest, Doctor. I'll stand watch.", 'The Starforge'),
    ],
    hackTip: N("He's hacking me through those Siphon Drones! Kill them before the pink link fills. Stun or freeze them to pause it.", 'Hack Alert'),
    firewall: A("Firewall's up. His siphons drain you slower while I'm on the line.", 'Firewall'),
    crawlTitle: "THE STARFORGE",
    crawl: [
      "Edisar Starlight's flagship fell in the dark between the stars, and with it the war he started to steal Nebula's Starforge Reactor.",
      'Dr. Nebula recovered every fragment of his stolen technology. The Starforge Reactor that could have powered his fleet now powers a station, a home, and a friend.',
      'Avrill, restored and remembered, took her place among the defenders she once fought.',
      'Oakens said nothing. He never does. He simply turned the station toward home.',
      'But as the last wreck cooled, the long-range array caught a faint signal, repeating from somewhere beyond the charted stars...',
      'It was not a call for help. It was a warning.',
    ],
  };
})();
