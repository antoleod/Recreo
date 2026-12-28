import * as T from './three-asfalto.js'
import { Lote } from './modelo-asfalto.js'
import { elevacionVia, pista, punto } from './circuitos-asfalto.js'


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
  if(terreno==='Montañoso' || terreno==='Forestal') {
    if(terreno==='Forestal') fondo.scale.y=.48
    const crestas=new Lote()
    for(const radio of [78,136]) {
      const filas=[]
      for(const f of [0,.62,.82,1]) {
        filas.push(Array.from({length:92},(_,i)=>{
          const a=i*Math.PI/46
          const r=radio*(.70+.30*f)+azar(i)*9
          const y=-24+f*(31+azar(i*5)*22+11*Math.sin(a*4)**2)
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

// Relieve próximo en coordenadas de la pista. Los extremos de sectores
// contiguos comparten la misma muestra, incluso en el cambio de detalle.
export function orillas(inicio,metal,luz,ligero,relieve) {
  const {paisaje,estilo,neon,clima}=pista
  const roca=paisaje==='Acantilado', bosque=paisaje==='Bosque', alpes=paisaje==='Alpes'
  const nieve=clima==='Nieve' || alpes
  const semilla=estilo%977
  const azar=i=>.5+.5*Math.sin(i*37.31+semilla)
  const ladoMar=estilo%2?1:-1
  const frio=[0x132940,0x354966,0x536e87,0xacc7d6,0xf3ffff]
  const caliza=[0x412742,0x8c4642,0xce7350,0xffbb78,0xf5c58b]
  const bosqueVerde=[0x0d2931,0x164849,0x23634e,0x417e60,0x699661]
  for(const l of [-1,1]) {
    if(alpes || bosque || (roca && l!==ladoMar)) {
      const paleta=roca ? caliza : nieve ? frio : bosqueVerde
      const filas=[]
      for(let s=inicio;s<=inicio+120;s+=6) {
        const valle=.5+.5*Math.sin(s*.023+semilla+l*2)
        const fondo=azar(s+l)
        const alto=bosque ? 3+valle*6 : (alpes?38:17)*(.32+.68*valle)+fondo*6
        const base=pista.ancho+2.5+fondo*2+valle*3
        const perfil=[[pista.ancho+1.4,-24],[base,-2],[base+1,alto*.23],[base+4,alto*.43],
          [base+5+azar(s)*6,alto*.47],[base+10,alto*.84],[base+15,alto],[base+32,alto*.22]]
        filas.push(perfil.map(([x,y],j)=>{
          const tono=paleta[[0,0,1,2,1,3,4,0][j]]
          return [...punto(l*x,y,s),new T.Color(tono).multiplyScalar(.56+.6*azar(s+j))]
        }))
        if(bosque && s<inicio+120) {
          const h=5+azar(s+3*l)*12, x=l*(base+1.6)
          // Copa irregular escalonada y contraluz en los extremos de las ramas.
          metal.tubo([punto(x,-3,s),punto(x,h*.84,s)],.19,0x382632,5)
          const niveles=ligero?5:8
          for(let j=0;j<niveles;j++) {
            const t=j/niveles
            const r=(2.65-t*2)*(.89+.22*azar(j+s))
            const filas=[0,.16,1].map((u,k)=>Array.from({length:ligero?10:16},(_,i)=>{
              const a=i*Math.PI/(ligero?5:8)+j*1.63
              const d=r*(i%2?.62:1)*(1-.96*u)
              const alto=h*(.18+t*.66+u*.16)+(i%2?.38:0)+azar(i+s)*.39
              const tono=nieve?[0x132d43,0x72a1b9,0xedfcff]:[0x061e26,0x164537,0x77ae77]
              return [...punto(x+d*Math.cos(a),alto,s+d*Math.sin(a)),new T.Color(tono[k])]
            }))
            metal.anillos(filas)
          }
        }
      }
      relieve.anillos(filas,false)
    }
    for(let s=inicio+12;s<inicio+120;s+=40) {
      const h=12+azar(s+l)*18
      if(paisaje==='Velas' || (roca && l===ladoMar && s%120===52)) {
        // Palmeras inclinadas en terrazas al borde del viaducto.
        const pie=l*(pista.ancho+3.1)
        const copa=5+azar(s+l)*5.5
        const eje=pie+l*1.6
        metal.perfil([[...punto(pie,-18,s),.55],[...punto(pie,0,s),.29],
          [...punto(eje,copa,s+1),.16]],0x68423a,7)
        for(let j=0;j<(ligero?10:16);j++) {
          const a=j*2.4, r=2.7+azar(j+s)*2
          const hojas=[]
          for(let i=0;i<=7;i++) {
            const t=i/7, d=t*r
            hojas.push([-1,0,1].map(k=>{
              const w=Math.sin(t*Math.PI)*.52*k*(i%2?1:.66)
              const x=eje+Math.cos(a)*d-Math.sin(a)*w
              const y=copa+(j%3)*t+Math.sin(t*3)*1.58-t*t*1.94-Math.abs(w)*.65
              return [...punto(x,y,s+1+Math.sin(a)*d+Math.cos(a)*w),new T.Color(k?0x123a37:0x79a35e)]
            }))
          }
          metal.anillos(hojas,false)
        }
        // Velas tensadas entre mástiles curvos, con costura luminosa.
        const filas=[]
        for(let i=0;i<=10;i++) {
          const t=i/10
          filas.push([0,.5,1].map(u=>[...punto(l*(24+5*t+6*Math.sin(u*Math.PI)*(1-t)),
            -12+(h+12)*t,s+(u-.5)*25*(1-t*t)+t*8),new T.Color(u===.5?0xffffff:0x7ca9c8)]))
        }
        metal.anillos(filas,false)
        luz.tubo(filas.map(f=>f[0].slice(0,3)),.12,neon,4)
        for(const i of [3,4,8]) luz.tubo(filas[i].map(p=>p.slice(0,3)),.17,neon,5)
      } else if(paisaje==='Puerto') {
        // Grúas de carga con pluma en voladizo, cables y luces de gálibo.
        const p=(x,y,d)=>punto(x*l,y,s+d)
        const cima=p(20,h,0)
        metal.tubo([p(14,-15,-6),cima,p(27,-15,6)],.84,0xe06b32,6)
        metal.tubo([p(27,h*.48,-12),p(12,h*.61,17)],.65,0xee8d38,6)
        for(const d of [-12,8,17]) metal.tubo([cima,p(d<0?27:12,h*.59,d)],.1,0x284362,4)
        luz.tubo([p(26,h*.48,-12),p(11,h*.61,17)],.14,neon,4)
        luz.tubo([cima,p(20,h+1,0)],.27,0xff4242,5)
      } else if(paisaje==='Metrópolis') {
        // Fachadas escalonadas con coronación oblicua.
        const torre=(y,r)=>[...punto(l*(18+y*.09),y,s),r,6]
        metal.perfil([torre(-22,5),torre(h*.8,5),torre(h,2)],0x203857,8,.52)
        for(let j=0;j<7;j++) luz.tubo([punto(l*(12.8+j*.27),j*3,s-4),
          punto(l*(12.8+j*.27),j*3,s+4)],.11,j%3?0x4279a2:neon,4)
      }
    }
  }
}
