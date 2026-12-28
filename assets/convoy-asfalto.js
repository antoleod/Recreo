import * as T from './three-asfalto.js'
import { Lote } from './modelo-asfalto.js'
import { punto, pendiente, cuesta, pista, ambiente } from './circuitos-asfalto.js'
import { circulacion, colores } from './liga-asfalto.js'

const tinta=0x10182b, vidrio=0x20344b, plata=0xb3cadd, goma=0x090c13
const y=new T.Vector3(0,1,0)
const chapa=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.27,side:T.DoubleSide})
const optica=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:new T.Color(1.48,1.48,1.48)})

// Un lote instanciado por acabado. Las ruedas y ventanillas viajan en la
// misma geometría que la chapa. La transformación se comparte con los faros.
function molde(tipo) {
  const carro=new Lote(), led=new Lote()
  const bus=tipo===2, camion=tipo===1, patrulla=tipo>=4
  const pintura=[0x287dda,0xd36526,0x1abaad,0xe83946,0xe5f0ff,0x121c32][tipo]
  const largo=bus||camion?3.9:2.17
  const alto=camion||bus?1.06:tipo===3?.64:.79
  carro.perfil([[0,.55,-largo,.78,.26],[0,.58,-largo+.36,.96,.35],
    [0,.62,0,1,.43],[0,.6,largo-.31,.99,.42],[0,.57,largo,.92,.33]],pintura,16,.39)
  carro.perfil([[0,.27,-largo,.82,.055],[0,.27,0,1,.09],[0,.28,largo,.9,.09]],tinta,12,.42)
  if(camion) {
    carro.perfil([[0,1.55,-1.7,1.08,1.3],[0,1.55,3.83,1.08,1.3]],plata,12,.18)
    carro.perfil([[0,1.64,-3.78,.91,.72],[0,1.64,-1.83,1,.85]],pintura,12,.32)
    carro.perfil([[0,1.73,-3.82,.9,.39],[0,1.73,-2.36,1.02,.36]],vidrio,12,.28)
  } else if(bus) {
    carro.perfil([[0,1.49,-3.88,.97,1.19],[0,1.49,3.88,1,1.21]],pintura,16,.23)
    carro.perfil([[0,1.82,-3.92,.99,.57],[0,1.82,3.92,1.02,.57]],vidrio,16,.23)
  } else {
    carro.perfil([[0,alto+.11,-1.44,.78,.055],[0,alto+.4,-.54,.8,.29],
      [0,alto+.41,.62,.81,.28],[0,alto+.12,1.67,.88,.08]],vidrio,16,.51)
    carro.perfil([[0,alto+.66,-.56,.65,.028],[0,alto+.71,0,.69,.048],
      [0,alto+.66,.75,.66,.035]],pintura,12,.51)
  }
  for(const l of [-1,1]) {
    const radio=largo>3?.43:.345
    for(const z of [-largo+.76,largo-.76]) {
      const anillo=(r,a,b,c)=>carro.perfil([[l*a,radio,z,r],[l*b,radio,z,r]],c,16,1,y)
      anillo(radio,.75,1.04,goma)
      anillo(radio*.7,1.04,1.055,plata)
      anillo(radio*.51,1.055,1.06,tinta)
    }
    if(bus) for(let j=-3;j<=3;j++) carro.tubo([[l*1.02,1.26,j],[l*1.02,2.38,j]],.042,tinta)
    if(camion) {
      carro.tubo([[l*.51,.51,3.85],[l*.51,2.66,3.85]],.027,tinta)
      for(let j=0;j<7;j++) carro.tubo([[l*1.08,.86+j*.24,-1.6],[l*1.08,.86+j*.24,3.73]],.028,0x7890a6)
    }
    if(largo<3) {
      carro.tubo([[l*.89,.93,-1.27],[l*.68,alto+.67,-.51],[l*.68,alto+.68,.68],[l*.87,.96,1.51]],.044,pintura)
      carro.tubo([[l*.95,.94,-.7],[l*1.1,1.03,-.74]],.072,tinta)
      if(tipo===3) {
        carro.tubo([[l*.67,.9,1.8],[l*.67,1.15,1.97]],.038,tinta)
        carro.tubo([[0,1.15,1.97],[l*1.04,1.15,1.97]],.065,tinta,6,y)
      }
    }
    if(patrulla) {
      led.tubo([[l*.08,1.59,0],[l*.6,1.59,0]],.085,l>0?0xff1448:0x168cff,8,y)
      carro.tubo([[l*1,.77,-.94],[l*1,.77,1.04]],.12,tinta)
    }
    led.tubo([[l*.3,.69,-largo-.01],[l*.81,.69,-largo-.01],[l*.97,.73,-largo+.34]],.063,0xd8faff,8,y)
    led.tubo([[l*.18,.72,largo+.01],[l*.83,.72,largo+.01],[l*.94,.76,largo-.18]],.055,0xff1536,8,y)
    carro.tubo([[l*.62,.28,largo-.15],[l*.62,.28,largo+.08]],.093,plata)
  }
  carro.tubo([[-.24,.5,largo+.012],[.24,.5,largo+.012]],.075,plata,6,y)
  return [carro,led]
}

