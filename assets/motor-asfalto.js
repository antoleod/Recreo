// Coordenadas de pista en metros. Sólo el anfitrión avanza el reloj.
import { elevacionVia, pista, META, centro, pendiente } from './circuitos-asfalto.js'
export { META, centro, pendiente }
export const TURBO = 128, FONDO = 1 << 16
export const PASO = 1 / 60
export const LIMITE_MURO = 20 * 60 // pasos a 60 Hz
export const GAS = 1, FRENO = 2, IZQ = 4, DER = 8, GOLPE_I = 16, GOLPE_D = 32
const limitar = (x, a, b) => Math.min(b, Math.max(a, x))

export function salida(numero, ronda = 1) {
  const motos = Array.from({ length: numero }, (_, i) => ({
    x: numero === 1 ? 0 : i ? 1 : -1, s: 0, v: 0, giro: 0,
    desfase: 0, esperando: false, muro: 0, contacto: 0, accidente: false, frenando: false,
    pasos: [], pulso: 0, turbo: 0, z: 0, vz: 0, vuelo: false, salto: false, rampa: -1,
    aviso: '', duracion: 0, desvio: -1, limpio: false, estabilidad: 100, caida: 0, golpe: 0, lado: 0, impacto: 0
  }))
  return { circuito: pista.f, motos, ronda, tiempo: -3, ganador: -1 }
}

// Sector de 100° centrado en el lateral elegido, relativo al rumbo del piloto.
export function alcanza(a, b, lado) {
  const dx = b.x - a.x, ds = b.s - a.s
  const distancia = Math.hypot(dx, ds)
  const rumbo = a.giro * .23
  const lateral = lado * (dx * Math.cos(rumbo) - ds * Math.sin(rumbo))
  return Math.abs(a.z-b.z)<1.15 && distancia > 0 && distancia <= 2.85 && lateral >= distancia * Math.cos(50 * Math.PI / 180)
}

function premio(m, puntos, aviso) {
  m.pulso = limitar(m.pulso+puntos,0,100)
  m.aviso = aviso
  m.duracion = 1.15
}

function perder(m,puntos) {
  m.estabilidad = Math.max(0,m.estabilidad-puntos)
  m.dano = puntos
  m.impacto = .22
  if (m.estabilidad) return
  m.caida = 2
  m.muro = m.contacto = 0
  m.desfase = m.v = m.giro = m.z = m.vz = m.turbo = 0
  m.vuelo = m.limpio = false
  m.rampa = m.desvio = -1
  m.duracion = 0
}

// Estados de contacto, vuelo y aterrizaje. z representa altura sobre el
// pavimento local. Las puertas se cruzan por intervalo para evitar saltos de tick.
function acrobacias(m,antes) {
  const cruza = s => antes<s && m.s>=s
  if (m.vuelo) {
    m.vz -= 19*PASO
    m.z += m.vz*PASO
    if (m.z<=0) {
      m.vuelo = false
      m.vz = m.z = 0
      if (m.salto && Math.abs(m.giro)<.22 && Math.abs(m.x)<pista.ancho-1.25)
        premio(m,25,'Aterrizaje perfecto +25')
      else if (Math.abs(m.giro)>.63 || Math.abs(m.x)>pista.ancho-.88) {
        premio(m,0,'Mal aterrizaje −20')
        perder(m,20)
      }
    }
    return
  }
  for (const [i,r] of pista.rampas.entries()) {
    if (cruza(r.inicio) && Math.abs(m.x-r.x)<=r.ancho) m.rampa=i
    if (m.rampa!==i) continue
    m.z = r.alto*Math.min(1,(m.s-r.inicio)/(r.fin-r.inicio))
    if (cruza(r.fin) || Math.abs(m.x-r.x)>r.ancho) {
      m.rampa=-1
      m.vuelo=true
      m.vz = cruza(r.fin) ? m.v*.14 : 0
      m.salto=m.vz>3
      if (m.salto) premio(m,20,'Salto +20')
    }
    return
  }
  for (const [i,a] of pista.atajos.entries()) {
    if (cruza(a.inicio) && Math.abs(m.x-a.x)<a.ancho) {
      m.desvio=i
      m.limpio=true
    }
    if (m.desvio!==i) continue
    m.z=elevacionVia(a,m.s)
    // El pretil de la bifurcación impide saltar lateralmente al vacío.
    if (Math.abs(m.x-a.x)>a.ancho) {
      m.x=limitar(m.x,a.x-a.ancho,a.x+a.ancho)
      if (m.limpio) m.v*=.84
      m.limpio=false
    }
    for (const o of a.obstaculos) {
      if (cruza(o.s) && Math.abs(m.x-o.x)<.61) {
        m.limpio=false
        m.v*=.61
        premio(m,0,'Baliza −15')
        perder(m,15)
      }
    }
    if (cruza(a.fin)) {
      if (m.limpio) premio(m,35,'Atajo limpio +35')
      m.limpio=false
      m.desvio=-1
    }
  }
}

