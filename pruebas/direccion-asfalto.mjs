// Desde la raíz, con Node 22.12 o posterior: node pruebas/direccion-asfalto.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { seleccionar, ficha } from '../assets/circuitos-asfalto.js'
import { salida, avanzar, GAS, IZQ, DER, LIMITE_MURO } from '../assets/motor-asfalto.js'

const datos = nombre => JSON.parse(readFileSync(new URL('../assets/circuitos/'+nombre+'.json',import.meta.url)))
const destinos = datos('ue').map(f => ficha(f))
const indice = datos('us')
for (const letra of 'abcdefghijklmnopqrstuvwxyz') {
  const filas = datos('us-'+letra)
  if (filas.length) destinos.push(ficha(filas[Math.floor(filas.length/2)],indice))
}

for (const destino of destinos) {
  seleccionar(destino)
  const estado = salida(1)
  const [m] = estado.motos
  const paso = (mando=0) => avanzar(estado,[GAS|mando])
  for (let i=0;i<1800 && !m.muro;i++) paso()
  assert.ok(m.muro, destino.nombre+' sin contacto')
  const copia = structuredClone(estado)

  // Un giro hacia el interior permite salvar el choque.
  const corregir = m.muro>0 ? IZQ : DER
  for (let i=0;i<15;i++) avanzar(copia,[GAS|corregir])
  assert.equal(copia.motos[0].contacto,0, destino.nombre)
  assert.equal(copia.motos[0].muro,0, destino.nombre)

  for (let i=1;i<LIMITE_MURO-1;i++) paso()
  assert.equal(m.contacto,LIMITE_MURO-1,destino.nombre)
  assert.ok(m.v<=9)
  paso()
  assert.ok(m.accidente)
  for (let i=0;i<120;i++) paso()
  assert.ok(m.esperando)
  const s=m.s
  for (let i=0;i<600;i++) paso()
  assert.equal(m.s,s)
  paso(DER)
  assert.ok(m.s>s)

  // Prueba independiente con pulsaciones cada 200 ms, sin conocer el trazado.
  const prueba=salida(1)
  for(let i=0;i<800 && prueba.ganador<0;i++) {
    const x=prueba.motos[0].x
    const tecla=x>1 ? IZQ : x< -1 ? DER : 0
    for(let j=0;j<12;j++) avanzar(prueba,[GAS|tecla])
  }
  assert.equal(prueba.ganador,0,destino.nombre)
}
console.log(destinos.length+' circuitos superados')
