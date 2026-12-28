// Adaptador para el menú publicado. Recreo reconstruye .kinds al cambiar filtros.
const app = document.querySelector('#app')
function tarjeta() {
  const menu = app.querySelector('.menu')
  const accion = menu?.querySelector('.puerta')
  if (!accion || menu.querySelector('[data-asfalto]')) return
  const filtrado = !menu.querySelector('.found')?.hidden
  if (filtrado && (accion.getAttribute('aria-pressed') !== 'true' || menu.querySelector('.quien-abre.on'))) return
  const fila = menu.querySelector('.kinds .tiles')
  if (!fila) return
  const boton = document.createElement('button')
  boton.type = 'button'
  boton.className = 'tile'
  boton.dataset.asfalto = ''
  boton.style.background = 'linear-gradient(145deg,#245774,#081328)'
  boton.innerHTML = `<svg width="112" height="70" viewBox="0 0 112 70" aria-hidden="true">
    <g fill="#081328" stroke="#35e6f2" stroke-width="4">
      <circle cx="23" cy="48" r="16"/><circle cx="91" cy="48" r="16"/>
    </g>
    <path d="M22 48L52 41M92 48L76 18" stroke="#c6def2" stroke-width="5"/>
    <path d="M4 13L44 20Q60 5 78 13L101 26L81 24L56 52L39 49L45 31L15 22Z" fill="#ff752e"/>
    <path d="M41 49L65 32L54 50ZM67 9L75 2L83 12Z" fill="#eaf6ff"/>
    </svg>
    <span class="card-text"><strong>Asfalto Salvaje</strong>
    <span>Motos y golpes. Solo o en pareja por WiFi.</span></span>`
  boton.onclick = () => { location.hash = 'asfalto' }
  // Conservar los contadores traducidos al reconstruir el catálogo.
  const contador = accion.querySelector('.puerta-n')
  if (contador && !contador.dataset.asfaltoContado) {
    contador.dataset.asfaltoContado = '1'
    contador.textContent = contador.textContent.replace(/\d+/, n => Number(n) + 1)
  }
  const total = menu.querySelector('.found b')
  if (filtrado && total) total.textContent = total.textContent.replace(/\d+/, n => Number(n) + 1)
  fila.prepend(boton)
}
if (location.hash === '#asfalto') {
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = './assets/estilo-asfalto.css'
  document.head.append(css)
  // Esperar al arranque del menú antes de sustituir su contenido.
  addEventListener('DOMContentLoaded', async () => {
    try {
      const { iniciar } = await import('./juego-asfalto.js')
      iniciar(app)
    } catch (error) {
      console.error(error)
      app.innerHTML = '<p>Asfalto Salvaje necesita WebGL 2. Actualiza el navegador, activa la aceleración gráfica y recarga. <a href="./">Volver a Recreo</a></p>'
    }
  })
} else {
  const observar = new MutationObserver(tarjeta)
  observar.observe(app, { childList: true, subtree: true })
  tarjeta()
}
const enJuego = location.hash === '#asfalto'
addEventListener('hashchange', () => {
  if ((location.hash === '#asfalto') !== enJuego) location.reload()
})
