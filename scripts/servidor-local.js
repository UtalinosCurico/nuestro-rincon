#!/usr/bin/env node
/* Servidor local para probar la página SIN tocar Neon.
   Sirve los archivos estáticos y corre los MISMOS handlers de `api/` que usa
   Vercel, con un almacén en memoria en vez de la base de datos.

   Uso:
     node scripts/servidor-local.js                 # estado vacío
     node scripts/servidor-local.js copia.json      # arranca con un estado guardado
     PORT=5178 node scripts/servidor-local.js
     RINCON_LLAVE="una llave" node scripts/servidor-local.js   # probar con llave
     http://localhost:5178/?fecha=2026-12-28T17:55  # probar como si fuera otro día

   El archivo de arranque puede ser la respuesta de GET /api/estado
   ({ data, updatedAt }) o directamente el objeto `data`. Nunca se escribe de
   vuelta: al cerrar el servidor, todo lo cambiado se pierde. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { usarAlmacen } = require('../api/_lib/almacen');
const { crearAlmacenMemoria } = require('./almacen-memoria');

const RAIZ = path.resolve(__dirname, '..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};
const ENDPOINTS = ['estado', 'backups', 'upload', 'entrar'];

/* Con ?fecha=AAAA-MM-DD (o AAAA-MM-DDTHH:MM) la página cree que es ese momento: sirve para
   ver el aniversario, los desafíos de otro día o la noche sin esperar. Solo aquí, nunca en Vercel. */
function conReloj(html, fecha) {
  const f = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(fecha || '') && fecha + (fecha.length === 10 ? 'T12:00' : '');
  if (!f) return html;
  const reloj = "<script>(()=>{const R=Date,d=new R('" + f + "').getTime()-R.now();window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+d);}static now(){return R.now()+d;}};})()</script>";
  return html.replace(/<head>/i, m => m + reloj);
}

function estatico(res, ruta, fecha) {
  const archivo = path.normalize(path.join(RAIZ, decodeURIComponent(ruta)));
  if (archivo !== RAIZ && !archivo.startsWith(RAIZ + path.sep)) { res.writeHead(403); return res.end('Prohibido'); }
  let final = archivo;
  if (fs.existsSync(final) && fs.statSync(final).isDirectory()) final = path.join(final, 'index.html');
  if (!fs.existsSync(final)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('No encontrado'); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(final).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  if (fecha && final.endsWith('.html')) return res.end(conReloj(fs.readFileSync(final, 'utf8'), fecha));
  fs.createReadStream(final).pipe(res);
}

function crearServidor(almacen) {
  usarAlmacen(almacen);
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost'), ruta = url.pathname;
    try {
      const m = ruta.match(/^\/api\/([a-z]+)$/);
      if (m && ENDPOINTS.includes(m[1])) return await require('../api/' + m[1] + '.js')(req, res);
      if (ruta.startsWith('/api/')) { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"No existe."}'); }
      return estatico(res, ruta, url.searchParams.get('fecha'));
    } catch (e) {
      console.error(e);
      if (!res.headersSent) { res.writeHead(500); res.end('Error del servidor local'); }
    }
  });
}

module.exports = { crearServidor };

if (require.main === module) {
  const puerto = Number(process.env.PORT) || 5178;
  let inicial = {};
  if (process.argv[2]) {
    try {
      const bruto = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8'));
      inicial = bruto && bruto.data && typeof bruto.data === 'object' ? bruto.data : bruto;
      console.log('Estado inicial cargado desde', process.argv[2], '·', Object.keys(inicial).length, 'claves');
    } catch (e) {
      console.error('No se pudo leer el estado inicial:', e.message);
    }
  }
  const almacen = crearAlmacenMemoria(inicial, { alGuardar: (claves, bytes) => console.log('guardado', claves.join(','), '·', bytes, 'bytes') });
  crearServidor(almacen).listen(puerto, () => {
    console.log('Nuestro Rincón en http://localhost:' + puerto + '  (datos en memoria, no toca Neon)' + (process.env.RINCON_LLAVE ? ' · con llave' : ''));
  });
}
