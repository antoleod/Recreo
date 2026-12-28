import { pista, META, pendiente } from './circuitos-asfalto.js'

// Velocidad en m/s, aceleración, dirección, absorción de daño y chasis.
export const taller=[
  ['Marea 09','Superbike',69,14,1,1,0],
  ['Raid 12','Aventura',65,15,.97,.86,1],
  ['Víbora X','Naked',67,16,1.12,1.06,2],
  ['Volt S','Eléctrica',68,19,1.04,1.12,3],
  ['Bastión','Blindada',61,13,.92,.72,4],
  ['Águila','Chopper',70,12,.91,.84,5],
  ['Cumbre','Enduro',64,17,1.18,.98,6],
  ['Zenit','Prototipo',76,14,1.03,1.22,7],
  ['Duna GT','Gran turismo',71,13,.98,.89,8],
  ['Centella','Sprint',66,20,1.16,1.18,9]
]
export const colores=[0xff591e,0xffc329,0xbf36ed,0x21ffbb,0x749bb2,0xdf2844,0x9aec31,0xecf5ff,0x2571fa,0xff4a98]
export const modos={
 carrera:['Carrera','Adelanta a ocho rivales entre el tráfico.'],
 reloj:['Contrarreloj','Pista libre. Compite contra tu mejor vuelta grabada.'],
 fuga:['Fugitivo','Llega a meta antes de que la policía te inmovilice.'],
 elimina:['Eliminación','El último queda fuera cada 12 segundos.'],
 arena:['Demolición','Derriba a tres rivales antes de la meta.'],
 vida:['Supervivencia','Una caída termina el recorrido.'],
 copa:['Copa Atlas','Tres etapas por puntos. Elige la primera sede.'],
 trafico:['Tráfico infinito','Encadena rutas y adelantamientos sin caerte.'],
 libre:['Ruta libre','Recorre rutas enlazadas sin límite de tiempo.'],
 duelo:['Duelo WiFi','De dos a cuatro pilotos. Sin mejoras de taller.']
}
export const nombres=['Fiera','Aguja','Bala','Eco','Muro','Atlas','Rayo','Lince']
export const rejilla=modo=>['carrera','elimina','arena','copa'].includes(modo)
export const continuo=modo=>['vida','trafico','libre'].includes(modo)
// El orden de llegada depende del instante de cruce, nunca de lo que
// sobresalió la rueda durante el último paso de simulación.
export function comparar(a,b) {
  if(!!a.fuera!==!!b.fuera) return a.fuera?1:-1
  if(a.pasos.length>=3 || b.pasos.length>=3) return (a.pasos[2]??Infinity)-(b.pasos[2]??Infinity)
  return b.s-a.s
}
export const posicion=(e,m)=>1+e.motos.filter(o=>comparar(o,m)<0).length

