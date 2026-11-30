// Service worker: guarda la app para usarla sin conexión.
const VERSION = 'entrena-v8';
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/motor.js', 'js/ejercicios.js', 'js/fuentes.js', 'js/almacen.js', 'js/entrenador.js',
  'js/figura.js', 'js/demos.js', 'js/reproductor.js', 'js/malabares.js', 'js/malabares-anim.js', 'js/programas.js', 'js/fotos.js', 'js/core.js', 'js/respiracion.js',
  'icons/icono.svg', 'icons/icono-192.png', 'icons/icono-512.png', 'icons/icono-180.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (para recibir actualizaciones) y caché si no hay conexión.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // no-cache: siempre pregunta al servidor si hay versión nueva (GitHub Pages guarda 10 min en caché)
    fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) return r;
      const copia = r.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))),
  );
});
