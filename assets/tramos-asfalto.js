import * as T from './three-asfalto.js'
import { Lote } from './modelo-asfalto.js'
import { elevacionVia, pista, centro, altura } from './circuitos-asfalto.js'

const punto = (x,h,s) => [centro(s)+x,altura(s)+h,-s]
const lima = 0x8cffe1, oro = 0xffb028, tinta = 0x112536
const guia = new T.Vector3(0,0,1)

// Las mismas estaciones que utiliza la física definen las cuñas, bandas y balizas.
export function variantes(raiz) {
  const suelo=new Lote(), lineas=new Lote(), balizas=[]
  function franja(x,w,inicio,fin,h,color) {
    const n=Math.ceil((fin-inicio)/2)
    const filas=[]
    const c=new T.Color(color)
    for(let i=0;i<=n;i++) {
      const t=i/n,s=inicio+(fin-inicio)*t
      filas.push([-w,w].map(d=>[...punto(x+d,h(t),s),c]))
    }
    suelo.anillos(filas,false)
  }
  function flecha(x,s,w,h,color) {
    lineas.tubo([punto(x-w,h,s),punto(x,h+.014,s+1),punto(x+w,h,s)],.085,color,5,guia)
  }
  for(const r of pista.rampas) {
    const alto=t=>.018+r.alto*t
    franja(r.x,r.ancho,r.inicio,r.fin,alto,tinta)
    for(const l of [-1,1]) {
      const x=r.x+l*r.ancho
      const lados=[]
      for(let j=0;j<=8;j++) {
        const s=r.inicio+j*2
        lados.push([0,alto(j/8)].map(y=>[...punto(x,y,s),new T.Color(oro)]))
      }
      suelo.anillos(lados,false)
      lineas.tubo(lados.map(f=>f[1].slice(0,3)),.092,oro,6)
    }
    for(let s=r.inicio-12;s<r.fin-1;s+=4) {
      const y=s<r.inicio?.055:alto((s-r.inicio)/16)+.14
      flecha(r.x,s,1.28,y,oro)
    }
    lineas.tubo([punto(r.x-r.ancho,r.alto,r.fin),punto(r.x+r.ancho,r.alto,r.fin)],.085,oro,6,guia)
    // Anillo de salto abierto, sin techo físico.
    const arco=Array.from({length:19},(_,i)=>{
      const t=Math.PI*i/18
      return punto(r.x+Math.cos(t)*3.2,1.88+Math.sin(t)*6.8,r.fin)
    })
    lineas.tubo(arco,.115,oro,6,guia)
  }
  for (const a of pista.atajos) {
    const via=t=>elevacionVia(a,a.inicio+t*(a.fin-a.inicio))
    franja(a.x,a.ancho,a.inicio,a.fin,t=>via(t)+.032,0x126866)
    for(const l of [-1,1]) {
      franja(a.x+l*a.ancho,.075,a.inicio,a.fin,t=>via(t)+.055,lima)
      const pretil=[]
      for(let s=a.inicio;s<=a.fin;s+=2) {
        const h=elevacionVia(a,s)
        pretil.push([h-.21,h+.03].map(y=>[...punto(a.x+l*a.ancho,y,s),new T.Color(tinta)]))
      }
      suelo.anillos(pretil,false)
      for(let s=a.inicio;s<=a.fin;s+=12) {
        const x=a.x+l*(a.ancho+.07)
        const h=elevacionVia(a,s)
        lineas.tubo([punto(x,h,s),punto(x,h+.61,s+.2)],.054,lima,5)
      }
    }
    for(let s=a.inicio-16;s<a.fin;s+=8) flecha(a.x,s,.72,elevacionVia(a,s)+.14,lima)
    for (const o of a.obstaculos) balizas.push(punto(o.x,.76+elevacionVia(a,o.s),o.s))
    lineas.tubo([punto(a.x-1.6,0,a.inicio),punto(a.x-1.6,3,a.inicio),
      punto(a.x,3.8,a.inicio),punto(a.x+1.6,3,a.inicio),punto(a.x+1.6,0,a.inicio)],.087,lima,6,guia)
  }
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  suelo.malla(raiz,material)
  lineas.malla(raiz,material)
  const conos=new T.InstancedMesh(new T.ConeGeometry(.39,1.52,8),new T.MeshBasicMaterial({color:0xff1649}),balizas.length)
  const obj=new T.Object3D()
  balizas.forEach((v,i)=>{
    obj.position.set(...v)
    obj.updateMatrix()
    conos.setMatrixAt(i,obj.matrix)
  })
  raiz.add(conos)
}

// Siluetas de fondo por terreno. Las cumbres comparten vértices en anillos;
// las chimeneas se repiten con escalas distintas en una sola llamada.
export function horizonte(fondo) {
  const {terreno,estilo}=pista
  const azar=i=>Math.abs(Math.sin(i*37.71+estilo%8191))
  if(terreno==='Montañoso') {
    fondo.children.forEach(m=>{m.visible=false})
    const crestas=new Lote()
    for(const radio of [78,136]) {
      const filas=[]
      for(const f of [0,.62,.82,1]) {
        filas.push(Array.from({length:92},(_,i)=>{
          const a=i*Math.PI/46
          const r=radio*(.52+.46*f)+azar(i)*9
          const y=-18+f*(26+azar(i*5)*32+18*Math.sin(a*4)**2)
          const c=f===1 ? 0xc6deec : f>.7 ? 0x607a99 : f ? 0x29466c : 0x081328
          return [Math.sin(a)*r,y,Math.cos(a)*r,new T.Color(c)]
        }))
      }
      crestas.anillos(filas)
    }
    crestas.malla(fondo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  } else if(terreno==='Industrial') {
    fondo.scale.y=.48
    const chimeneas=new T.InstancedMesh(new T.ConeGeometry(1,1,10,1,false,0,6.283),
      new T.MeshStandardMaterial({color:0xcc6840,roughness:.65}),42)
    const obj=new T.Object3D()
    for(let i=0;i<42;i++) {
      obj.position.set((i%2?1:-1)*(29+azar(i)*55),0,-125+i*6)
      obj.scale.set(4,80+azar(i+7)*90,4)
      obj.updateMatrix()
      chimeneas.setMatrixAt(i,obj.matrix)
    }
    fondo.add(chimeneas)
  } else if(terreno==='Costero') fondo.scale.y=.61
  else fondo.scale.y=1.38
}