function mover(m, teclas) {
  m.duracion = Math.max(0,m.duracion-PASO)
  m.turbo = Math.max(0,m.turbo-PASO)
  m.golpe = Math.max(0, m.golpe - PASO)
  m.impacto = Math.max(0, m.impacto - PASO)
  if (m.caida > 0) {
    m.caida = Math.max(0, m.caida - PASO)
    if (m.caida < 1e-8) {
      m.caida = 0
      m.estabilidad = 100
      if(m.accidente) {
        m.x=0
        m.esperando=true
      }
      m.accidente=false
    }
    return
  }
  // El byte alto guarda un giro analógico con signo. El bajo sigue siendo
  // la máscara de botones. El anfitrión limita también la entrada remota.
  const analogico=limitar(((teclas<<16)>>24)/127,-1,1)
  const giro = teclas & (IZQ|DER) ? Number(!!(teclas & DER)) - Number(!!(teclas & IZQ)) : analogico
  // El gas asistido no debe reiniciar la carrera tras un choque sin piloto.
  if(m.esperando) {
    if(Math.abs(giro)<.08 && !(teclas & FONDO)) return
    m.esperando=false
  }
  m.giro += (giro - m.giro) * .19
  if (!m.muro && (teclas & TURBO) && !m.turbo && m.pulso>=30 && !m.vuelo) {
    m.pulso-=30
    m.turbo=1.55
  }
  const rapido = m.desvio>=0 && m.limpio
  const arcen=Math.abs(m.x)>pista.ancho-.88
  m.frenando=!!(teclas & FRENO)
  const aFondo=(teclas & FONDO) && (teclas & GAS)
  const tope=m.muro ? 9 : arcen ? 33 : m.turbo ? 92 : rapido ? 84 : aFondo ? 75 : 69
  const aceleracion = teclas & FRENO ? -27 : m.turbo ? 34 : teclas & GAS ? (rapido?24:aFondo?19:14) : -6
  // Salir de la calzada o terminar el turbo desacelera de forma progresiva.
  const limite=Math.max(tope,m.v-(m.muro?46:arcen?29:19)*PASO)
  m.v = limitar(m.v + aceleracion * PASO, 0, limite)
  const avance = m.v * PASO
  // Rumbo de la moto relativo a la tangente local. Sin mando, el cambio
  // de rumbo de la vía se acumula hacia el exterior, incluso en la salida.
  // Limitamos el deslizamiento a 6.8 m/s para que el giro (11 m/s) pueda
  // corregirlo. Frenar da más tiempo y reduce la deriva lateral.
  const curva=pendiente(m.s+avance)-pendiente(m.s)
  const maximo=Math.atan(6.8/Math.max(32,m.v))
  const desfase=limitar((m.desfase ?? 0)-curva,-maximo,maximo)
  const mando=m.giro*(m.vuelo ? .48 : 1)
  // El pretil absorbe el movimiento exterior. Para despegarse hay que
  // girar hacia el interior, sin rebotes ni correcciones automáticas.
  m.desfase=m.muro ? 0 : desfase*(1-Math.abs(mando)*.15)
  const lateral=mando*Math.min(11*PASO,avance*.65)+avance*Math.tan(m.desfase)
  m.x=limitar(m.x+lateral,.6-pista.ancho,pista.ancho-.6)
  m.s+=avance
  acrobacias(m,m.s-avance)
}

