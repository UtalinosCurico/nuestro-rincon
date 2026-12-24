/* LA LLAVE DEL RINCÓN
   Si en Vercel existe la variable RINCON_LLAVE, la API solo le responde a los
   aparatos que ya la escribieron una vez. Sin la variable, todo sigue abierto
   como siempre: publicar esto no deja a nadie afuera.

   La sesión es una cookie firmada que JavaScript no puede leer. La firma sale
   de la propia llave, así que cambiarla en Vercel cierra todas las sesiones. */
const crypto = require("crypto");

const COOKIE = "rincon";
const DIAS_SESION = 390; // los navegadores no guardan una cookie más de 400 días
const DIAS_RENOVAR = 300; // si le queda menos que esto, se renueva sola

/* Un teléfono pone mayúscula al empezar y un espacio al final: se perdona. */
const normalizar = (t) =>
  String(t == null ? "" : t).normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

const llaveActual = () => normalizar(process.env.RINCON_LLAVE);
const protegido = () => llaveActual().length > 0;

let secretoDe = { llave: null, valor: null };
function secreto() {
  const llave = llaveActual();
  if (secretoDe.llave !== llave) {
    secretoDe = { llave, valor: crypto.scryptSync(llave, "nuestro-rincon/sesion/v1", 32) };
  }
  return secretoDe.valor;
}

const firmar = (texto) => crypto.createHmac("sha256", secreto()).update(texto).digest("base64url");

function iguales(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const llaveCorrecta = (intento) => protegido() && iguales(normalizar(intento), llaveActual());

function leerCookie(req) {
  const crudo = String((req.headers && req.headers.cookie) || "");
  for (const parte of crudo.split(";")) {
    const i = parte.indexOf("=");
    if (i > 0 && parte.slice(0, i).trim() === COOKIE) return parte.slice(i + 1).trim();
  }
  return "";
}

/* Milisegundos que le quedan a la sesión, o 0 si no hay o está adulterada. */
function sesionRestante(req, ahora = Date.now()) {
  const m = leerCookie(req).match(/^v1\.(\d{10,16})\.([A-Za-z0-9_-]{20,60})$/);
  if (!m || !iguales(m[2], firmar("v1." + m[1]))) return 0;
  return Math.max(0, Number(m[1]) - ahora);
}

const esLocal = (req) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(String((req.headers && req.headers.host) || ""));

function ponerCookie(req, res, valor, segundos) {
  const partes = [`${COOKIE}=${valor}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${segundos}`];
  if (!esLocal(req)) partes.push("Secure");
  res.setHeader("Set-Cookie", partes.join("; "));
}

function abrirSesion(req, res, ahora = Date.now()) {
  const vence = String(ahora + DIAS_SESION * 86400000);
  ponerCookie(req, res, `v1.${vence}.${firmar("v1." + vence)}`, DIAS_SESION * 86400);
}

const cerrarSesion = (req, res) => ponerCookie(req, res, "", 0);

/* true si puede pasar. De paso alarga la sesión de quien la usa seguido. */
function tieneAcceso(req, res) {
  if (!protegido()) return true;
  const queda = sesionRestante(req);
  if (!queda) return false;
  if (queda < DIAS_RENOVAR * 86400000) abrirSesion(req, res);
  return true;
}

/* Quién está probando llaves, sin guardar su IP. */
function huella(req) {
  const cab = req.headers || {};
  const ip = String(cab["x-real-ip"] || cab["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "?").split(",")[0].trim();
  return crypto.createHmac("sha256", secreto()).update("ip:" + ip).digest("base64url").slice(0, 24);
}

module.exports = { protegido, llaveCorrecta, tieneAcceso, abrirSesion, cerrarSesion, sesionRestante, huella, COOKIE };
