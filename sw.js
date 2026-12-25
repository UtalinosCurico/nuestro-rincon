// Subir esta versión en cada cambio de index.html o de los juegos: limpia
// la caché vieja de golpe. Aunque se olvide, los archivos de los juegos se
// sirven "de caché y se actualizan por detrás", así que la siguiente carga
// ya trae lo nuevo.
const CACHE_NAME = "nuestro-rincon-v41";
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/assets/icons/icon.svg",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/icons/icon-180.png",
  "/portada/estilo.css?v=41",
  "/portada/iconos.js?v=41",
  "/portada/preguntas.js?v=41",
  "/portada/fusion.js?v=41",
  "/juegos/comun/nube.js?v=41",
  "/portada/datos.js?v=41",
  "/portada/base.js?v=41",
  "/portada/jardin.js?v=41",
  "/portada/hoy.js?v=41",
  "/portada/recuerdos.js?v=41",
  "/portada/planes.js?v=41",
  "/juegos/michi/michi.js?v=41",
  "/portada/consola.js?v=41",
  "/portada/juegos.js?v=41",
  "/portada/mas.js?v=41",
  "/portada/anio.js?v=41",
  "/portada/inicio.js?v=41",
  "/juegos/casino/style.css?v=41",
  "/juegos/casino/reglas.js?v=41",
  "/juegos/casino/arte.js?v=41",
  "/juegos/casino/nucleo.js?v=41",
  "/juegos/casino/juegos.js?v=41",
  "/juegos/casino/mas.js?v=41",
  "/juegos/casino/premios.js?v=41",
  "/juegos/casino/secreto.js?v=41",
  "/juegos/casino/",
  "/juegos/expediente/style.css?v=41",
  "/juegos/expediente/datos.js?v=41",
  "/juegos/expediente/arte.js?v=41",
  "/juegos/expediente/motor.js?v=41",
  "/juegos/expediente/ui.js?v=41",
  "/juegos/expediente/",
  "/juegos/invernadero/style.css?v=41",
  "/juegos/invernadero/iconos.js?v=41",
  "/juegos/invernadero/script.js?v=41",
  "/juegos/invernadero/jardin.js?v=41",
  "/juegos/invernadero/",
  "/juegos/metro/style.css?v=41",
  "/juegos/metro/datos.js?v=41",
  "/juegos/metro/motor.js?v=41",
  "/juegos/metro/arte.js?v=41",
  "/juegos/metro/ui.js?v=41",
  "/juegos/metro/",
  "/juegos/michi/style.css?v=41",
  "/juegos/michi/datos.js?v=41",
  "/juegos/michi/arte.js?v=41",
  "/juegos/michi/estado.js?v=41",
  "/juegos/michi/sonido.js?v=41",
  "/juegos/michi/minijuegos.js?v=41",
  "/juegos/michi/hojas.js?v=41",
  "/juegos/michi/ui.js?v=41",
  "/juegos/michi/",
  "/juegos/observatorio/style.css?v=41",
  "/juegos/observatorio/astro.js?v=41",
  "/juegos/observatorio/datos.js?v=41",
  "/juegos/observatorio/motor.js?v=41",
  "/juegos/observatorio/arte.js?v=41",
  "/juegos/observatorio/escena.js?v=41",
  "/juegos/observatorio/vida.js?v=41",
  "/juegos/observatorio/ui.js?v=41",
  "/juegos/observatorio/",
  "/juegos/pesadillas/style.css?v=41",
  "/juegos/pesadillas/datos.js?v=41",
  "/juegos/pesadillas/motor.js?v=41",
  "/juegos/pesadillas/arte.js?v=41",
  "/juegos/pesadillas/sonido.js?v=41",
  "/juegos/pesadillas/ui.js?v=41",
  "/juegos/pesadillas/",
  "/juegos/clinica/clinica.js?v=41",
  "/juegos/clinica/clinica.css?v=41"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // uno por uno: si falta un archivo, el resto igual queda guardado
      .then((cache) => Promise.all(APP_SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method !== "GET") return;
  if (url.origin !== location.origin) return;           // fuentes, Spotify, fotos de Blob: directo a la red
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/assets/audio/")) return;

  if (event.request.mode === "navigate") {
    // Red primero. Ojo: solo la portada se guarda bajo "/". Antes se cacheaba
    // cualquier navegación en esa clave, así que entrar a un juego dejaba su
    // HTML como página principal sin conexión.
    const esPortada = url.pathname === "/" || url.pathname === "/index.html";
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copia = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(esPortada ? "/" : event.request, copia));
          }
          return response;
        })
        .catch(async () => (await caches.match(event.request)) || (await caches.match(esPortada ? "/" : url.pathname)) || caches.match("/"))
    );
    return;
  }

  // Archivos: lo que hay en caché sale al tiro y por detrás se pide la
  // versión nueva para la próxima vez.
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const red = fetch(event.request)
          .then((response) => {
            if (response.ok) cache.put(event.request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || red;
      })
    )
  );
});
