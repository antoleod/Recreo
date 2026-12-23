const CACHE = 'recreo-4ee3cc9f0e44';
const FILES = ["./","assets/index-DAMpyUcm.js","assets/tele-OwnD-0_q.js","assets/juego-CbwnwjPK.js","assets/mando-Ce5sh4wF.js","assets/mapas-C87bbbES.js","assets/motor-EPZ8eI8b.js","assets/pantalla-DY4RF3BS.js","assets/paquete-B9jHbHtd.js","assets/prep-CxsErlX-.js","assets/retro-ChGoZqfM.js","assets/tabla-C0WUTbsz.js","assets/table-DuJpjGeO.js","assets/tablero-BAn09P6k.js","assets/tele-CE_2Rkgd.js","assets/textos-C3Wl7DlS.js","assets/0-DR3PybAP.webp","assets/1-D04S-5xN.webp","assets/2-B73SlKIK.webp","assets/index-powsfzLt.css","assets/portada-Z_6o8_zT.webp","assets/tele-C-TPJYmF.css","icon-180.png","icon-192.png","icon-512.png","licencias.txt","manifest.webmanifest","quiz/alicia.webp","quiz/arcoiris.webp","quiz/astronauta.webp","quiz/aurora.webp","quiz/blancanieves.webp","quiz/caperucita.webp","quiz/cenicienta.webp","quiz/colibri.webp","quiz/coliseo.webp","quiz/creditos.json","quiz/elefante.webp","quiz/estatua-libertad.webp","quiz/gato-botas.webp","quiz/gran-canon.webp","quiz/gran-muralla.webp","quiz/jupiter.webp","quiz/luna.webp","quiz/machu-picchu.webp","quiz/mariposa.webp","quiz/marte.webp","quiz/medusa.webp","quiz/molinos.webp","quiz/monte-fuji.webp","quiz/niagara.webp","quiz/oso-polar.webp","quiz/partenon.webp","quiz/peter-pan.webp","quiz/petra.webp","quiz/pinguino.webp","quiz/pinocho.webp","quiz/piramides-guiza.webp","quiz/saturno.webp","quiz/sirenita.webp","quiz/stonehenge.webp","quiz/taj-mahal.webp","quiz/tierra.webp","quiz/torre-eiffel.webp","quiz/torre-pisa.webp","quiz/tortuga.webp","quiz/venecia.webp","quiz/volcan.webp"];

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
