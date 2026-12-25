# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Romantic personal page for Catalina and Diego. Deployed at `https://nuestro-rincon-neon.vercel.app`. Syncs shared state across devices via a Neon PostgreSQL database through Vercel serverless functions.

## Commands

```bash
# Install dependencies
npm install

# Run locally WITHOUT touching Neon (API simulada en memoria, mismo merge por rama)
npm run local                                   # http://localhost:5178 (reiniciar después de tocar api/)
#   ?fecha=2026-12-28 o ?fecha=2026-12-28T17:55 en cualquier página local corre el reloj
node scripts/servidor-local.js copia.json      # arranca con un estado guardado (respuesta de GET /api/estado)

# Run locally with Vercel CLI (ojo: si DATABASE_URL apunta a producción, escribe en Neon de verdad)
npm run dev         # vercel dev

# Pruebas en paralelo: API en memoria, mezcla de tres vías, nube de los juegos y casino.
# Con PGLITE=<ruta>/@electric-sql/pglite/dist/index.js prueba también el SQL de producción
npm test

# Sintaxis de un archivo
node -c portada/hoy.js

# Antes de publicar: sube ?v=N en todas las páginas, VERSION_WEB, CACHE_NAME y APP_SHELL,
# y deja catalina-y-diego.html igual a index.html
node scripts/version.js

# Verify deployed API responds
curl https://nuestro-rincon-neon.vercel.app/api/estado

# Regenerate the clinical review doc from the data in index.html
node scripts/generar-revision.js
```

Deployment is automatic: push to `main` → Vercel redeploys.

## Architecture

Página sin build. `index.html` es solo el esqueleto; la portada vive en `portada/` (un `estilo.css` y scripts `defer` que comparten el ámbito global, en este orden: `iconos`, `preguntas`, `fusion`, `juegos/comun/nube`, `datos`, `base`, `jardin`, `hoy`, `recuerdos`, `planes`, `juegos/michi/michi`, `consola`, `juegos`, `mas`, `anio`, `inicio`). Los juegos son páginas propias en `juegos/<id>/`, menos la Clínica, que se carga bajo demanda sobre la portada. `catalina-y-diego.html` es una copia idéntica de `index.html` (dirección antigua). Un nombre de nivel superior no se puede repetir entre scripts de una misma página.

**State object** — `datos` (`portada/datos.js`) tiene todo el contenido (frase, fotos, canciones, cartas, razones, metas, planes, estados, preguntaDia, notas, etc.).

**Persistence flow:**
1. Al cargar: `localStorage` primero y después `GET /api/estado?sin=<juegos>`.
2. Al guardar: `localStorage` al tiro y `POST` con espera de 700 ms. Solo suben las ramas que cambiaron, cada una con la **versión** que se leyó (`base`).
3. Si otro teléfono guardó antes, el servidor responde **409** con lo suyo: la portada mezcla de a tres (`fusion.js`: lo último común, lo mío y lo del otro) y vuelve a subir. Ya no gana el último.
4. Cada 60 s y al volver a la pestaña pregunta `?solo=fecha`; se repintan solo las secciones tocadas. Lo que no alcanzó a subir queda en `nuestroRincon_pendiente_v1`.
5. `CLAVES_DE_JUEGOS`: la portada **nunca** baja ni sube las ramas de los juegos. Sus récords los pide con `?solo=marcadores&dia=`.

**Los juegos y la nube** — `juegos/comun/nube.js` (`RinconNube`): `leer(rama)`, `escribir(rama, preparar)` (`preparar` tiene que **releer** la rama y devolverla cambiada; con un 409 se repite hasta 5 veces), `quien()` y `fijarQuien()`. La persona se fija al abrir el juego: antes, cambiar `rinconQuien` con un juego abierto guardaba lo de uno a nombre del otro.

**API endpoints (Vercel serverless, `api/` folder):**
- `/api/estado` — `GET` (`?claves=a,b`, `?sin=a,b`) → `{data, versiones, updatedAt}`; `?solo=fecha`; `?solo=marcadores&dia=AAAA-MM-DD`. `POST {data, base?, forzar?}` → 200, o 409 `{conflicto, data, versiones}` si la rama cambió. Rechaza un envío que vacía el contenido, y respalda antes de sobrescribir.
- `/api/backups` — lista, crea y restaura respaldos de `rincon_backups` (restaurar no devuelve los juegos atrás, salvo `todo:true`).
- `/api/upload` — fotos a Vercel Blob (501 si no hay `BLOB_READ_WRITE_TOKEN`: la foto queda en el estado).
- `/api/entrar` — la llave del rincón, si está activada.
- Lo común está en `api/_lib/` (`http`, `acceso`, `guardia`, `almacen`, `almacen-neon`). `scripts/almacen-memoria.js` cumple el mismo contrato en memoria: lo usan `npm run local` y las pruebas.

**Environment variables (configured in Vercel dashboard, never in code):**
- `DATABASE_URL` — Neon connection string (required).
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob token (optional).
- `RINCON_LLAVE` — opcional. Con ella, la API pide una llave una vez por teléfono (cookie firmada).

`.vercelignore` deja fuera del sitio los `.md`, `.claude` y `scripts` (antes se podían leer). `vercel.json` pone los encabezados.

**PWA:** `manifest.webmanifest` + `sw.js` make it installable. Íconos PNG en `assets/icons/` (`icon-180.png` es el `apple-touch-icon`: iPhone no acepta SVG en la pantalla de inicio). El service worker: navegación con red primero; archivos con «caché y se actualiza por detrás» (stale-while-revalidate), así la siguiente carga trae lo nuevo aunque se olvide subir la versión. En `localhost` no se registra (y se desregistra): con caché primero, los cambios locales quedaban escondidos.

**Portada en el teléfono** — cinco partes con barra inferior: Hoy, Recuerdos, Planes, Juegos y Más; la dirección es el hash (`#recuerdos/cartas`, `#juegos/clinica`, `#llave`). No hay bienvenida en los días comunes. Rosado es Catalina y dorado es Diego; Playfair y Jost; contraste mínimo 4,5:1. Los reproductores de música son una fachada que crea el `iframe` al tocar.

**Nuestro año** — `abrirAnio()` arma historias a pantalla completa con sus propios datos (días, fotos, historia, canciones, notas, preguntas respondidas por los dos, metas, Michi, lo que viene). El 28 de diciembre se convierte en el aniversario, con confeti.

**Rincón de juegos** — `portada/juegos.js`: la escena de Michi, los desafíos de hoy, la repisa con tapas dibujadas y el marcador entre los dos. Las monedas que ganan los otros juegos le llegan a Michi por `rinconMichiPendiente` (localStorage) y **las cobra la casita al abrirse, nunca la portada**. `jxPetHTML()` dibuja a Michi desde `michiResumen__<persona>`. Los puntajes de los juegos que se quitaron (Sudoku, Zip, 2048, Snake y otros) se podan del estado (`JX_JUEGOS_RETIRADOS`).

