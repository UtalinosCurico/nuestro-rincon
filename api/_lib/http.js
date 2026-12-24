/* Piezas comunes de los endpoints. Todo usa la API de Node a secas (nada de
   res.status().json()), así los mismos handlers corren en Vercel y en el
   servidor local. Los archivos de `_lib` no se publican como endpoints. */

const MAX_CUERPO = 4.4 * 1024 * 1024; // Vercel corta en 4,5 MB

function json(res, status, cuerpo) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(cuerpo));
}

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

async function leerCuerpo(req) {
  let texto;
  let previo;
  try {
    // En Vercel `req.body` ya viene leído (y lanza si el JSON está malo).
    previo = req.body;
  } catch {
    throw new ErrorHttp(400, "El cuerpo no es JSON válido.");
  }
  if (previo && typeof previo === "object" && !Buffer.isBuffer(previo)) return previo;
  if (typeof previo === "string" || Buffer.isBuffer(previo)) {
    texto = String(previo);
  } else {
    const partes = [];
    let total = 0;
    for await (const parte of req) {
      total += parte.length;
      if (total > MAX_CUERPO) throw new ErrorHttp(413, "El envío es demasiado grande.");
      partes.push(parte);
    }
    texto = Buffer.concat(partes).toString("utf8");
  }
  if (!texto) return {};
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErrorHttp(400, "El cuerpo no es JSON válido.");
  }
}

const consultaDe = (req) => new URL(req.url || "/", "http://localhost").searchParams;

const CLAVE_VALIDA = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

function listaDeClaves(texto) {
  if (!texto) return [];
  return [...new Set(String(texto).split(",").map((x) => x.trim()))]
    .filter((x) => CLAVE_VALIDA.test(x))
    .slice(0, 40);
}

/* Otra página no puede escribir aquí a nombre de quien tenga la sesión
   abierta: el navegador siempre dice desde dónde sale un POST. */
function origenValido(req) {
  const cab = req.headers || {};
  if (cab["sec-fetch-site"] === "cross-site") return false;
  if (!cab.origin || cab.origin === "null") return true;
  try {
    return new URL(cab.origin).host === (cab["x-forwarded-host"] || cab.host);
  } catch {
    return false;
  }
}

/* Envuelve un handler: métodos permitidos, origen, y errores con un mensaje
   que se pueda mostrar en vez de un 500 mudo. */
function atender(metodos, fn) {
  return async function handler(req, res) {
    try {
      if (!metodos.includes(req.method)) {
        res.setHeader("Allow", metodos.join(", "));
        return json(res, 405, { error: "Método no permitido." });
      }
      if (req.method !== "GET" && !origenValido(req)) {
        return json(res, 403, { error: "Ese envío no viene de Nuestro Rincón." });
      }
      return await fn(req, res);
    } catch (error) {
      if (error instanceof ErrorHttp) return json(res, error.status, { error: error.message });
      console.error("[api]", req.method, String(req.url || "").split("?")[0], error);
      return json(res, 500, { error: "La nube tuvo un problema. Intenta de nuevo en un momento." });
    }
  };
}

module.exports = { json, leerCuerpo, consultaDe, listaDeClaves, origenValido, atender, ErrorHttp, CLAVE_VALIDA };
