import { precipitacion } from './tiempo-asfalto.js'
import { convoy } from './convoy-asfalto.js'
import { colores } from './liga-asfalto.js'
import * as T from './three-asfalto.js'
import { punto, pendiente, pista as circuito } from './circuitos-asfalto.js'
import { prototipo } from './modelo-asfalto.js'
import { altura, cuesta, ruta, ambiente } from './ruta-asfalto.js'

// Mapa HDR propio de 128 × 64. Three genera y reutiliza el PMREM de las
// dos bandas de luz, de modo que siguen el volumen al orbitar la cámara.
function estudio() {
  const datos=new Float32Array(128*64*4)
  for(let y=0;y<64;y++) for(let x=0;x<128;x++) {
    const cenit=y/64
    const fria=y>38 && y<44 && x%54<36 ? 3.8 : 0
    const sol=x>81 && x<90 && y>24 && y<54 ? 5 : 0
    datos.set([.018+cenit*.34+fria*.57+sol,.023+cenit*.45+fria*.8+sol*.52,
      .046+cenit*.72+fria+sol*.23,1],(x+y*128)*4)
  }
  const mapa=new T.DataTexture(datos,128,64,T.RGBAFormat,T.FloatType)
  mapa.mapping=T.EquirectangularReflectionMapping
  mapa.needsUpdate=true
  return mapa
}