// Contar contacto físico, no la entrada en el arcén. Si cambia la barrera,
// la moto se despega o se detiene, se rompe la racha. Sólo simula el host.
function rozamiento(m) {
  const via=pista.atajos[m.desvio]
  const desplazamiento=m.x-(via?.x ?? 0)
  const limite=via ? via.ancho : pista.ancho-.6
  const lado=Math.sign(desplazamiento)
  if(m.caida || m.vuelo || m.v<.1 || Math.abs(desplazamiento)<limite-.001) {
    m.muro=m.contacto=0
    return
  }
  if(m.muro!==lado) {
    m.v*=.62
    m.contacto=0
    m.turbo=0
  }
  m.desfase=0
  m.muro=lado
  if(++m.contacto>=LIMITE_MURO) {
    m.accidente=true
    perder(m,m.estabilidad)
  }
}

export function avanzar(estado, mandos) {
  if (estado.ganador >= 0) return
  estado.tiempo += PASO
  if (estado.tiempo < 0) return
  const motos = estado.motos
  const antes = motos.map(m => m.s)
  motos.forEach((m, i) => mover(m, mandos[i]))
  // Interpolar el instante de paso en el tick del anfitrión.
  for(const [i,m] of motos.entries()) {
    const puerta=META*(m.pasos.length+1)/3
    if(antes[i]<puerta && m.s>=puerta)
      m.pasos.push(estado.tiempo-PASO*(m.s-puerta)/(m.s-antes[i]))
  }
  const [a, b] = motos
  if (b && !a.caida && !b.caida && Math.abs(a.z-b.z)<1 && Math.abs(a.s - b.s) < 1.8 && Math.abs(a.x - b.x) < .95) {
    const medio = limitar((a.x + b.x) / 2, 1.1-pista.ancho, pista.ancho-1.1)
    const mitad = a.x <= b.x ? -.48 : .48
    a.x = medio + mitad
    b.x = medio - mitad
  }

  motos.forEach(rozamiento)

  // Resolver ambos intentos antes de aplicar daño permite golpes simultáneos.
  const victimas = []
  motos.forEach((m, i) => {
    const lado = mandos[i] & GOLPE_I ? -1 : mandos[i] & GOLPE_D ? 1 : 0
    if (!lado || m.caida || m.golpe > 0) return
    m.lado = lado
    m.golpe = .55
    const otro = motos[1 - i]
    if (otro && !otro.caida && alcanza(m, otro, lado)) victimas.push(otro)
  })
  for (const m of victimas) {
    perder(m,25)
    if (m.caida) premio(motos[1-motos.indexOf(m)],35,'Derribo +35')
  }

  // Fracción del paso al cruzar la meta. El valor 2 representa empate exacto.
  const cruces = motos.map((m, i) => m.s >= META ? (META - antes[i]) / (m.s - antes[i]) : Infinity)
  if (Math.min(...cruces) < Infinity)
    estado.ganador = cruces[0] === cruces[1] ? 2 : cruces.indexOf(Math.min(...cruces))
}

// El invitado sólo interpola posiciones recibidas, sin simular la física.
export function interpolar(a, b, t) {
  if (!a || a.ronda !== b.ronda || b.ganador >= 0) return b
  const motos = b.motos.map((m, i) => {
    if(a.motos[i].caida && !m.caida) return m
    const copia = { ...m }
    for (const k of ['x', 's', 'v', 'giro', 'desfase', 'z', 'vz'])
      copia[k] = a.motos[i][k] + (m[k] - a.motos[i][k]) * limitar(t, 0, 1)
    return copia
  })
  return { ...b, motos }
}
