/* Almacén en memoria para el servidor local: mismo contrato que
   api/_lib/almacen-neon.js, sin base de datos. Al cerrar se pierde todo. */
const crypto = require('crypto');
const { contarContenido, tocaContenido, motivoDeBloqueo } = require('../api/_lib/guardia');
const { RAMAS_JUEGOS } = require('../api/_lib/almacen-neon');

/* JSONB no conserva el orden de las claves: la huella tampoco depende de él. */
function canonico(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map((x) => (x === undefined ? 'null' : canonico(x))).join(',') + ']';
  return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canonico(v[k])).join(',') + '}';
}
const version = (v) => (v === undefined ? null : crypto.createHash('md5').update(canonico(v)).digest('hex'));
const copiaDe = (v) => JSON.parse(JSON.stringify(v));

function crearAlmacenMemoria(inicial = {}, { alGuardar = null } = {}) {
  let estado = copiaDe(inicial);
  let actualizado = new Date();
  let copias = [];
  let siguiente = 1;
  const intentos = new Map();

  const versionesDe = (data) => Object.fromEntries(Object.keys(data).map((k) => [k, version(data[k])]));
  const salida = (data) => ({ data: copiaDe(data), versiones: versionesDe(data), updatedAt: actualizado });
  function tocar() { actualizado = new Date(Math.max(Date.now(), actualizado.getTime() + 1)); }
  function copiar(motivo) {
    const c = { id: String(siguiente++), motivo, createdAt: new Date(), data: copiaDe(estado) };
    copias.unshift(c);
    copias = copias.slice(0, 60);
    return c;
  }
  function copiaAutomatica() {
    const hace = Date.now() - 30 * 60000;
    if (Object.keys(estado).length && !copias.some((c) => c.motivo === 'automatico' && c.createdAt.getTime() > hace)) copiar('automatico');
  }

  return {
    async fecha() { return actualizado; },
    async leer({ claves = [], sin = [] } = {}) {
      const data = {};
      for (const k of Object.keys(estado)) if (claves.length ? claves.includes(k) : !sin.includes(k)) data[k] = estado[k];
      return salida(data);
    },
    async marcadores(dia = '') {
      const m = {}, d = {};
      for (const k of RAMAS_JUEGOS) {
        const r = estado[k];
        if (r && r.marcador && typeof r.marcador === 'object') m[k] = copiaDe(r.marcador);
        if (r && r.diario && r.diario[dia] && typeof r.diario[dia] === 'object') d[k] = copiaDe(r.diario[dia]);
      }
      return { marcadores: m, diarios: d, updatedAt: actualizado };
    },
    async guardar(parche, { base = null, forzar = false } = {}) {
      if (!forzar && tocaContenido(parche)) {
        const bloqueo = motivoDeBloqueo(contarContenido(estado), parche);
        if (bloqueo) { copiaAutomatica(); return { bloqueo }; }
      }
      copiaAutomatica();
      const claves = Object.keys(parche);
      if (Object.keys(base || {}).some((k) => version(estado[k]) !== base[k])) return { conflicto: true, ...(await this.leer({ claves })) };
      estado = { ...estado, ...copiaDe(parche) };
      tocar();
      if (alGuardar) alGuardar(claves, Buffer.byteLength(JSON.stringify(parche)));
      return { ok: true, updatedAt: actualizado, versiones: Object.fromEntries(claves.map((k) => [k, version(estado[k])])) };
    },
    async respaldos() {
      const n = (v) => (Array.isArray(v) ? v.length : 0);
      return {
        total: copias.length,
        backups: copias.map((c) => ({ id: c.id, motivo: c.motivo, createdAt: c.createdAt, fotos: n(c.data.fotos), notas: n(c.data.notas), momentos: n(c.data.timeline) })),
      };
    },
    async respaldo(id) { const c = copias.find((x) => x.id === String(id)); return c ? copiaDe(c) : null; },
    async crearRespaldo(motivo) { const c = copiar(motivo); return { id: c.id, createdAt: c.createdAt }; },
    async restaurar(id, { todo = false } = {}) {
      const c = copias.find((x) => x.id === String(id));
      if (!c) return null;
      copiar('antes de restaurar');
      const nuevo = copiaDe(c.data);
      if (!todo) for (const k of RAMAS_JUEGOS) { delete nuevo[k]; if (k in estado) nuevo[k] = estado[k]; }
      estado = nuevo;
      tocar();
      return this.leer({ sin: RAMAS_JUEGOS });
    },
    async esperaDe(huella, tope) {
      const i = intentos.get(huella), falta = i ? i.desde + 900000 - Date.now() : 0;
      return falta > 0 && i.fallos >= tope ? Math.ceil(falta / 1000) : 0;
    },
    async anotarFallo(huella) {
      const i = intentos.get(huella);
      if (i && i.desde + 900000 > Date.now()) i.fallos++; else intentos.set(huella, { fallos: 1, desde: Date.now() });
    },
    async olvidarFallos(huella) { intentos.delete(huella); },
  };
}

module.exports = { crearAlmacenMemoria, version, canonico };
