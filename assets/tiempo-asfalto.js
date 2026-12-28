import * as T from './three-asfalto.js'
import { pista, ambiente } from './circuitos-asfalto.js'

// Una sola llamada para la precipitación. Cada gota tiene profundidad,
// deriva lateral y una estela proporcional a la velocidad del piloto.
export function precipitacion(escena,ligero) {
  const reducida=matchMedia('(prefers-reduced-motion: reduce)').matches
  const uniforms={datos:{value:new T.Vector3()},nieve:{value:0}}
  const shader=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
    varying vec2 local;
    uniform vec3 datos;
    uniform float nieve;
    void main(){
      local=uv*2.-1.;
      float i=float(gl_InstanceID);
      float t=datos.x;
      vec3 p=vec3(26.*(fract(i*.618034+t*.023)-.5),
        5.-fract(i*.41421+t*mix(1.04,.18,nieve))*10.,
        -1.-24.*fract(i*.31783-datos.y/24.));
      p+=vec3(local.x*mix(.009,.028,nieve)+local.y*.012,
        local.y*mix(.17,.032,nieve),-local.y*datos.z*mix(.004,.001,nieve));
      gl_Position=projectionMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    varying vec2 local;
    uniform float nieve;
    uniform vec3 datos;
    void main(){
      float a=1.-smoothstep(.15,1.,dot(local,local));
      gl_FragColor=vec4(.8,.92,1.,a*(.34+.3*nieve)*(.72+.28*sin(datos.x*.28)));
    }`
  })
  const gotas=new T.InstancedMesh(new T.PlaneGeometry(1,1),shader,ligero?480:1200)
  gotas.frustumCulled=false
  escena.add(gotas)
  return (camara,m,t)=>{
    const nieve=pista.clima==='Nieve'
    gotas.visible=!!m && !reducida && (nieve || pista.clima==='Lluvia') && ambiente(m.s)!=='Galería'
    uniforms.nieve.value=Number(nieve)
    if(m) uniforms.datos.value.set(t,m.s,m.v)
  }
}
