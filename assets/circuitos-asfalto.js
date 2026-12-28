// Cada cliente genera exclusivamente la ruta elegida. Ninguna consulta externa.
export const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')

function hash(texto) {
  let n = 2166136261
  for (const letra of texto) n = Math.imul(n ^ letra.codePointAt(0), 16777619)
  return n >>> 0
}

// Adaptado de monon98/racing-games, src/utils/random.ts (MIT).
function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// TrackSeed, Taewan Kim (MIT), src/core.ts. Interpolación escalar en
// intervalos longitudinales iguales; la carretera nunca retrocede en z.
function catmull(a,b,c,d,t) {
  return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
}

export function ficha(fila, indice = null) {
  const [nombre,codigo,id] = fila
  const zona = indice ? 'US' : 'UE'
  const [lat,lon] = indice ? (fila.length===5 ? fila.slice(3) : indice.estados[codigo].slice(1)) : fila.slice(2)
  const clave = [zona,codigo,nombre,indice?id:'',lat,lon].join('|')
  return {nombre,codigo,zona,lat,lon,semilla:hash(clave)}
}

export function valida(f) {
  return f && ['US','UE'].includes(f.zona) && /^[A-Z]{2}$/.test(f.codigo)
    && typeof f.nombre==='string' && f.nombre.length<=150
    && Number.isInteger(f.semilla) && f.semilla>=0 && f.semilla<=4294967295
    && Number.isInteger(f.lat) && Math.abs(f.lat)<=9000
    && Number.isInteger(f.lon) && Math.abs(f.lon)<=18000
}

export function perfil(f) {
  const {lat,lon,codigo,zona,semilla} = f
  const azar = mulberry32(semilla)
  const estilo = hash([lat,lon,semilla].join(':'))
  const costa = zona==='UE' ? 'ES PT CY MT GR IE DK HR NL IT' : 'HI FL ME RI DE'
  const sierra = zona==='UE' ? 'AT RO SI SK BG' : 'CO UT MT WY WV ID'
  let terreno = ['Urbano','Industrial','Costero','Montañoso'][estilo%4]
  if (costa.split(' ').includes(codigo) || (zona==='US' && lon < -12100 && lat<4300)) terreno='Costero'
  if (sierra.split(' ').includes(codigo)) terreno='Montañoso'
  if(zona==='US') {
    // Clasificación temática gruesa por franja geográfica, no cartografía vial.
    const costaEste=lon>-8100 && lat<4300 && ['NJ','NY','MD','NC','SC','VA','CT','MA'].includes(codigo)
    if(terreno==='Costero' && !costaEste && !costa.split(' ').includes(codigo) && lon>=-12100)
      terreno='Industrial'
    if(terreno==='Montañoso' && lon>-10000 && !['WV','VA','TN','NC','VT','NH','KY','PA'].includes(codigo))
      terreno='Urbano'
    if(['New York','Los Angeles','Chicago','Houston'].includes(f.nombre)) terreno='Urbano'
  }
  const clima = ['Despejado','Bruma',lat>4700 ? 'Nieve' : 'Lluvia'][(estilo>>>3)%3]
  const hora = ['Alba','Día','Ocaso','Noche'][(estilo>>>7)%4]
  const meta = 2000 + Math.floor(azar()*4001)
  const paso = (terreno==='Montañoso'?65:80)+Math.floor(azar()*32)
  return {terreno,clima,hora,meta,paso,estilo}
}

export function generar(f) {
  if (!valida(f)) throw Error('Circuito no válido')
  const config=perfil(f)
  const {meta,paso,terreno} = config
  const azar=mulberry32(config.estilo)
  const amplitud=terreno==='Montañoso'?6:terreno==='Costero'?2.3:3.6
  const controles=Array.from({length:Math.ceil(meta/paso)+16},(_,i)=>[
    i<6 ? 0 : (azar()-.5)*(i<8 ? 4 : 18), (azar()-.5)*2*amplitud
  ])
  function muestra(s,k) {
    const u=s/paso+4, i=Math.floor(u)
    return catmull(controles[i-1][k],controles[i][k],controles[i+1][k],controles[i+2][k],u-i)
  }
  // Adaptación de la validación de TrackSeed a una cinta abierta con z=-s.
  // Los intervalos no vecinos son disjuntos en z por construcción. Se limita
  // la derivada de cada eje para no producir rasantes o giros imposibles.
  let giro=0, desnivel=0
  for(let s=-120;s<meta+260;s+=2) {
    giro=Math.max(giro,Math.abs(muestra(s+2,0)-muestra(s,0))/2)
    desnivel=Math.max(desnivel,Math.abs(muestra(s+2,1)-muestra(s,1))/2)
  }
  const ax=Math.min(1,.265/giro), ay=Math.min(1,.085/desnivel)
  const centro=s=>muestra(s,0)*ax
  const altura=s=>muestra(s,1)*ay
  const lado=azar()>.5?1:-1
  const atajos=[.205,.688].map((p,i)=>{
    const inicio=Math.round(meta*p/2)*2
    const x=(i ? -lado : lado)*3.35
    return {inicio,fin:inicio+144,x,ancho:1.42,
      obstaculos:[{s:inicio+52,x:x+.89},{s:inicio+103,x:x-.89}]}
  })
  const rampas=[156+Math.floor(azar()*32),Math.floor(meta*.478),meta-268]
    .map((inicio,i)=>({inicio,fin:inicio+16,x:i===1 ? -lado*2.35:0,ancho:1.95,alto:1.9}))
  return {...config,f,centro,altura,atajos,rampas}
}

export let pista=generar(ficha(['España','ES',4000,-400]))
export let META=pista.meta
export function seleccionar(f) {
  if (pista.f.semilla===f.semilla && pista.f.nombre===f.nombre) return
  pista=generar(f)
  META=pista.meta
}
export const centro=s=>pista.centro(s)
export const altura=s=>pista.altura(s)
export const pendiente=s=>centro(s+.5)-centro(s-.5)
export const cuesta=s=>altura(s+.5)-altura(s-.5)
export const distancia=m=>(m/1000).toFixed(2).replace('.',',')+' km'
export function ambiente(s) {
  const ciclo=960+(pista.estilo%4)*120
  const t=(s+(pista.estilo%3)*40)%ciclo
  return t>=540 && t<780 ? 'Galería' : t>=220 && t<540 ? 'Puente' : pista.terreno
}

// El tablero de la vía rápida asciende y se reincorpora sin escalones.
export function elevacionVia(a,s) {
  const t=Math.max(0,Math.min(1,(s-a.inicio)/34,(a.fin-s)/34))
  return 2.5*t*t*(3-2*t)
}
