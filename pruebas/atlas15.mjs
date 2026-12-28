import assert from 'node:assert/strict'
import { evento,avanzar,META,GAS,IZQ,DER,GOLPE_I,GOLPE_D,interpolar } from '../assets/motor-asfalto.js'
import { modos,taller,circulacion,comparar } from '../assets/liga-asfalto.js'
import { pista,seleccionar,ficha } from '../assets/circuitos-asfalto.js'
import { readFileSync } from 'node:fs'

const es=pista.f
const fichaUE=JSON.parse(readFileSync(new URL('../assets/circuitos/ue.json',import.meta.url)))
const mando=m=>GAS|(m.esperando || m.x<-.8?DER:m.x>.8?IZQ:0)
function correr(e) {
  for(let i=0;i<60*230 && e.ganador<0;i++) {
    avanzar(e,e.motos.map(m=>mando(m)|(i%80<40?GOLPE_I:GOLPE_D)))
  }
  assert.ok(e.ganador>=0,e.modo+' sin resolver en '+pista.f.codigo)
  for(const m of e.motos) {
    for(const k of ['x','s','z','v','giro','estabilidad']) assert.ok(Number.isFinite(m[k]),k)
    assert.ok(m.estabilidad>=0 && m.estabilidad<=100)
  }
  return e
}
for(const modo of Object.keys(modos)) {
  const e=evento(modo,modo==='duelo'?[0,1,2,3]:[0])
  const copia=structuredClone(e)
  correr(e)
  assert.deepEqual(e,correr(copia))
  if(modo==='carrera' || modo==='copa') {
    assert.equal(e.motos[e.ganador],[...e.motos].sort(comparar)[0])
    assert.equal(e.motos.length,9)
  }
  console.log(modo,e.tiempo.toFixed(2),e.final||'meta')
}
for(const [i] of taller.entries()) {
  const e=correr(evento('reloj',[i]))
  assert.ok(e.motos[0].s>=META)
}
for(const fila of fichaUE) {
  seleccionar(ficha(fila))
  const e=evento('carrera',[1])
  e.variante=412
  correr(e)
}
seleccionar(es)
const red=evento('duelo',[0,0,0,0])
red.tiempo=1
const previo=structuredClone(red)
avanzar(red,[GAS|GOLPE_D,GAS|GOLPE_I,GAS,GAS])
assert.equal(red.motos[0].estabilidad,75)
assert.equal(red.motos[1].estabilidad,75)
assert.equal(interpolar(previo,red,.5).motos[0].s,red.motos[0].s/2)
const duelo=evento('duelo',[0,0])
duelo.tiempo=1
for(const m of duelo.motos) Object.assign(m,{pasos:[1,2],s:META-.1,v:60})
avanzar(duelo,[GAS,GAS])
assert.equal(duelo.empate,true)
const policia=evento('fuga',[0])
policia.tiempo=20
Object.assign(policia.motos[0],{s:META*.91,v:0})
for(let i=0;i<1200;i++) avanzar(policia,[0])
assert.equal(policia.nivel,5)
assert.equal(policia.final,'Detenido')
const demo=evento('arena',[0])
demo.tiempo=1
demo.motos[0].bajas=3
avanzar(demo,[GAS])
assert.equal(demo.final,'Victoria')
const obstaculo=evento('trafico',[0])
const coche=circulacion(obstaculo,110)[0]
for(const z of [0,4]) {
  const e=structuredClone(obstaculo)
  e.tiempo=0
  const m=e.motos[0]
  Object.assign(m,{x:coche.x,s:coche.s,v:70,z,vuelo:z>0})
  avanzar(e,[GAS])
  assert.equal(!!m.danos,z===0)
  const dano=m.danos
  avanzar(e,[GAS])
  assert.equal(m.danos,dano)
}
console.log('10 modos, 10 motos, 27 carreras UE, contactos, salto, captura y empate correctos.')