// Pilotos de parrilla con un único lote por material, incluidos los aros.
function corredor(color) {
  const g=new T.Group(), c=new Lote(), luz=new Lote()
  const brazos=[]
  for(const z of [-.9,.9]) {
    for(const [radio,ancho,tinte] of [[.38,.165,goma],[.26,.17,color],[.22,.175,tinta],[.07,.19,plata]])
      c.perfil([[-ancho,.39,z,radio],[ancho,.39,z,radio]],tinte,14,1,y)
  }
  c.perfil([[0,.86,-1.2,.22,.07],[0,.76,-.55,.37,.38],[0,.62,0,.27,.39],
    [0,.85,.58,.24,.14],[0,1.05,1.09,.24,.049]],color,10,.65)
  c.perfil([[0,.89,.34,.19],[0,1.21,.06,.22],[0,1.34,-.24,.3,.16]],tinta)
  c.perfil([[0,1.53,-.68,.14,.12],[0,1.56,-.44,.23],[0,1.56,-.23,.14]],color)
  c.tubo([[0,1.44,-.13],[0,1.24,.18],[0,1.13,.31]],.075,color)
  for(const l of [-1,1]) {
    const brazo=new Lote()
    brazo.tubo([[0,0,0],[l*.15,-.2,-.08],[l*.07,-.22,-.49]],.087,color)
    const pieza=brazo.malla(g,chapa)
    pieza.position.set(l*.24,1.31,-.23)
    brazos.push(pieza)
    c.tubo([[l*.14,.96,.34],[l*.35,.74,-.08],[l*.3,.39,.2]],.115,tinta)
    c.tubo([[l*.19,.39,.9],[l*.23,.47,.11]],.05,plata)
    c.tubo([[l*.16,.39,-.9],[l*.18,1,-.66]],.04,plata)
    luz.tubo([[0,1,1.1],[l*.25,1.06,1.11]],.041,0xff1547,6,y)
  }
  g.userData.golpear=m=>brazos.forEach((pieza,i)=>{
    const l=i?1:-1
    const t=m.lado===l?Math.sin(Math.PI*Math.min(1,Math.max(0,(.55-m.golpe)/.35))):0
    pieza.rotation.y=-l*t*1.38
    pieza.scale.z=1+t*1.22
    pieza.rotation.x=t*.35
  })
  c.malla(g,chapa)
  luz.malla(g,optica)
  return g
}

