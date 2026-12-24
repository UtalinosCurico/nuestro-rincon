#!/usr/bin/env node
/* Prueba la API completa por HTTP: los handlers reales de `api/` sobre el
   almacén en memoria y, si hay un PGlite a mano, sobre un Postgres de verdad.
     node scripts/pruebas/api.js
     PGLITE=/ruta/a/@electric-sql/pglite/dist/index.js node scripts/pruebas/api.js
   No toca Neon ni producción. */
const { crearServidor } = require('../servidor-local');
const { crearAlmacenMemoria } = require('../almacen-memoria');
const { crearAlmacenNeon } = require('../../api/_lib/almacen-neon');
const { usarAlmacen } = require('../../api/_lib/almacen');

let malas = 0, buenas = 0;
function ok(cond, nombre, detalle) {
  if (cond) { buenas++; return; }
  malas++;
  console.log('  ✗ ' + nombre + (detalle !== undefined ? ' → ' + JSON.stringify(detalle) : ''));
}

/* El cliente de Neon, imitado sobre PGlite: plantilla etiquetada perezosa y transaction([...]). */
function clienteDe(db) {
  const consulta = (texto, valores) => ({
    texto, valores,
    then(si, no) { return db.query(texto, valores).then((r) => r.rows).then(si, no); },
  });
  const sql = (partes, ...valores) => consulta(partes.reduce((t, p, i) => t + p + (i < valores.length ? '$' + (i + 1) : ''), ''), valores);
  sql.transaction = (lista) => db.transaction(async (tx) => {
    const salida = [];
    for (const q of lista) salida.push((await tx.query(q.texto, q.valores)).rows);
    return salida;
  });
  return sql;
}

const FOTO = { src: 'https://x/1.jpg', caption: 'a', fav: false };
const ESTADO = {
  frase: 'hola', fotos: [FOTO, { ...FOTO, src: 'https://x/2.jpg' }],
  notas: [{ de: 'Diego', texto: 'uno' }], timeline: [{ fecha: '2025-12-28', titulo: 't', foto: 'https://x/3.jpg' }],
  razones: ['a', 'b', 'c', 'd', 'e'], casino: { marcador: { Diego: { fichas: 10 } }, respaldo: { Diego: { save: { x: 'y'.repeat(2000) } } } },
  michi: { marcador: { Catalina: { nivel: 14 } }, respaldo: {} }, invernadero: { respaldo: {} },
};

