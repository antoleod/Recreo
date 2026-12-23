const CACHE = 'recreo-640b93749a6e';
const FILES = ["./","assets/index-D1F81IH1.js","assets/tele-D-0y2t15.js","assets/juego-CTAo1Jgp.js","assets/mando-Ce5sh4wF.js","assets/mapas-C87bbbES.js","assets/motor-2uKfDsb9.js","assets/pantalla-vX6BbIe_.js","assets/paquete-B9jHbHtd.js","assets/prep-BbbYCU2M.js","assets/retro-BRqYpyrs.js","assets/tabla-DV_aSTPW.js","assets/table-B03kA5fr.js","assets/tablero-D20otbV0.js","assets/tele-LTTcFJi6.js","assets/textos-CMPg-1Yn.js","assets/0-B1uVXa7P.webp","assets/1-BS4N3chz.webp","assets/2-daRV3CR_.webp","assets/index-YmDpg1C6.css","assets/tele-C-TPJYmF.css","icon-180.png","icon-192.png","icon-512.png","licencias.txt","manifest.webmanifest","quiz/alicia.webp","quiz/arcoiris.webp","quiz/astronauta.webp","quiz/aurora.webp","quiz/blancanieves.webp","quiz/caperucita.webp","quiz/cenicienta.webp","quiz/colibri.webp","quiz/coliseo.webp","quiz/creditos.json","quiz/elefante.webp","quiz/estatua-libertad.webp","quiz/gato-botas.webp","quiz/gran-canon.webp","quiz/gran-muralla.webp","quiz/jupiter.webp","quiz/luna.webp","quiz/machu-picchu.webp","quiz/mariposa.webp","quiz/marte.webp","quiz/medusa.webp","quiz/molinos.webp","quiz/monte-fuji.webp","quiz/niagara.webp","quiz/oso-polar.webp","quiz/partenon.webp","quiz/peter-pan.webp","quiz/petra.webp","quiz/pinguino.webp","quiz/pinocho.webp","quiz/piramides-guiza.webp","quiz/saturno.webp","quiz/sirenita.webp","quiz/stonehenge.webp","quiz/taj-mahal.webp","quiz/tierra.webp","quiz/torre-eiffel.webp","quiz/torre-pisa.webp","quiz/tortuga.webp","quiz/venecia.webp","quiz/volcan.webp"];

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
