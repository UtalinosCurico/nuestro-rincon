/* Sube la versión de la página en un solo paso:  node scripts/version.js [número]
   - pone ?v=N en los archivos que cargan la portada y los juegos
   - sube VERSION_WEB (index.html) y CACHE_NAME (sw.js)
   - rehace APP_SHELL con lo que de verdad se carga
   - deja catalina-y-diego.html igual a index.html */
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..");
const leer = (p) => fs.readFileSync(path.join(RAIZ, p), "utf8");
const escribir = (p, s) => { if (leer(p) !== s) { fs.writeFileSync(path.join(RAIZ, p), s); console.log("·", p); } };

const sw = leer("sw.js"), actual = Number(/nuestro-rincon-v(\d+)/.exec(sw)[1]);
const N = Number(process.argv[2]) || actual + 1;
const juegos = fs.readdirSync(path.join(RAIZ, "juegos")).filter((j) => fs.existsSync(path.join(RAIZ, "juegos", j, "index.html")));
const paginas = ["index.html", ...juegos.map((j) => `juegos/${j}/index.html`)];

const LOCAL = /((?:src|href)=")(?!https?:|data:|\/\/|#)([^"?#]+\.(?:js|css))(?:\?v=\d+)?"/g;
const cascaron = ["/", "/manifest.webmanifest", ...["icon.svg", "icon-192.png", "icon-512.png", "icon-180.png"].map((i) => "/assets/icons/" + i)];
for (const p of paginas) {
  const html = leer(p).replace(LOCAL, (_, a, ruta) => {
    const url = path.posix.join("/", path.posix.dirname(p), ruta);
    if (!fs.existsSync(path.join(RAIZ, url))) throw new Error(`${p} carga ${url}, que no existe`);
    if (!cascaron.includes(url + "?v=" + N)) cascaron.push(url + "?v=" + N);
    return `${a}${ruta}?v=${N}"`;
  }).replace(/(VERSION_WEB = ')\?v=\d+/, (_, a) => `${a}?v=${N}`);
  if (p !== "index.html") cascaron.push("/" + path.posix.dirname(p) + "/");
  escribir(p, html);
}
for (const f of ["clinica.js", "clinica.css"]) cascaron.push(`/juegos/clinica/${f}?v=${N}`);

escribir("sw.js", sw.replace(/nuestro-rincon-v\d+/, () => "nuestro-rincon-v" + N)
  .replace(/const APP_SHELL = \[[\s\S]*?\];/, () => "const APP_SHELL = [\n" + cascaron.map((u) => `  "${u}"`).join(",\n") + "\n];"));
fs.copyFileSync(path.join(RAIZ, "index.html"), path.join(RAIZ, "catalina-y-diego.html"));
console.log(`Versión ${N}: ${paginas.length} páginas, ${cascaron.length} archivos en el cascarón`);