async function probar(nombre, db) {
  console.log('· ' + nombre);
  delete process.env.RINCON_LLAVE;
  usarAlmacen(db);
  const servidor = crearServidor(db);
  await new Promise((r) => servidor.listen(0, r));
  const base = 'http://localhost:' + servidor.address().port;
  const pedir = async (ruta, op = {}) => {
    const r = await fetch(base + ruta, {
      method: op.cuerpo !== undefined || op.crudo !== undefined ? 'POST' : (op.metodo || 'GET'),
      headers: { 'Content-Type': 'application/json', ...(op.cookie ? { Cookie: op.cookie } : {}), ...(op.cabeceras || {}) },
      body: op.crudo !== undefined ? op.crudo : op.cuerpo !== undefined ? JSON.stringify(op.cuerpo) : undefined,
    });
    return { status: r.status, cookie: r.headers.get('set-cookie'), json: await r.json().catch(() => null) };
  };
  const guardar = (data, extra = {}) => pedir('/api/estado', { cuerpo: { data, ...extra } });

  /* lectura y guardado */
  let r = await pedir('/api/estado');
  ok(r.status === 200 && Object.keys(r.json.data).length === 0, 'una base nueva responde vacía y crea sus tablas', r);
  r = await guardar(ESTADO);
  ok(r.status === 200 && r.json.ok && r.json.versiones.frase, 'guarda y devuelve versiones', r.json);
  r = await pedir('/api/estado');
  ok(JSON.stringify(r.json.data.razones) === JSON.stringify(ESTADO.razones) && r.json.data.casino.respaldo.Diego.save.x.length === 2000, 'lee lo mismo que guardó');
  r = await pedir('/api/estado?sin=casino,michi,invernadero');
  ok(!('casino' in r.json.data) && r.json.data.frase === 'hola' && !('casino' in r.json.versiones), '?sin deja fuera las ramas pedidas', Object.keys(r.json.data));
  r = await pedir('/api/estado?claves=casino,noexiste');
  ok(Object.keys(r.json.data).join() === 'casino' && Object.keys(r.json.versiones).join() === 'casino', '?claves trae solo esas', r.json.versiones);
  r = await pedir('/api/estado?solo=marcadores');
  ok(r.json.marcadores.casino.Diego.fichas === 10 && r.json.marcadores.michi.Catalina.nivel === 14 && !('invernadero' in r.json.marcadores), '?solo=marcadores trae el resumen sin respaldos', r.json);
  await guardar({ metro: { marcador: { Diego: { record: 5 } }, diario: { '2026-12-24': { Diego: { pasajeros: 77 } }, '2026-12-23': { Diego: { pasajeros: 1 } } } } });
  r = await pedir('/api/estado?solo=marcadores&dia=2026-12-24');
  ok(r.json.diarios.metro.Diego.pasajeros === 77 && !('casino' in r.json.diarios) && r.json.marcadores.metro.Diego.record === 5, '&dia agrega solo los desafíos de ese día', r.json.diarios);
  r = await pedir("/api/estado?solo=marcadores&dia=x'--");
  ok(r.status === 200 && Object.keys(r.json.diarios).length === 0, 'un día raro no rompe nada', r.json);
  const f1 = (await pedir('/api/estado?solo=fecha')).json.updatedAt;
  await guardar({ frase: 'otra' });
  const f2 = (await pedir('/api/estado?solo=fecha')).json.updatedAt;
  ok(f1 && f2 && f1 !== f2, 'la fecha cambia al guardar', [f1, f2]);
  r = await pedir('/api/estado');
  ok(r.json.data.frase === 'otra' && r.json.data.notas.length === 1, 'guardar una rama no toca las demás');

  /* versiones: nadie pisa a nadie */
  const v0 = r.json.versiones;
  const a = await guardar({ notas: [...ESTADO.notas, { de: 'Catalina', texto: 'dos' }] }, { base: { notas: v0.notas } });
  ok(a.status === 200, 'con la versión al día, guarda', a.json);
  const b = await guardar({ notas: [...ESTADO.notas, { de: 'Diego', texto: 'tres' }] }, { base: { notas: v0.notas } });
  ok(b.status === 409 && b.json.conflicto && b.json.data.notas.length === 2 && b.json.versiones.notas === a.json.versiones.notas, 'con una versión vieja avisa y devuelve lo que hay', b.json);
  const c = await guardar({ notas: [...b.json.data.notas, { de: 'Diego', texto: 'tres' }] }, { base: { notas: b.json.versiones.notas } });
  ok(c.status === 200 && (await pedir('/api/estado?claves=notas')).json.data.notas.length === 3, 'mezclando y reintentando quedan las tres notas');
  r = await guardar({ metas: [{ texto: 'm' }] }, { base: { metas: null } });
  ok(r.status === 200, 'una rama que no existía se crea con base null', r.json);
  r = await guardar({ metas: [] }, { base: { metas: null } });
  ok(r.status === 409, 'y si ya existe, base null es conflicto', r.json);
  r = await guardar({ frase: 'z', metas: [] }, { base: { frase: 'mentira' } });
  ok(r.status === 409 && (await pedir('/api/estado?claves=frase,metas')).json.data.metas.length === 1, 'un conflicto no guarda nada a medias', r.json);

  /* diez guardados a la vez sobre ramas distintas: antes se perdían */
  await Promise.all(Array.from({ length: 10 }, (_, i) => guardar({ ['rama' + i]: { n: i } })));
  r = await pedir('/api/estado');
  ok(Array.from({ length: 10 }, (_, i) => r.json.data['rama' + i]?.n === i).every(Boolean), 'diez guardados simultáneos quedan los diez');

  /* guarda anti-borrado */
  r = await guardar({ fotos: [], timeline: [] });
  ok(r.status === 409 && /0 imágenes/.test(r.json.motivo) && !r.json.conflicto, 'no deja borrar todas las fotos de una vez', r.json);
  r = await guardar({ razones: [], notas: [], fotos: [FOTO], timeline: [], metas: [] });
  ok(r.status === 409 && /reduce el contenido/.test(r.json.motivo), 'ni la mayoría del contenido', r.json);
  r = await guardar({ fotos: [FOTO] });
  ok(r.status === 200, 'borrar una foto sí se puede', r.json);
  r = await guardar({ fotos: [], timeline: [] }, { forzar: true });
  ok(r.status === 200, 'forzar se salta la guarda', r.json);
  await guardar({ fotos: ESTADO.fotos, timeline: ESTADO.timeline });

  /* envíos malos */
  ok((await pedir('/api/estado', { crudo: '{malo' })).status === 400, 'JSON roto → 400');
  ok((await guardar([1])).status === 400 && (await pedir('/api/estado', { cuerpo: { data: null } })).status === 400, 'data que no es objeto → 400');
  ok((await pedir('/api/estado', { crudo: '{"data":{"__proto__":{"x":1}}}' })).status === 400, 'nombres raros de rama → 400');
  ok((await pedir('/api/estado', { cuerpo: { data: { frase: 'x' } }, cabeceras: { Origin: 'https://otra.cl' } })).status === 403, 'un POST desde otra página → 403');
  ok((await pedir('/api/estado', { cuerpo: { data: { frase: 'ok' } }, cabeceras: { Origin: base } })).status === 200, 'desde la misma página → 200');
  ok((await pedir('/api/estado', { metodo: 'DELETE' })).status === 405, 'método no permitido → 405');

  /* respaldos */
  r = await pedir('/api/backups', { cuerpo: { accion: 'crear', motivo: 'prueba' } });
  const idCopia = r.json.id;
  ok(r.status === 200 && idCopia, 'crea un respaldo', r.json);
  await guardar({ frase: 'después', casino: { marcador: { Diego: { fichas: 999 } } } });
  r = await pedir('/api/backups');
  ok(r.json.total >= 2 && r.json.backups[0].id === idCopia && r.json.backups[0].fotos === 2, 'los lista del más nuevo al más viejo', r.json.backups.slice(0, 2));
  ok((await pedir('/api/backups?id=' + idCopia)).json.data.frase === 'ok', 'muestra uno sin tocar nada');
  r = await pedir('/api/backups', { cuerpo: { accion: 'restaurar', id: idCopia } });
  ok(r.status === 200 && r.json.data.frase === 'ok' && !('casino' in r.json.data) && r.json.versiones.frase, 'restaura la página', r.json && Object.keys(r.json));
  r = await pedir('/api/estado?claves=casino,frase');
  ok(r.json.data.casino.marcador.Diego.fichas === 999, 'sin devolver los juegos atrás en el tiempo', r.json.data);
  r = await pedir('/api/backups', { cuerpo: { accion: 'restaurar', id: idCopia, todo: true } });
  ok((await pedir('/api/estado?claves=casino')).json.data.casino.marcador.Diego.fichas === 10, 'con todo:true también los juegos');
  ok((await pedir('/api/backups')).json.backups.some((x) => x.motivo === 'antes de restaurar'), 'antes de restaurar guarda lo que había');
  ok((await pedir('/api/backups', { cuerpo: { accion: 'restaurar', id: "1' OR '1'='1" } })).status === 404, 'un id raro no encuentra nada');

  /* la llave */
  r = await pedir('/api/entrar');
  ok(r.json.protegido === false && r.json.adentro === true, 'sin RINCON_LLAVE todo sigue abierto', r.json);
  process.env.RINCON_LLAVE = 'La Tarde en el Cerro';
  r = await pedir('/api/entrar');
  ok(r.json.protegido === true && r.json.adentro === false, 'con RINCON_LLAVE pide entrar', r.json);
  for (const [ruta, op] of [['/api/estado'], ['/api/estado?solo=fecha'], ['/api/estado', { cuerpo: { data: { frase: 'x' } } }], ['/api/backups'], ['/api/backups', { cuerpo: { accion: 'crear' } }], ['/api/upload', { cuerpo: {} }]]) {
    const x = await pedir(ruta, op);
    ok(x.status === 401 && x.json.llave === true && !x.json.data, 'sin sesión no entrega nada: ' + (op ? 'POST ' : 'GET ') + ruta, x);
  }
  ok((await pedir('/api/entrar', { cuerpo: { llave: 'otra' } })).status === 401, 'una llave mala no entra');
  r = await pedir('/api/entrar', { cuerpo: { llave: ' la tarde  en el cerro ' } });
  const cookie = (r.cookie || '').split(';')[0];
  ok(r.status === 200 && /HttpOnly/.test(r.cookie) && /SameSite=Lax/.test(r.cookie), 'la buena entra, aunque cambien mayúsculas o espacios', r);
  ok((await pedir('/api/estado', { cookie })).json.data.frase === 'ok', 'con la sesión lee');
  ok((await pedir('/api/estado', { cookie, cuerpo: { data: { frase: 'mía' } } })).status === 200, 'y guarda');
  ok((await pedir('/api/estado', { cookie: cookie.slice(0, -2) + 'xx' })).status === 401, 'una cookie adulterada no sirve');
  const [, vence, firma] = cookie.split('=')[1].split('.');
  ok((await pedir('/api/estado', { cookie: `rincon=v1.${Number(vence) + 1000}.${firma}` })).status === 401, 'ni una con la fecha estirada');
  for (let i = 0; i < 8; i++) await pedir('/api/entrar', { cuerpo: { llave: 'no' + i } });
  r = await pedir('/api/entrar', { cuerpo: { llave: 'la tarde en el cerro' } });
  ok(r.status === 429 && r.json.espera > 0 && r.json.espera <= 900, 'tras 8 fallos hay que esperar', r.json);
  ok((await pedir('/api/estado', { cookie })).status === 200, 'pero quien ya entró sigue adentro');
  process.env.RINCON_LLAVE = 'otra llave';
  ok((await pedir('/api/estado', { cookie })).status === 401, 'cambiar la llave cierra las sesiones');
  delete process.env.RINCON_LLAVE;
  await new Promise((s) => servidor.close(s));
  servidor.closeAllConnections?.();
}

