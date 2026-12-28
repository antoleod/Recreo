import { pendiente, salida, avanzar, interpolar, PASO, META, GAS, FRENO, IZQ, DER, GOLPE_I, GOLPE_D } from './motor-asfalto.js'
import { ambiente } from './ruta-asfalto.js'
import { paisaje } from './paisaje-asfalto.js'
import { conectar } from './enlace-asfalto.js'

const REVANCHA = 64
const teclas = {
  ArrowUp: GAS, KeyW: GAS, ArrowDown: FRENO, KeyS: FRENO,
  ArrowLeft: IZQ, KeyA: IZQ, ArrowRight: DER, KeyD: DER, KeyQ: GOLPE_I, KeyE: GOLPE_D
}

export function iniciar(app) {
  app.innerHTML = `<main id="asfalto">
    <canvas aria-hidden="true"></canvas>
    <div class="sombra"></div>
    <nav><a href="./">‹ Recreo</a><button id="sonido" aria-pressed="false">Sonido · OFF</button></nav>
    <section id="inicio">
      <small><i></i> MAREA 09 &nbsp; / &nbsp; 1,2 KM</small>
      <h1>ASFALTO<br><em>SALVAJE</em></h1>
      <p>Corre solo o reta a otro piloto por WiFi.</p>
      <div id="opciones">
        <button id="solo">Jugar solo <b>➜</b></button>
        <button id="crear">Crear sala</button>
        <form><input inputmode="numeric" maxlength="4" placeholder="Código" aria-label="Código de sala" autocomplete="off"><button>Unirme</button></form>
      </div>
      <div id="espera" hidden><strong></strong><button id="cancelar">Cancelar</button></div>
      <p id="aviso" role="status"></p>
      <button id="ver">⟳ &nbsp; Escaparate 3D</button>
      <footer>WASD o flechas · Q / E para golpear a cada lado</footer>
    </section>
    <section id="orbita" hidden>
      <div class="orb-bar">
        <button id="volver">‹ Menú</button>
        <button id="perfil">Perfil</button>
        <button id="detalle">Detalle</button>
        <button id="mirador">Panorámica</button>
      </div>
      <div class="orb-ruta">
        <label for="km"></label>
        <input type="range" min="0" max="1200" value="0" id="km">
        <button id="menos" aria-label="Alejar">−</button>
        <button id="mas" aria-label="Acercar">+</button>
      </div>
      <span>Arrastra para girar · Desliza la barra para recorrer la pista</span>
    </section>
    <section id="pista" hidden>
      <div id="hud"><strong></strong><div>Estabilidad <meter min="0" max="100"></meter></div><span></span></div>
      <div id="cuenta"></div>
      <div id="tacto">
        <div><button data-m="16">Q · Golpe</button><button data-m="4">◀︎</button><button data-m="8">▶︎</button></div>
        <div><button data-m="32">Golpe · E</button><button data-m="2">Freno</button><button data-m="1">Gas</button></div>
      </div>
    </section>
    <section id="fin" hidden><small>META &nbsp; / &nbsp; 1,2 KM</small><h2></h2><p></p>
      <button id="otra">Revancha</button><button id="salir">Menú</button>
    </section>
  </main>`
  const raiz = app.querySelector('#asfalto')
  const $ = selector => raiz.querySelector(selector)
  const dibujar = paisaje($('canvas'))
  // El escaparate no crea una partida ni escribe en la simulación.
  const canvas = $('canvas')
  let vistaLibre = null, puntero = null
  const ancho = () => Math.min(1, innerWidth / innerHeight)
  function mostrar() {
    if (!vistaLibre) return
    const {s} = vistaLibre
    $('#km').value = s
    $('label[for="km"]').textContent = ambiente(s) + ' · ' + s + ' m'
    dibujar(null, 0, vistaLibre)
  }
  function camara(angulo, elevacion, radio, s = vistaLibre?.s ?? 32) {
    vistaLibre = { angulo, elevacion, radio: radio / ancho(), s }
    mostrar()
  }
  $('#ver').onclick = () => {
    $('#inicio').hidden = $('nav').hidden = true
    $('#orbita').hidden = false
    raiz.classList.add('libre')
    camara(1.02, .22, 3.65)
  }
  $('#volver').onclick = () => menu()
  $('#perfil').onclick = () => camara(Math.PI/2 - Math.atan(pendiente(vistaLibre.s)), .07, 3.98)
  $('#detalle').onclick = () => camara(-2.28, .235, 3.29)
  $('#mirador').onclick = () => camara(.53, .25, 50, 308)
  $('#km').oninput = e => { vistaLibre.s = Number(e.target.value); mostrar() }
  function zoom(factor) {
    vistaLibre.radio = Math.max(1.72, Math.min(92, vistaLibre.radio * factor))
    mostrar()
  }
  $('#mas').onclick = () => zoom(.81)
  $('#menos').onclick = () => zoom(1.23)
  canvas.onwheel = e => {
    if (!vistaLibre) return
    e.preventDefault()
    zoom(Math.exp(Math.sign(e.deltaY)*.115))
  }
  canvas.onpointerdown = e => {
    if (!vistaLibre) return
    canvas.setPointerCapture(e.pointerId)
    puntero = e
  }
  canvas.onpointermove = e => {
    if (!vistaLibre || e.pointerId !== puntero?.pointerId) return
    vistaLibre.angulo -= (e.clientX-puntero.clientX)*.009
    vistaLibre.elevacion = Math.max(.015, Math.min(1.49,
      vistaLibre.elevacion + (e.clientY-puntero.clientY)*.007))
    puntero = e
    mostrar()
  }
  canvas.onlostpointercapture = () => { puntero = null }
  let estado, anterior, llegada, red, yo = 0, remoto = 0, listo = false, solicitud = 0
  let acumulado = 0, ultimaRed = 0, ultimoFrame = performance.now()
  const pulsados = new Map()
  let pendientes = 0
  let audio, motor, volumen
  $('#sonido').onclick = () => {
    if (!audio) {
      audio = new AudioContext()
      motor = audio.createOscillator()
      motor.type = 'triangle'
      volumen = audio.createGain()
      volumen.gain.value = 0
      motor.connect(volumen).connect(audio.destination)
      motor.start()
    }
    const activo = $('#sonido').getAttribute('aria-pressed') !== 'true'
    if (activo) audio.resume()
    else audio.suspend()
    $('#sonido').setAttribute('aria-pressed', String(activo))
    $('#sonido').textContent = activo ? 'Sonido · ON' : 'Sonido · OFF'
  }
  function presionar(id, valor) {
    pulsados.set(id, valor)
    pendientes |= valor & (GOLPE_I | GOLPE_D)
  }
  function control() {
    let valor = pendientes
    pendientes = 0
    for (const bit of pulsados.values()) valor |= bit
    return valor | (listo ? REVANCHA : 0)
  }
  function limpiar() {
    pulsados.clear()
    pendientes = 0
  }
  addEventListener('keydown', e => {
    if (!estado || estado.ganador >= 0 || !teclas[e.code]) return
    e.preventDefault()
    if (!e.repeat) presionar(e.code, teclas[e.code])
  })
  addEventListener('keyup', e => pulsados.delete(e.code))
  addEventListener('blur', limpiar)
  for (const boton of raiz.querySelectorAll('[data-m]')) {
    boton.onpointerdown = e => {
      boton.setPointerCapture(e.pointerId)
      presionar(e.pointerId, Number(boton.dataset.m))
    }
    boton.onlostpointercapture = boton.onpointercancel = boton.onpointerup = e => pulsados.delete(e.pointerId)
    boton.oncontextmenu = e => e.preventDefault()
  }

  function menu(error = '') {
    vistaLibre = null
    $('#orbita').hidden = true
    $('nav').hidden = false
    raiz.classList.remove('libre','tocado')
    solicitud++
    red?.cerrar()
    red = estado = anterior = null
    listo = false
    yo = remoto = 0
    limpiar()
    $('#ver').hidden = $('#inicio').hidden = $('#opciones').hidden = false
    $('#espera').hidden = $('#pista').hidden = $('#fin').hidden = true
    $('#aviso').textContent = error
    $('#espera strong').textContent = ''
    raiz.classList.remove('corriendo')
    dibujar(null, 0)
  }
  function empezar(s) {
    limpiar()
    listo = false
    remoto = acumulado = ultimaRed = 0
    anterior = null
    estado = s
    $('#otra').disabled = false
    $('#otra').textContent = 'Revancha'
    $('#inicio').hidden = $('#fin').hidden = true
    $('#pista').hidden = false
    raiz.classList.add('corriendo')
  }
  function resultado() {
    if (!$('#fin').hidden) return
    limpiar()
    $('#fin').hidden = false
    $('#pista').hidden = true
    $('#fin h2').textContent = estado.ganador === 2 ? 'Empate' : estado.ganador === yo ? '1.º puesto' : '2.º puesto'
    $('#fin p').textContent = 'Tiempo de carrera · ' + estado.tiempo.toFixed(2) + ' s'
  }
  function recibir(datos) {
    if (!yo) {
      // El anfitrión nunca acepta posiciones, tiempos o daño del invitado.
      if (datos?.ronda === estado?.ronda && Number.isInteger(datos.input))
        remoto = datos.input & 127
      return
    }
    if (!Array.isArray(datos?.motos) || datos.motos.length !== 2) return
    if (!estado || datos.ronda !== estado.ronda) empezar(datos)
    else {
      anterior = estado
      estado = datos
    }
    llegada = performance.now()
  }
  async function sala(codigo) {
    const id = ++solicitud
    yo = codigo ? 1 : 0
    $('#ver').hidden = true
    $('#opciones').hidden = true
    $('#espera').hidden = false
    $('#aviso').textContent = 'Conectando con PeerJS…'
    try {
      const { Peer } = await import('./peer-asfalto.js')
      if (id !== solicitud) return
      red = conectar(Peer, codigo, {
        lista(c) {
          $('#espera strong').textContent = c
          $('#aviso').textContent = 'Comparte el código. La carrera empezará al unirse el otro piloto.'
        },
        inicio: () => empezar(salida(2)),
        datos: recibir,
        error: menu
      })
    } catch {
      if (id === solicitud) menu('No se pudo iniciar PeerJS. Revisa WebRTC y tu conexión.')
    }
  }
  $('#solo').onclick = () => empezar(salida(1))
  $('#crear').onclick = () => sala('')
  $('form').onsubmit = e => {
    e.preventDefault()
    const codigo = $('input').value.trim()
    if (!/^[1-9]\d{3}$/.test(codigo)) return menu('Código inválido. Introduce cuatro cifras entre 1000 y 9999.')
    sala(codigo)
  }
  $('#cancelar').onclick = $('#salir').onclick = () => menu()
  $('#otra').onclick = () => {
    if (!red) return empezar(salida(1))
    listo = true
    $('#otra').disabled = true
    $('#otra').textContent = 'Esperando al rival…'
  }

  function frame(ahora) {
    requestAnimationFrame(frame)
    const dt = Math.max(0, Math.min(.25, (ahora - ultimoFrame) / 1000))
    ultimoFrame = ahora
    const jugando = estado && estado.ganador < 0
    if (audio) {
      volumen.gain.value = jugando ? .065 : 0
      if (jugando) motor.frequency.value = 45 + estado.motos[yo].v * 2.5
    }
    if (!estado) return
    if (!yo) {
      if (listo && (remoto & REVANCHA)) empezar(salida(2, estado.ronda + 1))
      acumulado += dt
      while (acumulado >= PASO) {
        avanzar(estado, [control(), remoto])
        acumulado -= PASO
      }
    }
    // Mantener el pulso de red también en resultados para detectar abandonos.
    if (red && ahora - ultimaRed >= 49) {
      ultimaRed = ahora
      red.enviar(yo ? { ronda: estado.ronda, input: control() } : estado)
    }
    const vista = yo ? interpolar(anterior, estado, (ahora - llegada) / 50) : estado
    const m = vista.motos[yo]
    dibujar(vista, yo)
    if (estado.ganador >= 0) return resultado()
    $('#hud strong').textContent = Math.round(m.v * 3.6) + ' km/h'
    $('meter').value = m.estabilidad
    $('#hud span').textContent = Math.ceil(META - m.s) + ' m'
    $('#cuenta').textContent = estado.tiempo < 0 ? Math.ceil(-estado.tiempo)
      : m.caida ? 'Caída · ' + Math.ceil(m.caida) : m.impacto ? '−25' : estado.tiempo < .65 ? '¡YA!' : ''
    raiz.classList.toggle('tocado', m.impacto > 0)
  }
  menu()
  addEventListener('resize', () => { if (!estado) dibujar(null, 0, vistaLibre) })
  addEventListener('pagehide', () => red?.cerrar())
  requestAnimationFrame(frame)
}
