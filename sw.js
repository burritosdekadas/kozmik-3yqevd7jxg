/* Kozmik Smaç - telefona inen kopya. Her sürüm kendi kutusunda durur; yenisi tam inmeden eskisi değişmez. */
importScripts('surum.js');
const KUTU = 'kozmik-smac-' + SURUM.no, YAZI = 'https://fonts.googleapis.com/css2?family=Bungee&family=Rubik:wght@500;700;900&display=swap';
const DOSYA = ['./', 'stil.css', 'surum.js', 'karakterler.js', 'hayvanlar.js', 'insan.js', 'arena.js', 'spiker.js', 'muzik.js', 'ses.js', 'oyun.js', 'voleybol.js', 'ag.js', 'arayuz.js', 'kur.js', 'manifest.webmanifest', 'simge-192.png', 'simge-512.png', 'simge-maske.png', 'simge-180.png'], DIS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const k = await caches.open(KUTU); await k.addAll([...DOSYA.map(d => new Request(d, { cache: 'reload' })), ...DIS]);
  try { const y = await fetch(YAZI), m = await y.clone().text(); await k.put(YAZI, y); await Promise.all([...m.matchAll(/url\((https:[^)]+)\)/g)].map(a => k.add(a[1]))); } catch (x) { } // yazı tipi inmezse oyun yine açılır
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const a of await caches.keys()) if (a.startsWith('kozmik-smac-') && a !== KUTU) await caches.delete(a); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'gec') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.searchParams.has('taze') || !(u.origin === location.origin || /(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname))) return;
  e.respondWith((async () => { const k = await caches.open(KUTU), c = await k.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: u.origin === location.origin, ignoreVary: true }); return c && !(c.redirected && e.request.mode === 'navigate') ? c : fetch(e.request); /* yönlendirilmiş kopya sayfa olarak açılamaz */ })());
});