/* La poda de copias solo existe en SQL: se prueba con fechas inventadas. */
async function probarPoda(db, sql) {
  await db.query(`DELETE FROM rincon_backups`);
  await db.query(`INSERT INTO rincon_backups (estado_id, data, motivo, created_at)
    SELECT 'catalina-diego', '{}'::jsonb, 'automatico', now() - make_interval(hours => h * 6) FROM generate_series(1, 1600) h`);
  await db.query(`INSERT INTO rincon_backups (estado_id, data, motivo, created_at)
    SELECT 'catalina-diego', '{}'::jsonb, 'manual', now() - make_interval(days => d * 5) FROM generate_series(1, 100) d`);
  await crearAlmacenNeon(sql).crearRespaldo('antes de fusionar');
  const q = async (w) => (await db.query(`SELECT count(*)::int AS n FROM rincon_backups WHERE ${w}`)).rows[0].n;
  const auto = await q(`motivo = 'automatico'`), manual = await q(`motivo <> 'automatico'`);
  const dias = (await db.query(`SELECT count(DISTINCT date_trunc('day', created_at))::int AS n FROM rincon_backups WHERE motivo = 'automatico' AND created_at > now() - interval '59 days'`)).rows[0].n;
  const meses = (await db.query(`SELECT count(DISTINCT date_trunc('month', created_at))::int AS n FROM rincon_backups WHERE motivo = 'automatico'`)).rows[0].n;
  ok(manual === 80, 'poda: quedan las 80 manuales más nuevas', manual);
  ok(await q(`motivo = 'automatico' AND created_at > now() - make_interval(hours => 80 * 6 + 1)`) === 80, 'poda: no se toca ninguna de las 80 automáticas más nuevas');
  ok(dias >= 59, 'poda: una automática por día en los últimos 60 días', dias);
  ok(meses >= 13, 'poda: una por mes para siempre', meses);
  ok(auto < 160, 'poda: y el total no crece sin fin', auto);
  console.log(`  poda: de 1.701 copias quedan ${auto} automáticas y ${manual} manuales`);
}

(async () => {
  await probar('almacén en memoria', crearAlmacenMemoria());
  if (process.env.PGLITE) {
    const { PGlite } = await import(require('url').pathToFileURL(require('path').resolve(process.env.PGLITE)).href);
    const pg = new PGlite();
    const sql = clienteDe(pg);
    await probar('Postgres (PGlite), el SQL de producción', crearAlmacenNeon(sql));
    await probarPoda(pg, sql);
    await pg.close();
  } else console.log('· sin PGLITE: el SQL de producción no se probó en esta pasada');
  console.log(malas ? `\n${malas} pruebas fallaron de ${malas + buenas}` : `\nAPI: ${buenas} pruebas, todas bien`);
  process.exit(malas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
