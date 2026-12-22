// Keeps the whole app on the iPad, so it opens with no internet. scripts/ipad.mjs fills in the
// version and the files. A newer version is saved whole beside the old one, and takes over the
// next time the app is opened (see core/ipad.svelte.ts), never while it's in use.
const VERSION = 'cfab8f6cd4e3';
const FILES = [
 "./",
 "./CREDITS.txt",
 "./apple-touch-icon.png",
 "./assets/index-BNtzFo_t.js",
 "./assets/index-CrorxvG4.css",
 "./assets/verovio.worker-DdOgtWUs.js",
 "./assets/vite-browser-external-CuY0UoaJ.js",
 "./favicon.ico",
 "./manifest.webmanifest",
 "./piano/A0.mp3",
 "./piano/A1.mp3",
 "./piano/A2.mp3",
 "./piano/A3.mp3",
 "./piano/A4.mp3",
 "./piano/A5.mp3",
 "./piano/A6.mp3",
 "./piano/A7.mp3",
 "./piano/C1.mp3",
 "./piano/C2.mp3",
 "./piano/C3.mp3",
 "./piano/C4.mp3",
 "./piano/C5.mp3",
 "./piano/C6.mp3",
 "./piano/C7.mp3",
 "./piano/C8.mp3",
 "./piano/Ds1.mp3",
 "./piano/Ds2.mp3",
 "./piano/Ds3.mp3",
 "./piano/Ds4.mp3",
 "./piano/Ds5.mp3",
 "./piano/Ds6.mp3",
 "./piano/Ds7.mp3",
 "./piano/Fs1.mp3",
 "./piano/Fs2.mp3",
 "./piano/Fs3.mp3",
 "./piano/Fs4.mp3",
 "./piano/Fs5.mp3",
 "./piano/Fs6.mp3",
 "./piano/Fs7.mp3",
 "./piano/LICENSE.txt"
];
const PREFIX = 'piano-tool-';

self.addEventListener('install', (event) => {
  // 'reload': past the browser's own store, which could mix an old page with new files.
  event.waitUntil(caches.open(PREFIX + VERSION).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== PREFIX + VERSION) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => event.data === 'take over' && self.skipWaiting());

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(PREFIX + VERSION);
    const saved = await cache.match(event.request.mode === 'navigate' ? './' : event.request, { ignoreSearch: true });
    return saved ?? fetch(event.request);
  })());
});
