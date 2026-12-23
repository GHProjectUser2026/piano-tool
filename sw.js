// Keeps the whole app on the iPad, so it opens with no internet. scripts/ipad.mjs fills in the
// version and the files. A newer version is saved whole beside the old one and then noted as the
// newest, which is the one the app opens as from then on, never changing while it's in use. That
// works whichever version of this file is running: browsers can be slow to change over to a new one.
const VERSION = '7463ce156b82';
const FILES = [
 "./",
 "./CREDITS.txt",
 "./apple-touch-icon.png",
 "./assets/index-B2S32-YI.css",
 "./assets/index-BhPh0fWS.js",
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
const NEWEST = 'newest-piano-tool'; // holds the version saved last (core/ipad.svelte.ts reads it too)

const newest = async () => (await (await caches.match('./version', { cacheName: NEWEST }))?.text()) ?? VERSION;

self.addEventListener('install', (event) => {
  // 'reload': past the browser's own store, which could mix an old page with new files.
  event.waitUntil((async () => {
    const cache = await caches.open(PREFIX + VERSION);
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
    await (await caches.open(NEWEST)).put('./version', new Response(VERSION)); // only once it's all here
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = [PREFIX + VERSION, PREFIX + (await newest())];
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && !keep.includes(name)) await caches.delete(name);
    await self.clients.claim();
  })());
});

// Asked by versions of the app from before the newest was noted.
self.addEventListener('message', (event) => event.data === 'take over' && self.skipWaiting());

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith((async () => {
    const wanted = event.request.mode === 'navigate' ? './' : event.request;
    // Opened before a newer version was saved, the app can still ask for files only the older one has.
    for (const version of [await newest(), VERSION]) {
      const saved = await caches.match(wanted, { cacheName: PREFIX + version, ignoreSearch: true });
      if (saved) return saved;
    }
    return (await caches.match(wanted, { ignoreSearch: true })) ?? fetch(event.request);
  })());
});
