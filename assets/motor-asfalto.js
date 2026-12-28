import { taller, decidir, circulacion, rejilla, posicion, comparar } from './liga-asfalto.js'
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

export function evento(modo,modelos,mejoras={},ronda=1) {
  const e=salida(rejilla(modo)?9:modelos.length,ronda)
  Object.assign(e,{modo,nivel:1,captura:0,eliminacion:12})
  e.motos.forEach((m,i)=>{
    const robot=i>=modelos.length
    if(robot) {
      m.ia=i-1
      m.s=4+Math.floor((i-1)/2)*5
      m.x=(i%2?-1:1)*2
    } else if(modelos.length>2) m.x=(i-(modelos.length-1)/2)*2
    Object.assign(m,{modelo:robot?i:modelos[i],bajas:0,combo:0,riesgos:0,danos:0,
      mejoras:!robot && modelos.length===1 && modo!=='reloj'?mejoras:{}})
  })
  return e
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
  if(puntos && m.combo!=null) {
    m.combo=m.duracion>0?Math.min(5,m.combo+1):1
    puntos=Math.round(puntos*(1+.1*(m.combo-1)))
    if(m.combo>1) aviso+=' ×'+m.combo
  }
  m.pulso = limitar(m.pulso+puntos,0,100)
  m.aviso = aviso
  m.duracion = 1.15
}

