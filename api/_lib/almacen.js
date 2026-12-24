/* De dónde salen los datos. En producción, Neon; el servidor local y las
   pruebas ponen el suyo con `usarAlmacen()` y corren los mismos handlers. */
let puesto = null;
let deNeon = null;

function usarAlmacen(a) {
  puesto = a;
}

function almacen() {
  if (puesto) return puesto;
  if (!process.env.DATABASE_URL) return null;
  if (!deNeon) {
    const { neon } = require("@neondatabase/serverless");
    const { crearAlmacenNeon } = require("./almacen-neon");
    deNeon = crearAlmacenNeon(neon(process.env.DATABASE_URL));
  }
  return deNeon;
}

module.exports = { almacen, usarAlmacen };