// Un pase de composición HDR en escritorio. El móvil renderiza directamente
// al canvas y conserva el halo calculado en el material de la calzada.
function acabado(renderer,ligero) {
  if(ligero || !renderer.extensions.has('EXT_color_buffer_float')) return null
  const buffer=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType})
  const escena=new T.Scene(), camara=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const material=new T.ShaderMaterial({
    uniforms:{ imagen:{value:buffer.texture} },
    vertexShader:`varying vec2 v;
      void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D imagen;
    void main(){
      vec2 texel=1./vec2(textureSize(imagen,0));
      vec3 color=texture2D(imagen,v).rgb;
      vec3 halo=vec3(0.);
      for(int i=0;i<12;i++){
        float a=float(i)*2.39996;
        vec2 punto=v+texel*vec2(cos(a),sin(a))*(1.15+float(i)*.67);
        vec3 muestra=texture2D(imagen,punto).rgb;
        halo+=min(max(muestra-.83,0.),vec3(1.4));
      }
      vec2 offset=v-.5;
      float vineta=1.-.39*dot(offset,offset);
      gl_FragColor=vec4((color+halo*.038)*vineta,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  escena.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  return {buffer,pintar(){
    renderer.setRenderTarget(null)
    renderer.render(escena,camara)
  }}
}

export function paisaje(canvas) {
  const ligero=matchMedia('(pointer:coarse)').matches || innerWidth<780
  const renderer=new T.WebGLRenderer({canvas,antialias:ligero,powerPreference:'high-performance'})
  renderer.info.autoReset=false
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.08
  const post=acabado(renderer,ligero)
  const escena=new T.Scene()
  escena.environment=estudio()
  escena.environmentIntensity=.74
  escena.fog=new T.Fog(0x986c86,42,ligero ? 165 : 210)
  const camara=new T.PerspectiveCamera(54,1,.045,320)
  const sol=new T.DirectionalLight(0xffc198,2.4)
  sol.position.set(6,7,-4)
  const relleno=new T.HemisphereLight(0xc9eaff,0x51405e,1.52)
  const contra=new T.DirectionalLight(0x7edfff,2.1)
  contra.position.set(-5,3,4)
  escena.add(sol,relleno,contra)
  let pista, activa, decorado
  function regenerar() {
    if(activa===circuito) return
    if(decorado) {
      escena.remove(decorado)
      const materiales=new Set()
      decorado.traverse(m=>{
        m.geometry?.dispose()
        if(m.isInstancedMesh) m.dispose()
        if(m.material) materiales.add(m.material)
      })
      materiales.forEach(m=>m.dispose())
    }
    activa=circuito
    decorado=new T.Group()
    escena.add(decorado)
    pista=ruta(decorado,ligero)
    escena.fog.far=circuito.clima==='Bruma'?119:ligero?165:210
    sol.color.set({Alba:0xff9f85,Día:0xfff0cd,Ocaso:0xffc198,Noche:0x86aaff}[circuito.hora])
    canvas.dataset.clima=circuito.clima
  }
  // Sólo se construyen las combinaciones de piloto/modelo que se usan.
  const trafico=convoy(escena,ligero)
  const clima=precipitacion(escena,ligero)
  const garajes=Array.from({length:4},()=>[])
  let acabadoLocal,kit={}
  function elegir(i,id) {
    const garaje=garajes[i]
    if(!garaje[id]) {
      const base=colores[id]
      const tono=i ? new T.Color(base).offsetHSL(.19*i,0,0).getHex() : kit.pintura||base
      garaje[id]=prototipo(tono,ligero,id,i?{}:kit)
      escena.add(garaje[id].raiz)
    }
    return garaje[id]
  }
  let escala=1
  function ajustar() {
    const limite=ligero ? 740000 : 2073600
    renderer.setPixelRatio(escala*Math.min(devicePixelRatio,1.5,Math.sqrt(limite/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    post?.buffer.setSize(canvas.width,canvas.height)
    camara.aspect=innerWidth/innerHeight
  }
  ajustar()
  addEventListener('resize',ajustar)
  const medirHUD = new URLSearchParams(location.search).has('medir')
  const datos = document.createElement('output')
  if (medirHUD) {
    datos.id='medidor'
    canvas.parentElement.append(datos)
  }
  let frames=0, inicio=0
  // Solo se adapta en carrera. No medir el tiempo que se pasa leyendo el menú.
  function medir(corriendo) {
    if(!corriendo) { frames=0; return }
    const ahora=performance.now()
    if(!frames) inicio=ahora
    if(++frames<46) return
    const fps=45000/(ahora-inicio)
    canvas.dataset.fps=fps.toFixed(1)
    if(fps<(ligero ? 26 : 49) && escala>.72) {
      escala=Math.max(.72,escala-.14)
      ajustar()
    }
    frames=0
  }
  return (estado,yo,orbita=null,modelos=[],opciones={})=>{
    regenerar()
    kit=opciones.kit||{}
    const sello=[kit.pintura,kit.casco,kit.llanta,kit.escape].join('-')
    if(acabadoLocal!==sello) {
      acabadoLocal=sello
      for(const p of garajes[0]) if(p) {
        escena.remove(p.raiz)
        p.raiz.traverse(o=>o.geometry?.dispose())
      }
      garajes[0]=[]
    }
    const retrato=camara.aspect<1
    const s=estado?.motos[yo].s ?? orbita?.s ?? 32
    const motos=estado?.motos ?? [{s,x:0,portada:!orbita}]
    const [x,y,z]=punto(motos[yo].x,0,s)
    const tunel=ambiente(s)==='Galería'
    const ciclo=(1-Math.cos((estado?.tiempo??0)*Math.PI/90))*.5
    sol.intensity=tunel ? .36 : circuito.hora==='Noche'?.65+ciclo*.85:2.4-ciclo*.93
    sol.position.set(6-11*ciclo,7,-4)
    escena.environmentIntensity=tunel?.46:.74+Math.sin(ciclo*3)*.18
    const horizonte={Alba:0xa69eac,Día:0x9cbace,Ocaso:0xb27572,Noche:0x27355a}
    escena.fog.color.set(tunel ? 0x254872 : horizonte[circuito.hora])
    relleno.intensity=tunel?1.12:circuito.hora==='Noche'?1.26:1.75
    const primera=estado && opciones.casco && !motos[yo].caida
    pista(s,motos,!!orbita,estado?.tiempo??0)
    trafico(estado,s,yo,opciones.eco)
    garajes.forEach((garaje,i)=>{
      garaje.forEach(p=>p.raiz.visible=false)
      if(!motos[i] || motos[i].ia!=null) return
      const id=motos[i].modelo??modelos[i]
      const p=elegir(i,Number.isInteger(id) && id>=0 && id<10 ? id : 0)
      const m=motos[i]
      p.raiz.visible=!!m && Math.abs(m.s-s)<145
      if(!p.raiz.visible) return
      // Sólo el piloto inclina la moto. La cámara sigue mostrando la curva.
      p.pose(estado ? m : null,estado?.tiempo??0,primera && i===yo)
      p.raiz.position.set(...punto(m.x,.013+(m.z||0),m.s))
      p.raiz.rotation.order='YXZ'
      p.raiz.rotation.y=-pendiente(m.s)-(m.derrape||0)*.43-(m.desfase||0)-(m.giro||0)*(m.muro?.025:.20)
      p.raiz.rotation.x=Math.atan(cuesta(m.s))+(m.vuelo ? m.vz*.02 : m.rampa>=0 ? .119 : 0)
      if (!estado && !orbita) p.raiz.rotation.y=-.91-pendiente(s)
    })
    let dx=0,dy=0
    if(estado) {
      const salto=motos[yo].z || 0
      const d=(retrato?7.55:4.60)+motos[yo].v*.008
      camara.fov=(retrato?55:60)+motos[yo].v*.074+(motos[yo].turbo>0?4:0)
      // Dejar ver la barrera entre la moto y la cámara en los roces.
      const borde=Math.max(0,Math.abs(motos[yo].x)-circuito.ancho+2)
      const lateral=motos[yo].x-Math.sign(motos[yo].x)*borde*.57
      camara.position.set(...punto(lateral,2.22+salto*.86+borde*.18,s-d))
      camara.lookAt(...punto(motos[yo].x*.83,-.61+salto*.49,s+15))
      if(primera) {
        const piloto=motos[yo]
        camara.fov=(retrato?88:77)+piloto.v*.09
        camara.position.set(...punto(piloto.x-.14*piloto.giro,1.58+salto,s+.29))
        camara.lookAt(...punto(piloto.x+piloto.giro*1.1,.23+salto,s+11))
        camara.rotateZ(piloto.giro*.115)
      } else if(motos[yo].caida) {
        camara.position.y+=1.55*Math.sin(motos[yo].caida*Math.PI/2)
        camara.lookAt(x,y+.58,z)
      }
      // Balanceo suave al entrar en curva, sin alterar la trayectoria.
      const inclinacion=(pendiente(s+12)-pendiente(s-5))*.125+(motos[yo].giro||0)*.033
      camara.rotateZ(inclinacion*Math.min(1,motos[yo].v/52))
    } else {
      const a=(orbita?.angulo ?? .12)-pendiente(s)
      const elev=orbita?.elevacion ?? .156
      const radio=orbita?.radio ?? (retrato?9.14:4.34)
      const d=radio*Math.cos(elev)
      camara.fov=orbita ? 39 : 36
      camara.position.set(x+d*Math.sin(a),y+.63+radio*Math.sin(elev),z+d*Math.cos(a))
      camara.lookAt(x,y+.623,z)
      if(!orbita) {
        dx=retrato ? 0 : -.373
        dy=retrato ? -.417 : .117
      }
    }
    camara.updateProjectionMatrix()
    camara.projectionMatrix.elements[8]=dx
    camara.projectionMatrix.elements[9]=dy
    clima(camara,estado?.motos[yo],estado?.tiempo??0)
    renderer.info.reset()
    if(post) renderer.setRenderTarget(post.buffer)
    renderer.render(escena,camara)
    post?.pintar()
    // Un retrovisor panorámico opcional, con recorte para no borrar el HUD.
    if(estado && estado.tiempo>=0 && opciones.espejo && !motos[yo].caida) {
      const w=Math.min(300,innerWidth*.32),h=w*.27
      const x0=(innerWidth-w)/2,y0=innerHeight-h-73
      renderer.setViewport(x0,y0,w,h)
      renderer.setScissor(x0,y0,w,h)
      renderer.setScissorTest(true)
      const espejo=camara.clone()
      espejo.aspect=w/h
      espejo.fov=33
      espejo.position.set(...punto(motos[yo].x,1.53,s-1.42))
      espejo.lookAt(...punto(0,.64,s-14))
      espejo.updateProjectionMatrix()
      espejo.projectionMatrix.elements[0]*=-1
      renderer.render(escena,espejo)
      renderer.setScissorTest(false)
      renderer.setViewport(0,0,innerWidth,innerHeight)
    }
    const {calls,triangles}=renderer.info.render
    canvas.dataset.render=JSON.stringify({calls,triangles,ancho:canvas.width,alto:canvas.height,halo:!!post})
    medir(estado && estado.ganador<0)
    if (medirHUD) datos.textContent = (estado ? (canvas.dataset.fps || '…')+' FPS · ' : '') +
      calls+' llamadas · '+triangles+' triángulos · '+canvas.width+'×'+canvas.height
  }
}
