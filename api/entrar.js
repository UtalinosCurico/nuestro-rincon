/* /api/entrar — la llave del rincón (ver _lib/acceso.js).
   GET            { protegido, adentro }
   POST { llave } abre la sesión de este aparato
   DELETE         la cierra */
const { json, leerCuerpo, atender } = require("./_lib/http");
const { protegido, llaveCorrecta, abrirSesion, cerrarSesion, sesionRestante, huella } = require("./_lib/acceso");
const { almacen } = require("./_lib/almacen");

const TOPE_POR_APARATO = 8;
const TOPE_GENERAL = 80; // por si prueban desde muchas partes a la vez

module.exports = atender(["GET", "POST", "DELETE"], async (req, res) => {
  if (req.method === "GET") {
    return json(res, 200, { protegido: protegido(), adentro: !protegido() || sesionRestante(req) > 0 });
  }
  if (req.method === "DELETE") {
    cerrarSesion(req, res);
    return json(res, 200, { ok: true });
  }
  if (!protegido()) return json(res, 200, { ok: true, protegido: false });

  const db = almacen();
  const quien = huella(req);
  if (db) {
    const espera = Math.max(await db.esperaDe(quien, TOPE_POR_APARATO), await db.esperaDe("todos", TOPE_GENERAL));
    if (espera) {
      res.setHeader("Retry-After", String(espera));
      return json(res, 429, { error: "Muchos intentos seguidos.", espera });
    }
  }
  const cuerpo = (await leerCuerpo(req)) || {};
  if (!llaveCorrecta(cuerpo.llave)) {
    if (db) {
      await db.anotarFallo(quien);
      await db.anotarFallo("todos");
    }
    return json(res, 401, { error: "Esa no es la llave.", llave: true });
  }
  if (db) await db.olvidarFallos(quien);
  abrirSesion(req, res);
  return json(res, 200, { ok: true, protegido: true });
});
