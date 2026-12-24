/* GUARDA ANTI-BORRADO
   El 29 de junio de 2026 un dispositivo con localStorage vacío subió su
   estado por defecto y borró fotos, notas y momentos. Aunque el cliente ya no
   puede hacerlo, un navegador con el HTML viejo en caché todavía podría: por
   eso la última palabra la tiene el servidor.
   Borrar una foto a mano sigue permitido; lo que se bloquea es el colapso
   masivo y simultáneo de todo el contenido. */
const COLECCIONES = [
  "fotos", "notas", "cartas", "razones", "metas", "suenos", "canciones",
  "recuerdos", "timeline", "momentosEspeciales", "lugares", "series",
  "regalosCatalina", "regalosDiego",
];

const largo = (v) => (Array.isArray(v) ? v.length : 0);
const conFoto = (v, campo) => (Array.isArray(v) ? v.filter((x) => x && x[campo]).length : 0);

/* { largos: {fotos: 19, …}, fotos: 19, fotosTimeline: 6 } de un estado (o de un pedazo). */
function contarContenido(data) {
  const largos = {};
  for (const clave of COLECCIONES) if (data && clave in data) largos[clave] = largo(data[clave]);
  return {
    largos,
    fotos: conFoto(data && data.fotos, "src"),
    fotosTimeline: conFoto(data && data.timeline, "foto"),
  };
}

const tocaContenido = (parche) => COLECCIONES.some((k) => k in parche);
const suma = (largos) => Object.values(largos).reduce((a, n) => a + (Number(n) || 0), 0);

/* `antes` es el conteo de lo guardado; `parche`, lo que llega. */
function motivoDeBloqueo(antes, parche) {
  const nuevo = contarContenido(parche);
  const imagenesAntes = (antes.fotos || 0) + (antes.fotosTimeline || 0);
  const imagenesDespues =
    ("fotos" in parche ? nuevo.fotos : antes.fotos || 0) +
    ("timeline" in parche ? nuevo.fotosTimeline : antes.fotosTimeline || 0);

  // Nunca se borran todas las imágenes de una sola vez.
  if (imagenesAntes > 0 && imagenesDespues === 0) {
    return `el envío deja 0 imágenes cuando había ${imagenesAntes}`;
  }
  // Nunca desaparece más del 60% del contenido en una sola operación.
  const itemsAntes = suma(antes.largos || {});
  const itemsDespues = suma({ ...(antes.largos || {}), ...nuevo.largos });
  if (itemsAntes >= 8 && itemsDespues <= itemsAntes * 0.4) {
    return `el envío reduce el contenido de ${itemsAntes} a ${itemsDespues} elementos`;
  }
  return null;
}

module.exports = { COLECCIONES, contarContenido, tocaContenido, motivoDeBloqueo };
