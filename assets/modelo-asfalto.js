import { efectos } from './efectos-asfalto.js'
import * as T from './three-asfalto.js'

const V = T.Vector3
const vuelta = Math.PI * 2
const ejeX = new V(1,0,0), ejeY = new V(0,1,0)
const potencia = (n, k) => Math.sign(n) * Math.pow(Math.abs(n), k)

// Cada lote acumula anillos y comparte índices. Un único draw por acabado,
// incluso si las piezas no se tocan. Los anillos se recorren en sentido positivo.
export class Lote {
  posiciones = []
  colores = []
  indices = []

  anillos(filas, cerrado = true) {
    const n = filas[0].length
    for (let j = 0; j < filas.length; j++) {
      const base = this.posiciones.length / 3
      for (let i = 0; i < n; i++) {
        const [x,y,z,c] = filas[j][i]
        this.posiciones.push(x,y,z)
        this.colores.push(c.r,c.g,c.b)
        if (!j || (!cerrado && i === n-1)) continue
        const a = base + i, b = base + (i+1)%n
        this.indices.push(a-n,b-n,a, a,b-n,b)
      }
    }
  }

  // Espina variable [x,y,z,radio transversal,radio vertical,color].
  // El marco acompaña la tangente para que codos y rodillas sean continuos.
  perfil(puntos, color, n = 12, k = 1, guia = ejeX) {
    const centros = puntos.map(p => new V(...p.slice(0,3)))
    const filas = puntos.map((p,j) => {
      const dir = centros[Math.min(j+1,puntos.length-1)].clone()
        .sub(centros[Math.max(0,j-1)]).normalize()
      const ref = Math.abs(dir.dot(guia)) > .985 ? ejeY : guia
      const v = dir.clone().cross(ref).normalize()
      const u = v.clone().cross(dir)
      const tinte = new T.Color(p[5] ?? color)
      return Array.from({length:n}, (_,i) => {
        const t = vuelta * i / n
        const q = centros[j].clone()
          .addScaledVector(u,p[3]*potencia(Math.cos(t),k))
          .addScaledVector(v,(p[4] ?? p[3])*potencia(Math.sin(t),k))
        return [q.x,q.y,q.z,tinte]
      })
    })
    this.anillos(filas)
    // Tapas con normales independientes del costado.
    for (const j of [0,filas.length-1]) {
      const f = filas[j]
      const inicio = this.posiciones.length / 3
      for (const [x,y,z,c] of f) {
        this.posiciones.push(x,y,z)
        this.colores.push(c.r,c.g,c.b)
      }
      for (let i=1;i<n-1;i++) {
        const a=inicio+i, b=a+1
        this.indices.push(inicio,j?a:b,j?b:a)
      }
    }
  }

  tubo(puntos, radio, color, n = 8, guia) {
    this.perfil(puntos.map(p => [...p,radio]), color, n, 1, guia)
  }

  malla(padre, material) {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.posiciones,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colores,3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const m = new T.Mesh(g,material)
    padre.add(m)
    return m
  }
}

const carbono = 0x141d2e, oscuro = 0x080e19, acero = 0x637993
const plata = 0xbdcddd, blanco = 0xeaf6ff, hielo = 0x64efff, freno = 0xff3155
const pbr = (metalness,roughness) => new T.MeshStandardMaterial({vertexColors:true,metalness,roughness})
const caucho = pbr(.07,.59), aluminio = pbr(.78,.28), cristal = pbr(.69,.09)
aluminio.side = T.DoubleSide
const luces = new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.38,1.38,1.38)})

luces.side = T.DoubleSide

