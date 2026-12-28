// Gravedad proyectada sobre el eje horizontal de la pantalla. Al rotar el
// teléfono 90° o 270°, el eje de dirección pasa de gamma a beta.
const rad=Math.PI/180
const angulo=()=>screen.orientation?.angle ?? window.orientation ?? 0
const grados=x=>Math.asin(Math.max(-1,Math.min(1,x)))/rad
export function lateral(beta,gamma,rotacion) {
  const x=Math.sin(gamma*rad)*Math.cos(beta*rad)
  const y=Math.sin(beta*rad)
  return grados(x*Math.cos(rotacion*rad)+y*Math.sin(rotacion*rad))
}

function acelerometro(g,rotacion) {
  if(!g || ![g.x,g.y,g.z].every(Number.isFinite)) return null
  const modulo=Math.hypot(g.x,g.y,g.z)
  if(modulo<5 || modulo>15) return null
  // WebKit en iPhone/iPad informa la gravedad con el signo opuesto.
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  const x=(-g.x*Math.cos(rotacion*rad)+g.y*Math.sin(rotacion*rad))/modulo
  return grados(ios ? -x : x)
}

export function inclinacion(boton,estado,centrar) {
  const fuentes=[window.DeviceOrientationEvent,window.DeviceMotionEvent].filter(Boolean)
  const lecturas=new Map()
  const aguja=centrar.querySelector('i')
  let activo=false, desactivado=false, rotacion, giro=0, objetivo=0, instante=0
  let levantarHasta=0
  let aviso, espera, origen, intento=0, norte, rumboPlano=0, solicitado=false
  function informar(texto) {
    clearTimeout(aviso)
    estado.textContent=texto
    if(texto) aviso=setTimeout(()=>{estado.textContent=''},4400)
  }
  function reiniciar() {
    levantarHasta=0
    giro=objetivo=0
    origen=null
    norte=null
    rumboPlano=0
    lecturas.clear()
    rotacion=angulo()
    aguja.style.left='50%'
  }
  function parar(mensaje) {
    intento++
    activo=false
    clearTimeout(espera)
    removeEventListener('deviceorientation',orientar)
    removeEventListener('devicemotion',mover)
    reiniciar()
    centrar.hidden=true
    boton.disabled=false
    boton.setAttribute('aria-pressed','false')
    boton.textContent='Activar giro'
    informar(mensaje)
  }
  function registrar(tipo,valor) {
    if(!activo || !Number.isFinite(valor)) return
    if(rotacion!==angulo()) reiniciar()
    const ahora=performance.now()
    const dato=lecturas.get(tipo) ?? {cero:valor}
    dato.valor=valor
    dato.t=ahora
    lecturas.set(tipo,dato)
    let delta=valor-dato.cero
    // Algunos jugadores giran sobre la mesa en vez de ladear la pantalla.
    // Con el móvil casi horizontal la gravedad sola no detecta esa rotación.
    // Preferir orientación. Si está congelada o no detecta un giro que
    // sí registra la gravedad, permitir que el acelerómetro tome el relevo.
    const orientacion=lecturas.get('orientación')
    const gravedad=lecturas.get('gravedad')
    // Resolver las fuentes con la misma regla en los dos callbacks, de modo
    // que una sucesión de ceros de orientación no anule el respaldo.
    if(orientacion && ahora-orientacion.t<300) {
      const inclinada=orientacion.valor-orientacion.cero
      const orientado=Math.abs(rumboPlano)>Math.abs(inclinada) ? rumboPlano : inclinada
      const alternativa=gravedad && ahora-gravedad.t<300 ? gravedad.valor-gravedad.cero : 0
      if(Math.abs(orientado)<1 && Math.abs(alternativa)>=4) {
        tipo='gravedad'
        delta=alternativa
      } else {
        tipo='orientación'
        delta=orientado
      }
    }
    if(!origen) {
      clearTimeout(espera)
      boton.textContent='Giro activo'
      boton.setAttribute('aria-pressed','true')
      centrar.hidden=false
      informar('Gira como un volante. Toca Centrar con el móvil recto.')
    }
    origen=tipo
    objetivo=Math.sign(delta)*Math.min(1,Math.max(0,(Math.abs(delta)-1.4)/13.6))
    aguja.style.left=(50+objetivo*45)+'%'
  }
  function orientar(e) {
    if(!Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return
    if(angulo()!==rotacion) reiniciar()
    const plano=Math.cos(e.beta*rad)*Math.cos(e.gamma*rad)>.88
    rumboPlano=0
    if(plano && Number.isFinite(e.alpha)) {
      norte ??= e.alpha
      rumboPlano=((norte-e.alpha+540)%360)-180
      lecturas.set('brújula',{valor:e.alpha})
    } else norte=null
    registrar('orientación',lateral(e.beta,e.gamma,rotacion))
  }
  function mover(e) {
    // Impulso corto hacia arriba, con aceleración lineal sin gravedad.
    const a=e.acceleration
    if(a && activo && Number.isFinite(a.y) && Number.isFinite(a.x)) {
      const t=angulo()*rad
      const vertical=a.y*Math.cos(t)+a.x*Math.sin(t)
      if(vertical>5.2 && performance.now()>levantarHasta+500) levantarHasta=performance.now()+800
    }
    registrar('gravedad',acelerometro(e.accelerationIncludingGravity,angulo()))
  }
  centrar.onclick=()=>{
    if(norte!==null) norte=lecturas.get('brújula')?.valor ?? null
    rumboPlano=0
    for(const d of lecturas.values()) d.cero=d.valor
    levantarHasta=0
    giro=objetivo=0
    aguja.style.left='50%'
    informar('Dirección centrada')
  }
  async function activar() {
    if(activo || boton.disabled) return
    if(!isSecureContext) return parar('El giro necesita HTTPS. Abre Recreo en GitHub Pages.')
    if(!fuentes.length) return parar('Sin sensor compatible. Usa las flechas.')
    solicitado=true
    boton.disabled=true
    const id=++intento
    try {
      // Solicitar ambos permisos en el mismo gesto del usuario en Safari.
      const permisos=await Promise.allSettled(fuentes.map(async f=>
        f.requestPermission ? f.requestPermission() : 'granted'))
      if(id!==intento) return
      const denegado=permisos.some(p=>p.value==='denied' || p.status==='rejected')
      const permitidas=fuentes.filter((fuente,i)=>permisos[i].value==='granted' &&
        (!denegado || fuente.requestPermission))
      if(!permitidas.length) return parar('Permiso denegado. Permite movimiento en el navegador o usa las flechas.')
      desactivado=false
      activo=true
      reiniciar()
      boton.textContent='Mantén recto'
      informar(denegado ? 'Un sensor sin permiso. Probando el otro.' : 'Sujeta el móvil recto para calibrar')
      if(permitidas.includes(window.DeviceOrientationEvent)) addEventListener('deviceorientation',orientar)
      if(permitidas.includes(window.DeviceMotionEvent)) addEventListener('devicemotion',mover)
      espera=setTimeout(()=>parar(permisos.some(p=>p.value==='denied') ?
        'Permiso denegado. Revisa Movimiento y orientación en el navegador.' :
        'Sin señal. Activa los sensores en el navegador o usa las flechas.'),4000)
    } catch { parar('No se pudo activar el giro. Usa las flechas.') }
    finally { if(id===intento) boton.disabled=false }
  }
  boton.onclick=()=>{
    if(!activo) return activar()
    desactivado=true
    parar('Giro con flechas')
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && activo) reiniciar()
  })
  addEventListener('pagehide',()=>parar(''))
  function leer() {
    const ahora=performance.now()
    if(rotacion!==angulo() && activo) reiniciar()
    // Un móvil quieto puede dejar de emitir eventos mientras sigue inclinado.
    // Mantener la orden mientras la página siga visible.
    giro+=(objetivo-giro)*(1-Math.exp(-(ahora-instante)/42))
    instante=ahora
    return giro
  }
  leer.levantar=()=>activo && performance.now()<levantarHasta
  leer.iniciar=()=>{
    if(!activo && !desactivado && !solicitado && navigator.maxTouchPoints && fuentes.length) {
      if(fuentes.some(f=>f.requestPermission) && !navigator.userActivation?.isActive)
        informar('Toca Activar giro para dar permiso al sensor.')
      else activar()
    }
  }
  return leer
}
