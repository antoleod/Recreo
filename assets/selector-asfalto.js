import { normalizar, ficha, perfil, distancia, pista } from './circuitos-asfalto.js'

async function leer(archivo) {
  const respuesta=await fetch(new URL('./circuitos/'+archivo+'.json',import.meta.url))
  if (!respuesta.ok) throw Error('Catálogo no disponible')
  return respuesta.json()
}

export function selector(raiz,elegir) {
  const dialogo=document.createElement('dialog')
  dialogo.id='atlas'
  dialogo.innerHTML=`<header><strong>Elegir circuito</strong><button aria-label="Cerrar">×</button></header>
    <div class="regiones"><button value="ue">Unión Europea</button><button value="us">EE. UU.</button></div>
    <input id="buscar" type="search" aria-label="Buscar circuito" autocomplete="off">
    <output role="status"></output><div class="lugares"></div>
    <footer>Ámbar · salta recto &nbsp; / &nbsp; Verde · esquiva las balizas rojas</footer><a style="color:#a7d6ef;font-size:11px" href="./assets/licencias-asfalto.txt" target="_blank" rel="noopener">Datos · Countries States Cities Database (ODbL) y fuentes de EE. UU.</a>`
  raiz.append(dialogo)
  const buscar=dialogo.querySelector('input')
  const mensaje=dialogo.querySelector('output')
  const lista=dialogo.querySelector('.lugares')
  const regiones=dialogo.querySelectorAll('.regiones button')
  let region='ue', catalogo, paises, bloque, inicial, peticion=0, espera
  function listar(filas,indice) {
    lista.replaceChildren()
    const limite=60
    let inicio=0
    function pagina() {
      const fragmento=document.createDocumentFragment()
      for (const fila of filas.slice(inicio,inicio+limite)) {
        const f=ficha(fila,indice)
        const p=perfil(f)
        const boton=document.createElement('button')
        const nombre=document.createElement('b')
        const info=document.createElement('span')
        nombre.textContent=f.nombre
        if(indice) {
          const id=fila[2]
          nombre.textContent+=', '+f.codigo+' · '+(id<0?'GEOID '+(-id):indice.condados[id])
        }
        info.textContent=[distancia(p.meta),indice?p.terreno:p.nombre,p.hora,p.clima].join(' · ')
        boton.append(nombre,info)
        boton.onclick=()=>{dialogo.close();elegir(f)}
        fragmento.append(boton)
      }
      inicio+=limite
      if (inicio<filas.length) {
        const mas=document.createElement('button')
        mas.textContent='Mostrar más'
        mas.onclick=()=>{mas.remove();pagina()}
        fragmento.append(mas)
      }
      lista.append(fragmento)
    }
    pagina()
    lista.scrollTop=0
  }

  async function actualizar(id) {
    const q=normalizar(buscar.value)
    const usa=region==='us'
    try {
      if (!usa) {
        paises ??= await leer('ue')
        if(id!==peticion) return
        const filas=paises.filter(r=>normalizar(r[0]).includes(q))
        mensaje.textContent=filas.length+' de 27 países'
        listar(filas)
        return
      }
      catalogo ??= await leer('us')
      if(id!==peticion) return
      const letra=/^[a-z]/.test(q)?q[0]:'a'
      if(inicial!==letra) {
        const datos=await leer('us-'+letra)
        if(id!==peticion) return
        bloque=datos
        inicial=letra
      }
      const filas=bloque.filter(r=>normalizar(r[0]).startsWith(q))
      mensaje.textContent=filas.length+' coincidencias · '+catalogo.total.toLocaleString('es-ES')+' registros'
      listar(filas,catalogo)
    } catch {
      if(id===peticion) mensaje.textContent='No se pudo cargar la lista. Revisa la conexión y vuelve a elegir la región.'
    }
  }
  function pedir() {
    clearTimeout(espera)
    lista.replaceChildren()
    mensaje.textContent='Buscando…'
    const id=++peticion
    espera=setTimeout(()=>actualizar(id),110)
  }
  function cambiar(valor) {
    region=valor
    regiones.forEach(b=>b.setAttribute('aria-pressed',String(b.value===valor)))
    buscar.value=''
    buscar.placeholder=region==='us'?'Inicio del nombre · Miami, Denver…':'Busca un país · España, Austria…'
    pedir()
  }
  buscar.oninput=pedir
  regiones.forEach(b=>b.onclick=()=>cambiar(b.value))
  dialogo.querySelector('header button').onclick=()=>dialogo.close()
  dialogo.onclose=()=>{peticion++;lista.replaceChildren();bloque=inicial=null}
  raiz.querySelector('#elegir').onclick=()=>{
    cambiar(pista.f.zona==='US'?'us':'ue')
    dialogo.showModal()
  }
}