// Sección radial de la llanta, el neumático abombado, el freno y su aro.
function rueda(ancho, color, pasos) {
  const grupo = new T.Group()
  const goma = new Lote(), metal = new Lote(), luz = new Lote()
  function torno(lote, perfil, tinte) {
    const c = new T.Color(tinte)
    lote.anillos(perfil.map(([x,r]) => Array.from({length:pasos},(_,i) =>
      [x,r*Math.cos(vuelta*i/pasos),r*Math.sin(vuelta*i/pasos),c])))
  }
  torno(goma,[[-1,.263],[-1.02,.31],[-.92,.351],[-.65,.373],[0,.384],
    [.65,.373],[.92,.351],[1.02,.31],[1,.263]].map(([x,r])=>[x*ancho,r]),0x101521)
  torno(metal,[[-ancho,.27],[ancho,.27],[ancho,.225],[-ancho,.225],[-ancho,.27]],carbono)
  torno(metal,[[-ancho-.04,.075],[ancho+.04,.075]],acero)
  for (const l of [-1,1]) {
    const x = l*(ancho+.002)
    torno(luz,[[x,.261],[x,.248],[x-l*.012,.248]],color)
    torno(metal,[[x,.233],[x,.226]],plata)
    torno(metal,[[x*.65,.179],[x*.65,.14]],acero)
    torno(metal,[[x*.67,.168],[x*.67,.163]],oscuro)
    torno(luz,[[x+l*.04,.06],[x+l*.04,.042]],color)
    for (let i=0;i<9;i++) {
      const t = i*vuelta/9
      const radio = (r,a,w) => [x*.48,r*Math.cos(t+a),r*Math.sin(t+a),w,w*.64]
      metal.perfil([radio(.05,0,.033),radio(.155,.28,.021),radio(.242,.32,.017)],i%3 ? carbono : acero,6,.6)
    }
  }
  // Surcos sesgados que permiten leer la rotación.
  const surcos = pasos > 32 ? 32 : 16
  for (let i=0;i<surcos;i++) {
    const t = i*vuelta/surcos
    goma.tubo([[-.85,.36,0],[-.55,.379,.04],[0,.385,.066],[.55,.379,.04],[.85,.36,0]]
      .map(([x,r,a])=>[x*ancho,r*Math.cos(t+a),r*Math.sin(t+a)]),.003,0x050811,4,ejeY)
  }
  goma.malla(grupo,caucho)
  metal.malla(grupo,aluminio)
  luz.malla(grupo,luces)
  return grupo
}

