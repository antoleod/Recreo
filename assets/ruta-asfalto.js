import * as T from './three-asfalto.js'
import { Lote } from './modelo-asfalto.js'
import { punto, pendiente, META, pista, ambiente } from './circuitos-asfalto.js'
import { variantes, horizonte, orillas } from './tramos-asfalto.js'
export { altura, cuesta, ambiente } from './circuitos-asfalto.js'

const ruido = `
float hash(vec2 p) {
  vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
  a += dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
`
const salida = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`

// Fondo a distancia infinita. El rayo se calcula en coordenadas mundiales para
// que el horizonte y el planeta permanezcan fijos al orbitar alrededor de la moto.
function firmamento(escena) {
  const tintes={Alba:[1.28,.65,.71],Día:[.87,1.38,1.75],Ocaso:[1,.94,1],Noche:[.19,.25,.49]}
  const cielo = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{tiempo:{value:0},tinte:{value:new T.Vector3(...tintes[pista.hora])}, fase:{value:(pista.estilo%101)/100}},
    depthWrite:false,
    vertexShader:`
    varying vec3 rayo;
    void main(){
      rayo=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
      gl_Position=vec4(position.xy,1.,1.);
    }`,
    fragmentShader:`
    varying vec3 rayo;
    uniform vec3 tinte;
    uniform float fase,tiempo;
    ${ruido}
    void main(){
      vec3 d=normalize(rayo);
      float y=d.y;
      vec3 cielo=mix(vec3(.87,.285,.19),vec3(.095,.145,.38),smoothstep(-.035,.16,y));
      cielo=mix(cielo,vec3(.006,.019,.082),smoothstep(.115,.47,y));
      // Nubes estratificadas y aureola solar. El norte recibe cortinas de aurora.
      vec2 uv=d.xz/max(.06,y+.09)+vec2(tiempo*.004,0.);
      float nube=.62*noise2(uv*vec2(1.2,3.)+fase*9.)+.38*noise2(uv*vec2(3.8,8.));
      float filamentos=noise2(uv*vec2(8.,18.)+fase*4.);
      float capa=smoothstep(.43,.7,nube+.13*(filamentos-.5))*smoothstep(.01,.22,y);
      vec3 nubes=mix(vec3(.18,.22,.38),vec3(.84,.59,.47),1.-smoothstep(.44,.72,nube));
      cielo=mix(cielo,nubes,capa*.76);
      vec3 astro=normalize(vec3(fase*.85-.42,.205+fase*.077,-1.));
      vec3 local=d-astro;
      vec2 p=vec2(dot(local,normalize(cross(astro,vec3(0,1,0)))),local.y);
      float radio=length(p);
      float visible=step(0.,dot(d,astro));
      cielo+=vec3(.87,.41,.19)*exp(-radio*4.)*capa*visible;
      cielo+=vec3(.85,.28,.09)*exp(-abs(y)*18.)*(.25+.75*visible);
      vec2 estrellas=d.xy*510.;
      cielo+=step(.997,hash(floor(estrellas)))*(1.-smoothstep(0.,.25,length(fract(estrellas)-.5)))*smoothstep(.11,.35,y);
      if(visible>.5){
        ${pista.hora==='Noche' && pista.f.lat>5500 ? `
        float banda=y-.25-.093*sin(d.x*7.+fase*10.)-.05*sin(d.x*17.);
        cielo+=vec3(.05,3.8,1.8)*exp(-abs(banda)*11.)*(.23+noise2(vec2(d.x*125.,y*.4)));
        ` : ''}
        ${pista.paisaje==='Metrópolis' || pista.paisaje==='Puerto' ? `
        vec2 u=mat2(.954,-.3,.3,.954)*p;
        float aro=length(u*vec2(1.,6.1));
        float bandas=smoothstep(.165,.173,aro)*(1.-smoothstep(.29,.295,aro));
        bandas*=.22+.35*sin(aro*220.)*.5+.38*step(.216,aro)+.28*step(.235,aro);
        bandas*=1.-.85*step(.261,aro)*step(aro,.271);
        vec3 anillos=vec3(1.4,.72,.44)*bandas;
        cielo+=anillos;
        cielo+=vec3(.42,.18,.13)*exp(-abs(radio-.141)*45.);
        if(radio<.141){
          vec3 n=vec3(p/.141,sqrt(max(0.,1.-pow(radio/.141,2.))));
          float sol=smoothstep(-.42,.84,dot(n,normalize(vec3(-.84,-.59,.05))));
          float estrias=noise2(vec2(u.y*105.+n.z*1.35,1.))*.3+.8;
          cielo=mix(vec3(.066,.081,.235),vec3(1.82,.548,.233)*estrias,sol);
          cielo+=vec3(1.,.72,.42)*pow(1.-n.z,3.);
          if(u.y<0.) cielo+=anillos;
        }
        ` : `
        cielo+=vec3(3.5,1.4,.46)*exp(-radio*10.);
        cielo+=vec3(5.,3.4,1.46)*(1.-smoothstep(.045,.048,radio));
        `}
      }
      vec2 ondas=d.xz/max(.015,abs(y));
      float bruma=noise2(ondas*vec2(.65,2.7))+noise2(ondas*vec2(2.,6.))*.4;
      cielo+=vec3(.35,.152,.11)*smoothstep(.62,1.27,bruma)*(1.-smoothstep(.026,.185,y));
      if(y<-.018){
        float agua=noise2(ondas*vec2(6.,90.));
        cielo=mix(vec3(.014,.064,.125),vec3(.42,.24,.25),exp(12.*y));
        cielo+=agua*vec3(.04,.12,.17)+vec3(.8,.27,.11)*agua*exp(-abs(d.x-.32)*9.);
      }
      // Trazas de luz rasante entre estratos. Mantener el horizonte legible.
      float rayos=noise2(vec2((d.x-astro.x)/max(.2,1.1-y)*22.,fase));
      cielo+=vec3(.47,.21,.08)*rayos*exp(-radio*3.)*(1.-capa);
      cielo=mix(cielo,cielo*vec3(.66,.79,1.15),.5+.5*sin(tiempo*.039-1.6));
      gl_FragColor=vec4(cielo*tinte,1.);
      ${salida}
    }`
  }))
  cielo.frustumCulled=false
  cielo.renderOrder=10
  escena.add(cielo)
  return cielo.material.uniforms.tiempo
}

// Textura analítica en coordenadas de la pista. Los reflejos largos se rompen
// con ruido anisótropo. No se renderiza una segunda escena para obtenerlos.
// Cada material define sus carriles sobre el ancho útil de la ruta.
const pintura={
  alpino:`base+=vec3(.98,.59,.12)*linea(x-.13,.054);
    base+=vec3(.84)*linea(x-w-.42,.23)*step(1.2,mod(s,2.4));`,
  parrilla:`base*=.74+.26*step(.19,mod(s,.65));
    base+=neon*linea(x-w*.53,.073)*step(4.,mod(s,6.));
    base+=vec3(1.,.51,.02)*linea(x-w-.34,.31)*step(.8,mod(s+x,1.6));`,
  hielo:`base=mix(base,vec3(.31,.53,.74)*veta,.86);
    base+=vec3(.9)*linea(x-w-.39,.36);
    base+=vec3(.85,.47,.04)*linea(x,.078)*step(3.,mod(s,7.));`,
  piano:`base+=mix(vec3(.82,.027,.014),vec3(.9),step(2.,mod(s,4.)))*linea(x-w-.4,.31);
    base+=neon*.42*linea(x-w-.78,.043);`,
  tierra:`base=vec3(.42,.159,.048)*(.38+veta+grano*.4);
    base*=1.-.33*linea(x-w*.53,.29);
    base+=vec3(.58,.42,.18)*linea(x-w-.42,.19);`,
  rally:`base+=vec3(.85)*linea(x,.064)*step(6.,mod(s,10.));
    base+=vec3(.25,.42,.19)*linea(x-w-.43,.35)*veta;`,
  doble:`base+=vec3(1.,.73,.18)*linea(x-.15,.065);
    base+=neon*linea(x-w-.34,.12);`,
  mármol:`base=mix(base,vec3(.51,.42,.32)*veta,.7);
    base+=neon*linea(x-w-.37,.28)*step(.9,mod(x+s,1.8));`,
  autovía:`base+=vec3(.8)*linea(x-w*.5,.076)*step(5.,mod(s,9.));
    base+=vec3(.82)*linea(x,.073)*step(5.,mod(s,9.));
    base+=neon*linea(x-w-.31,.05);`
}
function calzada(escena) {
  const cinta = new Lote()
  const filas = []
  for (let s=-60;s<=META+260;s+=2) {
    filas.push([-pista.ancho,pista.ancho].map(x=>[...punto(x,0,s),{r:x,g:s,b:ambiente(s)==='Galería'?1:0}]))
  }
  cinta.anillos(filas,false)
  const material = new T.ShaderMaterial({
    side:T.DoubleSide, vertexColors:true,
    uniforms:{tiempo:{value:0},luces:{value:new T.Vector3()},neon:{value:new T.Color(pista.neon)},meta:{value:META},agua:{value:pista.clima==='Lluvia'?1:.35}, a:{value:new T.Vector3()}, b:{value:new T.Vector3()} },
    vertexShader:`
      varying vec2 uvPista; varying float interior; varying vec3 mundo;
      varying float dist;
      void main(){
        mundo=position; uvPista=color.xy; interior=color.z;
        dist=distance(cameraPosition,position);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uvPista; varying float interior; varying vec3 mundo;
      varying float dist;
      uniform vec3 a,b,neon,luces;
      uniform float meta,agua,tiempo;
      ${ruido}
      float linea(float x,float w){
        float aa=max(.002,fwidth(x)*.68);
        return 1.-smoothstep(w-aa,w+aa,abs(x));
      }
      vec3 contacto(vec3 m,vec3 tinte,float freno){
        vec2 d=uvPista-m.xy;
        // En portada la moto cruza la carretera en diagonal.
        if (m.z<0.) d=mat2(.614,-.789,.789,.614)*d;
        float sombra=exp(-dot(d*d,vec2(4.5,.86)));
        vec2 pie=vec2(d.x,abs(d.y)-.9);
        sombra=max(sombra,exp(-dot(pie*pie,vec2(20.,6.))));
        float reflejo=exp(-dot((d+vec2(0.,1.4))*(d+vec2(0.,1.4)),vec2(5.,.66)));
        // Huella de faros en movimiento y reflejo del piloto al frenar.
        float cono=smoothstep(1.,3.,d.y)*(1.-smoothstep(4.,15.,d.y));
        cono*=exp(-d.x*d.x/(1.2+.034*d.y*d.y));
        float rojo=exp(-abs(d.x)*3.-abs(d.y+1.65)*1.25);
        float encendido=step(.01,m.z);
        vec3 haz=vec3(.65,.92,1.18)*cono*(.12+interior*.34+luces.z);
        return vec3(1.-.94*sombra)+tinte*reflejo*abs(m.z)
          +encendido*(haz+vec3(3.9,.05,.024)*rojo*freno);

      }
      void main(){
        float x=abs(uvPista.x),s=uvPista.y;
        float w=${(pista.ancho-.88).toFixed(3)};
        float veta=noise2(uvPista*vec2(3.,16.))*.45+noise2(uvPista*vec2(1.,2.))*.55;
        float grano=(hash(floor(uvPista*145.))-.5)*(1.-smoothstep(3.,24.,dist));
        vec3 base=vec3(.028,.048,.083)*(.53+veta+grano*.53);
        float destello=pow(max(0.,1.-abs(uvPista.x-1.6)/4.3),3.);
        base+=mix(vec3(.31,.095,.044),vec3(.015,.149,.246),interior)*destello*(.6+agua)*veta*smoothstep(3.,38.,dist);
        base+=neon*.29*veta*exp(-abs(x-w-.5)*1.6);
        base+=vec3(.013,.083,.15)*interior*pow(.5+.5*cos(s*.7854),4.)*veta;
        base*=1.-.5*linea(mod(s,12.)-6.,.019)-.46*linea(x-3.52,.012);
        ${pintura[pista.acabado]}
        base+=vec3(.66,.79,.87)*linea(x-w,.061);
        // Caucho en la trazada y marcas transversales en la parrilla.
        base*=1.-.24*exp(-pow(abs(x-.87)*2.8,2.))*veta;
        if(abs(s-4.)<.22) base=mix(base,vec3(.86),step(x,5.));
        float sector=meta/3.;
        float parcial=min(abs(s-sector),abs(s-2.*sector));
        base+=neon*linea(parcial-.45,.11);
        base+=neon*.22*exp(-parcial*1.3);
        if(abs(s-meta)<1.) base=mix(vec3(.025),vec3(.92),mod(floor(uvPista.x*2.)+floor(s*2.),2.));
        vec3 rayo=normalize(mundo-cameraPosition);
        vec3 astro=normalize(vec3(${((pista.estilo%101)/100*.85-.42).toFixed(5)},.205,-1.));
        vec3 reflejo=reflect(rayo,vec3(0.,1.,0.));
        float solar=pow(max(0.,dot(reflejo,astro)),78.)*veta*veta;
        base+=vec3(1.6,.68,.28)*solar*(1.-interior)*agua*(1.-luces.z);
        float franja=exp(-abs(x-w+.33)*2.1)*pow(.5+.5*cos(s*.524),6.);
        base+=neon*franja*veta*(.25+agua);
        // Charcos discontinuos, brillos longitudinales y goma de neumático.
        vec2 huella=vec2(uvPista.x,s);
        float parche=noise2(huella*vec2(.73,.24))+veta*.32;
        float mojado=smoothstep(.57,.98,parche)*agua;
        float raspado=noise2(huella*vec2(23.,.37));
        float rodadas=exp(-pow(abs(mod(x+.6,3.3)-1.65)*4.,2.));
        base*=1.-rodadas*.33*(.35+raspado);
        base+=vec3(.016,.023,.042)*raspado*grano;
        float lampara=pow(max(0.,cos(s*.2618)),12.);
        vec3 reflejoLed=mix(vec3(.94,.39,.18),neon,step(0.,uvPista.x));
        base+=mojado*(.18+veta)*reflejoLed*exp(-abs(x-w*.77)*2.1)*(.35+lampara);
        base+=mojado*mix(vec3(.035,.06,.11),vec3(.28,.11,.08),solar);
        ${pista.clima==='Lluvia'?`
          vec2 baldosa=huella*3.;
          float ondula=fract(hash(floor(baldosa))+tiempo*1.35);
          float gota=length(fract(baldosa)-.5);
          base+=mojado*.09*(1.-ondula)*linea(gota-ondula*.43,.018);
        `:''}
        ${pista.clima==='Nieve'?`
          base=mix(base,vec3(.56,.71,.91),smoothstep(w-.48,w+.73,x+.65*veta));
        `:''}
        base*=contacto(a,vec3(.9,.06,.02),luces.x)*contacto(b,vec3(.03,.46,.74),luces.y);
        base=mix(base,vec3(.34,.21,.23),smoothstep(40.,200.,dist));
        gl_FragColor=vec4(base,1.);
        ${salida}
      }`
  })
  cinta.malla(escena,material)
  return {relojVia:material.uniforms.tiempo,sombras:[material.uniforms.a.value,material.uniforms.b.value],
    luces:material.uniforms.luces.value}
}

const guia = new T.Vector3(0,0,1)
const azul = 0x263e60, claro = 0x7394af, negro = 0x10213c, naranja = 0xff752e
const cian = 0x35e6f2, hielo = 0xeaf6ff
// Los perfiles de valla y arcos están dibujados en una sección patrón.
const corte = (x,h,s) => punto(x*pista.ancho/6.72,h,s)

function arco(metal,luz,s,tunel,ligero) {
  const pasos=ligero ? 12 : 20
  const alturaArco=10.6+pista.estilo%7
  const anguloso=['Puerto','Alpes','Metrópolis'].includes(pista.paisaje)
  const lado = Math.floor(s/40)%2 ? 1 : -1
  const contorno = (radio,desfase) => Array.from({length:pasos+1},(_,i) => {
    const t = i*Math.PI/pasos
    const perfil=anguloso ? Math.min(1,Math.sin(t)*1.48) : Math.sin(t)
    const h = perfil*(tunel ? 10.4 : alturaArco)*radio
    return corte(lado*(Math.cos(t)*8.55*radio + (tunel ? 0 : h*(anguloso?.07:.265))),h-.35,s+desfase+h*.35)
  })
  metal.tubo(contorno(1,0),tunel ? .36 : .53,claro,ligero ? 5 : 8,guia)
  if (!tunel && !ligero) metal.tubo(contorno(1.07,0),.32,negro,6,guia)
  luz.tubo(contorno(.946,0),.078,pista.neon,ligero ? 3 : 5,guia)
  // El arco se empotra en ménsulas bajo los dos bordes del tablero.
  for (const l of [-1,1]) {
    metal.perfil([[...corte(l*5.7,-1.13,s),.47,.74],
      [...corte(l*7.27,-.82,s),.52,.88],[...corte(l*8.6,-.49,s),.54,.81],
      [...corte(l*9.36,-.46,s),.37,.59]],azul,8,.64,guia)
  }
  if (tunel) {
    metal.anillos([0,8].map(d=>contorno(1.08,d).map(p=>[...p,new T.Color(negro)])),false)
    for (const l of [-1,1]) {
      luz.tubo([corte(l*7.84,2,s),corte(l*7.84,2,s+8)],.061,naranja,5)
    }
  } else {
    const puntos = contorno(1,0)
    for(let i=1;i<=5;i++) {
      const anclaje=puntos[Math.round((3+i)*pasos/20)]
      metal.tubo([anclaje,corte(lado*6.96,.21,s+i*5+3)],.052,claro,5,guia)
    }
  }
}

// Los pórticos se sitúan en las distancias exactas del cronómetro.
// Sus dos mitades comparten los lotes de metal y neón del sector visible.
function controlSector(metal,luz,s,n) {
  const tono=n===3 ? hielo : pista.neon
  for(const l of [-1,1]) {
    const p=(x,h,d=0)=>corte(l*x,h,s+d)
    const costilla=[[7.4,-1,0],[7.8,2,.4],[7.25,5.7,1.3],[6.4,6.6,1.4],[2.5,7,1],[0,7,.6]]
    metal.perfil(costilla.map(([x,h,d])=>[...p(x,h,d),.42,.51]),negro,8,.56,guia)
    luz.tubo(costilla.map(([x,h,d])=>p(x-.07,h-.12,d-.48)),.083,tono,5,guia)
    for(let i=0;i<3;i++) {
      const x=4.8-.96*i
      luz.tubo([p(x,6.48,.57),p(x-.43,6.92,.56),p(x,7.3,.57)],.091,tono,4,guia)
    }
    for(let i=0;i<5;i++) {
      const y=1+i*.7
      luz.tubo([p(7.05,y,-.1),p(7.47,y+.27,-.1)],.099,tono,5,guia)
    }
  }
  if(n===3) {
    for(let i=-9;i<=9;i++) luz.tubo([corte(i*.64,6,s),corte(i*.64+.32,6,s)],.19,i%2 ? naranja : hielo,6,guia)
  } else {
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)/2)*.55
      luz.tubo([corte(x,6.3,s),corte(x,7.52,s)],.145,hielo,6,guia)
    }
  }
}

function sector(inicio,estructura,led,ligero,roca) {
  const rural=['alpino','tierra','rally','hielo'].includes(pista.acabado)
  const grupo = new T.Group(), metal = new Lote(), luz = new Lote()
  for (const l of [-1,1]) {
    const borde = [[6.66,-1.35],[6.66,.08],[6.89,.63],[7.25,.63],[7.54,-1.07],[7,-1.35]]
    const filas=[]
    for(let s=inicio;s<=inicio+120;s+=2)
      filas.push(borde.map(([x,h],i)=>[...corte(l*x,h,s),new T.Color([negro,azul,claro,azul,negro,azul][i])]))
    if(rural) {
      // Guardarraíl y postes de nieve en las carreteras secundarias.
      metal.tubo(filas.map(f=>f[2].slice(0,3)),.135,claro,5)
      for(let s=inicio;s<inicio+120;s+=6) {
        metal.tubo([corte(l*6.92,-.65,s),corte(l*6.92,1.16,s)],.085,claro,5)
        luz.tubo([corte(l*6.92,.98,s),corte(l*6.92,1.37,s)],.105,naranja,5)
      }
    } else metal.anillos(filas)
    if(!rural) luz.tubo(filas.map(f=>[f[2][0]-l*.06,f[2][1]-.036,f[2][2]]),.049,pista.neon,5)
    for(let s=inicio;s<inicio+120;s+=12) {
      // Flechas en el exterior de los virajes cerrados.
      const curva=pendiente(s+14)-pendiente(s-14)
      if(curva*l < -.26 && ambiente(s)!=='Galería') {
        const d=7.68*l
        metal.tubo([corte(d,0,s),corte(d,2.4,s)],.085,azul,5)
        for(const delta of [0,.62]) {
          const flecha=[[.43,2.98],[0,2.38],[.43,1.78]]
          luz.tubo(flecha.map(([x,y])=>corte(d+l*(x+delta),y,s-.14)),.117,pista.neon,5,guia)
        }
      }
      if(rural) continue
      // Bandas en la cara interna de las defensas para leer la velocidad.
      for(let k=0;k<3;k++) {
        const d=s+.62*k
        luz.tubo([corte(l*6.61,.12,d),corte(l*6.72,.44,d+.29)],.055,
          k===0 ? hielo : pista.neon,4,guia)
      }
      // Aletas de balizamiento inclinadas, situadas fuera del límite de giro.
      const puntos = [[7.31,.1,0],[7.45,.95,.27],[7.46,1.21,.45]]
      metal.perfil(puntos.map(([x,y,d])=>[...corte(x*l,y,s+d),.105,.18]),azul,6)
      luz.tubo([corte(7.31*l,.79,s+.15),corte(7.34*l,1.21,s+.42)],.069,naranja,5)
      if(s%24===0 && ['Puerto','Metrópolis'].includes(pista.paisaje) && ambiente(s)===pista.terreno) {
        const ala = [[7.3,0,0],[8.65,3,1],[8.7,4.55,2],[8,5.25,2.5],[6.62,5.44,2.8]]
          .map(([x,h,d])=>corte(l*x,h,s+d))
        metal.tubo(ala,.124,azul,7,guia)
        luz.tubo(ala.slice(3),.14,hielo,6,guia)
      }
    }
  }
  for(let s=inicio;s<inicio+120;s+=8) {
    if (ambiente(s)==='Galería') arco(metal,luz,s,true,ligero)
    else if (ambiente(s)==='Puente' && s%40===0) arco(metal,luz,s,false,ligero)
  }
  for(let n=1;n<=3;n++) {
    const s=META*n/3
    if(s>=inicio && s<inicio+120) controlSector(metal,luz,s,n)
  }
  // Cara inferior del tablero y soportes inclinados visibles desde el mirador.
  const tablero=[]
  for(let s=inicio;s<=inicio+120;s+=4) tablero.push([[-7,-.08],[7,-.08],[5,-1.52],[-5,-1.52]]
    .map(([x,h])=>[...corte(x,h,s),new T.Color(azul)]))
  metal.anillos(tablero)
  for(let l of [-1,1]) metal.perfil([[...corte(l*1,-30,inicio),1.5],[...corte(l*2,-6,inicio),1],
    [...corte(l*5,-1,inicio),1.8]],azul,8)
  const relieve=new Lote()
  orillas(inicio,metal,luz,ligero,relieve)
  if(relieve.indices.length) relieve.malla(grupo,roca)
  metal.malla(grupo,estructura)
  luz.malla(grupo,led)
  return grupo
}

// Torres de sección elíptica, remate oblicuo y bandas de ventanas discontinuas.
function ciudad(escena,ligero) {
  const torres = new Lote(), ventanas = new Lote()
  const pseudo = i => Math.abs(Math.sin(i*129.59))
  for(let i=1;i<=(ligero ? 80 : 132);i++) {
    const t = i*2.39996+(pista.estilo%127)/17, d = 83+100*pseudo(i)
    const x = Math.cos(t)*d, z = Math.sin(t)*d
    if(Math.abs(x)<26) continue
    const radio = 1.8+3.4*pseudo(i+3), alto = 3+30*Math.pow(pseudo(i+6),3)
    const color = new T.Color(i%3 ? 0x172b50 : 0x34537a)
    const anillo = (y,r) => Array.from({length:9},(_,j)=>{
      const a=j*2*Math.PI/9
      return [x+Math.cos(a)*r,y+(y>0 ? Math.sin(a)*r*.57 : 0),z+Math.sin(a)*r,color]
    })
    torres.anillos([anillo(-40,radio),anillo(alto*.62,radio),anillo(alto,radio*.76),anillo(alto,.01)])
    for(let j=0;j<(ligero ? 3 : 7);j++) {
      const y=alto*.57-j*2.6
      const banda=[anillo(y,radio*1.01),anillo(y+.28,radio*1.01)]
      ventanas.anillos(banda.map(f=>f.map(([a,b,c],k)=>[a,b,c,new T.Color((i+j+k)%4 ? 0x234366 : i%2 ? 0xf69663 : 0x58c4ed)])))
    }
    for (let k=0;k<9;k+=ligero ? 6 : 3) {
      const base=anillo(-12,radio*1.01)[k].slice(0,3)
      const medio=anillo(alto*.62,radio*1.01)[k].slice(0,3)
      const pico=anillo(alto,radio*.765)[k].slice(0,3)
      ventanas.tubo([base,medio,pico],.093,i%5 ? 0x4ea2c8 : naranja,4)
    }
    const a=anillo(alto,radio*.764)
    ventanas.anillos([a,a.map(([x,y,z])=>[x,y-.35,z])].map(f=>f.map(([x,y,z])=>[x,y,z,new T.Color(i%4 ? cian : naranja)])))
  }
  const fondo = new T.Group()
  const mat = new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  torres.malla(fondo,mat)
  ventanas.malla(fondo,mat)
  escena.add(fondo)
  return fondo
}

export function ruta(escena,ligero) {
  const reloj=firmamento(escena)
  // Superficie real para cortar las bases de los edificios a nivel del agua.
  const mar=new T.Mesh(new T.PlaneGeometry(570,570),new T.ShaderMaterial({
    uniforms:{tiempo:reloj},
    vertexShader:`
    varying vec3 mundo;
    void main(){
      mundo=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(mundo,1.);
    }`,
    fragmentShader:`
    varying vec3 mundo;
    ${ruido}
    uniform float tiempo;
    void main(){
      vec2 p=mundo.xz+vec2(.17*tiempo,.31*tiempo);
      float ola=.55*noise2(p*vec2(.65,3.8))+.45*noise2(p*vec2(.126,1.4));
      vec3 r=normalize(mundo-cameraPosition);
      vec3 color=mix(vec3(.008,.04,.098),vec3(.039,.185,.257),ola);
      color+=vec3(.93,.276,.108)*pow(max(0.,dot(r,normalize(vec3(.33,-.1,-1.)))),25.)*ola;
      color+=smoothstep(.72,.96,ola)*.35;
      color=mix(color,vec3(.35,.225,.27),smoothstep(75.,255.,distance(cameraPosition,mundo)));
      gl_FragColor=vec4(color,1.);
      ${salida}
    }`
  }))
  mar.rotation.x=-Math.PI/2
  escena.add(mar)
  const {sombras,luces,relojVia}=calzada(escena)
  const urbano=['Metrópolis','Puerto'].includes(pista.paisaje)
  const fondo=urbano ? ciudad(escena,ligero) : new T.Group()
  if(!urbano) escena.add(fondo)
  horizonte(fondo)
  variantes(escena)
  const estructura=new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.48,side:T.DoubleSide})
  const led=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.45,1.45,1.45),side:T.DoubleSide})
  // Ventana acotada. Los sectores lejanos simplifican la sección del arco.
  // El material se comparte y sólo se libera al cambiar de circuito.
  // Estratos en coordenadas mundiales para que la textura no se deslice
  // al reciclar la geometría. El perfil ligero usa solo facetas y color.
  const roca=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,flatShading:true,side:T.DoubleSide})
  if(!ligero) roca.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 risco;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nrisco=position;')
    shader.fragmentShader='varying vec3 risco;\n'+ruido+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 uvR=vec2(risco.z+risco.x*.7,risco.y+risco.z*.065);
      float falla=noise2(uvR*.34);
      float estrato=noise2(uvR*vec2(.3,3.8)+falla*1.6);
      float rocaFina=noise2(uvR*vec2(4.,14.));
      diffuseColor.rgb*=.58+.42*falla+.35*estrato+.24*rocaFina;
      `)
  }
  const tramos=new Map()
  return (s,motos,orbita,t=0)=>{
    reloj.value=relojVia.value=t
    const [x,,z]=punto(0,0,s)
    mar.position.set(x,-14,z)
    fondo.visible=mar.visible=orbita || ambiente(s-24)!=='Galería' || ambiente(s+75)!=='Galería'
    fondo.position.set(x,0,z)
    const inicioMin=Math.max(-120,Math.floor((s-(orbita?190:26))/120)*120)
    const inicioMax=Math.floor((s+(ligero?170:220))/120)*120
    for(const [inicio,grupo] of tramos) {
      if(inicio>=inicioMin && inicio<=inicioMax) continue
      grupo.traverse(m=>m.geometry?.dispose())
      escena.remove(grupo)
      tramos.delete(inicio)
    }
    for(let inicio=inicioMin;inicio<=inicioMax;inicio+=120) {
      const baja=ligero || inicio>s+125
      const previo=tramos.get(inicio)
      if(previo && previo.userData.baja===baja) continue
      if(previo) {
        previo.traverse(m=>m.geometry?.dispose())
        escena.remove(previo)
      }
      const grupo=sector(inicio,estructura,led,baja,roca)
      grupo.userData.baja=baja
      tramos.set(inicio,grupo)
      escena.add(grupo)
    }
    const frenando=m=>m?.frenando || m?.muro ? 1 : .1
    luces.set(frenando(motos[0]),frenando(motos[1]),pista.hora==='Noche'?.65:0)
    sombras.forEach((v,i)=>{
      const m=motos[i]
      v.set(m?.x||0,m?.s??-500,m?.portada?-1:m?.caida || m?.vuelo?0:1)
    })
  }
}
