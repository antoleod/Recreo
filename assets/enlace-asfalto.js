// PeerJS Cloud sólo presenta a los dos navegadores. La carrera viaja por WebRTC.
const prefijo = 'recreo-asfalto-v3-'
const errores = {
  'peer-unavailable': 'Sala inexistente o anfitrión desconectado. Comprueba el código.',
  'unavailable-id': 'Código ocupado. Vuelve a crear la sala.',
  'invalid-id': 'Código inválido. Introduce cuatro cifras.',
  'browser-incompatible': 'Este navegador no admite WebRTC. Actualízalo.',
  'network': 'Sin conexión con PeerJS. Revisa Internet y la red WiFi.',
  'server-error': 'El servicio de salas no responde. Vuelve a intentarlo.',
  'webrtc': 'No se pudo conectar por WebRTC. Revisa el cortafuegos y el aislamiento WiFi.'
}

export function conectar(Peer, codigo, eventos) {
  const host = !codigo
  const sala = codigo || String(1000 + Math.floor(Math.random() * 9000))
  const peer = new Peer(host ? prefijo + sala : undefined)
  let canal, cerrado = false, ultimo = performance.now()
  const perdido = host ? 'Se desconectó el invitado.' : 'El anfitrión se ha desconectado.'
  const reloj = setInterval(() => {
    const espera = performance.now() - ultimo
    if (canal?.open && espera > 8000) fallo(perdido + ' Tiempo de espera agotado.')
    else if (!canal?.open && espera > 16000 && (!host || !peer.open || canal))
      fallo('Tiempo de espera agotado. Comprueba la sala, la WiFi y el cortafuegos.')
  }, 500)

  function cerrar() {
    if (cerrado) return
    cerrado = true
    clearInterval(reloj)
    peer.destroy()
  }

  function fallo(mensaje) {
    if (cerrado) return
    cerrar()
    eventos.error(mensaje)
  }

  function aceptar(c) {
    if (canal || cerrado) {
      c.on('open', () => { c.send({ llena: true }); setTimeout(() => c.close(), 250) })
      return
    }
    canal = c
    ultimo = performance.now()
    c.on('open', () => {
      ultimo = performance.now()
      if (host) eventos.inicio()
    })
    c.on('data', datos => {
      if (cerrado) return
      ultimo = performance.now()
      if (!host && datos?.llena) return fallo('Sala completa. Solo caben dos pilotos.')
      eventos.datos(datos)
    })
    c.on('close', () => fallo(perdido))
    c.on('error', () => fallo(perdido + ' Revisa la conexión WiFi.'))
  }

  peer.on('open', () => {
    if (host) eventos.lista(sala)
    else aceptar(peer.connect(prefijo + sala, { reliable: true, serialization: 'json' }))
  })
  peer.on('connection', c => host ? aceptar(c) : c.close())
  peer.on('error', e => {
    if (!canal?.open) fallo(errores[e.type] || 'Fallo de PeerJS. Revisa Internet y vuelve a intentarlo.')
  })
  peer.on('disconnected', () => {
    if (!canal?.open) fallo('Se perdió la conexión con el servicio de salas.')
  })
  return {
    cerrar,
    enviar(datos) {
      if (canal?.open && !cerrado) canal.send(datos)
    }
  }
}
