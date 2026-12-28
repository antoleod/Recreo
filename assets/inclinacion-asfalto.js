// Proyección de la gravedad sobre la derecha de la pantalla. También funciona
// en horizontal, donde gamma por sí sola puede cambiar de signo bruscamente.
export function lateral(beta,gamma,angulo) {
  const rad=Math.PI/180
  const x=Math.sin(gamma*rad)*Math.cos(beta*rad)
  const y=Math.sin(beta*rad)
  return Math.asin(Math.max(-1,Math.min(1,x*Math.cos(angulo*rad)+y*Math.sin(angulo*rad))))/rad
}

export function inclinacion(boton,estado) {
  let cero=null, giro=0, ultima=0, orientacion, reloj, activo=false
  let aviso
  function informar(texto) {
    clearTimeout(aviso)
    estado.textContent=texto
    aviso=setTimeout(()=>{estado.textContent=''},3500)
  }
  function parar(mensaje='') {
    activo=false
    clearTimeout(reloj)
    window.removeEventListener('deviceorientation',leer)
    boton.setAttribute('aria-pressed','false')
    boton.textContent='Inclinar'
    giro=0
    informar(mensaje)
  }
  function calibrar() {
    cero=null
    giro=0
    boton.textContent='Mantén recto'
    informar('Sujeta el móvil en posición de conducción')
    clearTimeout(reloj)
    reloj=setTimeout(()=>parar('Sin señal del sensor. Usa las flechas.'),4000)
  }
  function leer(e) {
    if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)) return
    const angulo=screen.orientation?.angle ?? window.orientation ?? 0
    const valor=lateral(e.beta,e.gamma,angulo)
    const ahora=performance.now()
    if(orientacion!==angulo || cero===null) {
      orientacion=angulo
      cero=valor
      giro=0
      clearTimeout(reloj)
      boton.textContent='Giro activo'
      boton.setAttribute('aria-pressed','true')
      informar('Inclina para girar · Toca Giro activo para apagar')
    }
    const grados=valor-cero
    const objetivo=Math.sign(grados)*Math.max(0,Math.min(1,(Math.abs(grados)-3)/20))
    giro+=(objetivo-giro)*(1-Math.exp(-(ahora-ultima)/68))
    ultima=ahora
  }
  boton.onclick=async()=>{
    if(activo) return parar('Giro con flechas')
    const sensor=window.DeviceOrientationEvent
    if(!isSecureContext) return parar('El giro necesita HTTPS. Abre Recreo en GitHub Pages.')
    if(!sensor) return parar('Sensor no disponible. Usa las flechas.')
    boton.disabled=true
    try {
      if(sensor.requestPermission && await sensor.requestPermission()!=='granted')
        return parar('Permiso denegado. Usa las flechas.')
      activo=true
      calibrar()
      window.addEventListener('deviceorientation',leer)
    } catch {
      parar('No se pudo activar el giro. Usa las flechas.')
    } finally { boton.disabled=false }
  }
  addEventListener('pagehide',()=>parar())
  return ()=>{
    if(performance.now()-ultima>1200) giro=0
    return giro
  }
}
