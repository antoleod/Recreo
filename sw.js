const CACHE = 'recreo-f29bed3fabaf';
const FILES = ["./","assets/index-DFEWds4-.js","assets/tele-DIMFNSYy.js","assets/juego-bJ1Gn32a.js","assets/mando-CixVgDgB.js","assets/mapas-DBpzPPXR.js","assets/marcador-P2liFOwu.js","assets/motor-D6QGCH9H.js","assets/motor-DO3gd9Qx.js","assets/pantalla-B5yXDiHw.js","assets/paquete-ClXCha5Z.js","assets/prep-BfUcbkVQ.js","assets/prep-D5IY1ApW.js","assets/retro-BmuZ9x4P.js","assets/tabla-BoU9onyQ.js","assets/tabla-Dk5sy1Hr.js","assets/table-BOBe4ton.js","assets/tablero-60B-war-.js","assets/tele-CJvSRCLL.js","assets/tele-CtZKWudO.js","assets/textos-CgEmzpZV.js","assets/textos-nJEUzHco.js","assets/0-DLSRm8zt.webp","assets/0-DR3PybAP.webp","assets/1-BjX_ba9r.webp","assets/1-D04S-5xN.webp","assets/2-B73SlKIK.webp","assets/2-CrAZ-vQ-.webp","assets/abeto-D_K3Jf5g.webp","assets/astros-DF-6BUJG.webp","assets/bosque-aElykJ-t.webp","assets/bosque-alto-B8i1M_Zc.webp","assets/buho-mira-SR3RjtoW.webp","assets/buho-parpadea-DCvCB-x4.webp","assets/buho-pena-B_0SiYOs.webp","assets/buho-rie-D3UslBXB.webp","assets/cesta-Dbtwaemn.webp","assets/cohete-CdacE-IM.webp","assets/despacho-CNcpML2n.webp","assets/despacho-alto-Dw1vroIC.webp","assets/diana-BCO8PxVM.webp","assets/estrella-mira-B44nknAU.webp","assets/estrella-parpadea-URLSOIC9.webp","assets/estrella-pena-qRkwakWl.webp","assets/estrella-rie-Dv8gWjTt.webp","assets/feria-D738mI-L.webp","assets/feria-alto-qOCduN88.webp","assets/globo-DozqWl8f.webp","assets/globo-m-BmCTkYkp.webp","assets/index-BM_p4O5l.css","assets/laboratorio-CE4o1a0_.webp","assets/laboratorio-alto-B_q5OqcM.webp","assets/lapiz-mira-CiYdisPP.webp","assets/lapiz-parpadea-DBKTUvhi.webp","assets/lapiz-pena-DRORjHVg.webp","assets/lapiz-rie-BG9L0dtw.webp","assets/matraz-mira-CRcNdoNz.webp","assets/matraz-parpadea-DV2MWTNw.webp","assets/matraz-pena-DYkM2HQ-.webp","assets/matraz-rie-qCj5wPyH.webp","assets/mesa-DoGJF82N.webp","assets/mesa-alto-D4IVo_Nr.webp","assets/meta-ruLgDGTq.webp","assets/museo-DZyHtLMt.webp","assets/museo-alto-CE7h39Ag.webp","assets/nieve-a-B7OwJVkb.webp","assets/nieve-b-CIXDTLFy.webp","assets/nieve-c-DlfiWHn0.webp","assets/nubarron-Dwn-B1To.webp","assets/nubes-BBM4BcgY.webp","assets/pato-DFwFrOgm.webp","assets/plato-B9bD9oOa.webp","assets/plato-alto-LjpcPXDu.webp","assets/portada-Z_6o8_zT.webp","assets/prado-DqjXqGon.webp","assets/premio-DbyOYBfW.webp","assets/publico-BCDzAuAK.webp","assets/rueda-acero-Dnp5Fxub.webp","assets/rueda-laton-CKg7t3tc.webp","assets/taller-DJyPf4Bb.webp","assets/taller-alto-B0YKtILN.webp","assets/tele-DTJ6w27r.css","assets/topo-mira-GPI1gM3o.webp","assets/topo-parpadea-aODdw4oX.webp","assets/topo-pena-D3hGl3J7.webp","assets/topo-rie-YFSx7_ns.webp","assets/trineo-ClUd6jxM.webp","assets/trineo-m-DaTBVm0Q.webp","icon-180.png","icon-192.png","icon-512.png","licencias.txt","manifest.webmanifest","quiz/alicia.webp","quiz/arcoiris.webp","quiz/astronauta.webp","quiz/aurora.webp","quiz/blancanieves.webp","quiz/caperucita.webp","quiz/cenicienta.webp","quiz/colibri.webp","quiz/coliseo.webp","quiz/creditos.json","quiz/elefante.webp","quiz/estatua-libertad.webp","quiz/gato-botas.webp","quiz/gran-canon.webp","quiz/gran-muralla.webp","quiz/jupiter.webp","quiz/luna.webp","quiz/machu-picchu.webp","quiz/mariposa.webp","quiz/marte.webp","quiz/medusa.webp","quiz/molinos.webp","quiz/monte-fuji.webp","quiz/niagara.webp","quiz/oso-polar.webp","quiz/partenon.webp","quiz/peter-pan.webp","quiz/petra.webp","quiz/pinguino.webp","quiz/pinocho.webp","quiz/piramides-guiza.webp","quiz/saturno.webp","quiz/sirenita.webp","quiz/stonehenge.webp","quiz/taj-mahal.webp","quiz/tierra.webp","quiz/torre-eiffel.webp","quiz/torre-pisa.webp","quiz/tortuga.webp","quiz/venecia.webp","quiz/volcan.webp"];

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