**La casita de Michi** — mascota virtual en `juegos/michi/` (`michi.js`, `datos.js`, `arte.js`, `estado.js`, `sonido.js`, `minijuegos.js`, `hojas.js`, `ui.js`, en ese orden). Cada persona tiene su Michi en localStorage (`michiRincon_v1__<Persona>`, más `_copia`); a Neon sube `datos.michi` con `marcador`, `respaldo`, `diario` y `correo`.
- **`michi.js` es el único dibujo de Michi**: lo cargan la casita, la portada, Pesadillas y Expediente, así que no puede depender de nada. `michiSVG({pelaje, ropa, sombrero, accesorio, ojos, boca, sucio, enfermo})`, `michiImagen()` para lienzos, `MICHI_PELAJES`, `ROPA_SVG` y `ACCESORIOS_SVG`. Una prenda nueva va ahí y en `ROPA` (`datos.js`).
- **Tiempo real**: cuatro necesidades (comida, limpieza, energía, ánimo) bajan aunque la app esté cerrada (`avanzarTiempo()`). Una en cero por 2 h lo enferma; nunca se muere. Si nadie entra en más de `HORAS_SOLO` (16 h) se va **donde la abuela** y vuelve cuidado (`volverDeLaAbuela()`): volver no puede ser un castigo.
- **Seis piezas** (cocina, baño, pieza, juegos, vestidor y patio), dibujadas en capas de 400 unidades de ancho en `arte.js`: `arriba` cuelga del techo, `abajo` se apoya en el piso y `delante` tapa a Michi (la tina, la frazada, el huerto). Por la ventana se ve el cielo de Curicó a esa hora (`alturaSol()`, `faseLuna()`). `OBJETOS` se compran y algunos hacen algo al tocarlos. Hay adornos de Navidad, de septiembre y del aniversario según la fecha.
- **Patio**: tres cajones para plantar (`CULTIVOS`; crecen en tiempo real y regar los apura), la pluma y la visita del Michi de la otra persona. Se le puede dejar un regalo al día (`Nube.regalar()` → `correo`); se entrega primero y se borra de la nube después, y `E.recibidos` evita cobrarlo dos veces.
- **Enganche**: regalo diario (la racha perdona un día), ruleta, 3 misiones con cofre, logros, niveles, medallas por minijuego (`metas`, con premio) y el **juego del día**, igual para los dos, que paga doble y se puede jugar aunque no esté desbloqueado. No cambiar el orden de `MINIJUEGOS` a la ligera: de ahí sale cuál toca.
- **Minijuegos** (8): `Mini` es el marco (tarjetas, puntos con la próxima medalla, dibujos en caché); cada juego es `JUEGOS[id](api)` con `actualizar(dt)`, `dibujar(ctx)` y sus gestos.

**Pesadillas de Michi** — roguelike de disparos en `juegos/pesadillas/` (`datos.js`, `motor.js`, `arte.js`, `sonido.js`, `ui.js`, sin build). Michi sueña que la casa es un laberinto: cinco pisos (cocina, baño, living, patio, tejado) generados al azar, cada uno con su jefe (Rey Ratón, la Tina, la Aspiradora, el Perro del Vecino, el Gato Sombra). Dispara bolitas de lana con dos dedos (uno mueve, el otro apunta; apuntado asistido por defecto en el celular, manual o automático en Ajustes).
- **Es el Michi de la casita**: la página carga `../michi/michi.js` y lo dibuja con el resumen `michiResumen__<persona>`. Ninguna variable global puede chocar con las de `michi.js`.
- **El motor no toca el DOM** (`motor.js`): `P` es la partida (se guarda tal cual, también el azar) y `M` lo que pasa en la pieza actual. Avisa a la pantalla por `Ev.*`. Se prueba en Node con un bot que juega solo (cargando `datos.js` y `motor.js` en un `vm`): en modo invencible gana 9 de cada 10 partidas sin errores.
- **Dos azares**: `rngMapa` arma los pisos, las piezas, los enemigos de cada pieza y los objetos de tesoro, tienda y jefe; `rngCombate`, lo demás. Así el **sueño del día** (semilla = fecha de Chile, todos los objetos permitidos, un intento oficial) es la misma casa para los dos.
- **Piezas de 11×11** desde `PLANTILLAS`, giradas y reflejadas (8 versiones); `plantillaConectada()` rechaza las que tapan una puerta. Un regalo o premio se pone siempre en una baldosa libre (`libreEnGrid`, `libreCerca`), nunca encima de una roca.
- **Objetos** (`ITEMS`, 62): `ef` con estadísticas, banderas de disparo que se combinan (rebota, atraviesa, teledirigido, explota, quema, congela, se parte, corriente, bumerán, ondas, láser, carga…), amigos y objetos para usar que se cargan limpiando piezas. Los que tienen `b` se desbloquean con ese logro (`LOGROS`).
- Los pepinos escondidos salen solos después de un rato: si no, una pieza quedaba cerrada para siempre si Michi no se acercaba.
- Perfil por persona (`pesadillasRincon_v1__<Persona>`, más `_copia`), partida a medias (`pesadillasPartida_v1__<Persona>`, se guarda al entrar a cada pieza y al ocultar la app, que además pausa) y resumen para el hub (`pesadillasResumen__<Persona>`). A Neon sube `datos.pesadillas` con `marcador`, `diario` y `respaldo`, con relee-antes-de-postear y sin pisar un respaldo con más avance. Al terminar le regala monedas a Michi (3 a 60).