function piloto(color, chapa) {
  const grupo = new T.Group(), mono = new Lote(), casco = new Lote()
  const visor = new Lote(), luz = new Lote()
  mono.perfil([[0,.87,.31,.16,.12],[0,1.02,.25,.225,.18],[0,1.1,.12,.17,.13],
    [0,1.25,-.08,.245,.17],[0,1.31,-.23,.292,.166],[0,1.32,-.32,.19,.11]],carbono,16)
  casco.perfil([[0,1.165,.24,.055,.025],[0,1.31,.10,.118,.053],
    [0,1.435,-.07,.15,.062],[0,1.47,-.22,.10,.035]],color,12,.66)
  luz.tubo([[0,1.25,.211],[0,1.38,.074],[0,1.484,-.065]],.012,hielo)
  // Casco de competición y visera envolvente.
  casco.perfil([[0,1.48,-.666,.11,.08],[0,1.54,-.58,.195,.184],[0,1.56,-.44,.222,.227],
    [0,1.56,-.31,.199,.208],[0,1.57,-.237,.137,.129],[0,1.59,-.20,.045,.045]],color,20,.88)
  visor.perfil([[0,1.51,-.71,.075,.045],[0,1.534,-.653,.175,.094],
    [0,1.54,-.526,.225,.103],[0,1.55,-.39,.222,.06],[0,1.56,-.333,.204,.014]],0x285574,20,.72)
  casco.perfil([[0,1.71,-.56,.055,.024],[0,1.765,-.443,.055,.027],
    [0,1.745,-.315,.047,.03],[0,1.663,-.227,.034,.02]],blanco,10)
  luz.tubo([[-.13,1.54,-.222],[0,1.52,-.193],[.13,1.54,-.222]],.009,hielo,6,ejeY)
  const brazos = []
  for (const l of [-1,1]) {
    mono.perfil([[l*.13,.986,.32,.132],[l*.26,.92,.19,.135],
      [l*.316,.79,-.116,.122],[l*.34,.689,-.11,.105],
      [l*.327,.565,.118,.088],[l*.31,.42,.251,.075],[l*.304,.37,.056,.055]],oscuro)
    casco.perfil([[l*.389,.88,-.056,.04],[l*.423,.795,-.139,.067],
      [l*.41,.696,-.103,.045]],acero)
    casco.perfil([[l*.134,1.43,-.23,.062],[l*.246,1.356,-.19,.114],
      [l*.29,1.31,-.18,.096]],blanco)
    // Dos segmentos articulados por brazo. Se conserva la ventana del motor.
    const brazo = []
    for (let j=0;j<2;j++) {
      const pieza = new Lote()
      pieza.perfil([[0,0,0,.08],[0,0,.21,.091,.092,j ? color : carbono],
        [0,0,.78,.062,.07,j ? color : carbono],[0,0,1,.065,.067,oscuro]],carbono)
      brazo.push(pieza.malla(grupo,chapa))
    }
    brazos.push(brazo)
  }
  mono.malla(grupo,caucho)
  casco.malla(grupo,chapa)
  visor.malla(grupo,cristal)
  luz.malla(grupo,luces)
  function animar(m) {
    brazos.forEach(([hombro,antebrazo],i) => {
      const l = i ? 1 : -1
      const f = l === m.lado ? Math.sin(Math.PI*Math.min(1,Math.max(0,(.55-m.golpe)/.35))) : 0
      const a = new V(.255*l,1.33,-.19)
      const b = new V(l*(.356+.51*f),1.107+.225*f,-.30+.24*f)
      const c = new V(l*(.32+1.16*f),1.112+.20*f,-.681+.67*f)
      for (const [mesh,p,q] of [[hombro,a,b],[antebrazo,b,c]]) {
        mesh.position.copy(p)
        mesh.scale.z = p.distanceTo(q)
        mesh.quaternion.setFromUnitVectors(new V(0,0,1),q.clone().sub(p).normalize())
      }
    })
  }
  return {grupo,animar}
}

