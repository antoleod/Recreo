const CACHE = 'recreo-c62eda0aa74e';
const FILES = ["./","assets/index-D238jSh4.js","assets/tele-Btko0f9X.js","assets/contest-BAoWDme8.js","assets/juego-DcnsmWBn.js","assets/mapas-DJkuZe6j.js","assets/motor-BJFwDyO7.js","assets/pantalla-Dhd9FHvF.js","assets/paquete-CIfhHZGv.js","assets/prep-CJPCuNmo.js","assets/retro-DRSNAmE9.js","assets/tabla-azlsJjrG.js","assets/table-pyMsmoCj.js","assets/tablero-DCe1hU0j.js","assets/tele-xtApgTSi.js","assets/textos-BOlvRs3f.js","assets/0-B1uVXa7P.webp","assets/1-BS4N3chz.webp","assets/2-daRV3CR_.webp","assets/index-CX4GGTNY.css","assets/tele-DfqoSQvC.css","icon-180.png","icon-192.png","icon-512.png","licencias.txt","manifest.webmanifest","quiz/alicia.webp","quiz/arcoiris.webp","quiz/astronauta.webp","quiz/aurora.webp","quiz/blancanieves.webp","quiz/caperucita.webp","quiz/cenicienta.webp","quiz/colibri.webp","quiz/coliseo.webp","quiz/creditos.json","quiz/elefante.webp","quiz/estatua-libertad.webp","quiz/gato-botas.webp","quiz/gran-canon.webp","quiz/gran-muralla.webp","quiz/jupiter.webp","quiz/luna.webp","quiz/machu-picchu.webp","quiz/mariposa.webp","quiz/marte.webp","quiz/medusa.webp","quiz/molinos.webp","quiz/monte-fuji.webp","quiz/niagara.webp","quiz/oso-polar.webp","quiz/partenon.webp","quiz/peter-pan.webp","quiz/petra.webp","quiz/pinguino.webp","quiz/pinocho.webp","quiz/piramides-guiza.webp","quiz/saturno.webp","quiz/sirenita.webp","quiz/stonehenge.webp","quiz/taj-mahal.webp","quiz/tierra.webp","quiz/torre-eiffel.webp","quiz/torre-pisa.webp","quiz/tortuga.webp","quiz/venecia.webp","quiz/volcan.webp"];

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
