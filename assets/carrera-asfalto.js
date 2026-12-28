import { guardar, leer } from './marcas-asfalto.js'
import { taller, modos, posicion, comparar, nombres, continuo } from './liga-asfalto.js'
import { pista, META, ficha } from './circuitos-asfalto.js'

const precio=i=>i<3?0:300+i*90
const puntos=[20,15,12,10,8,6,4,2,1]
const contratos=[
  ['Vector · Termina sin daños',m=>!m.danos],
  ['Relámpago · Un derribo',m=>m.bajas>0],
  ['Horizonte · Dos pases al límite',m=>m.riesgos>=2]
]
const clave='licencia15'
export function fichaPiloto() {
  const local=leer(clave)
  if(Array.isArray(local?.propias) && Array.isArray(local?.tabla)) return local
  return {saldo:750,propias:[0,1,2],ajustes:{},tabla:[],contrato:0}
}
export const piloto=fichaPiloto()
export const ajuste=id=>piloto.ajustes[id]??={}
export const registrar=()=>guardar(clave,piloto)

export function liquidar(e,yo) {
  const m=e.motos[yo]
  const puesto=e.puesto??posicion(e,m)
  const km=(e.distancia||0)+Math.min(META,m.s)
  const meta=m.s>=META || e.final==='Victoria'
  const exito=meta && !['Objetivo pendiente','Detenido','Eliminado'].includes(e.final)
  const bono=exito && contratos[piloto.contrato][1](m) ? 160 : 0
  const dinero=Math.floor(km/35)+40*m.bajas+10*m.riesgos+bono+(exito?200-12*puesto:0)
  const detalle=[]
  if(e.modo==='copa') {
    e.puntos??=Array(9).fill(0)
    const orden=e.motos.map((m,i)=>({i,m})).sort((a,b)=>comparar(a.m,b.m))
    orden.forEach(({i},k)=>e.puntos[i]+=puntos[k])
    const lider=e.puntos.indexOf(Math.max(...e.puntos))
    detalle.push('Etapa '+e.etapa+'/3 · '+e.puntos[0]+' puntos · Líder '+(lider?nombres[lider-1]:'Tú'))
    if(e.etapa===3) detalle.push('Copa · '+(1+e.puntos.filter(v=>v>e.puntos[0]).length)+'.º')
  }
  if(e.modo!=='duelo' && e.modo!=='reloj') {
    const kit=ajuste(m.modelo)
    kit.desgaste=Math.min(5,(kit.desgaste||0)+Math.floor(m.danos/60))
  }
  piloto.saldo+=dinero
  if(bono) piloto.contrato=(piloto.contrato+1)%contratos.length
  detalle.push('+'+dinero+' CR'+(bono?' · Contrato cumplido':''))
  const fila={pista:pista.f.nombre,modo:e.modo,moto:taller[m.modelo][0],
    puesto,metros:Math.round(km),tiempo:m.pasos[2]??e.tiempo,bajas:m.bajas,semilla:pista.f.semilla}
  piloto.tabla.unshift(fila)
  piloto.tabla.length=Math.min(150,piloto.tabla.length)
  if(!registrar()) detalle.push('Sin almacenamiento local')
  return detalle.join(' · ')
}