**Metro de Curicó** — juego de redes de transporte en `juegos/metro/` (`datos.js`, `motor.js`, `arte.js`, `ui.js`, sin build): «el metro que Curicó no tiene». Aparecen estaciones (casas, estudios, compras y lugares especiales: hospital, Estadio La Granja, Estación Curicó, Plaza de Armas, viñas, mirador) y la gente quiere ir a un tipo de lugar. Se trazan líneas con el dedo; cada domingo la Muni da un tren y deja elegir una mejora. Si una estación junta más de 6 personas se llena su círculo rojo y, si se completa, se acaba (en «sin apuro» nunca se acaba). Las dos primeras casas son la Casa de Catalina y la Casa de Diego.
- **El mapa mide lo mismo en cualquier teléfono** (`MUNDO.aspecto`) y la simulación avanza en pasos fijos (`TIEMPO.paso`; ir más rápido es dar más pasos): así el **desafío del día** saca las mismas estaciones en el mismo orden para los dos.
- **Inventario = lo que se tiene menos lo que está en uso** (`disponible()` = `J.tengo` − `usado()`). Nunca se lleva la cuenta a mano: borrar o acortar una línea devuelve sus puentes, túneles y trenes solos.
- Los tramos son octolineales (`tramo()`); cruzar el estero gasta un puente y pasar por el cerro Condell un túnel (`costoTramo()`, por geometría).
- **Ruta de la gente**: `DIST[tipo][estación]` = paradas que faltan (BFS desde todas las estaciones de ese tipo). Alguien sube solo si la próxima parada del tren está **estrictamente** más cerca de su destino, y se baja a combinar si no: así nadie da vueltas sin llegar.
- Gestos: arrastrar desde una estación crea una línea (y sigue alargándola), arrastrar la manija de una punta la alarga o acorta (volviendo a la estación anterior) o la cierra en vuelta, y arrastrar un tramo hasta una estación la mete al medio.
- La elección de la semana detiene el juego (`J.eleccion`): la pausa nunca la tapa. Antes, ocultar la app justo en ese momento dejaba el juego detenido sin la elección en pantalla.
- **Balance**: con el bot (`pasoJuego` en un `vm`), una estrategia torpe dura unos 14 días (~5 min); la gente nueva llega de a poco a una estación recién abierta (`intervaloGente`).
- Perfil `metroRincon_v1__<Persona>`, partida a medias `metroPartida_v1__<Persona>` (se guarda cada 15 s y al pausar), resumen `metroResumen__<Persona>`. A Neon sube `datos.metro` (`marcador`, `diario`, `respaldo`) con las mismas guardas. Al terminar regala a Michi una moneda cada 6 pasajeros (3 a 50).

- **La goma**: botón al lado de los colores de línea (`#btnGoma`, tecla G). Se toca una línea y la barra ofrece borrarla entera o, si se tocó una punta o es una vuelta, solo ese tramo (`abrirVueltaEn()` abre una vuelta por cualquier tramo). Se apaga sola después de borrar.

**Expediente Curicó** — juego de detectives con objetos escondidos en `juegos/expediente/` (`datos.js`, `arte.js`, `motor.js`, `ui.js`, sin build). Del mismo género que los juegos de casos de Facebook, pero con personajes, casos, lugares y dibujos propios.
- **Los casos se arman solos a partir de su id** (`armarCaso()`): `h1…h36` la historia (12 por distrito: centro, viñas y campo, costa y cordillera), `a1, a2…` el archivo que no se acaba (se abre con 3 resueltos) y `d<fecha>` el caso del día, igual para los dos. Del culpable se saben 4 o 5 rasgos (`RASGOS`); cada inocente falla al menos uno y cada rasgo descarta a alguien. El bot de prueba arma ~500 casos y revisa que haya **un solo** culpable.
- **Pasos** (`caso.tareas`, cada uno con `req`): registrar lugares, autopsia, examinar pistas (5 minijuegos: limpiar, huellas, armar un papel, clave tipo Mastermind, microscopio), laboratorio con espera real (`ESPERA`), interrogatorios y arresto. Se pagan con estrellas que dan los registros (`estrellasPorPuntos`).
- **Registrar un lugar**: escena SVG de 360×480 armada con piezas (`Pincel` en `arte.js`); cada pieza anota dónde se pueden apoyar cosas (`zonas`) y `colocarObjetos()` reparte ~30 emojis sin que se tapen. Hay que encontrar 12; tocar mal quita 3 s; las rachas multiplican. Michi (de la casita, vía `../michi/michi.js`) olfatea uno de la lista.
- Los retratos salen del nombre (`retratoSVG`), y lo que se ve en la cara (lentes, barba, sombrero, aros, canas) **manda sobre el azar**: si el caso dice que usa lentes, el retrato los trae.
- Perfil `expedienteRincon_v1__<Persona>` (+ `_copia`), resumen `expedienteResumen__<Persona>`. A Neon sube `datos.expediente` (`marcador`, `diario`, `respaldo`) con relee-antes-de-postear. Al cerrar un caso regala 8 a 30 monedas a Michi.

**Casino del Rincón** — `juegos/casino/` (`reglas.js`, `arte.js`, `nucleo.js`, `juegos.js`, `mas.js`, `premios.js`, `secreto.js`, sin build). Fichas de juego por persona en localStorage (`casinoRincon_v1__<Persona>`, más `_copia`; resumen `casinoResumen__<Persona>` con `deben` = vales por cumplir, que muestra la tarjeta del hub). No toca las monedas de Michi.
- **Dieciocho juegos** registrados en `JUEGOS` (la forma de cada uno está explicada arriba de `nucleo.js`: `escena`, `boton`, `jugar`, `ocupado`, `alSalir`, que paga lo que esté en el aire si se cierra la página, y `soltar`, que devuelve la apuesta si no se abrió nada). `/juegos/casino/#ruleta` abre un juego directo. Los resultados se resuelven con temporizadores, nunca en el dibujo: con la pestaña oculta `requestAnimationFrame` se detiene. En `juegos.js`: ruleta, rueda, cajas, cohete, doble o nada, tragamonedas, minas, plinko, raspe y gane, dados y veintiuno. En `mas.js`, los más jugados en las plataformas de casino: lluvia de frutas (cascada 6×5 que paga por cantidad, con tiradas gratis y multiplicadores), limbo, mayor o menor, torres, keno, baccarat (con su historial en cuadritos) y video póker (Jotas o mejor 8/5, que como el veintiuno no se ajusta con la suerte). El vestíbulo los agrupa en `GRUPOS`, con «Lo más jugado» arriba. Hay regalo diario con racha (250 a 550) y préstamo de Michi si queda en cero.
- **Para enganchar, sin trucos**: apuesta automática con condiciones de parada (`autoHTML`/`correrAuto`, para los juegos con `jugarRapido`), modo turbo (`C.turbo`; toda espera pasa por `ms()`) e historial de resultados en píldoras (`historialHTML`). No hay «casi gano» falsos: cada resultado sale del azar y se muestra tal cual.
- **Lluvia de frutas no tiene probabilidades exactas**: `CASCADA.K` se ajustó simulando 800.000 jugadas para que devuelva 97%, y `CASCADA.stats` guarda lo medido (gana algo ~42%, tiradas gratis ~1 de cada 207). Si se cambian símbolos, pesos o pagos, hay que volver a medir. Mayor o menor, torres y minas cobran la ventaja de la casa una sola vez sobre el total, no en cada paso.
- **`reglas.js` es la única fuente de pagos y probabilidades**, sin DOM: lo que se muestra en pantalla sale de las mismas funciones que pagan, así que los porcentajes que se ven son siempre los de verdad. Se prueba en Node (simulado contra exacto, con suerte 0,7/1/1,3).
- **Lo que engancha**: la ruleta acepta varias fichas a la vez, el plinko tiene 8, 12 o 16 filas y tres riesgos, el veintiuno deja separar, en la lluvia de frutas se compran las tiradas gratis (35 veces la apuesta), hay una meta de premio, el club sube por jugadas y una carrera semanal entre los dos. La mochila guarda hasta 60 cosas.
- **Factor de suerte** `s` = devolución ÷ 0,97: multiplica lo que paga cada juego (en el cohete, los dados y las minas entra en la probabilidad). El veintiuno no se ajusta.
- **Premios de verdad**: tienda y ruleta de antojos (`config.premios`, con precio y peso). Un canje es un vale en `datos.casino.canjes` que ven los dos; lo marca cumplido quien lo debe. En la tienda las fichas se descuentan **solo si el vale subió**; el vale ganado en la ruleta va primero a `C.pendientes` y se sube en la próxima sincronización.
- **Panel secreto de Diego** (`secreto.js`): es un easter egg. Se abre manteniendo apretado el contador de fichas unos 3 segundos (`MS_TOQUE_LARGO`), solo si en ese teléfono `rinconQuien = Diego`; mientras tanto no se ve nada y en otro teléfono no pasa nada. Fija la devolución por persona (50%–150%), una hora feliz con fin, los premios, el precio de la ruleta de antojos y el máximo por jugada, regala fichas (`regalos[persona]`, se cobran al sincronizar) y marca vales. Es un escondite, no seguridad.
- **Precios en días de regalo** (`REGALO_TOPE` = 550, `diasDe()`): con la tasa bajo 100%, en promedio nadie saca en premios más fichas que las que recibe gratis, así que apostar todo cambia cuándo llega un premio, no cuántos. Lo comprobó una simulación de «todo o nada» contra ahorrar. Por lo mismo **las fichas no se reinician** (el botón regalaba 1.000 fichas infinitas) y hay un **máximo por jugada** (`config.tope`, 50.000 por defecto) que aplican `pagar()`, el cohete, las minas, el doble o nada y las cajas.
- Un perfil recién creado (`esPerfilNuevo`) sigue desde el respaldo de la nube al sincronizar: un teléfono nuevo no regala 1.000 fichas extra.
- **Nube**: rama `datos.casino` (`config`, `canjes`, `seq`, `regalos`, `marcador`, `respaldo`), siempre releyendo antes de postear. Marcador y respaldo suben un rato después de jugar, no en cada jugada; un perfil con menos de 5 jugadas no pisa un respaldo con más.

