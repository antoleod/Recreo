# Asfalto Salvaje

Prototipo estático para Recreo. Circuitos de 2 a 6 km con saltos, atajos y turbo (Mayús), [guía de Atlas](README-atlas.md), parrilla de nueve motos en solitario y de dos a cuatro pilotos por WebRTC. El navegador recuerda el destino, el modo de gas y los récords locales. No hay cuentas ni servidor de juego. El sonido es opcional.

## Atlas 15

Consulta la [hoja de ruta y pruebas](ROADMAP-asfalto.md). Ejecuta desde la raíz con Node 22.12 o posterior `node pruebas/direccion-asfalto.mjs` y `node pruebas/atlas15.mjs`. Node solo se usa para pruebas.

- **Modos y marcas** ofrece nueve pruebas individuales y la configuración del duelo WiFi. La clasificación es local por modo y destino, sobre las últimas 150 partidas. Elige el modo, vuelve a abrir el panel y despliega «Resultados locales». La contrarreloj muestra el fantasma tras registrar una mejor vuelta en esta versión.
- **Carrera** enfrenta a ocho pilotos. **Copa Atlas** acumula puntos en tres etapas. **Eliminación** suprime al último cada 12 s. **Demolición** exige tres derribos. **Fugitivo** sube de nivel con la distancia. Recupera velocidad para evitar cinco segundos de captura cerca de la policía.
- **Supervivencia** y **Tráfico infinito** enlazan destinos hasta la primera caída, con más densidad en el segundo. En **Ruta libre**, circula por la mitad izquierda o derecha al pasar la meta para cambiar de destino. Desde la pausa puedes viajar al circuito que quieras y terminar la sesión para registrar distancia. El recorrido enlaza circuitos, sin terreno explorable fuera de la carretera.
- **Garaje** permite probar diez siluetas en el visor. Se empieza con tres motos y 750 CR. El botón bajo el nombre abre el taller. Se puede comprar, vender las motos adquiridas, reparar, modificar acabados y mejorar motor, frenos, neumáticos y blindaje. Las mejoras y el desgaste se aplican en individual salvo contrarreloj. El contrato activo aparece en el taller.
- **Controles y cámara** ofrece vista de casco (C), retrovisor opcional, gas y gestos. Mantén A fondo entre 43 y 151 km/h para levantar la rueda. Frena por encima de 86 km/h para un invertido o gira a la vez para derrapar. En el aire inclina la moto y vuelve a centrarla antes de aterrizar. Mantener una maniobra, pasar cerca de otro vehículo y enlazar acciones aumenta el pulso.
- Con el giro móvil activo, la opción **Impulso al levantar** usa la aceleración lineal si el dispositivo la proporciona. Un movimiento vertical breve aplica A fondo. La cámara frontal experimental activa también el retrovisor al alcanzar el extremo lateral. En mando estándar usa stick izquierdo, gatillos, LB/RB para los golpes y A para turbo.
- Abre `?medir#asfalto` para ver las llamadas de dibujo, los triángulos y la cadencia. El retrovisor renderiza una segunda vista, así que está desactivado por defecto. El sonido espacial y la vibración dependen del navegador.

## Probar en local

Desde la raíz del repositorio, con Python 3 instalado, ejecuta

```sh
python3 -m http.server 8080 --bind 0.0.0.0
```

Abre http://localhost:8080/#asfalto o entra en Recreo y elige **Carreras y acción → Asfalto Salvaje**. Usa un navegador con WebGL 2 y aceleración gráfica. El protocolo file:// no sirve para los módulos ES.

