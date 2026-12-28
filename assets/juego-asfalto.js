import { gamepad, paisajeSonoro } from './mando-asfalto.js'
import { taller as modelos, modos, posicion, continuo, nombres, comparar } from './liga-asfalto.js'
import { piloto, ajuste, tallerUI, programa, liquidar, siguiente } from './carrera-asfalto.js'
import { camaraLocal } from './camara-asfalto.js'
import { guardar, leer, crono } from './marcas-asfalto.js'
import { inclinacion } from './inclinacion-asfalto.js'
import { seleccionar, pista, distancia, valida } from './circuitos-asfalto.js'
import { selector } from './selector-asfalto.js'
import { LIMITE_MURO, TURBO, FONDO, evento, avanzar, interpolar, PASO, META, GAS, FRENO, IZQ, DER, GOLPE_I, GOLPE_D } from './motor-asfalto.js'
import { ambiente } from './ruta-asfalto.js'
import { paisaje } from './paisaje-asfalto.js'
import { conectar } from './enlace-asfalto.js'

const REVANCHA = 64
const teclas = {
  ShiftLeft: TURBO, ShiftRight: TURBO, ArrowUp: GAS, KeyW: GAS, ArrowDown: FRENO, KeyS: FRENO,
  ArrowLeft: IZQ, KeyA: IZQ, ArrowRight: DER, KeyD: DER, KeyQ: GOLPE_I, KeyE: GOLPE_D
}

