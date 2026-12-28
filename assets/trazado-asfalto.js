// Cada destino tiene su propia sección transversal, pintura y ritmo de virajes.
// Semiancho, acabado, intervalo entre vértices (en décimas del paso base).
const planos={
  AT:[5.05,'alpino','8879891211'], BE:[7.4,'parrilla','92156938'],
  BG:[5.6,'tierra','94771283'], HR:[6.1,'piano','7976746'],
  CY:[6.8,'doble','735858'], CZ:[5.9,'rally','58863759'],
  DK:[7.9,'autovía','9289329'], EE:[6.7,'parrilla','89566875'],
  FI:[5.45,'hielo','6759869'], FR:[7,'piano','946585'],
  DE:[8.1,'autovía','99479486'], GR:[5.9,'mármol','467794'],
  HU:[7.3,'doble','6882598'], IE:[5.65,'rally','4597769'],
  IT:[6.25,'piano','7543978'], LV:[5.35,'tierra','7986346'],
  LT:[6.05,'rally','597239'], LU:[5.75,'doble','683859'],
  MT:[5.8,'mármol','558757'], NL:[7.65,'parrilla','887659'],
  PL:[7.55,'autovía','875652'], PT:[6.5,'doble','6849954'],
  RO:[5.3,'alpino','673757'], SK:[5.85,'hielo','748549'],
  SI:[5.55,'rally','566479'], ES:[6.55,'piano','6598739'],
  SE:[6.35,'hielo','954738']
}

export function seccion(f,perfil) {
  const {estilo,terreno}=perfil
  const pintura={Urbano:'autovía',Industrial:'parrilla',Costero:'piano','Montañoso':'alpino'}
  const [ancho,acabado,ritmo]=f.zona==='UE' && planos[f.codigo] ||
    [5.8+estilo%21/10,pintura[terreno],'586769']
  return {ancho,acabado,ritmo}
}

// Integrar el rumbo en metros da una línea central en el plano XZ. Al avanzar
// un metro en curva se recorre el mismo arco que en recta. Las normales locales
// orientan ambos bordes, la moto, la cámara, los obstáculos y los desvíos.
export function carretera(config,azar) {
  const {meta,paso,curvas,ritmo,radio,estilo}=config
  const n=meta+520
  const x=new Float64Array(n), z=new Float64Array(n), ang=new Float64Array(n)
  const virajes=[]
  let inicio=0, anterior=0
  for(let i=0;inicio<n-1;i++) {
    const k=curvas ? (Number(curvas[i%curvas.length])-5)/4 : azar()*2-1
    const vuelta=curvas ? Math.floor(i/curvas.length) : 0
    const sentido=vuelta%2 ? -1 : 1
    const maximo=Math.min(1.16,.52+radio/paso*1.65)
    const objetivo=k*sentido*maximo*(vuelta ? .74+.26*azar() : 1)
    const cambio=objetivo-anterior
    // Limitar la curvatura evita pliegues en la calzada y sus arcenes.
    const duracion=Math.ceil(Math.max(46,Math.abs(cambio)*55,
      paso*(.43+.115*Number(ritmo[i%ritmo.length]))*(i ? .84+.32*azar() : .75)))
    const fin=Math.min(n-1,inicio+duracion)
    if(Math.abs(cambio)>.38 && inicio<meta)
      virajes.push({s:inicio+Math.round(duracion*.43),giro:cambio})
    for(let j=inicio+1;j<=fin;j++) {
      const t=(j-inicio)/duracion
      ang[j]=anterior+cambio*t*t*(3-2*t)
      const rumbo=(ang[j-1]+ang[j])*.5
      x[j]=x[j-1]+Math.sin(rumbo)
      z[j]=z[j-1]-Math.cos(rumbo)
    }
    anterior=objetivo
    inicio=fin
  }
  function leer(datos,s) {
    if(s<0) return datos===z ? -s : 0
    const i=Math.floor(s)
    return datos[i]+(datos[i+1]-datos[i])*(s-i)
  }
  // Programas distintos de puentes y galerías, con tramos largos a cielo abierto.
  const zonas=[]
  let pos=0
  const tipos=['Puente','Galería',config.terreno]
  const orden=config.paisaje==="Puerto" || config.paisaje==="Velas" ? 0 : 2
  while(pos<meta+420) {
    const tipo=tipos[(orden+zonas.length)%3]
    const metros=tipo==='Galería'?96+azar()*165:tipo==='Puente'?148+azar()*242:335+azar()*560
    zonas.push({inicio:pos,fin:pos+=8*Math.round(metros/8),tipo})
  }
  return {centro:s=>leer(x,s),fondo:s=>leer(z,s),rumbo:s=>leer(ang,s),virajes,zonas,
    puente:zonas.find(v=>v.tipo==='Puente').inicio}
}
