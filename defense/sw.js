/* Starlight: Last Station v0.6.0 — cache the app shell for offline / PWA play. */
const CACHE = 'starlight-td-v0.6.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './CREDITS.txt',
  './js/config.js',
  './js/chapter3-data.js',
  './js/chapter4-data.js',
  './js/ads.js',
  './js/audio.js',
  './js/input.js',
  './js/fx.js',
  './js/ui.js',
  './js/achievements.js',
  './js/daily.js',
  './js/skins.js',
  './js/game.js',
  './js/avrill.js',
  './js/juice.js',
  './js/galaxy.js',
  './js/arsenal.js',
  './js/forbidden.js',
  './js/skinart.js',
  './js/skinscreen.js',
  './js/chapter3.js',
  './js/chapter4.js',
  './js/tutorial.js',
  './js/scrolltext.js',
  './js/main.js',
  './js/pwa.js',
  './icons/icon-192.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/favicon-48.png',
  './assets/title-bg.jpg',
  './assets/crawl-bg.jpg',
  './assets/ending-art.jpg',
  './assets/hook-lair.jpg',
  './assets/edisar-scarred.jpg',
  './assets/bazooka-joe.jpg',
  './assets/bazooka-joe-valio.jpg',
  './assets/space-dimensions-retro.ogg',
  './assets/skyfire.ogg',
  './assets/without-fear.ogg',
  './assets/music-box-spooky-waltz.ogg',
  './assets/brave-pilots.ogg',
  './assets/battle-in-the-stars.ogg',
  './assets/deathmatch.ogg',
  './assets/space-heroes.ogg',
  './assets/victory-tune.ogg',
  './assets/defeated.ogg',
  './assets/evil-sacrifice-archenemies.ogg',
  './assets/megasong.ogg',
  './assets/phase-zero.ogg',
  './assets/boss-fight-2.ogg',
  './assets/epic-boss-battle.ogg',
  './assets/deck-fight.ogg',
  './assets/dark-avrill.jpg',
  './assets/avrill.jpg',
  './assets/dark-avrill-ship.png',
  './assets/dark-avrill-ship2.png',
  './assets/dark-avrill-ship3.png',
  './assets/nebula.jpg',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