export function prototipo(color, ligero, variante=0, kit={}) {
  const casco=kit.casco?0xf9fcff:color
  const modelo=[0,1,2,0,1,2,1,0,1,2][variante]
  const raiz = new T.Group(), cuerpo = new T.Group()
  raiz.add(cuerpo)
  const chapa = pbr(.36,.235)
  const fibra = new Lote(), panel = new Lote(), luz = new Lote(), metal = new Lote(), vidrio = new Lote()
  // Quilla, falso depósito y silla forman una línea continua en S.
  fibra.perfil([[0,.707,-.84,.098,.072],[0,.584,-.512,.256,.227],[0,.51,-.21,.315,.312],
    [0,.495,.229,.27,.25],[0,.66,.55,.129,.114],[0,.841,.884,.068,.04]],carbono,16,.68)
  const raid=modelo===1
  if(modelo===0) {
    panel.perfil([[0,.81,-1.207,.11,.035],[0,.876,-1.077,.274,.097],
      [0,.922,-.807,.369,.174],[0,.89,-.62,.324,.173],
      [0,.926,-.342,.285,.212],[0,.958,-.156,.264,.198],
      [0,.877,.132,.179,.104],[0,.864,.294,.136,.049]],color,20,.72)
    vidrio.perfil([[0,.957,-1.089,.117,.029],[0,1.063,-.88,.216,.063],
      [0,1.165,-.704,.194,.042],[0,1.221,-.613,.163,.012]],0x182b48,14,.63)
  } else {
    fibra.perfil([[0,.76,-.15,.22,.115],[0,.8,.25,.19,.103],
      [0,.83,.5,.18,.12],[0,.91,.74,.15,.08]],carbono,14,.62)
    // Depósito corto y frontal separado del chasis. La Raid lleva cúpula
    // alta y pico de navegación; la Víbora, una óptica baja y ancha.
    panel.perfil([[0,.82,-.68,.17,.12],[0,.91,-.43,.34,.22],
      [0,.935,-.17,.29,.2],[0,.87,.17,.16,.07]],color,16,.68)
    panel.perfil([[0,raid?.92:.84,raid?-1.38:-1.08,.16,.034],
      [0,.94,-.94,.29,.12],[0,.95,-.69,.23,.14]],color,16,.5)
    vidrio.perfil([[0,.99,-1.05,.23,.05],[0,1.10,-.93,.26,.055],
      [0,raid?1.41:1.15,-.82,.20,.012]],0x235077,16,.6)
    luz.tubo([[-.21,1,-1.056],[0,.977,-1.09],[.21,1,-1.056]],.028,blanco,8,ejeY)
    panel.perfil([[0,.90,.38,.21,.08],[0,1,.65,.26,.085],
      [0,raid?1.02:1.13,raid?1.18:.88,.21,.042]],color,14,.6)
  }
  fibra.perfil([[0,.923,.034,.16,.032],[0,.921,.264,.225,.058],
    [0,.989,.502,.207,.068],[0,1.057,.774,.145,.035]],oscuro,16,.67)
  metal.tubo([[-.377,1.087,-.677],[.377,1.087,-.677]],.025,acero,10,ejeY)
  for (const l of [-1,1]) {
    // Suspensión invertida, basculante y ejes.
    metal.tubo([[l*.154,.39,-.902],[l*.165,1.035,-.594]],.038,plata)
    metal.tubo([[l*.159,.55,-.827],[l*.165,.967,-.625]],.049,0xcb7839)
    metal.perfil([[l*.211,.433,.076,.057,.091],[l*.221,.407,.421,.047,.067],
      [l*.22,.387,.911,.037,.075],[l*.22,.394,.985,.023,.042]],acero,10,.5)
    metal.tubo([[l*.22,.393,.893],[l*.217,.626,.235]],.027,carbono)
    metal.tubo([[l*.22,.394,.897],[l*.22,.528,.744]],.021,plata)
    // Alojamiento de transmisión con corona mecanizada y testigo central.
    const disco = (y,z,r,base,w,tinte,lote=metal) => {
      const anillos = [[base,r],[base+w*.73,r],[base+w,r*.88],[base+w,0]]
      lote.anillos(anillos.map(([x,radio])=>Array.from({length:24},(_,j)=>{
        const a = j*vuelta/24
        return [l*x,y+radio*Math.cos(a),z+radio*Math.sin(a),new T.Color(tinte)]
      })))
    }
    disco(.39,.90,.066,.235,.039,oscuro)
    disco(.39,.90,.042,.274,.006,plata)
    disco(.39,.90,.025,.28,.007,carbono)
    disco(.494,.168,.146,.235,.06,acero)
    disco(.494,.168,.128,.296,.009,carbono)
    disco(.494,.168,.102,.306,.009,0x354762)
    disco(.494,.168,.079,.316,.01,oscuro)
    disco(.494,.168,.05,.327,.005,color,luz)
    disco(.494,.168,.034,.333,.005,carbono)
    for (let j=0;!ligero && j<8;j++) {
      const a = j*vuelta/8
      disco(.494+.116*Math.cos(a),.168+.116*Math.sin(a),.008,.306,.004,plata)
    }
    // Subchasis y amortiguador helicoidal bajo el colín.
    metal.tubo([[l*.19,.62,.22],[l*.20,.79,.51],[l*.21,.85,.77]],.04,acero)
    metal.tubo([[l*.19,.465,.50],[l*.19,.76,.29]],.025,plata)
    const espira = Array.from({length:43},(_,i)=>{
      const a=i*vuelta/6
      return [l*(.194+.041*Math.cos(a)),.493+i*.0057+.021*Math.sin(a),.481-i*.004+.032*Math.sin(a)]
    })
    metal.tubo(espira,.009,0xe29d4c,5, ejeY)
    // Kits con firmas propias. Todos comparten los ejes físicos y el
    // triángulo asiento, estribos y manos del piloto de competición.
    const ala=(y,z,r,tinte)=>panel.perfil([[l*.22,y,z,.04,.045],
      [l*r,y+.045,z+.14,.12,.021],[l*r,y+.13,z+.22,.026,.015]],tinte,8,.52)
    if(variante===3) {
      panel.perfil([[l*.34,.57,-.62,.054,.14],[l*.365,.48,-.22,.075,.22],
        [l*.35,.49,.33,.06,.18]],carbono,12,.51)
      for(let j=0;j<4;j++) luz.tubo([[l*.437,.38+j*.065,-.35],[l*.433,.39+j*.065,.19]],.012,color)
      ala(1,.62,.44,color)
    }
    if(variante===4) {
      for(let j=0;j<3;j++) panel.perfil([[l*.32,.94-j*.138,-.94,.04,.05],
        [l*.48,.86-j*.138,-.55,.105,.117],[l*.39,.73-j*.138,-.18,.065,.09]],j===1?acero:color,8,.54)
      metal.tubo([[l*.21,.66,-1.23],[l*.52,.55,-.56],[l*.48,.31,.06]],.048,carbono)
    }
    if(variante===5) {
      metal.tubo([[l*.22,.69,.52],[l*.28,1.35,.93],[l*.23,1.46,.94]],.032,plata)
      panel.tubo([[l*.23,1.44,.94],[0,1.44,.94]],.055,carbono,8,ejeY)
      for(let j=0;j<5;j++) metal.tubo([[l*.37,.38+j*.037,-.36],[l*.39,.38+j*.037,-.06]],.014,plata)
    }
    if(variante===6) {
      panel.perfil([[l*.16,.79,.38,.093,.092],[l*.19,.98,.85,.086,.055],[l*.15,1.16,1.38,.05,.021]],color)
      luz.tubo([[0,1.15,1.37],[l*.18,1.15,1.37]],.022,freno,8,ejeY)
      metal.tubo([[l*.27,.33,-.55],[l*.37,.28,-.04],[l*.28,.43,.32]],.03,plata)
      continue
    }
    if(variante===7) {
      ala(.74,-1.03,.54,color)
      ala(.97,.57,.55,carbono)
      luz.tubo([[l*.32,1,.6],[l*.55,1.1,.8]],.016,hielo)
    }
    if(variante===8) {
      panel.perfil([[l*.26,1.07,.59,.096,.06],[l*.22,1.19,.98,.17,.13],
        [l*.21,1.18,1.25,.18,.12]],color,12,.53)
      luz.tubo([[0,1.16,1.261],[l*.35,1.16,1.261]],.017,freno,8,ejeY)
    }
    if(variante===9) {
      panel.perfil([[l*.21,.91,.39,.07,.07],[l*.36,1.03,.72,.084,.093],[l*.41,1.27,1.24,.029,.035]],color,8,.59)
      luz.tubo([[l*.41,1.26,1.25],[l*.38,1.07,.77]],.015,hielo)
    }
    if(raid) {
      // Alforjas rígidas biseladas, protecciones tubulares y doble firma vertical.
      panel.perfil([[l*.32,.8,.44,.07,.11],[l*.37,.8,.59,.16,.23],
        [l*.38,.81,1.04,.15,.22],[l*.38,.84,1.15,.12,.17]],color,12,.32)
      fibra.perfil([[l*.37,.96,.53,.16,.055],[l*.38,.97,1.1,.16,.055]],carbono,12,.35)
      luz.tubo([[l*.47,.94,1.16],[l*.47,.74,1.16],[l*.31,.74,1.16]],.023,freno)
      metal.tubo([[l*.22,.8,-.66],[l*.44,.65,-.56],[l*.43,.33,-.32],[l*.25,.28,.1]],.033,plata)
      panel.tubo([[l*.27,1.08,-.78],[l*.47,1.09,-.77],[l*.46,1.1,-.63]],.055,color)
      continue
    }
    if(modelo===2) {
      // Bastidor visto, escapes gemelos largos y aro luminoso de salida.
      for(const y of [.42,.63]) {
        metal.perfil([[l*.29,.35,-.32,.035],[l*.39,y,.33,.068],
          [l*.4,y+.10,1.23,.092],[l*.4,y+.11,1.31,.08]],acero,16)
        luz.perfil([[l*.4,y+.11,1.31,.078],[l*.4,y+.11,1.32,.078]],freno)
        fibra.perfil([[l*.4,y+.11,1.32,.057],[l*.4,y+.11,1.33,.057]],oscuro)
      }
      panel.tubo([[l*.23,.76,-.62],[l*.37,.42,-.22],[l*.32,.79,-.08],[l*.23,.76,-.62]],.037,color)
      luz.tubo([[0,1.14,.91],[l*.2,1.14,.91],[l*.27,1.02,.68]],.023,freno,8,ejeY)
      continue
    }
    // Panel superior afilado y respiradero negro entre los dos labios.
    panel.perfil([[l*.112,.81,-1.177,.021,.022],[l*.293,.845,-.96,.053,.092],
      [l*.345,.776,-.733,.077,.155],[l*.352,.662,-.488,.061,.17],
      [l*.317,.511,-.225,.039,.127],[l*.283,.362,.062,.013,.024]],color,12,.55)
    panel.perfil([[l*.119,.302,-.538,.038,.034],[l*.283,.318,-.378,.073,.124],
      [l*.301,.307,-.094,.056,.069],[l*.222,.297,.347,.034,.019]],blanco,10,.6)
    panel.perfil([[l*.385,.826,-.764,.022,.013],[l*.41,.795,-.62,.104,.019],
      [l*.381,.756,-.463,.069,.015]],carbono,8,.56)
    fibra.perfil([[l*.269,.731,-.69,.097,.117],[l*.29,.662,-.371,.077,.125],
      [l*.27,.604,.044,.058,.103]],oscuro)
    for (let j=0;j<5;j++) {
      const z = -.252 + j*.064
      metal.tubo([[l*.35,.52,z],[l*.36,.635,z-.067]],.012,acero,5)
    }
    // Filetes de pintura e inserto de carbono que rematan cada flanco.
    panel.perfil([[l*.24,.939,.328,.016,.009],[l*.304,1.016,.59,.017,.024],
      [l*.327,1.034,.716,.011,.014],[l*.283,1.098,.962,.008,.004]],blanco,8,.6)
    panel.perfil([[l*.328,.905,-.983,.007,.01],[l*.372,.934,-.817,.021,.014],
      [l*.343,.985,-.663,.009,.009]],carbono,8,.64)
    metal.tubo([[l*.217,.394,.898],[l*.248,.466,.289]],.012,plata,6)
    // Dos hojas de cola independientes, con conductos inferiores y luz de freno.
    panel.perfil([[l*.163,.832,.178,.051,.056],[l*.213,.927,.393,.085,.081],
      [l*.226,1.024,.689,.107,.081],[l*.189,1.101,.978,.094,.049],
      [l*.126,1.115,1.132,.039,.026]],color,12,.58)
    fibra.perfil([[l*.176,.714,.322,.08,.086],[l*.21,.827,.614,.10,.084],
      [l*.199,.947,.951,.074,.061]],carbono,12,.62)
    luz.perfil([[l*.21,.941,.952,.056,.026],[l*.21,.946,.965,.045,.021]],hielo,10,.6)
    luz.tubo([[l*.315,1.017,.708],[l*.275,1.087,.997],[l*.148,1.106,1.147],
      [l*.032,1.063,1.116]],.019,freno,8,ejeY)
    luz.tubo([[l*.049,.84,-1.221],[l*.207,.872,-1.152],[l*.30,.936,-1.031]],.018,blanco,8,ejeY)
    luz.tubo([[l*.411,.746,-.698],[l*.413,.637,-.479],[l*.341,.479,-.17]],.012,hielo)
    panel.tubo([[l*.413,.815,-.726],[l*.418,.776,-.597],[l*.389,.648,-.31]],.02,blanco)
  }
  if(kit.escape) for(const l of [-1,1]) {
    metal.perfil([[l*.32,.4,.18,.045],[l*.49,.65,.82,.096],[l*.5,.82,1.31,.1]],plata,12)
    fibra.perfil([[l*.5,.82,1.31,.077],[l*.5,.83,1.33,.077]],oscuro,12)
    luz.perfil([[l*.5,.83,1.33,.052],[l*.5,.835,1.34,.052]],hielo,12)
  }
  // Guardabarros que sigue el arco real de la rueda delantera.
  const arco = []
  for(let i=0;i<=16;i++) {
    const t = -.98 + 1.77*i/16
    arco.push([0,.388+.425*Math.cos(t),-.9+.425*Math.sin(t),.163-.034*Math.abs(t),.021])
  }
  panel.perfil(arco,color,12,.73)
  fibra.malla(cuerpo,caucho)
  panel.malla(cuerpo,chapa)
  metal.malla(cuerpo,aluminio)
  vidrio.malla(cuerpo,cristal)
  luz.malla(cuerpo,luces)
  const ruedas = [-.9,.9].map(z => {
    const r = rueda(z<0 ? .127 : modelo===2 ? .215 : .184,kit.llanta?0xffba39:color,ligero ? 32 : 56)
    r.position.set(0,.387,z)
    cuerpo.add(r)
    return r
  })
  const persona = piloto(casco,chapa)
  raiz.add(persona.grupo)
  const iluminar=efectos(raiz,cuerpo,ligero)
  function pose(m,tiempo,primera=false) {
    iluminar(m,tiempo)
    persona.grupo.visible = !!m && !primera
    if (m) persona.animar(m)
    chapa.emissive.set(m?.impacto ? 0xff3155 : 0)
    chapa.emissiveIntensity = 1.2
    for (const r of ruedas) r.rotation.x = -(m?.s || 0)/.384
    const caida=m?.caida ? Math.min(1,(2-m.caida)*3.8) : 0
    const apoyo=m?.muro ? m.muro*.095 : -(m?.giro || 0)*.39
    cuerpo.rotation.y=m?.vuelo?Math.min(1,(m.acrobacia||0)/20)*apoyo*1.35:0
    cuerpo.rotation.z=apoyo*(1-caida)-1.37*caida*(m?.accidente?-Math.sign(m.x):1)
    const cabeceo=m?.truco==='Caballito'?.29:m?.truco==='Invertido'?-.18:0
    cuerpo.rotation.x+=(cabeceo-cuerpo.rotation.x)*.18
    cuerpo.position.y=.392*caida+.89*Math.abs(Math.sin(cuerpo.rotation.x))
    persona.grupo.rotation.copy(cuerpo.rotation)
    persona.grupo.position.copy(cuerpo.position)
    if(caida) {
      const t=2-m.caida
      persona.grupo.position.set((m.x>0?-1:1)*caida*1.35,.38*caida+Math.sin(Math.min(1,t*1.6)*Math.PI)*.83,-caida*1.65)
      persona.grupo.rotation.set(-caida*1.46,caida*2.7,.32*caida)
    }
    chapa.roughness=.235+.37*(1-(m?.estabilidad??100)/100)
  }
  return {raiz,pose}
}
