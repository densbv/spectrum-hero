const CACHE_NAME = "spectrum-hero-v38";
const ASSETS = [
  "/spectrum-hero/",
  "/spectrum-hero/index.html",
  "/spectrum-hero/style.css",
  "/spectrum-hero/manifest.json",
  "/spectrum-hero/src/main.js",
  "/spectrum-hero/src/Game.js",
  "/spectrum-hero/src/Bullet.js",
  "/spectrum-hero/src/Meteor.js",
  "/spectrum-hero/src/Crystal.js",
  "/spectrum-hero/src/Starfield.js",
  "/spectrum-hero/src/Enemy.js",
  "/spectrum-hero/src/Hero.js",
  "/spectrum-hero/src/HUD.js",
  "/spectrum-hero/assets/ships/ship_4.png",
  "/spectrum-hero/assets/icons/icon-512.png",
  "/spectrum-hero/assets/icons/icon-192.png",
  "/spectrum-hero/assets/crystals/crystal-green3.png",
  "/spectrum-hero/assets/icons/laserGreen14.png",
  "/spectrum-hero/assets/icons/armor_icon.png",
  "/spectrum-hero/assets/meteors/meteorGrey_big1.png",
  "/spectrum-hero/assets/meteors/meteorGrey_big2.png",
  "/spectrum-hero/assets/meteors/meteorGrey_big3.png",
  "/spectrum-hero/assets/meteors/meteorGrey_big4.png",
  "/spectrum-hero/assets/meteors/meteorGrey_med1.png",
  "/spectrum-hero/assets/meteors/meteorGrey_med2.png",
  "/spectrum-hero/assets/enemys/1.png",
  "/spectrum-hero/assets/enemys/2B.png",
  "/spectrum-hero/assets/enemys/3B.png",
  "/spectrum-hero/assets/enemys/4B.png",
  "/spectrum-hero/assets/enemys/6.png",
  "/spectrum-hero/assets/enemys/8B.png",
  "/spectrum-hero/assets/icons/laserGreen15.png",
  "/spectrum-hero/src/MeteorDebris.js",
  "/spectrum-hero/src/Sound.js",
  "/spectrum-hero/assets/meteors/meteorGreyDebris.png",
  "/spectrum-hero/assets/crystals/crystal-blue3.png",


];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request);
    })
  );
});
