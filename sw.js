const CACHE = 'recreo-df3af582b266';
const FILES = ["./","assets/index-BzF8IaRv.js","assets/tele-DTEBu4va.js","assets/juego-Dzd6FR4Y.js","assets/mando-DuMZUxCw.js","assets/mapas-CRSpD1nD.js","assets/motor-DpeQFjiF.js","assets/pantalla-MKZLJzzp.js","assets/paquete-Aci6aMX2.js","assets/prep-C7-Do1IE.js","assets/retro-DxojgmBR.js","assets/tabla-CWBuPn3H.js","assets/table-R-n8sxcJ.js","assets/tablero-GuzvsHGB.js","assets/tele-BzZ2hoIz.js","assets/textos-B1cSt9Ej.js","assets/0-B1uVXa7P.webp","assets/1-BS4N3chz.webp","assets/2-daRV3CR_.webp","assets/index-YmDpg1C6.css","assets/tele-C-TPJYmF.css","icon-180.png","icon-192.png","icon-512.png","licencias.txt","manifest.webmanifest","quiz/alicia.webp","quiz/arcoiris.webp","quiz/astronauta.webp","quiz/aurora.webp","quiz/blancanieves.webp","quiz/caperucita.webp","quiz/cenicienta.webp","quiz/colibri.webp","quiz/coliseo.webp","quiz/creditos.json","quiz/elefante.webp","quiz/estatua-libertad.webp","quiz/gato-botas.webp","quiz/gran-canon.webp","quiz/gran-muralla.webp","quiz/jupiter.webp","quiz/luna.webp","quiz/machu-picchu.webp","quiz/mariposa.webp","quiz/marte.webp","quiz/medusa.webp","quiz/molinos.webp","quiz/monte-fuji.webp","quiz/niagara.webp","quiz/oso-polar.webp","quiz/partenon.webp","quiz/peter-pan.webp","quiz/petra.webp","quiz/pinguino.webp","quiz/pinocho.webp","quiz/piramides-guiza.webp","quiz/saturno.webp","quiz/sirenita.webp","quiz/stonehenge.webp","quiz/taj-mahal.webp","quiz/tierra.webp","quiz/torre-eiffel.webp","quiz/torre-pisa.webp","quiz/tortuga.webp","quiz/venecia.webp","quiz/volcan.webp"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // El origen puede compartirse con otras apps: solo se tocan las cachés propias.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('recreo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then((c) => c.match('./', { ignoreVary: true }))));
    return;
  }
  event.respondWith(caches.open(CACHE).then((c) => c.match(request, { ignoreVary: true })).then((hit) => hit || fetch(request)));
});