**Observatorio · velocidad y vida** — botón ×1/×2/×4 en la escena (teclas 1-3, se guarda en `E.ajustes.vel`): el reloj avanza más rápido y `adelantarObras()` corre las obras al mismo ritmo. `vida.js` es solo dibujo: la van de los turistas, gente con linterna roja, el guía con su láser, el equipo de día, zorros, guanacos, cóndores, satélites, globos, la mascota y la plata que salta. Dos estrellas fugaces por noche (`DESEOS_POR_NOCHE`) muestran «¡Pide un deseo!» y pagan un poco (`pedirDeseo`); tocar un animal da su ficha y la foto del zorro deja propina (`fotoDe`). Hay 6 cartas de decisión y 2 encargos más.

**Clínica · carga aparte** — todo su código está en `juegos/clinica/clinica.js` + `clinica.css` y se baja con `jxCargarClinica()` al abrir la consola (en un momento libre) o al tocarla. Comparte el ámbito global con la portada (`datos`, `guardar()`, `avisar()`, `jxSonido()`…). La portada solo llama a `clAsegurar()`, `clMostrar()`, `clAsentar()`, `clGuardar()`, `c3Destruir()` y `c3Ajustar()` si ya existen (`typeof`). La normalización de `datos.juegos.clinica` vive en `clAsegurar(j)`.

**Clínica · economía 2.0** — la renta de cada kinesiólogo era `4 × 2,35ⁿ` y la caja llegó a decenas de miles de millones. Ahora `clRentaKine(i) = 3 + 2,2·i`, contratar cuesta `2500 × 1,85ⁿ` y caben dos por box (`clTopeKine()`). `clReforma(k)` corre una vez (`k.reforma = 2`): recalcula rentas, recorta al tope, deja la caja en el doble del costo de la próxima sede y rescata a los pacientes en 0%. Volver después de 3+ días ya no hunde a todos: hicieron ejercicios en casa (`clRevisarAbandonos`), y los mensajes de hace horas se archivan sin castigo. En recepción, la sala de espera va arriba; misiones, turno de noche y modo simulación bajan a «Más para hoy».

**Observatorio** — tycoon de astroturismo en el norte de Chile, en `juegos/observatorio/` (`astro.js`, `datos.js`, `motor.js`, `arte.js`, `escena.js`, `ui.js`, sin build). Cada persona tiene su propio observatorio en localStorage (`observatorioRincon_v1__<Persona>`, más `_copia`); a Neon sube la rama `datos.observatorio` con `marcador`, `respaldo` (compacto) y `cielo` (las dedicatorias, compartidas).
- **El cielo es el de verdad**: `astro.js` calcula Sol, Luna (con su fase) y ~100 estrellas brillantes del catálogo real para el sitio, la fecha real y la hora del juego. Lluvias de estrellas y temporadas usan fechas reales de Chile (`LLUVIAS`, `TEMPORADAS`, incluido el 28 de diciembre).
- **Reloj**: una hora de noche dura `segPorHoraNoche` (24 s) y una de día 11 s; a las 19:00 se decide el clima, a las 20:00 se cuenta la gente, a las 06:00 `cerrarNoche()` cobra sueldos, actualiza la nota, escribe reseñas y arma el informe. Las obras corren en tiempo real (también con la página cerrada). Fuera de la página el reloj no avanza: `calcularAusencia()` paga un resumen al 30% con tope de 6 h.
- **Economía**: demanda turística (`demandaSitio`) × capacidad (telescopios en modo público + miradores, limitada por guías); venta de tiempo de telescopio en modo ciencia; descubrimientos con umbral que sube por clase (`umbralDe`) y tope de uno por telescopio por noche. Publicar ciencia paga una tarifa **fija** por dato: si dependiera de los ingresos, la plata crecería al cuadrado (pasó en las pruebas).
- **Descubrimientos**: el arte y los datos salen de la semilla (`arteSVG`, `fichaDe`, `posicionDe`), así se ven igual en los dos teléfonos sin guardar imágenes. Bautizar con `para` lo sube a `cielo` y al otro le aparece como regalo (`revisarRegalos`).
- **Balance**: se probó con un bot en Node (cargar `astro.js`, `datos.js` y `motor.js` en un `vm` con `Date.now` simulado). Jugando seguido, el capítulo 1 sale en ~11 min y el Telescopio Gigante a las ~28 h. Después viene el legado (`nuevaGeneracion`).