Pulsa **Carrera** o elige otra prueba en **Modos y marcas** y toca su nombre en el menú. El gas es automático de inicio. Mantén **A fondo**, W o ↑ para acelerar más. En **Controles y cámara**, pulsa **Gas automático** para pasar a **Gas manual**. En ese modo debes mantener Gas, W o ↑ para acelerar. Usa P o el reloj para pausar y reiniciar en solitario. Frena con S o ↓ y gira con A/D o ←/→. Q golpea a la izquierda y E a la derecha. En el móvil pulsa **Activar giro** antes de la carrera o permite el sensor al iniciar una partida individual. Las flechas siguen disponibles. Sujeta el móvil recto, permite el acceso al sensor y gira como un volante. Pulsa **Giro activo** para apagarlo. La barra sobre **Centrar** muestra el giro detectado. Pulsa ese botón con el móvil recto para recalibrar. El sensor requiere HTTPS y nunca se envían lecturas del teléfono al otro jugador. Si sales al arcén pierdes velocidad. Al rozar una barrera se cancela el turbo y empieza la cuenta atrás de 20 segundos. Apartarse antes evita el choque. Tras el accidente reapareces en el centro a los 2 segundos. Gana quien cruza primero la meta. **Revancha** repite la carrera.

## De dos a cuatro dispositivos en la misma WiFi

1. Conecta los dispositivos a una red de confianza con Internet. Abre https://antoleod.github.io/Recreo/#asfalto en todos. Para una prueba local usa http://IP_DEL_EQUIPO:8080/#asfalto sustituyendo IP_DEL_EQUIPO por la IP privada del equipo que ejecuta Python. En el móvil, localhost apunta al móvil. Si el navegador restringe WebRTC sobre HTTP, usa la URL HTTPS publicada.
2. En el primero entra en **Modos y marcas**, elige 2, 3 o 4 participantes, pulsa **Listo** y después **Crear sala**. Comparte las cuatro cifras solo con los participantes. El código identifica una sala y no es una contraseña.
3. En cada invitado introduce las cifras en **Código** y pulsa **Unirme**. La cuenta atrás arranca al completarse la sala. Todos descargan la configuración de circuito del anfitrión. Mantén ambas pestañas visibles y las pantallas encendidas.
4. En resultados todos deben pulsar **Revancha**. Si uno sale se cierra la sala.

## Comprobar la partida

1. Frena y suelta el freno con el invitado. La moto invitada debe avanzar también en la pantalla del anfitrión. Comprueba después el movimiento de la anfitriona desde el otro dispositivo.
2. Al salir mantén E en el anfitrión o Q en el invitado. Con ambas motos Marea 09, cuatro golpes de 25 agotan la estabilidad. La moto se levanta dos segundos después con 100 puntos. Golpear hacia fuera debe fallar. El alcance es de 2,85 m y el sector de 100° se centra en el lateral.
3. Deja ganar a una moto. Contrasta los puestos y el tiempo de carrera, pide revancha en todos y comprueba la nueva salida. Cierra la pestaña anfitriona para comprobar el aviso de desconexión.

## Si falla la conexión

- **Código inválido o sala inexistente.** Usa cuatro cifras entre 1000 y 9999. Verifica que el anfitrión sigue en espera. Si la sala está ocupada o el anfitrión salió, crea una nueva.
- **No aparece el código.** Comprueba Internet y que la red permite HTTPS y WebSocket seguro hacia el servicio público de PeerJS. No hay que instalar un backend. Compartir WiFi sin Internet no basta para la señalización.
- **Tiempo agotado.** Evita redes de invitados con aislamiento entre clientes. Comprueba que el cortafuegos permite el navegador y WebRTC en la red privada. Para la prueba local permite también TCP 8080 solo en esa red. No desactives el cortafuegos ni abras puertos del router a Internet.
- **NAT restrictivo, VPN o red administrada.** Prueba otra red de confianza que permita WebRTC. Este prototipo usa la configuración ICE predeterminada de PeerJS y no opera un relé TURN propio. No se garantiza conexión en todas las redes.
- **Anfitrión desconectado.** Si se cierra o suspende la pestaña se pierde la partida. Vuelve al menú y crea otra sala.

## Integración y publicación

