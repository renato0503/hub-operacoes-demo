// Com internet, busca sempre a versão atual; sem internet, usa a última cópia.
const CACHE = 'hub-demo-v2';
const ARQUIVOS = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/icones.js', 'js/dados.js', 'js/telas.js',
  'js/roteiro.js', 'js/app.js', 'assets/logo-beira-rio.png', 'assets/manrope.woff2', 'assets/icone-192.png', 'assets/icone-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(nomes => Promise.all(nomes.filter(n => n.startsWith('hub-demo-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()),
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(resposta => {
    if (resposta.ok) {
      const copia = resposta.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
    }
    return resposta;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