**Invernadero** — página aparte en `juegos/invernadero/` (`index.html`, `style.css`, `iconos.js`, `script.js` y `jardin.js`, en ese orden, sin build ni dependencias) con su propio estado en localStorage (`invernaderoRincon_v1`); a Neon solo sube su rama `datos.invernadero` (pide solo esa rama con `?claves=invernadero`). La portada solo aporta la tarjeta del hub (`data-url="juegos/invernadero/"`) y lee el recuento del herbario con `invHerbarioTxt()`. Su botón de inicio vuelve a `/#juegos`.

- **Genética real**: 12 loci diploides en `LOCI` (dosis, dominancia completa, dominancia incompleta, codominancia y una serie alélica de cuatro alelos). `meiosis()` reparte un alelo al azar por locus, así que salvo mutación **todo alelo del hijo viene de un padre**. `fenotipo()` es la única fuente de verdad visual y de precio.
- **Colores por dosis**: los pigmentos azul (`A`), rojo (`B`) y amarillo (`C`) suman 0-2 dosis y `COLORES` traduce las 27 combinaciones + albina. Azul+amarillo=verde, rojo+amarillo=naranja, azul+rojo=violeta. Es lo que hace deducible la genética.
- **`CLAVES_COLOR` se construye a mano, nunca con `Object.keys(COLORES)`**: claves como `'100'` o `'222'` son índices de array válidos y el motor las devuelve primero y reordenadas, lo que descolocaba el herbario.
- **336 especies** (4 corolas × 28 colores × 3 hojas) + 20 cultivares secretos en `SECRETOS` con condiciones exactas = 356 entradas de herbario. Las plantas se dibujan con SVG generado en `svgPlanta()`; no hay imágenes.
- **Curvas de premio polinómicas, no exponenciales**: subir de nivel y las misiones diarias escalaban con potencias de base >1 sobre el nivel y a nivel 70 pagaban más que toda la partida junta. El nivel deja de escalar los premios de misión en el 30.
- **El almacén es el cuello de botella del idle**: cada cosecha devuelve más semillas de las que gasta. `despejarAlmacen()` (parte de `aut5`) vende lo más barato cuando se llena; sin eso la automatización se paraba en seco. Ojo: con genotipos únicos casi todos los montones tienen **una sola** unidad, así que no se puede filtrar por `n > 1`.
- Simulación fuera de línea y de pestaña dormida en `simularOffline()`; el bucle usa reloj real, no fotogramas.

**Invernadero · el jardín** — las parcelas son camas de cultivo dibujadas, no cuadros. `jardin.js` arma las camas una sola vez (`pintarParcelas()`) y después `refrescarParcelas()` toca **solo lo que cambió** de cada parcela (`cacheParcela`); el bucle nunca rehace el HTML.

- La altura de una parcela sale de su ancho (`padding` en % y `.capa-planta` con `aspect-ratio:60/91`): así la planta se ve igual de grande en cualquier teléfono. `.cama` lleva `content-visibility:auto`, que **recorta lo que se sale**: una planta más alta que su caja se corta.
- **El botón grande de abajo dice qué toca hacer** (`pintarFaena()`): Cosechar, Sembrar, Próxima en… o Comprar semillas. La burbuja sobre una planta (gota u oruga) se arregla de un toque; en flor no sale, porque lo que toca es cosechar. «Elegir la parcela» enciende el modo de siembra (`sel.sembrar`).
- El polen dorado hace florecer una planta al tiro (`florecer()`, `COSTO_FLORECER`).
- En el teléfono (≤920px) la bolsa, la ficha, «Más» y la bitácora son hojas que suben desde abajo: clases `abre-izq|der|mas|log` en el `body`, se cierran con el velo o arrastrando. **El `.tablero` es `absolute` y no `fixed`**: con `fixed` crea su propia pila de capas y las hojas quedan debajo del velo.
- La ficha abierta tampoco se rehace: `refrescarDetalle()` mueve los números y solo la vuelve a dibujar si cambia `firmaDeParcela()`. Rehacerla varias veces por segundo se comía los toques.
- **Iconos propios** (`iconos.js`): los textos se siguen escribiendo con emojis y `conIconos()` los cambia por los dibujos al pintar. Un icono nuevo va en `ICONOS` y su emoji en `EMOJI_A_ICO`.
- El herbario muestra primero lo descubierto y de a 90 (`HERB_PASO`); lo que falta sale como silueta. Cada cultivar secreto se dibuja como es de verdad (`LOOK_SECRETO`).

**Invernadero · colaboración (vista «Juntos»)** — todo asíncrono, porque no juegan a la vez. Cuatro ramas nuevas bajo `datos.invernadero`, cada persona escribiendo solo lo suyo y siempre con el relee-antes-de-postear de `Nube.escribir()`:

- `correo` — regalos con recado (semilla, monedas o esporas). El envío descuenta **en local solo si la subida salió bien**; recoger marca `recogido` en la nube antes de dar nada. La lista se poda a `CORREO_MAX` descartando lo ya recogido.
- `vitral` — cada persona publica una flor. Polinizar con la del otro **no le gasta su flor** (es polen): gasta la tuya y 1 ✿.
- `proyecto` — meta semanal que **suma lo de los dos**; `aporteMio()` guarda una línea base en `E.proyBase` para contar solo lo hecho desde que arrancó la semana, y `E.proyCobrado` impide cobrar dos veces.
- `herbarioComun` — unión de los descubrimientos de ambos; `volcarHerbarioComun()` sube lo que falte en cada sincronización.

**Invernadero · biomas** — `BIOMAS` (patio, desierto, trópico, alpino) son sectores: `E.parcelas[i].bioma`. Cada uno tiene clima propio (agua, crecimiento, plagas) y **despierta un locus dormido** — `Q`/`R`/`W`, que existen en todas las plantas pero solo se expresan en su bioma. Por eso `fenotipo(g, bioma)` lleva dos argumentos y el herbario pasó de 356 a **1.371** entradas.

- Las **flores** recuerdan dónde crecieron: la clave de inventario es `"<genotipo>@<bioma>"` (`claveItem`/`codDe`/`biomaDe`). Sin `@` es el patio, así que **los montones guardados antes siguen leyéndose igual**. Las semillas no llevan bioma: son solo genes.
- Usar `fenEn(cod, parcela)` para cualquier planta viva; `fen(clave)` solo para lo que está en el almacén.
- `genDec()` rellena los loci que falten, así que un genotipo antiguo de 12 loci carga sin cambiar de especie.

