/* /api/estado — lo que hay guardado en la página.
   GET                  todo
   GET ?claves=a,b      solo esas ramas (cada juego pide la suya)
   GET ?sin=a,b         todo menos esas (la portada no baja los juegos)
   GET ?solo=fecha      solo la marca de tiempo (el sondeo de cada minuto)
   GET ?solo=marcadores&dia=AAAA-MM-DD  el resumen de cada juego y los
                        desafíos de ese día, sin respaldos
   POST { data, base?, forzar? }  guarda solo esas ramas. Con `base` (las
     versiones que tenía el aparato) responde 409 si alguien guardó antes. */
const { json, leerCuerpo, consultaDe, listaDeClaves, atender, CLAVE_VALIDA } = require("./_lib/http");
const { tieneAcceso } = require("./_lib/acceso");
const { almacen } = require("./_lib/almacen");

const esObjeto = (v) => !!v && typeof v === "object" && !Array.isArray(v);

module.exports = atender(["GET", "POST"], async (req, res) => {
  const db = almacen();
  if (!db) return json(res, 500, { error: "Falta configurar DATABASE_URL en Vercel." });
  if (!tieneAcceso(req, res)) return json(res, 401, { error: "Este aparato necesita la llave del rincón.", llave: true });

  if (req.method === "GET") {
    const consulta = consultaDe(req);
    const solo = consulta.get("solo");
    if (solo === "fecha") return json(res, 200, { updatedAt: await db.fecha() });
    if (solo === "marcadores") return json(res, 200, await db.marcadores(String(consulta.get("dia") || "").slice(0, 10)));
    return json(res, 200, await db.leer({
      claves: listaDeClaves(consulta.get("claves")),
      sin: listaDeClaves(consulta.get("sin")),
    }));
  }

  const cuerpo = await leerCuerpo(req);
  const data = esObjeto(cuerpo) && esObjeto(cuerpo.data) ? cuerpo.data : null;
  if (!data) return json(res, 400, { error: "El cuerpo debe ser { data: objeto }." });
  const claves = Object.keys(data);
  if (claves.length > 60 || !claves.every((k) => CLAVE_VALIDA.test(k))) {
    return json(res, 400, { error: "Hay ramas con un nombre que no se puede guardar." });
  }
  if (!claves.length) return json(res, 200, { ok: true, updatedAt: await db.fecha(), versiones: {} });

  const base = {};
  if (esObjeto(cuerpo.base)) {
    for (const k of claves) if (k in cuerpo.base) base[k] = cuerpo.base[k] == null ? null : String(cuerpo.base[k]);
  }

  const r = await db.guardar(data, { base, forzar: cuerpo.forzar === true });
  if (r.bloqueo) {
    console.warn("[api/estado] guardado rechazado:", r.bloqueo);
    return json(res, 409, { error: "Guardado rechazado para proteger el contenido.", motivo: r.bloqueo });
  }
  if (r.conflicto) {
    return json(res, 409, {
      error: "Alguien guardó antes que tú.", conflicto: true,
      data: r.data, versiones: r.versiones, updatedAt: r.updatedAt,
    });
  }
  return json(res, 200, { ok: true, updatedAt: r.updatedAt, versiones: r.versiones });
});
