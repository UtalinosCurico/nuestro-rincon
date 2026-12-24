/* /api/backups — las copias de seguridad en Neon.
   GET            las más nuevas (y cuántas hay en total)
   GET ?id=N      el contenido de una, sin tocar nada
   POST { accion: 'crear', motivo }
   POST { accion: 'restaurar', id, todo? }  antes guarda lo que hay. Los juegos
     quedan como están, salvo que se pida `todo: true`. */
const { json, leerCuerpo, consultaDe, atender } = require("./_lib/http");
const { tieneAcceso } = require("./_lib/acceso");
const { almacen } = require("./_lib/almacen");

module.exports = atender(["GET", "POST"], async (req, res) => {
  const db = almacen();
  if (!db) return json(res, 500, { error: "Falta configurar DATABASE_URL en Vercel." });
  if (!tieneAcceso(req, res)) return json(res, 401, { error: "Este aparato necesita la llave del rincón.", llave: true });

  if (req.method === "GET") {
    const id = String(consultaDe(req).get("id") || "").trim();
    if (!id) return json(res, 200, await db.respaldos());
    const copia = await db.respaldo(id);
    return copia ? json(res, 200, copia) : json(res, 404, { error: "No existe ese respaldo." });
  }

  const cuerpo = (await leerCuerpo(req)) || {};
  const accion = cuerpo.accion || "crear";
  if (accion === "crear") {
    // 'automatico' lo usa el servidor y se poda antes: una copia pedida a mano nunca se guarda con ese nombre
    const pedido = String(cuerpo.motivo || "manual").trim().slice(0, 80) || "manual";
    const copia = await db.crearRespaldo(pedido === "automatico" ? "manual" : pedido);
    if (!copia) return json(res, 500, { error: "No se pudo crear el respaldo." });
    return json(res, 200, { ok: true, ...copia });
  }
  if (accion === "restaurar") {
    const estado = await db.restaurar(String(cuerpo.id || ""), { todo: cuerpo.todo === true });
    return estado ? json(res, 200, { ok: true, ...estado }) : json(res, 404, { error: "No existe ese respaldo." });
  }
  return json(res, 400, { error: "Acción no reconocida." });
});
