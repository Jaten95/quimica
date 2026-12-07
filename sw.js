// Service worker: guarda la app en el dispositivo para que funcione sin internet.
// - Al instalarse descarga las páginas y todo lo que ellas cargan (scripts, fuentes, lector QR, íconos).
// - Páginas: primero la red (para ver siempre lo último) y, si no hay conexión, lo guardado.
// - Lo demás: primero lo guardado; los scripts llevan ?v=N, así un cambio trae un archivo nuevo.
// Cambiar VERSION obliga a descargar todo otra vez y borra lo viejo.
const VERSION = 'cartas-qr-1';
const PAGINAS = ['./', 'index.html', 'quimica.html', 'celula.html', 'tarjetas.html', 'tarjetas-celula.html'];
const EXTRAS = [
  'manifest.webmanifest',
  'vendor/zxing/zxing-reader.js?v=22',
  'vendor/zxing/zxing_reader.wasm',
  'vendor/jsqr/jsQR.js',
  'vendor/fuentes/atkinson-hyperlegible-latin-400-normal.woff2',
  'vendor/fuentes/atkinson-hyperlegible-latin-700-normal.woff2',
  'vendor/fuentes/barlow-condensed-latin-500-normal.woff2',
  'vendor/fuentes/barlow-condensed-latin-600-normal.woff2',
  'vendor/fuentes/barlow-condensed-latin-700-normal.woff2',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-maskable-192.png',
  'iconos/icono-maskable-512.png'
];

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const archivos = new Set(EXTRAS);
    for (const pagina of PAGINAS) {
      try {
        const res = await fetch(pagina, { cache: 'no-cache' });
        if (!res.ok) continue;
        const html = await res.clone().text();
        await cache.put(pagina, res);
        // Todo lo local que la página carga: src="..." y href="..." sin dominio
        for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
          if (!/^(?:[a-z]+:|\/\/)/i.test(m[1]) && !PAGINAS.includes(m[1])) archivos.add(m[1]);
        }
      } catch (e) { /* esa página queda para la próxima */ }
    }
    await Promise.all([...archivos].map(a => cache.add(a).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    for (const nombre of await caches.keys()) if (nombre !== VERSION) await caches.delete(nombre);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', evento => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  evento.respondWith(req.mode === 'navigate' ? pagina(req, url) : archivo(req, url));
});

// Páginas: la red con un tiempo límite; si no llega, lo guardado (sin importar ?retos u otros parámetros)
async function pagina(req, url) {
  const cache = await caches.open(VERSION);
  const clave = url.pathname.endsWith('/') ? './' : url.pathname.split('/').pop();
  const red = fetch(req).then(res => {
    if (res.ok) cache.put(clave, res.clone());
    return res;
  });
  const guardada = await cache.match(clave);
  if (!guardada) return red.catch(() => cache.match('./'));
  const limite = new Promise(listo => setTimeout(() => listo(null), 3500));
  const res = await Promise.race([red.catch(() => null), limite]);
  return res || guardada;
}

// Archivos: lo guardado primero; si no está, la red (y se guarda); sin red, otra versión guardada del mismo archivo
async function archivo(req, url) {
  const cache = await caches.open(VERSION);
  const guardado = await cache.match(req);
  if (guardado) return guardado;
  try {
    const res = await fetch(req);
    if (res.ok) {
      await cache.put(req, res.clone());
      podarVersiones(cache, url);
    }
    return res;
  } catch (e) {
    const otra = await cache.match(req, { ignoreSearch: true });
    if (otra) return otra;
    throw e;
  }
}

// Al guardar archivo.js?v=30 se borran las versiones anteriores (v=29, v=28...)
async function podarVersiones(cache, url) {
  const v = Number(url.searchParams.get('v'));
  if (!v) return;
  for (const req of await cache.keys()) {
    const u = new URL(req.url);
    if (u.pathname === url.pathname && Number(u.searchParams.get('v')) < v) await cache.delete(req);
  }
}