**Invernadero · encargos, injertos, concurso y crisis** — `ENCARGOS` (pedidos de varios días que pagan esporas; avanzan **al vender**, tanto en `vender()` como en `venderTodoDe()`), `injertar()` (fija un locus en homocigoto por 3 ✿; solo con un alelo que la flor ya lleve), `CONCURSOS` (tema por semana ISO, igual para los dos, se compara por el marcador de la nube) y `CRISIS` (decisiones con consecuencias reales: cada opción toca plagas, agua, salud o plantas). Las metas de encargo escalan por `base` de dificultad, no por nivel a secas: pedir 40 flores legendarias no es un encargo, es un muro.

**Invernadero · legado (prestigio)** — cuando ya no queda nada que comprar, `pedirTrasplante()` reinicia la partida a cambio de **esporas** (`E.esporas`), que compran `MEJORAS_PERM` y **no se pierden nunca**. Se conservan herbario, cultivares secretos, logros, estadísticas y ajustes; vuelven a cero monedas, nivel, parcelas, investigación, equipo, decoración y almacén. `aplicarLegado()` reparte la ventaja de salida. Es la respuesta a que la partida se agotaba en un par de horas.

**Invernadero · cachés al cambiar de partida** — `limpiarCachesDePartida()` es obligatorio en cada cambio de perfil, trasplante o restauración. `bonosCache` guardaba los multiplicadores del perfil anterior, así que **la automatización y las mejoras de uno se le aplicaban al otro**; los acumuladores de `auto` hacían lo mismo con el riego y las ventas.

**Invernadero · el bucle y las pestañas ocultas** — el orden importa: si `document.hidden`, hay que salir **sin tocar `ultimoReal`**. Descontar el tiempo ahí tiraba a la basura todo lo ocurrido en segundo plano; dejándolo acumular, la rama `dt > 4000` lo recupera con `simularOffline()`.

**Invernadero · resiembra** — sembrar a mano fija `p.fijada` y la resiembra automática repite **esa** variedad, no la que más sobre en el almacén. Sin eso, `aut4` secuestraba la parcela y no se podía cambiar de cultivo. Hay interruptor (`ajustes.autoResiembra`) y botón «Sembrar otra variedad aquí».

**Invernadero · un guardado por persona** — la clave de localStorage es `invernaderoRincon_v1__<Persona>` (más `_copia`), **nunca una sola por aparato**: con la clave única, cambiar de perfil heredaba la partida del otro y encima la subía a su nombre. `fijarQuien()` guarda la partida actual bajo su dueño y carga (o estrena) la de la otra persona. `cargar()` migra el guardado antiguo sin dueño a la primera persona que entre, y solo si esa persona aún no tiene invernadero. `reiniciarPersona()` borra a una sola, aquí y en la nube.

**Invernadero · almacén** — **cosechar no se bloquea nunca**: la flor siempre se recoge y solo las semillas sobrantes se pierden. Antes, con el almacén lleno no se podía cosechar y la partida quedaba muerta. `E.ajustes.autoDespejar` viene **encendido** y vende lo más barato al pasar del 90%; el auto-despeje no puede depender de `aut5`, que cuesta medio millón.

**Invernadero · rendimiento** — el móvil se calentaba. Tres causas, por orden de peso: el `backdrop-filter` de cada panel de cristal (se anula bajo 920px y en modo ahorro), el bucle a 60 fps (`fpsObjetivo()` lo baja a 24 en móvil, 12 en ahorro y 8 cuando el cielo no se ve, `cieloALaVista()`; el bucle sale sin tocar el DOM en los fotogramas de más) y el lienzo del clima a 2× con 240 partículas (DPR tope 1,25 y 40% de partículas en móvil). `esMovil()` se calcula una vez. En el teléfono **ninguna animación CSS puede ser infinita**: las que avisan (planta lista, burbuja, decisión pendiente) se mueven unas veces y se quedan quietas.

**Invernadero · nube y marcador** — cada persona tiene **su propio invernadero**: el estado completo vive en el localStorage de su aparato y nunca se mezcla con el del otro. A Neon suben solo dos ramas, bajo `datos.invernadero` y separadas por persona: `marcador` (resumen chico para picarse, se ve en la vista **Vitrina**) y `respaldo` (copia del guardado por si se cambia de teléfono). Quién juega en este aparato sale de `rinconQuien` en localStorage, la **misma clave que usa la clínica** (`Catalina` / `Diego`).

- El API mezcla por clave de primer nivel (`{...dataActual, ...data}`), así que el juego postea solo `{ data: { invernadero: … } }` y no toca fotos, cartas ni notas.
- `Nube.escribir()` **relee justo antes de postear**: sin eso, cada aparato borraba la rama del otro al subir la suya.
- Se mantienen las dos guardas contra pérdida de progreso: no se escribe nada antes de una lectura correcta (`Nube.lista`), y una partida recién empezada (`progresoDe(E) < 60`) **nunca pisa** un respaldo con más avance. Restaurar siempre lo confirma la persona, con las dos partidas a la vista.
- Salvavidas local: `guardar()` aparta el guardado anterior en `invernaderoRincon_v1_copia` antes de pisarlo, y `cargar()` lo usa si el principal falta o está corrupto.
- `fenotipoDeEspecie()` tolera ids desconocidos (guardados viejos o respaldos dañados) devolviendo una ficha neutra en vez de reventar el herbario.

**Contenido clínico** — `KIN_CASOS` (53 casos, 9 de ellos `derivar:true` y 5 además `urgente:true`), `KIN_PRUEBAS` (39, con `sn`/`sp`), `KIN_MUSCULOS` (30), `KIN_RANGOS` (15), `CL_TTO_MAL` (distractores), `CL_AMARILLAS` y el motor de diferencial `KIN_DX` en `juegos/clinica/clinica.js` son la única fuente de verdad. Un caso nuevo necesita entrada en **seis** tablas: `KIN_CASOS`, `KIN_DX`, `CL_CORTO`, `CL_REGRESO`, `CL_TTO_MAL` y `CL_OCUPS` (más `CL_FEM` si la paciente es mujer).

**Pauta del docente** — el objetivo real del juego es que Catalina ensaye su **simulación clínica**: entra a una sala, un docente la observa y la evalúan por cómo conduce la atención, no solo por acertar. `CL_PAUTA` (17 ítems en cinco dominios: Trato, Anamnesis, Examen, Razonamiento, Plan) evalúa eso al cerrar el caso. Se prende con `clSimulacion()`, que vive en **localStorage** (`rinconSimulacion`), no en el estado compartido: ella practica con pauta mientras el otro juega el tycoon. Cada ítem tiene `aplica(t)` para que la pauta se adapte al caso — a un EPOC no se le exige movilidad pasiva. Los ítems se leen de `t.hechas`, así que **una acción nueva que la pauta evalúe tiene que quedar registrada ahí**.