function perder(m,puntos) {
  if(m.modelo!=null) {
    if(!m.accidente) puntos=Math.round(puntos*taller[m.modelo][5]*(1-.05*(m.mejoras?.blindaje||0)))
    m.danos+=puntos
    m.combo=0
  }
  m.estabilidad = Math.max(0,m.estabilidad-puntos)
  m.dano = puntos
  m.impacto = .22
  if (m.estabilidad) return
  m.caida = 2
  m.muro = m.contacto = 0
  m.derrape = m.desfase = m.v = m.giro = m.z = m.vz = m.turbo = 0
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
  const [, ,punta,motor,direccion]=taller[m.modelo??0]
  const ajuste=m.mejoras||{}
  const maxima=punta+(ajuste.motor||0)-(ajuste.desgaste||0)
  const rapido = m.desvio>=0 && m.limpio
  const arcen=Math.abs(m.x)>pista.ancho-.88
  m.frenando=!!(teclas & FRENO)
  const aFondo=(teclas & FONDO) && (teclas & GAS)
  const estela=m.rebufo>6?4:0
  const tope=m.muro ? 9 : arcen ? 33 : m.turbo ? 92 : rapido ? 84 : maxima+(aFondo?6:0)+estela
  const aceleracion = teclas & FRENO ? -27-3*(ajuste.frenos||0) : m.turbo ? 34 : teclas & GAS ? (rapido?24:motor+(aFondo?5:0)) : -6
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
  const agarre=pista.clima==='Nieve'?.88:pista.clima==='Lluvia'?.94:1
  const mando=m.giro*(m.vuelo ? .48 : agarre*direccion*(1+.035*(ajuste.goma||0)))
  if(m.modelo!=null) {
    if(m.vuelo && Math.abs(m.giro)>.7 && m.salto) {
      m.acrobacia=(m.acrobacia||0)+1
      if(m.acrobacia===21) premio(m,15,'Latigazo +15')
    } else if(!m.vuelo) m.acrobacia=0
    const previa=m.truco
    m.truco=m.vuelo ? 'Salto' : m.muro ? '' :
      m.frenando && m.v>24 ? Math.abs(m.giro)>.54?'Derrape':'Invertido' :
      aFondo && m.v>12 && m.v<42 && !m.turbo ? 'Caballito' : ''
    m.sostenido=m.truco===previa ? (m.sostenido||0)+1 : 0
    if(m.sostenido===32 && m.truco && !m.vuelo && m.ia==null && !m.recarga) {
      premio(m,8,m.truco+' +8')
      m.recarga=180
    }
    if(m.recarga) m.recarga--
  }
  // El pretil absorbe el movimiento exterior. Para despegarse hay que
  // girar hacia el interior, sin rebotes ni correcciones automáticas.
  m.desfase=m.muro ? 0 : desfase*(1-Math.abs(mando)*.15)
  // El freno carga la rueda delantera. La trasera deriva durante un
  // instante y vuelve a agarrar al soltarlo. En nieve tarda más.
  m.derrape=m.muro || m.vuelo ? 0 :
    (m.derrape||0)*(.9+.13*(1-agarre))+(m.truco==='Derrape'?mando*.045:0)
  const lateral=(mando+m.derrape)*Math.min(11*PASO,avance*.65)+avance*Math.tan(m.desfase)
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

function trafico(e,m,antes) {
  if(!e.modo || m.caida || m.esperando || m.fuera || m.desvio>=0) return
  if(m.inmune) m.inmune--
  let estela=false
  for(const c of circulacion(e,m.s)) {
    const dx=Math.abs(m.x-c.x), d=c.s-m.s
    if(m.z>c.alto) continue
    if(dx<1.38 && Math.abs(d)<c.largo+.79 && !m.inmune) {
      const fuerza=Math.abs(m.v-c.v)
      m.v*=.34
      m.inmune=90
      m.turbo=0
      m.x=limitar(m.x+(m.x<c.x?-1:1)*.84,.6-pista.ancho,pista.ancho-.6)
      perder(m,Math.min(140,Math.round(18+fuerza*1.25)))
      premio(m,0,'Impacto −'+m.dano)
      if(m.caida) m.accidente=true
      break
    }
    if(d>4 && d<15 && dx<1.1 && c.v>0) estela=true
    if(antes<c.s-c.v*PASO && d<=0 && dx>=1.38 && dx<2.35 && !m.inmune) {
      m.riesgos++
      premio(m,15,'Al límite +15')
    }
  }
  m.rebufo=estela?(m.rebufo||0)+1:0
  if(m.rebufo && m.rebufo%24===0) premio(m,4,'Rebufo +4')
}

function reglas(e) {
  const m=e.motos[0]
  const activos=e.motos.filter(o=>!o.fuera)
  if(e.modo==='elimina' && e.tiempo>=e.eliminacion) {
    const ultimo=activos.sort(comparar).at(-1)
    ultimo.fuera=true
    e.eliminacion+=12
    if(ultimo===m || activos.length===2) {
      e.ganador=e.motos.indexOf(activos[0])
      e.final=ultimo===m?'Eliminado':'Victoria'
      e.puesto=ultimo===m?activos.length:1
    }
  }
  if(e.modo==='fuga') {
    e.nivel=Math.min(5,1+Math.floor(5*m.s/META))
    const cerca=circulacion(e,m.s).some(c=>c.tipo>=4 && Math.abs(c.s-m.s)<16)
    e.captura=limitar(e.captura+(cerca && m.v<14?PASO:-PASO*.6),0,5)
    if(e.captura>=4.99) e.final='Detenido'
  }
  if(['vida','trafico'].includes(e.modo) && m.caida) e.final='Fin de ruta'
  if(e.modo==='arena' && m.bajas>=3) e.final='Victoria'
  if(e.final && e.ganador<0) e.ganador=e.final==='Victoria'?0:1
}

export function avanzar(estado, mandos) {
  if (estado.ganador >= 0) return
  estado.tiempo += PASO
  if (estado.tiempo < 0) return
  const motos = estado.motos
  const antes = motos.map(m => m.s)
  const orden=motos.map((m,i)=>m.fuera || m.s>=META ? 0 : m.ia==null ? mandos[i] : decidir(estado,m))
  motos.forEach((m,i)=>{
    if(m.fuera || m.s>=META) return
    mover(m,orden[i])
    trafico(estado,m,antes[i])
  })
  // Interpolar el instante de paso en el tick del anfitrión.
  for(const [i,m] of motos.entries()) {
    const puerta=META*(m.pasos.length+1)/3
    if(antes[i]<puerta && m.s>=puerta)
      m.pasos.push(estado.tiempo-PASO*(m.s-puerta)/(m.s-antes[i]))
  }
  for(const [i,a] of motos.entries()) for(let j=i+1;j<motos.length;j++) {
    const b=motos[j]
    if(a.fuera || b.fuera || a.caida || b.caida || a.s>=META || b.s>=META ||
      Math.abs(a.z-b.z)>=1 || Math.abs(a.s-b.s)>=1.8 || Math.abs(a.x-b.x)>=.95) continue
    const medio=limitar((a.x+b.x)/2,1.1-pista.ancho,pista.ancho-1.1)
    const mitad=a.x<=b.x?-.48:.48
    a.x=medio+mitad
    b.x=medio-mitad
  }
  motos.forEach(m=>{if(!m.fuera && m.s<META) rozamiento(m)})
  // Resolver contactos antes de aplicar daño permite intercambiar golpes.
  const victimas=[]
  motos.forEach((m,i)=>{
    const lado=orden[i]&GOLPE_I?-1:orden[i]&GOLPE_D?1:0
    if(!lado || m.fuera || m.caida || m.golpe>0 || m.s>=META) return
    m.lado=lado
    m.golpe=.55
    const otro=motos.find(o=>o!==m && !o.fuera && !o.caida && o.s<META && alcanza(m,o,lado))
    if(otro) victimas.push([otro,i])
  })
  for(const [m,i] of victimas) {
    if(m.caida) continue
    m.enemigo=i
    perder(m,estado.modo==='arena'?48:25)
    if(m.caida) {
      motos[i].bajas=(motos[i].bajas||0)+1
      premio(motos[i],35,'Derribo +35')
    }
  }
  reglas(estado)
  if(estado.ganador>=0) return
  if(rejilla(estado.modo)) {
    if(motos[0].s<META) return
    estado.puesto=posicion(estado,motos[0])
    estado.ganador=motos.indexOf(motos.filter(o=>!o.fuera).sort(comparar)[0])
    if(estado.modo==='arena') estado.final='Objetivo pendiente'
    return
  }
  const cruces=motos.map(m=>m.pasos[2]??Infinity)
  const primero=Math.min(...cruces)
  if(primero<Infinity) {
    estado.empate=cruces.filter(t=>t===primero).length>1
    estado.ganador=cruces.indexOf(primero)
  }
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
