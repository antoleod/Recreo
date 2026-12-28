# Asfalto Salvaje · Atlas 08 a 15

La entrega es acumulativa. Una sola actualización del service worker evita mezclar clientes de física distinta. El orden permite probar cada sistema contra la contrarreloj original.

| Versión | Trabajo | Prueba de salida |
|---|---|---|
| 08 | Tráfico de doble sentido, cambios de carril, rebufo, roces, caída y recuperación | Un choque frontal penaliza una vez. Un salto puede evitarlo. |
| 09 | Parrilla de ocho rivales, personalidades, agresión, evasión y puestos | Sin teletransportes ni velocidades ajenas al motor. Probar golpes simultáneos. |
| 10 | Diez fichas de conducción, variantes de chasis y maniobras | Medir aceleración y respuesta, conservar la dirección manual. |
| 11 | Materiales de carretera, atmósfera, lluvia, nieve, cámara de casco, tráfico iluminado | Inspeccionar día, noche y precipitación en pantalla grande y móvil. Medir geometría. |
| 12 | Cinco niveles de persecución y evasión | Evitar bloqueos infranqueables. Verificar captura y fuga. |
| 13 | Taller, inventario, créditos, reparaciones, mejoras y contratos | Persistir al recargar, impedir compras sin saldo y premios duplicados. |
| 14 | Campeonato, eliminación, supervivencia, demolición, fantasma y rutas encadenadas | Probar finales, reinicios, guardado y progresión entre etapas. |
| 15 | Salas ampliadas, clasificación y validación del cliente publicado | Probar host e invitados, revancha, salida y caché. Sin cuentas ni servidor de puntuaciones. |

## Criterios transversales

- En todos los modos el jugador traza las curvas. La cámara y el gas asistido siguen siendo opcionales.
- La contrarreloj conserva un recorrido sin coches ni oponentes físicos. Los récords previos permanecen en el navegador.
- El host decide posiciones y choques. Las mejoras compradas se desactivan en red.
- Comprobar el catálogo de Recreo y la carga desde la ruta #asfalto después de publicar.
- Las pruebas de navegador y simulación se distinguen de las realizadas en hardware móvil y WiFi real.

## Resultado de la entrega acumulada

| Bloque | Dónde revisarlo | Validación realizada |
|---|---|---|
| 08 y 09 | Carrera, Demolición, Eliminación | Colisiones, salto sobre tráfico, empate y golpes en simulación. Carrera en los 27 países. |
| 10 | Garaje, Taller | Recorrido con los diez perfiles. Compra desde Chromium. Siete modelos usan variaciones sobre los tres bastidores base. |
| 11 | Cámara de casco y retrovisor, España, Bélgica, Finlandia, Alemania | Capturas WebGL y medición de cuatro escenas. Recorte por distancia, lotes e instancias. |
| 12 | Fugitivo | Prueba del nivel 5 y captura. Los vehículos policiales usan trayectorias relativas al piloto. |
| 13 y 14 | Modos y marcas, resultados y pausa | Partidas deterministas para cada modo, recuperación de final de etapa, cambio de país en Copa, registro de fantasma, repetición y eliminación en Chromium. |
| 15 | Crear sala, Código, Unirme | Cuatro clientes con PeerJS y WebRTC nativo en una máquina y señalización de prueba local. Cuatro pestañas con transporte simulado para revisar la interfaz y la desconexión. |

### Coste de las escenas

Chromium con renderizado por software y perfil táctil a 1000 × 560. Son capturas puntuales, no máximos. La parrilla de España usa 82 llamadas y 49 488 triángulos. La lluvia de Bélgica usa 61 y 62 478. La vista de casco en Finlandia usa 44 y 61 204. Alemania usa 54 y 69 256. No son mediciones de FPS en un iPad. Para reducir carga, desactiva el retrovisor. Los perfiles se eligen al arrancar y se reduce la resolución durante carreras con baja cadencia.

### Límites y comprobaciones de dispositivo

- La red pública del entorno de prueba agotó el tiempo de conexión. En la prueba de diagnóstico hubo oferta y respuesta, sin candidatos ICE utilizables en Chromium. Queda por comprobar la red entre dispositivos físicos, la latencia y la estabilidad tras suspensión en Safari.
- La ruta libre enlaza destinos. Las clasificaciones y los contratos se guardan en el navegador. No se monta servidor de cuentas. La repetición muestra los últimos 4,5 segundos de simulación individual a velocidad reducida.
- Los reflejos son aproximaciones del material de la calzada. Los daños alteran el acabado y el rendimiento. La caída separa piloto y moto mediante animación. No se simulan piezas independientes con un motor de cuerpos rígidos.
- En teléfono o tableta, probar giros, aceleración vertical, permisos de cámara, respuesta háptica y mando Bluetooth. La cámara procesa las muestras en memoria, sin guardar imágenes.
