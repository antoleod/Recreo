// Correlación normalizada de un recorte central. No requiere detectar caras,
// descargar un modelo ni enviar imágenes. El eje X se refleja como un espejo.
const ancho=96, alto=72, radio=10
export function seguir(imagen, referencia) {
  let mejor=.55, giro=null
  for(let y=30;y<=42;y+=2) for(let x=22;x<=74;x++) {
    let suma=0, cuadrados=0, producto=0, n=0
    for(let j=-radio;j<=radio;j+=2) for(let i=-radio;i<=radio;i+=2) {
      const v=imagen[(y+j)*ancho+x+i]
      suma+=v
      cuadrados+=v*v
      producto+=v*referencia[n++]
    }
    const energia=cuadrados-suma*suma/n
    if(energia<n*36) continue
    const similitud=producto/Math.sqrt(energia)
    if(similitud>mejor) {
      mejor=similitud
      const d=48-x
      giro=Math.sign(d)*Math.min(1,Math.max(0,Math.abs(d)-2)/13)
    }
  }
  return giro
}

export function calibrar(imagen) {
  const ref=[]
  for(let y=26;y<=46;y+=2) for(let x=38;x<=58;x+=2) ref.push(imagen[y*ancho+x])
  const media=ref.reduce((s,v)=>s+v,0)/ref.length
  const norma=Math.sqrt(ref.reduce((s,v)=>s+(v-media)**2,0))
  return norma<8*Math.sqrt(ref.length) ? null : ref.map(v=>(v-media)/norma)
}

export function camaraLocal($) {
  const visor=$('#visor'), video=$('#espejo'), boton=$('#optica'), aviso=$('#lectura')
  const lienzo=document.createElement('canvas')
  lienzo.width=ancho
  lienzo.height=alto
  const ctx=lienzo.getContext('2d',{willReadFrequently:true})
  const imagen=new Uint8Array(ancho*alto)
  let intento=0, flujo, ref, reloj, ultimo=0, giro=0, tiempo=-1
  function cerrar(mensaje='Cámara apagada') {
    intento++
    clearInterval(reloj)
    flujo?.getTracks().forEach(t=>t.stop())
    flujo=video.srcObject=ref=null
    tiempo=-1
    giro=ultimo=0
    $('#visor').hidden=$('#calibrar').hidden=$('#apagar').hidden=true
    $('#config').textContent='Controles y cámara'
    $('#mandos').insertBefore(visor,aviso)
    boton.textContent='Activar cámara frontal'
    boton.setAttribute('aria-pressed','false')
    aviso.textContent=mensaje
    $('#senal').value=0
  }
  function medir() {
    if(video.readyState<2 || video.currentTime===tiempo) {
      if(ref && performance.now()-ultimo>500) aviso.textContent='Sin señal · vuelve a centrarte'
      return
    }
    tiempo=video.currentTime
    const w=video.videoWidth,h=video.videoHeight,k=Math.min(w/ancho,h/alto)
    ctx.drawImage(video,(w-ancho*k)/2,(h-alto*k)/2,ancho*k,alto*k,0,0,ancho,alto)
    const pixeles=ctx.getImageData(0,0,ancho,alto).data
    for(let i=0;i<imagen.length;i++) imagen[i]=pixeles[i*4+1]
    if(!ref) return
    const valor=seguir(imagen,ref)
    giro=valor===null ? 0 : giro*.35+valor*.65
    ultimo=performance.now()
    $('#senal').value=giro
    aviso.textContent=valor===null ? 'Vuelve al centro o recalibra' :
      Math.abs(giro)<.08 ? 'Centrado' : giro<0 ? '← Izquierda' : 'Derecha →'
  }
  boton.onclick=async()=>{
    if(boton.getAttribute('aria-pressed')==='true') return cerrar()
    const id=++intento
    boton.textContent='Apagar cámara'
    boton.setAttribute('aria-pressed','true')
    aviso.textContent='Esperando permiso…'
    try {
      const stream=await navigator.mediaDevices.getUserMedia({
        video:{facingMode:'user',width:320,height:240,frameRate:{ideal:15}},audio:false
      })
      if(id!==intento) return stream.getTracks().forEach(t=>t.stop())
      flujo=video.srcObject=stream
      stream.getVideoTracks()[0].onended=()=>{if(id===intento) cerrar('Se perdió la cámara')}
      $('#visor').hidden=$('#calibrar').hidden=false
      await video.play()
      if(id!==intento) return
      aviso.textContent='Centra la cara en el recuadro y calibra'
      $('#calibrar').scrollIntoView({block:'nearest'})
      reloj=setInterval(medir,80)
    } catch {
      if(id===intento) cerrar('Sin cámara. Comprueba HTTPS y el permiso del navegador.')
    }
  }
  $('#calibrar').onclick=()=>{
    medir()
    giro=0
    ref=tiempo<0 ? null : calibrar(imagen)
    aviso.textContent=ref ? 'Prueba a moverte a ambos lados' : 'Falta contraste. Mejora la luz y repite.'
    $('#apagar').hidden=!ref
  }
  $('#apagar').onclick=()=>cerrar()
  document.addEventListener('visibilitychange',()=>{if(document.hidden) cerrar()})
  addEventListener('pagehide',()=>cerrar())
  return {
    cerrar,
    activa:()=>!!ref,
    leer:()=>performance.now()-ultimo<400 ? giro : 0
  }
}