export function convoy(escena,ligero) {
  const moldes=[], rivales=[], matriz=new T.Object3D()
  const sombra=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 p;
      void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
      void main(){gl_FragColor=vec4(.002,.004,.014,.85*(1.-smoothstep(.21,1.,dot(p,p))));}`
  }),32)
  sombra.frustumCulled=false
  escena.add(sombra)
  function contacto(m,ancho,largo) {
    matriz.position.set(...punto(m.x,.056,m.s))
    matriz.rotation.set(Math.atan(cuesta(m.s))-Math.PI/2,-pendiente(m.s),0,'YXZ')
    matriz.scale.set(ancho,largo,1)
    matriz.updateMatrix()
    sombra.setMatrixAt(sombra.count++,matriz.matrix)
    sombra.instanceMatrix.needsUpdate=true
  }
  const rotor=new T.Group(), fuselaje=new Lote()
  fuselaje.perfil([[0,0,-2,.38,.48],[0,0,-1,1,.85],[0,0,1,.95,.8],[0,.5,5,.12,.17]],tinta)
  fuselaje.tubo([[0,.41,4.7],[0,1.67,5.1]],.23,plata)
  fuselaje.tubo([[0,0,0],[0,1.14,0]],.12,plata)
  fuselaje.malla(rotor,chapa)
  const aspas=new Lote()
  aspas.tubo([[-5,1.18,0],[5,1.18,0]],.082,tinta,6,y)
  const helice=aspas.malla(rotor,chapa)
  escena.add(rotor)
  const foco=new T.Mesh(new T.ConeGeometry(3,8,18,1,true),
    new T.MeshBasicMaterial({color:0xb5eaff,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide}))
  foco.position.y=-4
  rotor.add(foco)
  const fantasma=corredor(0xa6ffff)
  fantasma.traverse(o=>{
    if(o.isMesh) o.material=new T.MeshBasicMaterial({color:0x74ffff,transparent:true,opacity:.27,depthWrite:false})
  })
  escena.add(fantasma)
  return (e,s,yo,eco)=>{
    sombra.count=0
    for(const par of moldes) if(par) for(const lote of par) lote.count=0
    rivales.forEach(g=>g.visible=false)
    rotor.visible=fantasma.visible=false
    if(!e) return
    const colocar=(g,m)=>{
      g.visible=true
      g.position.set(...punto(m.x,(m.z||0)+.025,m.s))
      g.rotation.set(Math.atan(cuesta(m.s)),-pendiente(m.s),m.caida?1.32:-.37*(m.giro||0),'YXZ')
    }
    if(eco && Math.abs(eco.s-s)<125) colocar(fantasma,eco)
    if(e.nivel===5 && ambiente(s)!=='Galería' && s<pista.meta-45) {
      colocar(rotor,{s:s+32,x:Math.sin(e.tiempo)*5,z:7.6})
      helice.rotation.y=e.tiempo*35
    }
    e.motos.forEach((m,i)=>{
      if(m.ia==null || m.fuera || m.s>=pista.meta || m.s<s-20 || m.s>s+(ligero?95:145)) return
      if(!rivales[i]) {
        rivales[i]=corredor(colores[m.modelo])
        escena.add(rivales[i])
      }
      colocar(rivales[i],m)
      rivales[i].userData.golpear(m)
      if(m.caida) rivales[i].position.y+=.38
      if(!m.vuelo) contacto(m,1.55,3.75)
    })
    for(const c of circulacion(e,s)) {
      if(!moldes[c.tipo]) moldes[c.tipo]=molde(c.tipo).map((l,i)=>{
        const mesh=new T.InstancedMesh(l.malla(new T.Group(),i?optica:chapa).geometry,i?optica:chapa,12)
        if(c.tipo>=4 && i) mesh.material=optica.clone()
        mesh.frustumCulled=false
        mesh.count=0
        escena.add(mesh)
        return mesh
      })
      contacto(c,3.5,c.largo*3.2)
      matriz.position.set(...punto(c.x,.035,c.s))
      matriz.rotation.set(Math.atan(cuesta(c.s))*Math.sign(c.v||1),-pendiente(c.s)+(c.v<0?Math.PI:0)+(c.angulo||0),0,'YXZ')
      matriz.scale.setScalar(1)
      matriz.updateMatrix()
      for(const mesh of moldes[c.tipo]) {
        if(c.tipo>=4 && mesh.material.isMeshBasicMaterial) {
          const rojo=Math.sin(e.tiempo*17)>0
          mesh.material.color.setRGB(rojo?1.5:.25,.55,rojo?.25:1.5)
        }
        mesh.setMatrixAt(mesh.count++,matriz.matrix)
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}
