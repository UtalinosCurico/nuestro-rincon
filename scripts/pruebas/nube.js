#!/usr/bin/env node
/* Dos teléfonos escribiendo la MISMA rama a la vez, con el juegos/comun/nube.js
   de verdad y los handlers reales. Antes de este módulo se perdían cambios. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { crearServidor } = require('../servidor-local');
const { crearAlmacenMemoria } = require('../almacen-memoria');

const codigo = fs.readFileSync(path.join(__dirname, '../../juegos/comun/nube.js'), 'utf8');
let malas = 0;
const ok = (c, n, d) => { if (c) console.log('  ✓ ' + n); else { malas++; console.log('  ✗ ' + n + (d !== undefined ? ' → ' + JSON.stringify(d) : '')); } };

function telefono(base, demora, guardado = new Map()) {
  const avisos = [], oyentes = {}, recargas = { n: 0 };
  const oir = (t, f) => { (oyentes[t] = oyentes[t] || []).push(f); };
  const ctx = {
    setTimeout, clearTimeout, AbortController, Math, Object, JSON, Promise, Error,
    fetch: async (u, o) => { await new Promise((s) => setTimeout(s, Math.random() * demora)); return fetch(base + u, o); },
    window: { dispatchEvent: (e) => avisos.push(e.type), addEventListener: oir }, CustomEvent: class { constructor(t) { this.type = t; } },
    document: { hidden: false, getElementById: () => ({}), createElement: () => ({}), addEventListener: oir },
    localStorage: { getItem: (k) => (guardado.has(k) ? guardado.get(k) : null), setItem: (k, v) => guardado.set(k, String(v)) },
    location: { reload: () => { recargas.n++; } },
  };
  vm.createContext(ctx); vm.runInContext(codigo, ctx);
  return { nube: ctx.RinconNube, avisos, recargas, emitir: (t, e = {}) => (oyentes[t] || []).forEach((f) => f(e)), ocultar: (v) => { ctx.document.hidden = v; } };
}

(async () => {
  const db = crearAlmacenMemoria({ casino: { canjes: [], marcador: {} } });
  const s = crearServidor(db);
  await new Promise((r) => s.listen(0, r));
  const base = 'http://localhost:' + s.address().port;
  const a = telefono(base, 6), b = telefono(base, 6);
  const agregar = (t, quien, n) => t.nube.escribir('casino', async () => {
    const o = (await t.nube.leer('casino')) || {};
    o.canjes.push(quien + n); o.marcador[quien] = n;
    return o;
  });
  for (let i = 0; i < 25; i++) await Promise.all([agregar(a, 'a', i), agregar(b, 'b', i)]);
  const fin = (await db.leer({ claves: ['casino'] })).data.casino;
  ok(fin.canjes.length === 50 && new Set(fin.canjes).size === 50, '50 cambios simultáneos de dos teléfonos: quedan los 50, sin repetidos', fin.canjes.length);
  ok(fin.marcador.a === 24 && fin.marcador.b === 24, 'cada uno conserva lo suyo');

  /* la prueba de que la prueba sirve: con el método antiguo se pierden */
  const db2 = crearAlmacenMemoria({ casino: { canjes: [] } });
  const s2 = crearServidor(db2);
  await new Promise((r) => s2.listen(0, r));
  const b2 = 'http://localhost:' + s2.address().port;
  const viejo = async (q, n) => {
    const o = (await (await fetch(b2 + '/api/estado?claves=casino')).json()).data.casino;
    await new Promise((r) => setTimeout(r, Math.random() * 6));
    o.canjes.push(q + n);
    await fetch(b2 + '/api/estado', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { casino: o } }) });
  };
  for (let i = 0; i < 25; i++) await Promise.all([viejo('a', i), viejo('b', i)]);
  const n = (await db2.leer({})).data.casino.canjes.length;
  ok(n < 50, `(con el método anterior habrían quedado solo ${n} de 50)`);

  /* sin llave: avisa una vez y no revienta */
  require('../../api/_lib/almacen').usarAlmacen(db);
  process.env.RINCON_LLAVE = 'x';
  const c = telefono(base, 1);
  let errores = 0;
  for (let i = 0; i < 3; i++) await c.nube.leer('casino').catch(() => errores++);
  ok(errores === 3 && c.avisos.join() === 'rincon:llave', 'sin la llave el juego sigue y avisa una sola vez', c.avisos);
  delete process.env.RINCON_LLAVE;

  /* un juego abierto no cambia de dueño aunque en la portada elijan a la otra persona */
  const aparato = new Map([['rinconQuien', 'Catalina']]);
  const j = telefono(base, 1, aparato), portada = telefono(base, 1, aparato);
  ok(j.nube.quien() === 'Catalina', 'el juego lee quién es al abrirse');
  aparato.set('rinconQuien', 'Diego');
  ok(j.nube.quien() === 'Catalina', 'si cambian de persona en otra pestaña, sigue guardando con quien lo abrió');
  j.ocultar(true); j.emitir('visibilitychange');
  ok(j.recargas.n === 0, 'escondido no se recarga');
  j.ocultar(false); j.emitir('visibilitychange');
  ok(j.recargas.n === 1, 'al volver a mirarlo se recarga con la persona nueva');
  j.emitir('pageshow', { persisted: true });
  ok(j.recargas.n === 2, 'también si vuelve desde la memoria del navegador');
  portada.emitir('visibilitychange');
  ok(portada.recargas.n === 0, 'la portada, que no pregunta por aquí, no se recarga');
  j.nube.fijarQuien('Diego'); j.emitir('visibilitychange');
  ok(j.nube.quien() === 'Diego' && aparato.get('rinconQuien') === 'Diego' && j.recargas.n === 2, 'elegir persona dentro del juego vale al tiro y no recarga');
  s.closeAllConnections(); s2.closeAllConnections(); s.close(); s2.close();
  console.log(malas ? malas + ' fallas' : 'Nube: todo bien');
  process.exit(malas ? 1 : 0);
})();