export function iniciar(app) {
  app.innerHTML = `<main id="asfalto">
    <canvas aria-hidden="true"></canvas>
    <div class="sombra"></div>
    <nav><a href="./">‹ Recreo</a><button id="centrar" hidden aria-label="Centrar dirección"><span><i></i></span>Centrar</button><button id="sonido" aria-pressed="false">Sonido · OFF</button></nav>
    <section id="inicio">
      <small><i></i> ATLAS 15 &nbsp; / &nbsp; <span id="marca"></span></small>
      <h1>ASFALTO<br><em>SALVAJE</em></h1>
      <button id="elegir"><strong></strong><span></span>
        <svg id="croquis" aria-label="Primeras curvas" viewBox="0 0 112 32">
          <path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        </svg></button>
      <div id="opciones">
        <button id="solo">Jugar solo <b>➜</b></button>
        <button id="categorias">Modos y marcas</button>
        <form><button type="button" id="crear">Crear sala</button><input inputmode="numeric" maxlength="4" placeholder="Código" aria-label="Código de sala" autocomplete="off"><button>Unirme</button></form>
      </div>
      <div id="espera" hidden><strong></strong><button id="cancelar">Cancelar</button></div>
      <p id="aviso" role="status"></p>
      <div id="ajustes"><button id="ver"></button><button id="config">Controles y cámara</button></div>
      <footer>↑ acelera · ↓ frena · Q / E golpe · Mayús turbo</footer>
    </section>
    <dialog class="atlasPanel" id="programa">
      <header><strong>Elige tu prueba</strong><button id="cerrarPrograma">Listo</button></header>
      <div id="tipos"></div>
      <label>Duelo WiFi · Pilotos al crear sala
        <select id="plazas"><option>2</option><option>3</option><option>4</option></select>
      </label>
      <details><summary id="tituloTabla"></summary><ol id="historial"></ol></details>
    </dialog>
    <dialog class="atlasPanel" id="taller">
      <header><strong></strong><button id="listoTaller">Volver</button></header>
      <div id="compras"></div>
      <output id="contrato"></output>
      <p>En WiFi y contrarreloj se corre de serie.</p>
    </dialog>
    <dialog id="mandos">
      <header>Conducción <button id="hecho">Listo</button></header>
      <button id="modo"></button>
      <button id="limpia"></button>
      <button id="gesto"></button><button id="casco"></button><button id="espejoRetro"></button>
      <p>C cambia la vista. Retrovisor opcional. Mando Bluetooth · stick para girar, gatillos para gas y freno, LB/RB para golpear y A para turbo.</p>
      <p>Sin botones, arrastra a los lados para girar, abajo para frenar y arriba para turbo (gas en manual). Toca cada mitad para golpear. Pulsa + para recuperar los mandos.</p>
      <button id="optica">Activar cámara frontal</button>
      <p>Experimental · Apoya el dispositivo y mueve la cabeza a los lados. Sustituye al giro del móvil. Las imágenes se procesan aquí, sin grabar ni enviar vídeo.</p>
      <div id="visor" hidden><video id="espejo" muted playsinline></video></div>
      <output id="lectura" role="status">Cámara apagada</output>
      <button id="calibrar" hidden>Calibrar cámara</button>
      <meter id="senal" min="-1" max="1" value="0"></meter>
    </dialog>
    <section id="orbita" hidden>
      <div class="orb-bar">
        <button id="volver">‹ Menú</button>
        <button id="perfil">Perfil</button>
        <button id="detalle">Detalle</button>
        <button id="mirador">Panorámica</button>
      </div>
      <div id="garaje">
        <button id="previa" aria-label="Moto anterior">‹</button>
        <div><strong></strong><span></span><button id="mecanico">Taller</button></div>
        <button id="proxima" aria-label="Moto siguiente">›</button>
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
      <div id="marcoRetro"></div>
      <div id="tablero" aria-hidden="true"><div><i id="rpm"></i></div><b id="dial"></b> KM/H</div>
      <button id="apagar" hidden>Cámara · apagar</button>
      <div id="hud"><button id="ocultar"></button><strong></strong><div>Estabilidad <meter min="0" max="100"></meter></div><span></span></div>
      <div id="tramo"><strong id="puesto"></strong><b></b><span></span><div id="curva"></div></div>
      <button id="pausa" aria-label="Pausar contrarreloj">❚❚ <span></span></button>
      <button id="turbo" data-m="128">Pulso 0</button>
      <div id="roce" hidden><strong></strong><div><i></i></div></div>
      <output id="sensor" role="status"></output><div id="cuenta"></div>
      <div id="tacto">
        <div><button data-m="16">Q · Golpe</button><button data-m="4">◀︎</button><button data-m="8">▶︎</button></div>
        <div><button data-m="32">Golpe · E</button><button data-m="2">Freno</button><button data-m="1">Gas</button><button id="inclinar" aria-pressed="false">Activar giro</button></div>
      </div>
    </section>
    <dialog id="recuperar">
      <strong>Hay una carrera guardada</strong>
      <span></span>
      <button id="retomar">Continuar</button>
      <button id="nueva">Empezar de cero</button>
      <button id="atras">Volver</button>
    </dialog>
    <dialog id="descanso">
      <h2>Pausa</h2>
      <button id="seguir">Continuar</button>
      <button id="reiniciar">Reiniciar</button>
      <button id="terminarRuta" hidden>Finalizar y guardar distancia</button>
      <button id="abandonar">Volver al menú</button><button id="cambiar">Cambiar pista</button>
    </dialog>
    <section id="fin" hidden><small></small><h2></h2><p></p>
      <div id="podio"></div><button id="repetir" hidden>Repetición</button><button id="otra">Revancha</button><button id="salir">Menú</button>
    </section>
  </main>`
  const raiz = app.querySelector('#asfalto')
  const $ = selector => raiz.querySelector(selector)
  const giroMovil=inclinacion($('#inclinar'),$('#sensor'),$('#centrar'))
  const optica=camaraLocal($)
  const renderizar=paisaje($('canvas'))
  let modelo=piloto.propias.includes(leer('moto'))?leer('moto'):0
  let gesto=!!leer('gesto')
  let casco=!!leer('casco'), espejo=!!leer('espejo')
  let fantasma, repeticion=[], reproduciendo=false, etapaPendiente=false
  const modalidad=programa($,()=>rotular())
  function visuales() {
    $('#gesto').textContent=gesto?'Impulso al levantar · Sí':'Impulso al levantar · No'
    guardar('gesto',gesto)
    $('#casco').textContent=casco?'Vista · Casco':'Vista · Persecución'
    $('#espejoRetro').textContent=espejo?'Retrovisor · Sí':'Retrovisor · No'
    guardar('casco',casco)
    guardar('espejo',espejo)
  }
  $('#gesto').onclick=()=>{gesto=!gesto;visuales()}
  $('#casco').onclick=()=>{casco=!casco;visuales()}
  $('#espejoRetro').onclick=()=>{espejo=!espejo;visuales()}
  addEventListener('keydown',e=>{if(e.code==='KeyC' && !e.repeat && estado) $('#casco').click()})
  visuales()
  function dibujar(s,i,v) {
    let eco
    if(s?.modo==='reloj' && fantasma && s.tiempo>=0) {
      const t=s.tiempo*10, j=Math.floor(t), a=fantasma[j], b=fantasma[j+1]
      if(a && b) {
        const interpolar=k=>(a[k]+(b[k]-a[k])*(t-j))/100
        eco={s:interpolar(0),x:interpolar(1),z:interpolar(2)}
      }
    }
    const kit=s?.modo==='duelo'?{}:ajuste(s?.motos[0].modelo??modelo)
    const retro=espejo || (optica.activa() && Math.abs(optica.leer())>.92)
    raiz.classList.toggle('retro',!!s && s.tiempo>=0 && retro && !s.motos[i].caida)
    renderizar(s,i,v,[modelo],{casco,espejo:retro,kit,eco})
  }
  function ficha() {
    const [nombre,tipo]=modelos[modelo]
    $('#ver').textContent='Garaje · '+nombre
    $('#garaje strong').textContent=nombre
    $('#garaje span').textContent=tipo+' · '+(modelo+1)+'/10'
    const propia=piloto.propias.includes(modelo)
    $('#mecanico').textContent=propia?'Taller · '+piloto.saldo+' CR':'Comprar'
    if(propia) guardar('moto',modelo)
  }
  function cambiarMoto(delta) {
    modelo=(modelo+delta+modelos.length)%modelos.length
    ficha()
    mostrar()
  }
  const abrirTaller=tallerUI($,()=>{ficha();mostrar()})
  $('#mecanico').onclick=()=>abrirTaller(modelo)
  ficha()
  $('#previa').onclick=()=>cambiarMoto(-1)
  $('#proxima').onclick=()=>cambiarMoto(1)
  const mandos=$('#mandos')
  function ubicarVisor(destino) {
    const visor=$('#visor')
    if(destino===mandos) mandos.insertBefore(visor,$('#lectura'))
    else destino.prepend(visor)
    if(optica.activa()) $('#espejo').play().catch(()=>optica.cerrar())
  }
  $('#config').onclick=()=>{
    mandos.showModal()
    ubicarVisor(mandos)
  }
  $('#hecho').onclick=()=>mandos.close()
  mandos.onclose=()=>{
    if(!optica.activa()) optica.cerrar()
    if(optica.activa()) {
      $('#config').textContent='Cámara activa'
      ubicarVisor($('#config'))
    }
  }
  let limpia=leer('limpia')===true
  function panel() {
    raiz.classList.toggle('limpia',limpia)
    $('#limpia').textContent=limpia?'Pantalla limpia · Sí':'Pantalla limpia · No'
    $('#ocultar').textContent=limpia?'+':'−'
    $('#ocultar').ariaLabel=limpia?'Mostrar mandos':'Ocultar mandos'
  }
  panel()
  $('#ocultar').onclick=$('#limpia').onclick=()=>{
    limpiar()
    limpia=!limpia
    guardar('limpia',limpia)
    panel()
  }
  let automatico=leer('automatico')!==false
  let reloj
  function modo() {
    $('#modo').textContent=automatico?'Gas automático':'Gas manual'
    $('#modo').setAttribute('aria-pressed',String(automatico))
    $('#tacto [data-m="1"]').textContent=automatico?'A fondo':'Gas'
  }
  $('#modo').onclick=()=>{
    automatico=!automatico
    guardar('automatico',automatico)
    modo()
  }
  modo()
  function rotular() {
    const nombre=pista.f.nombre+' · '+pista.f.codigo
    $('#elegir strong').textContent=nombre+'  ▾'
    $('#elegir span').textContent=[distancia(META),pista.f.zona==="UE"?pista.nombre:pista.terreno,pista.hora,pista.clima].join(' · ')
    $('#marca').textContent=modalidad()==='reloj'?crono(pista).referencia:piloto.saldo+' CR'
    // Proyección de los primeros 800 m, basada en las coordenadas del mundo.
    const huella=Array.from({length:111},(_,i)=>pista.centro(800*i/110))
    const min=Math.min(...huella), max=Math.max(...huella)
    const puntos=huella.map((x,i)=>{
      const s=800*i/110
      const u=1+110*pista.fondo(s)/pista.fondo(800)
      return u.toFixed(1)+','+(29-26*(x-min)/Math.max(1,max-min)).toFixed(1)
    })
    $('#croquis path').setAttribute('d','M'+puntos.join(' L'))
    $('#croquis').style.color='#'+pista.neon.toString(16).padStart(6,'0')
    $('#km').max=META
    $('#tramo b').textContent=nombre
    $('#fin small').textContent=nombre+' / '+distancia(META)
  }
  const ultimo=leer('destino')
  if(valida(ultimo)) seleccionar(ultimo)
  rotular()
  selector(raiz,f=>{
    seleccionar(f)
    guardar('destino',f)
    rotular()
    if(estado?.modo==='libre' && descanso.open) {
      descanso.close()
      individual({...estado,etapa:estado.etapa+1,distancia:estado.distancia+estado.motos[0].s})
    } else dibujar(null,0)
  })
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
  $('#perfil').onclick = () => camara(Math.PI/2, .07, 3.98)
  $('#detalle').onclick = () => camara(-2.28, .235, 3.29)
  $('#mirador').onclick = () => camara(.53, .25, 50, pista.puente+64)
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
  let estado, anterior, llegada, red, yo = 0, remoto = [], listo = false, solicitud = 0
  let acumulado = 0, ultimaRed = 0, ultimoFrame = performance.now()
  const pulsados = new Map()
  let pendientes = 0
  let audio, motor, volumen, entorno, vibrando=false
  $('#sonido').onclick = () => {
    if (!audio) {
      audio = new AudioContext()
      motor = audio.createOscillator()
      motor.type = 'triangle'
      volumen = audio.createGain()
      volumen.gain.value = 0
      motor.connect(volumen).connect(audio.destination)
      motor.start()
      if(audio.createStereoPanner) entorno=paisajeSonoro(audio)
    }
    const activo = $('#sonido').getAttribute('aria-pressed') !== 'true'
    if (activo) audio.resume()
    else audio.suspend()
    $('#sonido').setAttribute('aria-pressed', String(activo))
    $('#sonido').textContent = activo ? 'Sonido · ON' : 'Sonido · OFF'
  }
  function presionar(id, valor) {
    pulsados.set(id, valor)
    pendientes |= valor & (GOLPE_I | GOLPE_D | TURBO)
  }
  function control() {
    const pad=gamepad()
    let valor=pendientes|pad.bits
    if(gesto && !optica.activa() && giroMovil.levantar()) valor|=GAS
    pendientes = 0
    for (const bit of pulsados.values()) valor |= bit
    // Gas asistido en las dos motos. El freno y los botones tienen prioridad.
    if (valor & FRENO) valor &= ~GAS
    else if (valor & GAS) valor |= FONDO
    else if (automatico) valor |= GAS
    const analogico=Math.round((pad.giro || (optica.activa()?optica.leer():giroMovil()))*127)
    return valor | (listo ? REVANCHA : 0) | ((analogico & 255)<<8)
  }
  // Gestos sobre la carretera, independientes para cada dedo.
  const gestos=new Map()
  raiz.addEventListener('pointerdown',e=>{
    if(!limpia || $('#pista').hidden || descanso.open || e.target.closest('button,a,dialog')) return
    raiz.setPointerCapture(e.pointerId)
    gestos.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp})
  })
  raiz.addEventListener('pointermove',e=>{
    const g=gestos.get(e.pointerId)
    if(!g) return
    const x=e.clientX-g.x, y=e.clientY-g.y
    if(Math.hypot(x,y)>12) g.movido=true
    const lado=Math.abs(x)>14 ? (x<0 ? IZQ : DER) : 0
    const vertical=y>24 ? FRENO : y< -32 ? (automatico ? TURBO : GAS) : 0
    presionar(e.pointerId,lado|vertical)
  })
  raiz.addEventListener('pointerup',e=>{
    const g=gestos.get(e.pointerId)
    if(g && !g.movido && e.timeStamp-g.t<300) pendientes|=g.x<innerWidth/2 ? GOLPE_I : GOLPE_D
  })
  raiz.addEventListener('lostpointercapture',e=>{
    if(gestos.delete(e.pointerId)) pulsados.delete(e.pointerId)
  })
  function limpiar() {
    gestos.clear()
    pulsados.clear()
    pendientes = 0
  }
  addEventListener('keydown', e => {
    if (!estado?.motos || estado.ganador >= 0 || !teclas[e.code]) return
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
    optica.cerrar()
    $('#config').textContent='Controles y cámara'
    reproduciendo=false
    if(!piloto.propias.includes(modelo)) modelo=leer('moto')
    if(!piloto.propias.includes(modelo)) modelo=0
    ficha()
    rotular()
    vistaLibre = null
    $('nav').insertBefore($('#inclinar'),$('#centrar'))
    $('nav').append($('#sensor'))
    $('#orbita').hidden = true
    $('nav').hidden = false
    raiz.classList.remove('libre','tocado','impulso')
    solicitud++
    red?.cerrar()
    red = estado = anterior = null
    listo = false
    yo=0
    remoto=[]
    limpiar()
    $('#elegir').disabled = false
    $('#ajustes').hidden = $('#inicio').hidden = $('#opciones').hidden = false
    $('#espera').hidden = $('#pista').hidden = $('#fin').hidden = true
    $('#aviso').textContent = error
    $('#espera strong').textContent = ''
    raiz.classList.remove("corriendo","impulso","tocado","optica")
    dibujar(null, 0)
  }
  function empezar(s) {
    // Las partidas locales de Atlas 06 no tenían rumbo relativo.
    for(const moto of s.motos) moto.desfase ??= 0
    limpiar()
    listo = false
    remoto=[]
    acumulado=ultimaRed=0
    repeticion=[]
    reproduciendo=etapaPendiente=false
    fantasma=s.modo==='reloj'?leer('eco:'+pista.f.semilla):null
    if(s.modo==='reloj') s.traza??=[]
    $('#podio').textContent=''
    $('#repetir').hidden=true
    anterior = null
    estado = s
    siguienteCopia=0
    if(!red && s.tiempo<0) guardar(ranura,null)
    $('#otra').disabled = false
    $('#otra').textContent = 'Revancha'
    $('#inicio').hidden = $('#fin').hidden = true
    reloj=crono(pista)
    $('#pausa').hidden=!!red
    $('#puesto').textContent=''
    $('#hud strong').textContent='0 km/h'
    $('#hud span').textContent=META+' m'
    $('#cuenta').textContent=''
    $('#tramo span').textContent=''
    $('#pausa span').textContent=''
    $('#roce').hidden=true
    raiz.dataset.muro=0
    $('#tramo b').textContent=pista.f.nombre+' · '+pista.f.codigo
    $('#curva').textContent=''
    $('#sensor').textContent=''
    $('#pista').append($('#sensor'))
    if(!optica.activa()) giroMovil.iniciar()
    else {
      $('#apagar').hidden=false
      ubicarVisor($('#apagar'))
    }
    $('#pista').hidden = false
    raiz.classList.add('corriendo')
  }
  function resultado() {
    if (!$('#fin').hidden) return
    limpiar()
    optica.cerrar()
    $('#fin').hidden = false
    $('#pista').hidden = true
    const m=estado.motos[yo]
    const t=m.pasos[2]??estado.tiempo
    const puesto=estado.puesto??posicion(estado,m)
    const titulo=estado.empate?'Empate':estado.final || (estado.modo==='reloj'?'Meta':estado.modo==='fuga'?'Escapaste':puesto+'.º puesto')
    $('#fin h2').textContent=titulo
    $('#fin p').textContent=t.toFixed(2)+' s · '+Math.floor((estado.distancia||0)+m.s)+' m · '+m.bajas+' KO'
    if(!red) guardar(ranura,null)
    if(estado.modo==='reloj') {
      const record=leer('marca:'+pista.f.semilla)
      if(!record || t<record[2]) guardar('eco:'+pista.f.semilla,estado.traza)
      $('#fin p').textContent+=' · '+reloj.terminar(m)
    }
    $('#podio').textContent=liquidar(estado,yo)
    if(estado.motos.length>1) {
      const fila=document.createElement('p')
      fila.textContent=[...estado.motos].sort(comparar).slice(0,4).map((o,i)=>{
        const id=estado.motos.indexOf(o)
        const nombre=id===yo?'Tú':o.ia==null?'Piloto '+(id+1):nombres[o.ia]
        return (i+1)+' · '+nombre
      }).join('   /   ')
      $('#podio').append(fila)
    }
    if(estado.modo==='copa') {
      if(estado.etapa<3) {
        $('#otra').textContent='Siguiente etapa'
        guardar('copa',{modo:'copa',etapa:estado.etapa,puntos:estado.puntos,circuito:estado.circuito})
      } else guardar('copa',null)
    }
    $('#repetir').hidden=!!red || repeticion.length<3
  }
  $('#repetir').onclick=()=>{
    reproduciendo=true
    $('#fin').hidden=true
    const inicio=performance.now()
    const ver=ahora=>{
      if(!reproduciendo) return
      const muestra=repeticion[Math.floor((ahora-inicio)/145)]
      if(muestra) {
        dibujar(muestra,0)
        requestAnimationFrame(ver)
      } else {
        reproduciendo=false
        $('#fin').hidden=false
        dibujar(estado,0)
      }
    }
    requestAnimationFrame(ver)
  }
  function recibir(datos,id) {
    if(!yo) {
      if(!estado || datos?.ronda!==estado.ronda || !Number.isInteger(datos.input)) return
      remoto[id]=datos.input&131071
      if(!estado.motos[id].confirmado && Number.isInteger(datos.modelo) && modelos[datos.modelo]) {
        estado.motos[id].modelo=datos.modelo
        estado.motos[id].confirmado=true
      }
      return
    }
    if(!Array.isArray(datos?.motos) || datos.motos.length>4 || !datos.motos[yo]) return
    if (!estado || datos.ronda !== estado.ronda) {
      if (!valida(datos.circuito)) return menu('Versión de circuito incompatible. Recargad los dos dispositivos.')
      seleccionar(datos.circuito)
      rotular()
      empezar(datos)
    }
    else {
      anterior = estado
      estado = datos
    }
    llegada = performance.now()
  }
  async function sala(codigo) {
    const id = ++solicitud
    yo = codigo ? 1 : 0
    $('#elegir').disabled = true
    $('#ajustes').hidden = true
    $('#opciones').hidden = true
    $('#espera').hidden = false
    $('#aviso').textContent = 'Conectando con PeerJS…'
    try {
      const { Peer } = await import('./peer-asfalto.js')
      if (id !== solicitud) return
      const plazas=Number($('#plazas').value)
      red = conectar(Peer, codigo, {
        plazas,
        asiento(i){yo=i},
        ocupacion(n,total=plazas){$('#aviso').textContent='Conectados · '+n+' / '+total},
        lista(c) {
          $('#espera strong').textContent = c
          $('#aviso').textContent='Comparte el código · 1 / '+plazas+' pilotos'
        },
        inicio: () => empezar(evento('duelo',[modelo,...Array(plazas-1).fill(0)])),
        datos: recibir,
        error: menu
      })
    } catch {
      if (id === solicitud) menu('No se pudo iniciar PeerJS. Revisa WebRTC y tu conexión.')
    }
  }
  // La simulación local incluye sus rivales. Una sala nunca se guarda.
  function individual(previa=null) {
    const tipo=previa?.modo??modalidad()
    const e=evento(tipo,[modelo],{...ajuste(modelo)})
    e.variante=previa?.variante??Math.floor(Math.random()*997)
    e.etapa=previa?.etapa??1
    e.puntos=previa?.puntos
    e.distancia=previa?.distancia||0
    empezar(e)
  }
  async function continuarEtapa() {
    const previa=estado
    if(etapaPendiente) return
    etapaPendiente=true
    try {
      const lado=previa.modo==='libre' && previa.motos[0].x<0 ? -1 : 1
      const destino=await siguiente(previa.circuito,lado)
      if(estado!==previa) return
      const metros=META
      seleccionar(destino)
      guardar('destino',destino)
      rotular()
      if(previa.modo==='copa') {
        individual({...previa,etapa:previa.etapa+1})
      } else {
        const m=previa.motos[0]
        m.s=m.x=m.z=m.desfase=m.vz=0
        m.desvio=m.rampa=-1
        m.vuelo=m.limpio=false
        m.pasos=[]
        previa.circuito=destino
        previa.ganador=-1
        previa.distancia=(previa.distancia||0)+metros
        previa.etapa++
        empezar(previa)
      }
    } catch {menu('No se pudo cargar la siguiente etapa. Revisa la conexión.')}
    finally {etapaPendiente=false}
  }
  const ranura='partida06'
  let copia, siguienteCopia=0
  function respaldar() {
    if(estado?.motos && !red && estado.ganador<0 && estado.tiempo>0) {
      guardar(ranura,estado)
      siguienteCopia=estado.tiempo+4
    }
  }
  $('#solo').onclick=()=>{
    copia=leer(ranura)
    const copa=leer('copa')
    if(modalidad()==='copa' && copa && !copia?.puntos) {
      copia=copa
      $('#recuperar span').textContent='Copa Atlas · Etapa '+(copa.etapa+1)+' de 3'
      $('#recuperar').showModal()
      return
    }
    if(copia && !copia.modo && copia.motos?.length===1) {
      copia.modo='reloj'
      Object.assign(copia.motos[0],{modelo,bajas:0,riesgos:0,danos:0,combo:0})
    }
    if(!valida(copia?.circuito) || copia.circuito.semilla!==pista.f.semilla ||
      copia.ganador!==-1 || copia.modo!==modalidad() || !copia.motos?.length || !Array.isArray(copia.motos[0]?.pasos) ||
      !Number.isFinite(copia.tiempo) || !(copia.motos[0].s>=0 && copia.motos[0].s<META))
      return individual()
    $('#recuperar span').textContent=pista.f.nombre+' · '+Math.round(copia.motos[0].s)+' m recorridos'
    $('#recuperar').showModal()
  }
  $('#retomar').onclick=()=>{
    $('#recuperar').close()
    if(!copia.motos) {
      estado=copia
      return continuarEtapa()
    }
    modelo=copia.motos[0].modelo
    empezar(copia)
    dibujar(estado,0)
    pausar()
  }
  $('#nueva').onclick=()=>{
    $('#recuperar').close()
    if(modalidad()==='copa') guardar('copa',null)
    individual()
  }
  $('#atras').onclick=()=>$('#recuperar').close()
  addEventListener('pagehide',respaldar)
  $('#crear').onclick = () => sala('')
  $('form').onsubmit = e => {
    e.preventDefault()
    const codigo = $('input').value.trim()
    if (!/^[1-9]\d{3}$/.test(codigo)) return menu('Código inválido. Introduce cuatro cifras entre 1000 y 9999.')
    sala(codigo)
  }
  $('#cancelar').onclick = $('#salir').onclick = () => menu()
  $('#otra').onclick = () => {
    if(!red) {
      if(estado.modo==='copa' && estado.etapa<3) return continuarEtapa()
      return individual()
    }
    listo = true
    $('#otra').disabled = true
    $('#otra').textContent = 'Esperando al rival…'
  }

  const descanso=$('#descanso')
  function pausar() {
    if(!estado?.motos || red || estado.ganador>=0 || descanso.open) return
    limpiar()
    respaldar()
    $('#cambiar').textContent=estado.modo==='libre'?'Viajar a otro destino':'Cambiar pista'
    $('#terminarRuta').hidden=!continuo(estado.modo)
    descanso.showModal()
  }
  $('#pausa').onclick=pausar
  $('#seguir').onclick=()=>descanso.close()
  $('#reiniciar').onclick=()=>{descanso.close();individual(estado)}
  $('#abandonar').onclick=()=>{descanso.close();menu()}
  $('#terminarRuta').onclick=()=>{
    descanso.close()
    estado.ganador=0
    estado.final='Ruta completa'
    resultado()
  }
  $('#cambiar').onclick=()=>{
    if(estado.modo!=='libre') {descanso.close();menu()}
    $('#elegir').click()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pausar()})
  addEventListener('keydown',e=>{if(e.code==='KeyP' && !e.repeat) pausar()})
  descanso.onclose=()=>{limpiar();ultimoFrame=performance.now()}

  function frame(ahora) {
    requestAnimationFrame(frame)
    const dt = Math.max(0, Math.min(.25, (ahora - ultimoFrame) / 1000))
    ultimoFrame = ahora
    const jugando = estado?.motos && estado.ganador < 0 && !descanso.open
    if (audio) {
      if(audio.state==='running') entorno?.(jugando?estado:null,yo)
      volumen.gain.value = jugando ? .065 : 0
      if (jugando) motor.frequency.value = 45 + estado.motos[yo].v * 2.5
    }
    if(!estado?.motos || descanso.open || reproduciendo || etapaPendiente) return
    if(!red && estado.ganador>=0 && !$('#fin').hidden) return
    if (!yo) {
      if(listo && estado.motos.slice(1).every((m,i)=>remoto[i+1]&REVANCHA))
        empezar(evento('duelo',estado.motos.map(m=>m.modelo),{},estado.ronda+1))
      acumulado += dt
      while (acumulado >= PASO) {
        avanzar(estado, [control(), ...remoto.slice(1)])
        if(!red && estado.tiempo>=0 && estado.ganador<0) {
          const m=estado.motos[0]
          const tick=Math.floor(estado.tiempo*10)
          if(estado.traza && tick>=estado.traza.length)
            estado.traza.push([m.s,m.x,m.z].map(v=>Math.round(v*100)))
          if(repeticion.at(-1)?.tick!==tick) {
            repeticion.push({tick,tiempo:estado.tiempo,modo:estado.modo,nivel:estado.nivel,variante:estado.variante,
              motos:estado.motos.map(o=>({...o}))})
            if(repeticion.length>45) repeticion.shift()
          }
        }
        acumulado -= PASO
      }
    }
    // Mantener el pulso de red también en resultados para detectar abandonos.
    if (red && ahora - ultimaRed >= 49) {
      ultimaRed = ahora
      red.enviar(yo ? { ronda: estado.ronda, input: control(), modelo } : estado)
    }
    const vista = yo ? interpolar(anterior, estado, (ahora - llegada) / 50) : estado
    const m = vista.motos[yo]
    raiz.classList.toggle('primera',casco && !m.caida)
    $('#dial').textContent=Math.round(m.v*3.6)
    $('#rpm').style.transform='scaleX('+Math.min(1,m.v/82)+')'
    const impacto=!!(m.impacto || m.muro)
    if(impacto && !vibrando && navigator.vibrate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      navigator.vibrate(m.caida?90:22)
    vibrando=impacto
    dibujar(vista, yo)
    if(estado.ganador>=0) {
      if(continuo(estado.modo) && !estado.final) return continuarEtapa()
      return resultado()
    }
    const modo=estado.modo
    const orden=posicion(estado,m)
    const lugar=orden+'.º / '+estado.motos.filter(o=>!o.fuera).length
    const eventoHUD=modo==='fuga'?'★'.repeat(estado.nivel)+' · Captura '+Math.round(estado.captura*20)+'%':
      modo==='elimina'?lugar+' · Corte '+Math.ceil(estado.eliminacion-estado.tiempo)+' s':
      modo==='arena'?m.bajas+' / 3 KO':continuo(modo)?Math.floor((estado.distancia||0)+m.s)+' m':
      modo==='reloj'?(fantasma?'Fantasma':'Contrarreloj'):lugar
    $('#puesto').textContent=(modo==='copa'?'Copa '+estado.etapa+'/3 · ':'')+eventoHUD
    if(!red && estado.tiempo>siguienteCopia) respaldar()
    if(!$('#pausa').hidden) $('#pausa span').textContent=modo==='reloj'?reloj.parcial(m,estado.tiempo):Math.max(0,estado.tiempo).toFixed(1)+' s'
    const atacante=estado.motos.find(o=>o.ia!=null && !o.fuera && !o.caida && Math.abs(o.s-m.s)<2.7 && Math.abs(o.x-m.x)<3)
    const amenaza=atacante?(atacante.x<m.x?'← ':'')+nombres[atacante.ia]+(atacante.x>m.x?' →':''):''
    const viraje=pista.virajes.find(v=>v.s>m.s)
    const metros=viraje ? Math.ceil(viraje.s-m.s) : Infinity
    const flecha=viraje?.giro>0?'→ Derecha':'← Izquierda'
    $('#curva').textContent=!m.muro && !m.caida && metros<Math.max(80,m.v*2.35) ? flecha+' · '+metros+' m' : ''
    const roce=$('#roce')
    roce.hidden=!m.muro
    raiz.dataset.muro=m.muro||0
    if(m.muro) {
      const segundos=Math.ceil((LIMITE_MURO-m.contacto)*PASO)
      const salida=m.muro>0?'← Gira a la izquierda':'Gira a la derecha →'
      $('#roce strong').textContent=salida+' · '+segundos+' s'
      $('#roce i').style.transform='scaleX('+(m.contacto/LIMITE_MURO)+')'
      roce.classList.toggle('urgente',segundos<=5)
    }
    const proxima=pista.rampas.find(r=>r.inicio>=m.s)
    const desvio=pista.atajos.find(a=>a.inicio>=m.s)
    const evento=!proxima || desvio?.inicio<proxima.inicio ? desvio : proxima
    const lado=evento?.x>0?'derecha':evento?.x<0?'izquierda':'centro'
    const cerca=evento && evento.inicio-m.s<155
    const guia=cerca ? (evento===desvio?'Atajo ':'Rampa ')+lado+' · '+Math.ceil(evento.inicio-m.s)+' m' : ambiente(m.s)
    $('#tramo span').textContent=m.esperando?'Gira para arrancar':m.accidente?'Reapareces en el centro':m.muro?'Muro · frenado':m.vuelo?'En vuelo · alinea la moto':m.duracion?m.aviso:
      modo==='libre' && META-m.s<300?'← País anterior · Siguiente →':amenaza || m.truco?amenaza || m.truco:m.limpio?'Vía rápida · esquiva el rojo':Math.abs(m.x)>pista.ancho-.88?'Arcén · vuelve al centro':guia
    $('#tramo').classList.toggle('riesgo',!!m.muro || !!cerca || m.vuelo || m.limpio)
    raiz.classList.toggle('optica',optica.activa())
    $('#turbo').textContent=m.turbo?'¡Turbo!':(m.pulso>=30?'Turbo ':'Pulso ')+m.pulso
    $('#turbo').classList.toggle('listo',m.pulso>=30)
    raiz.classList.toggle('impulso',m.turbo>0)
    $('#hud strong').textContent = Math.round(m.v * 3.6) + ' km/h'
    $('#hud meter').value = m.estabilidad
    $('#hud span').textContent = Math.ceil(META - m.s) + ' m'
    $('#cuenta').textContent = estado.tiempo < 0 ? Math.ceil(-estado.tiempo)
      : m.esperando ? '← Gira →' : m.caida ? (m.accidente?'Choque · ':'Caída · ') + Math.ceil(m.caida) : m.impacto ? "−" + m.dano : estado.tiempo < .65 ? '¡YA!' : !automatico && m.v===0 ? 'Gas ↑' : ''
    raiz.classList.toggle('tocado', m.impacto > 0)
  }
  menu()
  addEventListener('resize', () => { if (!estado) dibujar(null, 0, vistaLibre) })
  addEventListener('pagehide', () => red?.cerrar())
  requestAnimationFrame(frame)
}