La única rama inspeccionada fue gh-pages. Contiene la compilación, sin fuentes de la aplicación original. El adaptador prep-asfalto.js añade una tarjeta a la primera categoría del menú normal y al filtro de acción. Los filtros de edad y personas del catálogo original no registran este juego. Si cambia el DOM del menú hay que revisar el adaptador. La ruta directa es #asfalto.

El anfitrión simula a 60 pasos por segundo y comparte el estado unas 20 veces por segundo. El invitado envía el identificador de modelo y una máscara de botones identificada por ronda, incluida la petición de revancha, e interpola las dos últimas muestras. Una conexión lenta puede producir saltos. El modo solo usa el mismo motor.

Three.js 0.172.0 y PeerJS 1.5.5 se incluyen como módulos ES locales compilados con esbuild. Las licencias están en assets/licencias-asfalto.txt. No hace falta npm para jugar.

Desde la raíz, en la rama gh-pages, revisa y publica con

```sh
git status --short
git add index.html sw.js README-asfalto.md README-rediseno.md README-atlas.md assets/circuitos assets/*-asfalto.*
git diff --cached --stat
git commit -m "Integra Asfalto Salvaje con Three.js y salas PeerJS para cuatro"
git push origin gh-pages
```

Con Pages configurado sobre la raíz de gh-pages, tras el despliegue la URL será https://antoleod.github.io/Recreo/#asfalto. Comprueba el despliegue en GitHub Actions y recarga el sitio para actualizar la caché. Si otro proyecto regenera esta rama, incorpora allí el adaptador y los archivos para no perderlos.

## Atlas 06 · Garaje y controles

- En **Garaje** cambia con ‹ y ›. El modelo se guarda al elegirlo. Los tres comparten las mismas físicas y alcance. Cada participante comunica su identificador de modelo al otro.
- **Controles y cámara** reúne el gas y la pantalla limpia. Durante la carrera pulsa − para ocultar los mandos y + para restaurarlos. Arrastra horizontalmente para girar, abajo para frenar y arriba para turbo (gas en manual). Toca brevemente cada mitad para golpear.
- Con el dispositivo fijo y luz frontal, pulsa **Activar cámara frontal**, concede permiso, centra los ojos y la nariz en el marco y pulsa **Calibrar cámara**. Comprueba las dos direcciones y pulsa **Listo**. Desplaza la cabeza lateralmente sin girar el dispositivo. Para sujetarlo como volante usa **Activar giro** con la cámara apagada.
- La cámara experimental requiere HTTPS o localhost. Busca un patrón de contraste en la zona central. Con poca luz, cambios de postura o rotación de pantalla puede perderlo. Si falla, pulsa **Cámara · apagar** y usa las flechas. No se guarda ni transmite audio o vídeo. La cámara se apaga al ocultar la página, volver al menú o terminar la carrera.
- El navegador guarda una carrera individual durante la marcha cada cuatro segundos de simulación, al pausar y al salir. Vuelve al mismo circuito, pulsa el nombre de la prueba guardada, elige **Continuar** y quita la pausa. Iniciar una nueva carrera individual reemplaza la copia. Borrar los datos del sitio elimina la copia, los ajustes y los récords. No hay sincronización entre dispositivos ni recuperación de salas.

## Atlas 07 · Dirección manual

El gas automático acelera, pero tienes que trazar cada curva desde la salida. Si te vas al exterior, gira en el sentido de la flecha de corrección. La moto ya no se separa sola del muro. Tras 20 segundos de roce continuo en movimiento y 2 segundos de caída, reapareces en el centro en reposo. Gira o pulsa A fondo para reanudar. En modo manual mantén Gas. Recargad ambos dispositivos antes de abrir una sala.

Para comprobar el control, la recuperación y el recorrido con Node 22.12 o posterior, ejecuta `node pruebas/direccion-asfalto.mjs` desde la raíz.
