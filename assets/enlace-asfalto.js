// PeerJS Cloud sólo presenta a los dos navegadores. La carrera viaja por WebRTC.
const prefijo = 'recreo-asfalto-v15-'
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
  // Sólo el host conserva una conexión por invitado. La identidad viene
  // del canal y no de la máscara de entrada recibida.
  const canales=new Map()
  const plazas=host?eventos.plazas:2
  let cerrado=false, iniciada=false, abierto=false
  const inicio=performance.now()
  const reloj=setInterval(()=>{
    if(!abierto && performance.now()-inicio>16000) return fallo('Tiempo de conexión agotado.')
    for(const c of canales.values()) {
      if((iniciada || !c.open) && performance.now()-c.ultimo>16000)
        return fallo('Tiempo de espera agotado. Comprueba la WiFi.')
    }
  },700)
  function cerrar() {
    if(cerrado) return
    cerrado=true
    clearInterval(reloj)
    peer.destroy()
  }
  function fallo(mensaje) {
    if(cerrado) return
    cerrar()
    eventos.error(mensaje)
  }
  function aceptar(c) {
    if(cerrado || canales.size>=plazas-1) {
      c.on('open',()=>{c.send({llena:true});setTimeout(()=>c.close(),300)})
      return
    }
    const id=canales.size+1
    canales.set(id,c)
    c.ultimo=performance.now()
    c.on('open',()=>{
      c.ultimo=performance.now()
      if(!host) return
      c.send({asiento:id})
      const presentes=1+[...canales.values()].filter(o=>o.open).length
      eventos.ocupacion(presentes)
      for(const o of canales.values()) if(o.open) o.send({presentes,plazas})
      if(!iniciada && canales.size===plazas-1 && [...canales.values()].every(o=>o.open)) {
        iniciada=true
        for(const o of canales.values()) o.ultimo=performance.now()
        eventos.inicio()
      }
    })
    c.on('data',datos=>{
      if(cerrado) return
      c.ultimo=performance.now()
      if(!host && datos?.llena) return fallo('Sala completa.')
      if(!host && datos?.asiento) return eventos.asiento(datos.asiento)
      if(!host && datos?.presentes) return eventos.ocupacion(datos.presentes,datos.plazas)
      if(!host) iniciada=true
      eventos.datos(datos,id)
    })
    c.on('close',()=>fallo(host?'Un piloto abandonó la sala.':'El anfitrión cerró la sala.'))
    c.on('error',()=>fallo('Se interrumpió la conexión WiFi.'))
  }
  peer.on('open',()=>{
    abierto=true
    if(host) eventos.lista(sala)
    else aceptar(peer.connect(prefijo+sala,{reliable:true,serialization:'json'}))
  })
  peer.on('connection',c=>host?aceptar(c):c.close())
  peer.on('error',e=>{
    if(!iniciada) fallo(errores[e.type]||'Error al conectar la sala.')
  })
  peer.on('disconnected',()=>{if(!iniciada) fallo('Se perdió la conexión con PeerJS.')})
  return {
    cerrar,
    enviar(datos) {
      for(const c of canales.values()) if(c.open && !cerrado) c.send(datos)
    }
  }
}