// Ranking de las últimas 150 partidas. Un modo de distancia ordena por metros.
function clasificacion(modo) {
  return piloto.tabla.filter(f=>f.modo===modo && f.semilla===pista.f.semilla).sort((a,b)=>
    continuo(modo)?b.metros-a.metros:modo==='arena'?b.bajas-a.bajas||a.tiempo-b.tiempo:
    a.puesto-b.puesto||a.tiempo-b.tiempo).slice(0,8)
}
export function tallerUI($,cambio) {
  const dialogo=$('#taller')
  let id
  function dibujar() {
    const kit=ajuste(id)
    const propia=piloto.propias.includes(id)
    const [nombre,tipo,v,a,g,b]=taller[id]
    $('#taller header strong').textContent=nombre+' · '+piloto.saldo+' CR'
    const panel=$('#compras')
    panel.replaceChildren()
    const texto=document.createElement('p')
    texto.textContent=tipo+' · '+Math.round((v+(kit.motor||0)-(kit.desgaste||0))*3.6)+' km/h · '+a+' m/s² · Giro '+Math.round(g*100)+' · Protección '+Math.round(100/b)
    panel.append(texto)
    function accion(etiqueta,coste,fn) {
      const btn=document.createElement('button')
      btn.textContent=etiqueta+(coste?' · '+coste+' CR':'')
      btn.disabled=coste>piloto.saldo
      btn.onclick=()=>{
        piloto.saldo-=coste
        fn()
        registrar()
        cambio(id)
        dibujar()
      }
      panel.append(btn)
    }
    if(!propia) accion('Adquirir',precio(id),()=>piloto.propias.push(id))
    else {
      for(const [k,n] of Object.entries({motor:'Motor',frenos:'Frenos',goma:'Neumáticos',blindaje:'Blindaje'})) {
        const nivel=kit[k]||0
        if(nivel<3) accion(n+' '+nivel+'/3',110*(nivel+1),()=>kit[k]=nivel+1)
      }
      if(kit.desgaste) accion('Reparar · −'+kit.desgaste+' m/s',kit.desgaste*30,()=>kit.desgaste=0)
      accion('Cambiar pintura',0,()=>kit.pintura=([0,0x29ffe5,0xff2359,0xc0ff38,0xffffff,0x6373ff][kit.tono=((kit.tono||0)+1)%6]))
      for(const [k,n] of Object.entries({casco:'Casco y traje',llanta:'Llantas',escape:'Escape'})) {
        accion(n+' · '+(kit[k]?'Personalizado':'Serie'),0,()=>kit[k]=!kit[k])
      }
      if(id>=3) accion('Vender · +'+precio(id)/2+' CR',0,()=>{
        piloto.saldo+=precio(id)/2
        piloto.propias=piloto.propias.filter(v=>v!==id)
      })
    }
    $('#contrato').textContent=contratos[piloto.contrato][0]+' · +160 CR'
  }
  $('#listoTaller').onclick=()=>dialogo.close()
  return i=>{id=i;dibujar();dialogo.showModal()}
}

export function programa($,elegir) {
  const panel=$('#programa')
  let actual=Object.hasOwn(modos,leer('modalidad'))?leer('modalidad'):'carrera'
  if(actual==='duelo') actual='carrera'
  function rotular() {
    $('#solo').textContent=modos[actual][0]+' ➜'
    $('#tipos').replaceChildren()
    for(const [k,[nombre,desc]] of Object.entries(modos)) {
      if(k==='duelo') continue
      const btn=document.createElement('button')
      btn.dataset.tipo=k
      btn.setAttribute('aria-pressed',String(k===actual))
      const titulo=document.createElement('strong')
      titulo.textContent=nombre
      btn.append(titulo,desc)
      btn.onclick=()=>{
        actual=k
        guardar('modalidad',k)
        rotular()
        elegir()
        panel.close()
      }
      $('#tipos').append(btn)
    }
    $('#historial').replaceChildren()
    for(const f of clasificacion(actual)) {
      const fila=document.createElement('li')
      fila.textContent=f.pista+' · '+f.moto+' · '+f.puesto+'.º · '+f.metros+' m · '+f.tiempo.toFixed(2)+' s · '+f.bajas+' KO'
      $('#historial').append(fila)
    }
    $('#tituloTabla').textContent='Resultados locales · '+pista.f.nombre+' · '+modos[actual][0]
  }
  rotular()
  $('#categorias').onclick=()=>{rotular();panel.showModal()}
  $('#cerrarPrograma').onclick=()=>panel.close()
  return ()=>actual
}

// La lista europea se obtiene sólo al solicitar recorridos encadenados.
let sedes
export async function siguiente(f,lado=1) {
  if(!sedes) {
    const respuesta=await fetch(new URL('./circuitos/ue.json',import.meta.url))
    if(!respuesta.ok) throw Error('Sin catálogo')
    sedes=(await respuesta.json()).map(fila=>ficha(fila))
  }
  return sedes[(sedes.findIndex(v=>v.codigo===f.codigo && f.zona==='UE')+sedes.length+lado)%sedes.length]
}
