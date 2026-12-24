/* /api/upload — sube una foto ya comprimida a Vercel Blob.
   Sin BLOB_READ_WRITE_TOKEN responde 501 y la página guarda la foto en Neon. */
const { json, leerCuerpo, atender } = require("./_lib/http");
const { tieneAcceso } = require("./_lib/acceso");

const TIPOS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_FOTO = 4 * 1024 * 1024;

/* El tipo se decide por los primeros bytes, no por lo que diga el envío. */
function tipoReal(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.toString("latin1", 1, 4) === "PNG") return "image/png";
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

module.exports = atender(["POST"], async (req, res) => {
  if (!tieneAcceso(req, res)) return json(res, 401, { error: "Este aparato necesita la llave del rincón.", llave: true });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json(res, 501, { error: "Vercel Blob no está configurado." });

  const cuerpo = (await leerCuerpo(req)) || {};
  const carpeta = String(cuerpo.carpeta || "fotos").replace(/[^a-z0-9-_]/gi, "").slice(0, 30) || "fotos";
  const m = String(cuerpo.dataUrl || "").match(/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return json(res, 400, { error: "Se esperaba una imagen en dataURL." });
  const bytes = Buffer.from(m[1], "base64");
  if (bytes.length > MAX_FOTO) return json(res, 413, { error: "La imagen comprimida supera 4 MB." });
  const tipo = tipoReal(bytes);
  if (!tipo) return json(res, 400, { error: "Ese archivo no es una foto." });

  const { put } = require("@vercel/blob");
  const blob = await put(`rincon/${carpeta}/${Date.now()}.${TIPOS[tipo]}`, bytes, {
    access: "public", contentType: tipo, addRandomSuffix: true,
  });
  return json(res, 200, { url: blob.url, pathname: blob.pathname });
});
module.exports.tipoReal = tipoReal;
