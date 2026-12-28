# Asfalto Salvaje · Marea 09

> Referencia histórica de Marea 09. La versión actual amplía las distancias, perfiles y mecánicas en [Atlas](README-atlas.md).

## Investigación antes del modelado

Selección cualitativa de problemas recurrentes. No hay un recuento estadístico comparable. Metacritic bloqueó la consulta automatizada, por lo que no se le atribuyen votos ni citas. El [foro de Steam](https://steamcommunity.com/app/300380/discussions/0/613941122650718467/) es histórico y describe un estado anterior a la salida. Lo contrasté con [jugadores en Steam](https://steamcommunity.com/app/300380/negativereviews/?browsefilter=mostrecent&filterLanguage=english), [Nintendo Life](https://www.nintendolife.com/reviews/switch-eshop/road_redemption), [Nintendo World Report](https://www.nintendoworldreport.com/review/48870/road-redemption-switch-review), [TheSixthAxis](https://www.thesixthaxis.com/2017/11/21/road-rage-review/) y [Arkade](https://arkade.com.br/analise-arkade-road-rage/). Las dos últimas analizan Road Rage.

|Problema|Categoría|Respuesta de arte|
|---|---|---|
|Giro rígido o flotante|Conducción|Inclinar el conjunto, horizonte estable|
|Saltos y aterrizajes difíciles de anticipar|Física|Pendientes continuas y cámara que mira hacia delante|
|Golpes poco expresivos o resueltos de un solo toque|Combate|Brazo articulado, destello breve, conservar los cuatro golpes|
|Choques que parecen inevitables|Colisiones|Decorado fuera de la zona transitable|
|Tirones con varios pilotos|Rendimiento|Fusionar por material y recortar distancia|
|Trazados y fondos que se repiten|Repetición|Tres siluetas de tramo y dos climas de luz|
|Acabado inconsistente y envejecido|Dirección artística|Paleta común, perfiles diseñados y reflejos continuos|
|Repetir carreras para desbloquear mejoras|Progresión|Acceso al escaparate desde el primer arranque|

### Comparativa

Costes relativos de adoptar el recurso visual. Las indicaciones de luz y posproceso de productos y juegos comerciales son interpretaciones para reproducir un efecto, no afirmaciones sobre su motor. A = alto, M = medio, B = bajo.

|Referencia|Estilo, silueta, paleta y material|Luz, posproceso y recurso viable|Coste|Impacto|Riesgo GPU|Encaje|
|---|---|---|---|---|---|---|
|[BMW Vision DC](https://www.press.bmwgroup.com/middle-east/article/attachment/T0297601EN/433474)|Proa baja, cola suspendida, metal negro y aluminio|Rasante, contraste por bisel, vacíos laterales|M|A|B|Alto|
|[Yamaha MOTOROiD2](https://global.yamaha-motor.com/cn/design_technology/design/concept/motoroid2/)|Columna curva blanca, núcleo oscuro, carcasa satinada|Luz difusa, gradientes suaves en paneles|M|A|B|Alto|
|[Honda EV Fun](https://global.honda/en/design/interview/202411eicma/)|Cintura estrecha, blanco sobre negro, metal visto|Contraluz, sombra de contacto pintada|B|M|B|Alto|
|[Ducati Superleggera](https://www.ducati.com/ww/en/bikes/panigale/superleggera-v4/design)|Aletas, cuña roja y carbono|Brillos de estudio, microdetalle limitado a la moto|M|A|M|Alto|
|[Kawasaki H2](https://www.kawasaki.com/en-us/products/ProductSpecSheetPDF/2026-ninja-h2-abs)|Aristas afiladas, negro espejo y verde, metal lacado|Reflejo de banda, altas luces comprimidas|A|A|M|Parcial|
|[WipEout Omega](https://blog.playstation.com/2017/05/24/wipeout-omega-collection-listen-to-the-full-soundtrack/)|Viaductos claros, señalética gráfica, aluminio|Sol lateral, nitidez y líneas de fuga|M|A|B|Alto|
|[Redout 2](https://store.steampowered.com/app/1799930/)|Grandes arcos, roca y metal, turquesa y naranja|Atmósfera por profundidad, cielo procedural|M|A|B|Alto|
|[Aero GPX](https://store.steampowered.com/app/2160360/)|Cintas aéreas de color plano, polímero blanco|Sombras limpias, contraste sin desenfoque|B|M|B|Alto|
|[Distance](https://store.steampowered.com/app/233610/Distance/)|Túneles angulosos, negro y luz fría, metal|Emisión y halo acotado, costillas repetidas|M|A|M|Alto|
|[BallisticNG](https://store.steampowered.com/app/473770/BallisticNG/)|Pórticos facetados, hormigón gris, bandas saturadas|Niebla y señales recortadas, pocas caras|B|M|B|Parcial|
|[TRON Evolution 3D](https://github.com/PzWill/tron-evolution-3d)|GLTF low-poly y emisión neón personalizada|Estelas instanciadas, cámara dinámica|M|A|M|Parcial|
|[Velocity 15K](https://github.com/balachandarhr/velocity-15k)|Motos de densidad baja/media, fachadas generadas|PBR, bloom alto, partículas de escape, distancia por perfil|M|A|M|Alto|
|[YORU](https://github.com/mdsa3d/yoru)|Autopistas mojadas, cielo PMREM y PBR|Bloom, GTAO y SSR opcional experimental, mapas procedurales|A|A|A|Parcial|
|[road-rash](https://github.com/nguyentrucdn/road-rash)|Vehículos low-poly, ciudades y clima|LOD de decorado y cielo procedural|M|M|B|Alto|
|[HexGL](https://github.com/BKcore/HexGL/blob/master/index.html)|Circuito aéreo, silueta aerodinámica|BloomPass y partículas|M|A|M|Alto|

### Decisión en diez líneas

1. Marea 09 es una carrera en el rompeolas de una ciudad mareomotriz al crepúsculo.
2. El planeta anillado fija la escala desde la primera curva.
3. Los arcos asimétricos evocan olas y reaparecen en el carenado.
4. La rueda trasera ancha y la cola en horquilla distinguen al vehículo desde atrás.
5. La pintura cálida del anfitrión se separa del horizonte azul.
6. La rival turquesa se reconoce incluso a contraluz.
7. Un núcleo oscuro mantiene legibles los huecos entre piloto, motor y tren trasero.
8. La galería fría corta la sucesión de vistas abiertas.
9. Los reflejos se aproximan con bandas y ruido para prescindir de SSR.
10. El escaparate comparte el modelo y la pista reales para poder juzgar el resultado.

## Dirección de arte

Prototipos monocasco atraviesan una central de mareas elevada sobre el mar bajo un planeta de anillos luminosos.

|Función|Color|Aplicación|
|---|---|---|
|Base|#081328|Núcleo, HUD, huecos|
|Base|#193453|Asfalto y piezas anodizadas|
|Base|#517799|Mar, costillas y torres|
|Base|#EAF6FF|Cerámica, tipografía y marcas|
|Acento|#FF752E|Piloto local anfitrión, horizonte y salida|
|Acento|#35E6F2|Invitado, borde de pista y visor|
|Peligro|#FF3155|Piloto trasero luminoso y daño|

Dos ruedas de unos 0,74 m sobre 2,6 m de longitud total, depósito convexo, toma hundida, pico bajo y dos salidas bajo la cola elevada. Faro de rendija y parabrisas ahumado. Piloto en flexión con casco integral. Viaducto costero, puente de arcos y galería de turbinas. Última luz lateral cálida contra relleno frío, niebla de distancia, ACES, viñeta leve y halo local. Evitar grano de pantalla y desenfoque de movimiento porque ocultan el contorno del adversario.

### Criterios definidos antes de producir

1. En lateral a 1280 × 720 se distinguen dos ruedas con sus aros y el hueco bajo la cola.
2. Cero BoxGeometry en la escena y ninguna caja visible en el vehículo a tres cuartos.
3. A lo largo de 1200 m se ven tres perfiles distintos y dos ambientes, exterior y galería.
4. Menú, carrera y escaparate conservan los mismos dos acentos, sin halo sobre los textos.
5. En móvil vertical de 390 × 844 y en escritorio de 1280 × 720 la moto de carrera cabe entera y el HUD deja despejada la fuga.

## Plan técnico

- Secciones de ancho variable, perfiles anulares y mallas fusionadas por acabado en JS local. Un GLB añadiría herramientas de exportación y un cargador para cada corrección. Las ruedas y los brazos se mantienen animables.
- Muestrear el centro de pista del motor, añadir una altura solo visual y agrupar por sectores descartables. Los metros, el alcance de los ataques y la red no dependen de la pendiente.
- MeshStandardMaterial para chapa, caucho y visor opaco. Bandas de reflejo de estudio, oclusión pintada por vértice, luces emisivas de intensidad 1 a 1,5 y materiales económicos para el fondo. Sin transmission ni GTAO.
- ACESFilmicToneMapping y viñeta en ambos perfiles. Halo de altas luces solo escritorio, brillo local en móvil. Limitar píxeles y distancia visible. Objetivos de 16,7 ms en portátil y 33,3 ms en móvil. Sin prometer estos tiempos a partir de un renderizador por software.
- Mantener la firma de paisaje, el bucle y los paquetes PeerJS. Añadir los módulos locales al inventario del service worker y cambiar su clave. El escaparate solo existe fuera de la carrera.

## Uso y validación

Desde la raíz, ejecutar `python3 -m http.server 8080`. Abrir http://localhost:8080/#asfalto y elegir **Escaparate 3D**. Arrastrar en el canvas para orbitar, acercar o alejar con la rueda o con los botones, mover la barra entre 0 y 1200 m. **Perfil** y **Detalle** reencuadran en el tramo elegido. **Panorámica** salta al puente. **Menú** vuelve al inicio. Para jugar en pareja, seguir README-asfalto.md. El selector de tramo no interviene en la simulación.

Con http://localhost:8080/?medir=1#asfalto el indicador inferior muestra llamadas, triángulos y resolución interna. La media de FPS se renueva cada 45 intervalos en carrera. Medir con la pestaña en primer plano, durante varias carreras y con ahorro de batería desactivado. En móvil se limita la superficie a 740.000 píxeles y en escritorio a 2.073.600. La reducción dinámica alcanza el 72 % por eje. En escritorio sin EXT_color_buffer_float también se desactiva el pase de halo.

### Balance visual

|Criterio|Resultado observado|
|---|---|
|1. Silueta|Cumple. Dos aros, dos neumáticos, basculante y luz entre cola y rueda trasera en perfil.|
|2. Construcción|Cumple. Cero usos de BoxGeometry en los módulos de escena. Secciones, superficie radial y tapas trianguladas.|
|3. Tramos|Cumple. Bahía a 90 m, puente a 292 m y galería a 610 m. La última abre de nuevo hacia el mar.|
|4. Color|Cumple. Naranja y cian en menú, carrera y escaparate. El HUD se compone por CSS fuera del pase HDR.|
|5. Encuadre|Cumple en las dos resoluciones comprobadas. La moto cabe entre los indicadores y la parte inferior, con la línea de fuga libre una vez terminada la cuenta atrás.|

### Rendimiento reproducible

Cámara de carrera a 55 m/s, con giro 0,28, a resolución inicial. En las escenas dobles, la segunda moto está 1,35 m por delante. Estados de prueba colocados directamente en el mismo renderizador. Los números proceden de renderer.info tras calentar el entorno. Incluyen el pase final cuando corresponde.

|Tramo|Motos|1280 × 720, llamadas / triángulos|390 × 844 táctil, llamadas / triángulos|
|---|---:|---:|---:|
|Bahía, 90 m|1|31 / 67.914|30 / 42.248|
|Puente, 292 m|2|50 / 96.454|47 / 52.152|
|Galería, 610 m|2|47 / 78.000|46 / 54.494|
|Recta, 1111 m|1|31 / 72.490|28 / 38.168|

Chromium con SwiftShader, sin GPU física. Mediana de 13 muestras tras 3 de calentamiento sobre el puente, dos pilotos y lectura síncrona de un píxel. 368,9 ms en escritorio (2,71 fotogramas/s equivalentes) y 210,7 ms en vista táctil (4,75 equivalentes). Son tiempos de renderizado por CPU con sincronización forzada, que no predicen los FPS de hardware acelerado. Los objetivos de 60/30 FPS siguen pendientes de prueba física. Como referencia para evaluar el dispositivo, la escena doble más cara exige unos 5,79 millones de triángulos/s para 60 FPS en escritorio y 1,63 millones para 30 en móvil, además del coste de sombreado y composición. En el móvil se omiten el halo HDR, varios tirantes de detalle, tornillos y parte del dibujo de rueda. Se reducen las secciones de arco y las ventanas.

Los dos nuevos módulos gráficos pesan 27.217 bytes. Todos los JS/CSS de Asfalto suman 630.293 bytes frente a 604.769 del prototipo. Incremento neto 25.524 bytes, unos 10.451 adicionales con gzip por archivo. Sin descargas de modelos, mapas HDR, fuentes ni texturas. No se incluyen las capturas en la precarga.

### Mantenimiento

La biblioteca incluida sigue siendo Three 0.172.0. Se cambió únicamente la selección de exportaciones empaquetadas. El sitio funciona directamente. Para repetir **solo el empaquetado de la biblioteca** en un directorio temporal con Node instalado, crear el archivo siguiente y copiar el resultado a assets/three-asfalto.js. No se requiere para publicar.

```sh
npm install --no-save three@0.172.0 esbuild@0.28.2
cat > marea.js <<'JS'
export { InstancedMesh, Object3D, ConeGeometry, Scene, PerspectiveCamera, WebGLRenderer, Fog, Color, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, BufferGeometry, Float32BufferAttribute, DoubleSide, Vector3, ShaderMaterial, ACESFilmicToneMapping, DataTexture, FloatType, EquirectangularReflectionMapping, RGBAFormat, WebGLRenderTarget, OrthographicCamera, PlaneGeometry, SRGBColorSpace, HalfFloatType, LinearFilter } from 'three'
JS
./node_modules/.bin/esbuild marea.js --bundle --format=esm --minify --legal-comments=inline --outfile=three-asfalto.js
```

El motor, el protocolo, las teclas y la biblioteca PeerJS permanecen iguales. La caché actualizada incorpora modelo-asfalto.js y ruta-asfalto.js. Si un generador externo reemplaza gh-pages, habrá que portar también el adaptador y la precarga a su repositorio fuente.

### Instalación y reversión

Elegir un solo parche. El repositorio remoto inspeccionado en 2ff197d no incluía todavía el prototipo. El archivo publicacion.patch incluye la integración completa sobre esa revisión. El archivo rediseno.patch presupone que ya está instalado el prototipo de la entrega anterior. Revisar primero `git status` y `git apply --check`. Conservar los cambios propios por separado.

```sh
git switch gh-pages
git apply --check publicacion.patch
git apply publicacion.patch
git add index.html sw.js README-asfalto.md README-rediseno.md assets/*-asfalto.*
git diff --cached --stat
git commit -m "Integra Asfalto Salvaje y el circuito Marea 09"
git push origin gh-pages
```

Si ya están los archivos en el directorio, omitir las dos órdenes git apply. Una vez publicado en Pages desde la raíz de la rama, la ruta es https://antoleod.github.io/Recreo/#asfalto.

Para volver solo al aspecto original conservando el juego, ejecutar desde una copia limpia de la versión entregada con rediseno.patch disponible en el directorio superior.

```sh
git apply --reverse --check ../rediseno.patch
git apply --reverse --index ../rediseno.patch
git diff --cached --stat
git commit -m "Recupera el aspecto anterior de Asfalto Salvaje"
git push origin gh-pages
```

Para deshacer una publicación completa ya confirmada, usar `git revert SHA_DEL_COMMIT` y publicar el nuevo commit. Si ese commit incorporó también el juego original, esta última opción retira todo el juego.