// El tráfico se evalúa sobre un itinerario periódico. No se envían coches
// por la red. Con semilla y tiempo de partida ambos clientes ven lo mismo.
const fract=x=>x-Math.floor(x)
export function circulacion(e,s) {
  const coches=[]
  if(!e.modo || ['reloj','libre'].includes(e.modo)) return coches
  const t=Math.max(0,e.tiempo)
  const paso=e.modo==='trafico'?62:103
  const largo=Math.ceil((META+700)/paso)*paso
  for(let i=0;i<largo/paso;i++) {
    const n=fract(((pista.estilo+(e.variante||0))%997)*.113+i*.61803398875)
    const tipo=i%9===3?1:i%11===5?2:n>.65?3:0
    const v=i%5===1 ? -23 : [29,21,24,39][tipo]
    const z=fract((i*paso+178+n*24+v*t+300)/largo)*largo-300
    if(z<s-35 || z>s+185 || z<0 || z>META-15) continue
    // Mantener libre la parrilla durante el lanzamiento.
    if(i>=largo/paso-2) continue
    const fase=t*.52+i+(e.variante||0)*.02
    const cambio=v>0 && tipo===0 ? Math.tanh(3*Math.sin(fase)) : 0
    const x=(v<0?-.63:n>.5?.59:.04)*(pista.ancho-1)+cambio*.97
    coches.push({i,tipo,x,s:z,v,largo:tipo===1||tipo===2?4:2.15,alto:tipo===1||tipo===2?3:1.45})
  }
  // Separación de carrocerías. En un alcance, el vehículo trasero se
  // atraviesa y sigue el ritmo del delantero. Es una corrección local
  // reproducible por los invitados, sin posiciones enviadas por éstos.
  for(const [i,a] of coches.entries()) for(let j=i+1;j<coches.length;j++) {
    const b=coches[j]
    const distancia=a.largo+b.largo+.22
    if(Math.abs(a.s-b.s)>=distancia || Math.abs(a.x-b.x)>=2.08) continue
    const lento=a.v<b.v?a:b, rapido=lento===a?b:a
    if(lento.v<0) {
      rapido.x=lento.x+2.3
      continue
    }
    const giro=rapido.x>lento.x?1:-1
    rapido.s=lento.s-distancia
    rapido.angulo=.21*giro
    rapido.v=lento.v
  }
  if(e.modo==='fuga') {
    const m=e.motos[0]
    for(let i=0;i<Math.min(3,e.nivel);i++) {
      const z=m.s-34-i*18+Math.min(42,t*2)+11*Math.sin(t*.47+i)-Math.max(0,m.v-60)*2
      if(z>0 && z<META) coches.push({i:100+i,tipo:i===2?5:4,x:(i%2?-1:1)*pista.ancho*.52,s:z,v:m.v,largo:2.15,alto:1.55})
    }
    if(e.nivel>=4) for(let z=420;z<META;z+=370) {
      if(z<s-18 || z>s+185) continue
      coches.push({i:200+z,tipo:4,x:Math.sin(z)*2,s:z,v:0,largo:2.15,alto:1.55})
    }
  }
  return coches
}

// Perfil de decisión. Todos los pilotos se someten al mismo integrador.
const perfiles=[
  // línea, agresividad, velocidad objetivo, anticipación de tráfico
  [-.52,.88,61,32],[.36,.18,65,58],[.59,.66,72,17],[-.2,.65,62,43],
  [.05,.4,59,45],[-.42,.5,68,64],[.25,.25,66,34],[.48,.76,63,52]
]
export function decidir(e,m) {
  const [linea,agresion,tope,vista]=perfiles[m.ia]
  let objetivo=linea*(pista.ancho-2)+.55*Math.sin(e.tiempo*.72+m.ia)
  const cerca=e.motos.filter(o=>o!==m && !o.fuera && !o.caida && Math.abs(o.s-m.s)<9)
  const rival=cerca.find(o=>o===e.motos[m.enemigo]) || cerca[0]
  if(rival && (agresion>.6 || m.ia===4 && rival.s<m.s)) {
    objetivo=rival.x+(m.ia===4?0:Math.sign(m.x-rival.x)*1.45)
  }
  let freno=false
  for(const c of circulacion(e,m.s)) {
    const d=c.s-m.s
    if(d<0 || d>vista || Math.abs(c.x-objetivo)>1.65) continue
    objetivo=c.x>0?c.x-3:c.x+3
    freno=d<12 && Math.abs(m.x-c.x)<1.4 && c.v<m.v
  }
  if(m.ia===1 || m.ia===5) objetivo-=2*(pendiente(m.s+14)-pendiente(m.s))
  objetivo=Math.max(1.35-pista.ancho,Math.min(pista.ancho-1.35,objetivo))
  const giro=Math.max(-1,Math.min(1,(objetivo-m.x)*.69-m.desfase*3-m.giro*.32))
  let orden=(Math.round(giro*127)&255)<<8
  if(m.esperando || m.v<tope) orden|=1
  if(m.esperando || m.ia===2) orden|=65536
  if(freno) orden|=2
  if(rival && e.tiempo>2 && Math.sin(e.tiempo*3+m.ia)<agresion) orden|=rival.x<m.x?16:32
  if(!freno && m.pulso>=30 && Math.abs(giro)<.45) orden|=128
  return orden
}