**Motor de habla** — `CL_HABLAS` (9 registros: población, campo, barrio alto, adulto mayor, cabro chico, norte, sur, migrante, neutro) reescribe cómo habla cada persona sin tocar el contenido. `clConHabla()` aplica saludo, arranque, remate y cambios léxicos. **Las reglas van por frase ("el trabajo"), nunca por palabra suelta**: "trabajo" también es verbo y quedaba "me duele cuando la pega". Los pacientes de la ficha tienen habla fija en `CL_HABLA_CANON`; los generados la sortean por peso.

**Conversar** — la acción `charla` no aporta al diferencial: sube `t.rapport` (0-3), que se convierte en +8 de adherencia inicial por nivel. Cada persona trae una `vida` (familia, hobby, dato) que va saliendo. Con confianza ≥2 puede soltar sola la bandera amarilla.

**La consulta es un chat** — la anamnesis se muestra como conversación en `t.chat` (`clDecir()`): tus preguntas van como burbuja `kine`, las respuestas como `pac` o `acomp`, y los exámenes/pruebas como nota clínica (`nota`). `CL_SALUDO` abre según el ánimo y `CL_MULETILLA` remata según el rasgo.

**Mensajes entre sesiones** — `CL_MENSAJES` se sortea en `clSortearMensajes()` al entrar a la recepción, según el tiempo real desde la última sesión (`pac.visto`). El que va bien manda mensajes buenos, el que va mal manda problemas. Responder bien sube adherencia y reputación; `clCaducarMensajes()` castiga a los 20 min sin respuesta.

**Complicaciones** — `CL_COMPLICACIONES` (5% por sesión desde la 2ª) tuerce el caso: lo único correcto es derivar. Distinto de `CL_ALARMAS`, donde a veces corresponde seguir.

**Derivadores** — `CL_DERIVADORES` con `c.deriv[id].conf` (0-100). `clSortearDerivador()` pondera por confianza, así que resolver bien trae más pacientes de ese origen. Cada uno tiene su multiplicador de pago.

**Semana temática y resumen** — `clTemaSemana()` rota por semana ISO (igual para los dos); esos casos pagan 45% más. `clSemanaEstado()` acumula la semana y muestra el resumen del domingo con el tema más flojo del examen.

**Impaciencia** — `f.llegada` marca cuándo llegó cada uno; `clRevisarPaciencia()` los saca a los `CL_PACIENCIA` (6 min) y cuesta reputación.

**Tope de tratamiento** — `CL_ACTIVOS_MAX` (10). Pasado el tope el paciente se cierra igual pero queda con otro kinesiólogo en vez de entrar a `c.activos`: la lista llegaba a 44 y dejaba de ser jugable.

**Cuidado con reasignar arrays en `asegurarJuegos()`** — corre dentro de cada `clEstado()`. Si limpia con `k.sala = k.sala.filter(...)` y alguien está llenando la sala, `c.sala.push(clFichaEspera(...))` empuja al array viejo y no entra nadie. La limpieza de `sala` va **en sitio** con `splice`.

**Generador de pacientes** — el cuadro clínico es fijo, la persona no. `clGenPersona()` arma nombre, apellido, edad (±7 años del caso), oficio compatible (`CL_OCUPS`) y comuna: 5.460 nombres posibles. `clFichaEspera()` decide si llega el paciente **canónico** de la ficha (22%, o 50% si ya le diste el alta) o uno generado. Solo el canónico acumula `hist`, arco, notas y `fallidos` — un generado es otra persona con el mismo cuadro, no "el mismo que volvió". Para mostrar datos usar siempre `clPacNom/clPacEdad/clPacOcup`, nunca `caso.pac` directo. `REVISION-KINESIOLOGIA.md` se **genera** desde esos datos, no se edita a mano: si cambia el contenido clínico, regenerar el documento. Pendiente de revisión por Catalina antes de publicar.

**Se juega a ciegas** — no hay tablero de hipótesis, ni porcentajes, ni marcar cada hallazgo con flechitas: Catalina probó esa versión y no se entendía. Ahora solo se ve contra qué cuadros compite el paciente y la consulta; ella razona en su cabeza y decide, como en la estación. `clLecturaHallazgos()` cierra el caso mostrando qué significaba cada hallazgo y qué se quedó sin buscar; su `pct` es **cobertura** (cuántos de los hallazgos que discriminaban alcanzó a buscar), no una nota de anotación.

**Horario de la clínica** — abre `CL_HORA_ABRE` (09:00), cierra `CL_HORA_CIERRA` (18:00) y hay `CL_AGENDA_DIA` (10) horas dadas. Cada paciente llega **a su hora** (`clLlenarSala()` compara `cita.min` con `ag.reloj`), no de golpe. El reloj corre `CL_MIN_POR_SEG` mientras está en la sala y **se detiene mientras atiende**, para no apurarla; cada consulta consume `CL_MIN_POR_CONSULTA`. A las 18:00 el día termina y hay que abrir el siguiente. La sala es de **4 personas máximo** a propósito: con más, se agobia. Urgencias y accidentes (`ef.llena`) se saltan la agenda.

**Pruebas con Sn/Sp** — `clResultadoPrueba()` aplica SnNout (negativa con `sn ≥ KIN_SN_ALTA` descarta) y SpPin (positiva con `sp ≥ KIN_SP_ALTA` confirma). `KIN_PRUEBA_NEG` lista los casos cuya prueba de ficha sale **negativa**: sin eso, el Lasègue negativo del lumbago "confirmaría" un lumbago. `func:true` marca mediciones que no son pruebas diagnósticas (TM6M, Ashworth).

**Banderas amarillas** — `CL_AMARILLAS` se asigna por visita en `clFichaEspera()`. Solo se descubre con la acción `creencias`; si no se pregunta, viaja escondida al tratamiento y lo frena a la mitad (`factorAm`) sin que el jugador sepa por qué. Se limpia con la carga `amarilla`, que solo aparece si `pac.amarillaVista`.

**Sedes** — `c.sede` es el prestigio: `clAbrirSede()` resetea plata, equipo, personal, reputación y acreditaciones, pero conserva `dominados`, `hist`, `examen`, récords y misiones. Cada sede da `+CL_SEDE_PAGO` permanente vía `clMultPagoCaso()`, resta un punto de tiempo de consulta y agrega una hipótesis extra al diferencial en `clAccionesDe()`. La paleta del 3D cambia por sede.

**Pistas** — `clUsarPista()` se recarga sola cada `clEsperaPista()` (5 min de reloj real, 3 con la habilidad `intuicion`; marca en `c.pistaT`). No revela el diagnóstico: avisa qué falta explorar, o recuerda qué hallazgo descartaba algo.

