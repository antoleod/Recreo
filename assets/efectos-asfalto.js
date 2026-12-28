import * as T from './three-asfalto.js'

// Un lote por piloto. Cada partícula es una cinta corta, estirada según
// su velocidad. El reloj de la carrera congela las chispas al pausar.
export function efectos(raiz,cuerpo,ligero) {
  const reducidos=matchMedia('(prefers-reduced-motion: reduce)').matches
  const cantidad=ligero || reducidos ? 24 : 54
  const geometria=new T.BufferGeometry()
  const posiciones=new T.Float32BufferAttribute(new Float32Array(cantidad*12),3)
  const colores=[], indices=[]
  const semillas=Array.from({length:cantidad},(_,i)=>{
    const k=4*i
    indices.push(k,k+1,k+2,k,k+2,k+3)
    colores.push(1.5,1.1,.42, 1.5,1.1,.42, .95,.075,.005, .95,.075,.005)
    return {fase:i*.61803,duracion:.11+.16*(i%9)/8,
      lateral:.9+Math.abs(Math.sin(i*42))*5, vertical:Math.cos(i*53)*3.25+1.4}
  })
  geometria.setIndex(indices)
  geometria.setAttribute('position',posiciones)
  geometria.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  const chispas=new T.Mesh(geometria,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide
  }))
  chispas.frustumCulled=false
  raiz.add(chispas)

  // El piloto trasero va unido a la cola inclinada y sólo añade un plano.
  const halo=new T.Mesh(new T.PlaneGeometry(1.2,.53),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{fuerza:{value:0}},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float fuerza;
      void main(){
        vec2 d=vec2(abs(v.x)-.24,v.y);
        float bruma=exp(-dot(d,d)*5.5);
        float led=exp(-abs(d.y)*43.)*(1.-smoothstep(.20,.29,abs(d.x)));
        gl_FragColor=vec4(1.4,.013+.4*led,.035+.22*led,(bruma*.57+led)*fuerza);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  halo.position.set(0,1.078,1.165)
  cuerpo.add(halo)
  return (m,tiempo)=>{
    halo.visible=!!m && !m.caida
    halo.material.uniforms.fuerza.value=m?.frenando || m?.muro ? 1 : .29
    chispas.visible=!!m && ((m.muro && m.v>1) || m.impacto>0 || m.caida>1.46)
    if(!chispas.visible) return
    const lado=m.muro || (m.x>0?-1:1)
    for(let i=0;i<cantidad;i++) {
      const p=semillas[i]
      const t=((tiempo/p.duracion+p.fase)%1)*p.duracion
      const x=lado*(.52-p.lateral*t)
      const y=.57+p.vertical*t-7.5*t*t
      const vz=5+Math.min(24,m.v*.64)
      const z=.31+t*vz
      const w=.022*(1-t/p.duracion)
      const largo=.012+(i%4)*.005
      const k=i*4
      posiciones.setXYZ(k,x-w,y-w,z)
      posiciones.setXYZ(k+1,x+w,y+w,z)
      const fin=x-p.lateral*lado*largo
      const alto=y+(p.vertical-15*t)*largo
      posiciones.setXYZ(k+2,fin+w*.15,alto,z+vz*largo)
      posiciones.setXYZ(k+3,fin-w*.15,alto,z+vz*largo)
    }
    posiciones.needsUpdate=true
  }
}
