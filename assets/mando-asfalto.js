import { GAS,FRENO,GOLPE_I,GOLPE_D,TURBO } from './motor-asfalto.js'

// API estándar de mando. La pequeña zona muerta evita anular el giroscopio
// cuando el stick descansa un poco fuera de su centro mecánico.
export function gamepad() {
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
  if(!pad) return {bits:0,giro:0}
  const abajo=i=>pad.buttons[i]?.pressed
  const eje=pad.axes[0]||0
  const giro=abajo(14)?-1:abajo(15)?1:Math.sign(eje)*Math.max(0,Math.abs(eje)-.12)/.88
  const bits=(abajo(7)?GAS:0)|(abajo(6)?FRENO:0)|(abajo(4)?GOLPE_I:0)|
    (abajo(5)?GOLPE_D:0)|(abajo(0)?TURBO:0)
  return {bits,giro}
}

export function paisajeSonoro(ctx) {
  function fuente(tipo) {
    const oscilador=ctx.createOscillator(), ganancia=ctx.createGain(), pan=ctx.createStereoPanner()
    oscilador.type=tipo
    ganancia.gain.value=0
    oscilador.connect(ganancia).connect(pan).connect(ctx.destination)
    oscilador.start()
    return {oscilador,ganancia,pan}
  }
  const vecino=fuente('triangle'), sirena=fuente('sine'), golpe=fuente('sawtooth')
  let tocado=false
  return (e,i)=>{
    const m=e?.motos[i], t=ctx.currentTime
    const cerca=e?.motos.filter(o=>o!==m && !o.fuera && Math.abs(o.s-m.s)<16)
      .sort((a,b)=>Math.abs(a.s-m.s)-Math.abs(b.s-m.s))[0]
    vecino.ganancia.gain.setTargetAtTime(cerca?.v ? .034/(1+Math.abs(cerca.s-m.s)*.3):0,t,.045)
    if(cerca) {
      vecino.pan.pan.value=Math.tanh((cerca.x-m.x)*.51)
      vecino.oscilador.frequency.value=55+cerca.v*2.7
    }
    sirena.ganancia.gain.setTargetAtTime(e?.modo==='fuga' ? .008:0,t,.06)
    sirena.oscilador.frequency.value=620+195*Math.sin(t*5)
    if(m?.impacto && !tocado) {
      golpe.oscilador.frequency.setValueAtTime(165,t)
      golpe.oscilador.frequency.exponentialRampToValueAtTime(29,t+.21)
      golpe.ganancia.gain.setValueAtTime(.052,t)
      golpe.ganancia.gain.exponentialRampToValueAtTime(.0001,t+.22)
    }
    tocado=!!m?.impacto
  }
}
