# Asfalto Salvaje · Atlas

[Jugar en Recreo](https://antoleod.github.io/Recreo/#asfalto) · [Controles, red y solución de problemas](README-asfalto.md) · [Arte de Marea 09](README-rediseno.md)

## Atlas v3 · conducción y paisajes

Los 27 países tienen un itinerario propio en `assets/destinos-asfalto.js`. Cada fila define el nombre, entorno, hora, clima, separación entre vértices, amplitud, giros, rasantes y color de señalización. La miniatura muestra los primeros 800 metros. Las ubicaciones de EE. UU. conservan la generación por semilla. Los sectores de relieve, túneles, puentes y rampas usan las mismas coordenadas en el simulador y en el renderizador.

El acelerador se mantiene activo al soltar el freno. En el móvil, **Inclinar** solicita permiso y calibra la posición neutra. El juego admite las dos orientaciones horizontales y vertical. La zona muerta de 3° filtra el temblor. El giro alcanza el máximo a 23° y las flechas prevalecen. Si faltan lecturas o se rechazan los permisos, siguen disponibles los botones. Para probarlo usa la URL HTTPS publicada. Ambos jugadores deben actualizar la página para usar las salas v3.

## Investigación y decisión

Usamos dos funciones MIT y la representación longitudinal de Marea 09. El eje z siempre decrece con la distancia. Así se evitan cruces entre tramos separados y se conservan las coordenadas del combate y de las instantáneas de red. Son carreras abiertas de punto a punto. Los trazados y el tiempo atmosférico son ficticios.

|Código revisado|Licencia observada|Técnica y decisión|
|---|---|---|
|[Artem-Litkovskyi/racetrack-creator-3d](https://github.com/Artem-Litkovskyi/racetrack-creator-3d/tree/f5b48c9)|Sin licencia identificada|Bézier y barrido de perfil en src/geometry/mesh.ts, generateSweepSurfaceMesh y generateRoadProfile. Referencia para las secciones de calzada propias.|
|[monon98/racing-games](https://github.com/monon98/racing-games/tree/b7ce4f2)|MIT|Adaptación de mulberry32 de src/utils/random.ts. generateCenterlinePoints, buildRoadRibbon y loopSelfIntersects de src/track/generator.ts orientan la separación de eje, malla y validación.|
|[Taewan627/trackseed](https://github.com/Taewan627/trackseed/tree/8a540c3)|MIT|Adaptación escalar de catmull de src/core.ts. En lugar de scanIntersections de src/validate.ts para un lazo, comprobamos pendientes cada 2 m y mantenemos z monótona.|
|[GameDev-Toolkit/track-json-builder](https://github.com/GameDev-Toolkit/track-json-builder/tree/3587aa7)|Apache-2.0|buildTrackJsonObject y parseTrackJsonString en src/math/serialization.ts. Separamos datos de geometría, sin importar el editor CAD.|
|[iebb/trackbuilder](https://github.com/iebb/trackbuilder/tree/2625ec2)|Sin licencia identificada|generateFantasyTrack y getSplinePointAtS en src/engine. Perfiles de terreno y consulta longitudinal. Descartamos descargar OSM al jugar.|
|[thebuilder/redshift](https://github.com/thebuilder/redshift/tree/d1fdccd)|Sin licencia identificada|Segment de src/physics/Track.ts y estados de CarSim.ts. Implementación propia de contacto, vuelo y aterrizaje en pasos fijos.|
|[icurtis1/raycast-vehicle](https://github.com/icurtis1/raycast-vehicle/tree/f9d2457)|MIT|_addTrimeshColliderShape en src/World.js. Para tres rampas lineales basta evaluar el mismo perfil que se dibuja, sin motor de colisión adicional.|
|[Liyucheng1997/150_game-road-rash](https://github.com/Liyucheng1997/150_game-road-rash/tree/1edbda1)|Sin licencia identificada|findTarget, updateAttack y resolveHit en src/game/combat.js. Conservamos el sector de golpe y filtramos la separación vertical.|
|[deliluo-long/roadrash-web](https://github.com/deliluo-long/roadrash-web)|Sin verificar|La URL devolvió 404. No se pudo evaluar ni se tomó código.|
|[nandodeomkar/road-rash](https://github.com/nandodeomkar/road-rash/tree/85fac87)|MIT declarada en README|attackPhase, stepCombat y nearestTargetSide de src/combat/combat.ts. Conservamos el enfriamiento de Marea y premiamos la transición a derribo.|

Salvo las dos adaptaciones indicadas, las referencias de juego son conceptuales. No se importaron modelos, texturas, sonidos ni bibliotecas nuevas. [Avisos y licencias](assets/licencias-asfalto.txt).

## Datos y cobertura

|Fuente|Volumen de origen|Uso|
|---|---|---|
|[gfrancomontero/List-of-US-States-Counties-and-Cities-in-JSON-format](https://github.com/gfrancomontero/List-of-US-States-Counties-and-Cities-in-JSON-format/tree/4dc13d2)|727.261 B en us_cities.json, MIT|JSON jerárquico muy pequeño, 33.034 entradas por estado y condado. Carece de coordenadas.|
|[dr5hn/countries-states-cities-database](https://github.com/dr5hn/countries-states-cities-database)|218.426.455 B de ciudades mundiales, 25.048.543 B comprimidos, ODbL 1.0|Buena cobertura de coordenadas, demasiado grande para descargar en el cliente. Se filtraron los 27 miembros de la UE de [countries.json](https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries.json) de 506.429 B.|
|[U.S. Census Bureau 2024](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/)|ZIP de lugares de 1.221.402 B, datos públicos|Cruce por nombre normalizado y estado. Se añadieron 901 registros por GEOID. Se excluyó Puerto Rico. Para 490 filas sin coincidencia única se usan las coordenadas del estado.|

Se conservaron las entradas originales, incluidas localidades compartidas entre condados, pueblos y lugares censales. Los 33.935 registros de EE. UU. no equivalen a 33.935 municipios jurídicamente distintos. Cada registro tiene una semilla distinta en esta edición. El relieve, la costa y la meteorología son interpretaciones temáticas basadas en coordenadas aproximadas, región y semilla.

Data by Countries States Cities Database
https://github.com/dr5hn/countries-states-cities-database | [ODbL v1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Base europea derivada bajo la misma licencia](assets/circuitos/ue.json).

- UE usa [país, ISO, latitud, longitud]. Las coordenadas son enteros en centésimas de grado.
- us.json contiene estados, condados y total. us-a.json a us-z.json contienen [localidad, estado, índice de condado o GEOID negativo, latitud opcional, longitud opcional]. El selector pide una inicial a la vez y presenta 60 resultados por página. El service worker solo precarga la UE.
- El paquete de reproducción incluye datos.py. Desde la raíz ejecutar `python3 datos.py FUENTES` con los originales en FUENTES/10/us_cities.json, FUENTES/paises.json (countries.json), FUENTES/estados.zip (2024_Gaz_state_national.zip) y FUENTES/2024_Gaz_place_national.zip. Si se actualizan las fuentes, repetir la validación antes de publicar.
- ficha deriva la semilla a partir de región, código, nombre, índice y coordenadas. perfil deriva el estilo sin guardar otro número. generar construye únicamente la ruta elegida. Los 28 JSON suman 1.241.303 B. El fragmento más grande ocupa 114.877 B.

## Recorrido y mecánicas

1. Elegir país o buscar la ciudad por el inicio del nombre. Cada carrera mide entre 2 y 6 km. El HUD anticipa el próximo desvío o rampa a 155 m. Las curvas y los cambios de rasante proceden de dos interpolaciones Catmull-Rom. El clima es visual y mantiene el agarre de Marea 09.
2. Hay tres rampas ámbar de 16 m por 1,9 m de alto. Al salir, la velocidad vertical es el 14 % de la velocidad de avance y la gravedad arcade vale 19 m/s². Superar 3 m/s verticales da 20 de Pulso. Soltar el giro antes de tocar tierra y aterrizar dentro de los 4,8 m centrales a cada lado suma 25. Un giro fuerte o caer al borde resta 20 de estabilidad.
3. Hay dos vías verdes elevadas de 144 m y 2,84 m de ancho, una por lado. Permiten 84 m/s frente a 69 en carretera. Mantener el centro entre las dos balizas alternas otorga 35 de Pulso. Rozar el pretil anula el premio y la velocidad extra. Chocar con una baliza resta 15 de estabilidad y reduce la velocidad al 61 %.
4. Q y E mantienen el ataque lateral de 2,85 m y 100°. La diferencia de altura debe ser inferior a 1,15 m. Cuatro golpes de 25 derriban, conceden 35 de Pulso al atacante y dejan al rival fuera 2 s. El Pulso tiene tope de 100. Mayús o el botón Turbo gastan 30 en tierra y permiten 92 m/s durante 1,55 s. Mantener pulsado puede consumir otra carga.
5. El anfitrión elige antes de crear sala. El protocolo v3 incluye ficha y semilla en las instantáneas a unos 20 Hz. El invitado reconstruye al iniciar ronda, interpola posición y altura y responde con la ronda y una máscara de 16 bits, ocho para los botones y ocho para el giro analógico con signo. Las versiones de sala anteriores están aisladas.

## Prueba y presupuesto

Ejecutar `python3 -m http.server 8080 --bind 0.0.0.0` y abrir http://localhost:8080/#asfalto. En España dejar acelerar sin girar hasta obtener 45 de Pulso, activar Mayús y seguir el aviso del próximo arco verde. Cambiar a EE. UU., escribir Denver y elegir CO. El escaparate permite recorrer el trazado con la barra.

En otro equipo de la misma red abrir http://IP-DEL-ANFITRION:8080/#asfalto o usar ambos la página pública. Hace falta Internet para señalizar. Crear sala en Denver e introducir las cuatro cifras en el invitado con España preseleccionada. Verificar que ambos ven Denver y la misma distancia, que Q del invitado derriba al anfitrión si mantienen el mismo ritmo y que tras cruzar meta ambos pueden repetir la misma ruta. Ver [diagnóstico de NAT y firewall](README-asfalto.md).

El perfil ligero se selecciona con puntero grueso o ancho inferior a 780 px. Reduce resolución, modelos y horizonte y omite el halo HDR. El decorado usa sectores desechables de 120 m, detalle reducido más allá de 125 m e instancias de balizas. El suelo continuo conserva la ruta completa activa.

Medición histórica de Atlas v2, anterior al rediseño de las rutas.

|Dos motos, 314 m|Llamadas|Triángulos|FPS equivalentes de software|
|---|---:|---:|---:|
|España 1280×720|52|104.860|2,65|
|Denver 1280×720|51|73.822|2,47|
|España 390×844|51|70.614|5,21|
|Denver 390×844|50|58.592|5,06|

Chromium con SwiftShader por CPU. Mediana de 11 muestras tras dos de calentamiento con lectura síncrona de un píxel por fotograma. Las cifras de geometría son del último cuadro. El ensayo fuerza la sincronización, incluye preparación de escena y no predice la tasa en GPU o teléfono real. Los objetivos de 60/30 FPS quedan pendientes de medición física. El atributo data-render del canvas expone los contadores.

## Publicación y vuelta atrás

La rama gh-pages se sirve sin compilación. Al modificar ficheros precargados hay que actualizar CACHE en sw.js. Para retirar únicamente Atlas, ejecutar `git revert SHA_DEL_COMMIT_ATLAS` y después `git push origin gh-pages`. Así se mantiene Marea 09 (4069f37).
