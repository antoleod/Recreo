// Coordenadas de pista en metros. Sólo el anfitrión avanza el reloj.
export const META = 1200
export const PASO = 1 / 60
export const GAS = 1, FRENO = 2, IZQ = 4, DER = 8, GOLPE_I = 16, GOLPE_D = 32
export const centro = s => 9 * Math.sin(s / 52) - 4 * Math.sin(s / 29)
export const pendiente = s => centro(s + .5) - centro(s - .5)
const limitar = (x, a, b) => Math.min(b, Math.max(a, x))

export function salida(numero, ronda = 1) {
  const motos = Array.from({ length: numero }, (_, i) => ({
    x: numero === 1 ? 0 : i ? 1 : -1, s: 0, v: 0, giro: 0,
    estabilidad: 100, caida: 0, golpe: 0, lado: 0, impacto: 0
  }))
  return { motos, ronda, tiempo: -3, ganador: -1 }
}

// Sector de 100° centrado en el lateral elegido, relativo al rumbo del piloto.
export function alcanza(a, b, lado) {
  const dx = b.x - a.x, ds = b.s - a.s
  const distancia = Math.hypot(dx, ds)
  const rumbo = a.giro * .23
  const lateral = lado * (dx * Math.cos(rumbo) - ds * Math.sin(rumbo))
  return distancia > 0 && distancia <= 2.85 && lateral >= distancia * Math.cos(50 * Math.PI / 180)
}

function mover(m, teclas) {
  m.golpe = Math.max(0, m.golpe - PASO)
  m.impacto = Math.max(0, m.impacto - PASO)
  if (m.caida > 0) {
    m.caida = Math.max(0, m.caida - PASO)
    if (m.caida < 1e-8) {
      m.caida = 0
      m.estabilidad = 100
    }
    return
  }
  const giro = Number(!!(teclas & DER)) - Number(!!(teclas & IZQ))
  m.giro += (giro - m.giro) * .19
  const aceleracion = teclas & FRENO ? -27 : teclas & GAS ? 12 : -5
  m.v = limitar(m.v + aceleracion * PASO, 0, Math.abs(m.x) > 5.2 ? 31 : 69)
  const avance = m.v * PASO
  // La dirección asistida sigue parte de la curva. El piloto corrige el resto.
  m.x = limitar(m.x + m.giro * Math.min(11 * PASO, avance * .65)
    - .32 * (centro(m.s + avance) - centro(m.s)), -6, 6)
  m.s += avance
}

export function avanzar(estado, mandos) {
  if (estado.ganador >= 0) return
  estado.tiempo += PASO
  if (estado.tiempo < 0) return
  const motos = estado.motos
  const antes = motos.map(m => m.s)
  motos.forEach((m, i) => mover(m, mandos[i]))
  const [a, b] = motos
  if (b && !a.caida && !b.caida && Math.abs(a.s - b.s) < 1.8 && Math.abs(a.x - b.x) < .95) {
    const medio = limitar((a.x + b.x) / 2, -5.5, 5.5)
    const mitad = a.x <= b.x ? -.48 : .48
    a.x = medio + mitad
    b.x = medio - mitad
  }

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
    m.estabilidad -= 25
    m.impacto = .22
    if (!m.estabilidad) {
      m.caida = 2
      m.v = m.giro = 0
    }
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
    const copia = { ...m }
    for (const k of ['x', 's', 'v', 'giro'])
      copia[k] = a.motos[i][k] + (m[k] - a.motos[i][k]) * limitar(t, 0, 1)
    return copia
  })
  return { ...b, motos }
}