**Caso del día** — `clFichaDia(fecha)` sortea paciente **y** ficha completa con `clRngDia()`, un PRNG sembrado desde la fecha: los dos dispositivos obtienen exactamente el mismo caso sin coordinarse. Una pasada al día, sin reintentos (`t.diario` corta el reintento en `clResponderDx` y `clResponderTto`). Puntaje sobre 100 en `clPuntajeDiario()` y racha en `c.diario`. El marcador compartido vive en `c.diarioComp[persona]`; **quién juega en este aparato va en localStorage** (`rinconQuien`, vía `clQuien()`), no en el estado sincronizado.

**Habilidades** — `CL_HABILIDADES` se compra con `c.pxHabil` (1 punto por alta, acreditación y caso del día) y **no se pierde al abrir sede**. Los efectos se leen con `clTieneHabil()` y están repartidos: costo de acciones en `clAccionesDe()`, tiempo en `clTiempoTotal()`, costos en `clGastoPorSegundo()`, adherencia inicial en `clCerrarCaso()`, prueba gratis en `clHacerAccion()`, banderas amarillas en `clIniciarCaso()`.

**Arcos y errores** — `CL_ARCOS[casoId]` es un array de capítulos que `clCapitulo()` sirve según `hist.veces`, con `CL_REGRESO` de respaldo. `c.fallidos[casoId]` guarda lo que salió mal (`clAnotarFallo`); si el paciente vuelve y esta vez se cierra bien, `clSaldarFallo()` lo borra y devuelve reputación.

**Notas escondidas** — `c.notasCaso[casoId]` guarda un mensaje con su autor. `clNotaDeOtro()` **solo se lo muestra al otro**, nunca a quien la escribió. Se dejan desde el álbum.

**Ciclo de un paciente** — sala de espera (`c.sala`, fichas con previsión, origen, rasgo, ánimo y acompañante que cambian en cada visita) → investigar con tiempo limitado → diagnóstico → tratamiento por sesiones hasta el alta. Cada paciente deja memoria en `c.hist[casoId]` (`veces`, `altas`, `recaidas`, `sesiones`) y al reaparecer se muestra su texto de `CL_REGRESO`.

**Personalidad** — `CL_RASGOS` toca la mecánica vía `clEfRasgo()`: `tiempo` (menos tiempo de consulta), `pistasPobres` (la anamnesis rinde la mitad), `pistaFalsa` (arranca con una hipótesis equivocada inflada), `adherencia`, `seAburre` y `pago`. `CL_ANIMOS` y `CL_ACOMP` son textura; el acompañante agrega la acción `acomp`, que revela una pista pendiente del `KIN_DX` del caso.

**Tratamiento** — cada paciente activo lleva `adh` (adherencia 0-100). La dosificación correcta rinde según `factorAdh`; bajo 35 puede faltar a la sesión. La carga `educar` no progresa tejido pero sube la adherencia. Con probabilidad `CL_ALARMA_PROB` aparece una `CL_ALARMAS` que exige decidir seguir/bajar/derivar. Los pacientes sin sesión por más de un día pierden adherencia y reputación (`clRevisarAbandonos()`).

**Eventos y urgencias** — `CL_EVENTOS` duran `CL_EVENTO_DURA` pacientes y se leen con `clEfEvento()`. El multiplicador de evento va en `clMultPagoCaso()` y **no** en `clMultPago()`, para que un evento no dispare la renta pasiva. `c.urgencia` es una ambulancia con reloj real (`CL_URGENCIA_SEG`); si expira cuesta 5 de reputación. El turno de noche (`c.noche`) encadena `CL_NOCHE_LARGO` pacientes sin elegir, paga `CL_NOCHE_PAGO`× y no deja pacientes en tratamiento.

**Economía** — hay costos fijos: `clGastoPorSegundo()` = arriendo + sueldos. Devuelve **0 mientras no haya personal contratado**; si no, un jugador nuevo entra en rojo desde el segundo cero. Caja negativa sostenida resta reputación. Ver «Clínica · economía 2.0» arriba: nada de curvas exponenciales en la renta. Una especialidad exige reputación **y** acreditación (`c.acred`, examen de 8 preguntas al 75%), y como la reputación baja, una especialidad también se cierra.

**Repaso** — cuatro solapas: Músculos, Rangos, Examen (20 preguntas contrarreloj generadas por `clBancoPreguntas()` desde el mismo contenido clínico) y Álbum (fichas de `c.dominados`). Las misiones diarias viven en `CL_MISIONES` y se avanzan con `clAvanzarMision(tipo, info)`.

## Rules for editing

- Antes de publicar cualquier cambio de la portada o de los juegos: `npm test` y `node scripts/version.js`. Un archivo nuevo de un juego basta con cargarlo en su `index.html`: el script lo suma a `APP_SHELL`.
- La portada no debe usar nada de la clínica sin `typeof`: `clinica.js` puede no estar cargado todavía.
- Probar con `npm run local` (no toca Neon). Con `vercel dev` y la `DATABASE_URL` de producción se escribe el estado real.
- El service worker solo guarda la portada bajo la clave `"/"`. Cualquier otra navegación se cachea con su propia URL: si no, entrar a `/juegos/invernadero/` dejaba el HTML del juego como página principal sin conexión.
- Keep `localStorage` as fallback — never remove it.
- Never connect to Neon directly from the browser; all DB access goes through `/api/`.
- **Nada escribe a Neon antes de que la primera lectura responda** (`cargaInicialLista`). Un dispositivo con localStorage vacío que suba su estado por defecto borra la página entera: ya pasó el 29-jun-2026.
- Los juegos que hacen tick continuo (jardín, clínica) guardan en localStorage seguido y a Neon solo en acciones concretas o cada 120 s. Nunca llamar `guardar()` en cada frame.
- Al usar `String.replace()` para insertar código, pasar una **función** de reemplazo: `$'`, `$&` y `` $` `` son patrones especiales y corrompen el texto insertado.
- `pintarPreguntaDia()` must only change the question when the date changes; it should not save to Neon during the initial paint to avoid overwriting data on load.
- The daily question bank (`PREGUNTAS_DIA`) excludes already-used entries stored in `datos.preguntaDia.usadas`; never use `Date.now() % length` to pick questions.
- `fechaHoyClave()` cuenta el día en **hora de Chile** (`America/Santiago`), nunca con el reloj del aparato, y un día que ya tiene pregunta la conserva (`preguntaAsignadaA`). Al publicar, Vercel abre la portada en un navegador en UTC para la foto del despliegue; de noche, cuando allá ya es mañana, cambiaba la pregunta del día y la guardaba en Neon (pasó el 10-nov-2026).
- Photos stored as base64 in Neon JSONB grow fast — prefer Vercel Blob for new image uploads.

## Known risks

- PIN is symbolic (not real security).
- Cada despliegue de producción abre la portada en un navegador de Vercel sin localStorage (la foto del despliegue): todo lo que la portada guarde al cargar llega a Neon de verdad.
- Large base64 photo payloads will bloat the Neon JSONB column.
