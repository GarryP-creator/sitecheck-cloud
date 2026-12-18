/* SiteCheck Cloud — service worker.
   Keeps the app itself on the device so it opens with no signal. Requests to
   Supabase are never cached: stale project data would be worse than none. */
const VERSION = 'sitecheck-cloud-v70';
const APP_WAIT_MS = 3000;   // how long to wait for the network before using the saved app
const SHELL = [
  './', './index.html', './db.js', './cloud.js', './pdf.js', './xlsx.js', './report.js',
  './talks.js', './activities.js', './methods.js', './forms.js',
  './lib/jspdf.umd.min.js', './lib/supabase.js', './lib/qrcode.js',
  './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png',
  './icons/icon-512.png', './icons/favicon.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // anything going to Supabase goes straight to the network, always
  if (url.hostname.endsWith('supabase.co')) return;

  const sameOrigin = url.origin === self.location.origin;

  // The public induction page is left entirely alone. It is a navigation to
  // this same origin, so without this it would be treated as the app: cached
  // under './index.html', which would replace the app with the induction page
  // for anyone who happened to open a link on their own phone. A visitor's
  // one-time link must reach the network anyway — a cached copy of it is never
  // the right answer.
  if (sameOrigin && url.pathname.endsWith('induct.html')) return;
  const isAppCode = sameOrigin &&
    (req.mode === 'navigate' || (/\.js$/.test(url.pathname) && !url.pathname.includes('/lib/')));

  /* The app's own code: the newest copy if the network answers quickly,
     otherwise the copy saved on the phone. On a weak signal the phone still
     says it is online and a request can hang for a minute or more, so the
     saved copy is used after a few seconds rather than waiting. The network
     request carries on and updates the saved copy when it arrives. */
  if (isAppCode){
    const saved = () => caches.match(req).then(hit => hit ||
      (req.mode === 'navigate' ? caches.match('./index.html').then(r => r || caches.match('./')) : undefined));
    const net = fetch(req).then(res => {
      if (res && res.ok){
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, copy));
      }
      return res;
    });
    e.respondWith((async () => {
      const slow = new Promise(r => setTimeout(r, APP_WAIT_MS, 'slow'));
      try {
        const first = await Promise.race([net, slow]);
        if (first !== 'slow') return first;
        return (await saved()) || await net;   // nothing saved yet (first visit): keep waiting
      } catch(err){
        const s = await saved();
        if (s) return s;
        throw err;
      }
    })());
    e.waitUntil(net.catch(() => {}));
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(req, copy));
      return res;
    }))
  );
});
