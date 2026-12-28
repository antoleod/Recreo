// Cada récord local guarda los dos parciales de esa misma carrera.
export function leer(clave) {
  try { return JSON.parse(localStorage.getItem('asfalto4:'+clave)) }
  catch { return null }
}
export function guardar(clave,valor) {
  try {
    localStorage.setItem('asfalto4:'+clave,JSON.stringify(valor))
    return true
  } catch { return false }
}

const tiempo=t=>t.toFixed(2).replace('.',',')+' s'
const diferencia=t=>(t>=0?'+':'−')+tiempo(Math.abs(t))

export function crono(pista) {
  const clave='marca:'+pista.f.semilla
  const mejor=leer(clave)
  let aviso='', hasta=0, registrados=0
  return {
    referencia:mejor ? 'Récord '+tiempo(mejor[2]) : 'Sin marca',
    parcial(m,t) {
      if(m.pasos.length>registrados) {
        const i=m.pasos.length-1
        aviso='S'+(i+1)+' · '+(mejor ? diferencia(m.pasos[i]-mejor[i]) : tiempo(m.pasos[i]))
        registrados=i+1
        hasta=t+3
      }
      return t<hasta ? aviso : tiempo(Math.max(0,t))
    },
    terminar(m) {
      const t=m.pasos[2]
      if(mejor && t>=mejor[2]) return 'Récord '+tiempo(mejor[2])+' · '+diferencia(t-mejor[2])
      if(!guardar(clave,m.pasos)) return 'No se pudo guardar la marca'
      return mejor ? 'Nuevo récord · '+diferencia(t-mejor[2]) : 'Primera marca guardada'
    }
  }
}
