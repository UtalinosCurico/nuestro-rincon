#!/usr/bin/env node
/* La mezcla de tres vías de la portada: casos con nombre y luego miles al azar. */
const { fusionar, fusionarRama, jsonCanonico } = require('../../portada/fusion');
let malas = 0, buenas = 0;
const c = (v) => JSON.parse(JSON.stringify(v));
const ok = (cond, n, d) => { if (cond) buenas++; else { malas++; if (malas < 12) console.log('  ✗ ' + n + (d !== undefined ? ' → ' + JSON.stringify(d) : '')); } };
const igual = (a, b, n) => ok(jsonCanonico(a) === jsonCanonico(b), n, a);

const N = (t, de = 'Diego') => ({ de, texto: t, fecha: '1' });
const base = [N('hola mundo'), N('segunda nota'), N('tercera nota')];
igual(fusionar(base, [...base, N('mía')], [...base, N('suya', 'Catalina')]), [...base, N('suya', 'Catalina'), N('mía')], 'los dos agregan: quedan las dos');
igual(fusionar(base, base.slice(1), [...base, N('suya')]), [...base.slice(1), N('suya')], 'yo borro y el otro agrega');
igual(fusionar(base, base.slice(1), base.slice(0, 2)), [base[1]], 'cada uno borra una distinta');
{ const m = c(base); m[0].texto = 'hola mundo editado'; const s = c(base); s[2].texto = 'tercera nota editada';
  igual(fusionar(base, m, s), [m[0], base[1], s[2]], 'cada uno edita una distinta'); }
{ const F = (i, x = {}) => ({ src: 'https://b/' + i + '.jpg', caption: '', fav: false, ...x }); const b = [F(1), F(2), F(3)];
  const m = [F(1), F(2, { fav: true }), F(3)], s = [F(1, { caption: 'playa' }), F(2, { caption: 'cerro' }), F(3), F(4)];
  igual(fusionar(b, m, s), [F(1, { caption: 'playa' }), F(2, { caption: 'cerro', fav: true }), F(3), F(4)], 'favorita aquí, textos y foto nueva allá'); }
igual(fusionar({ a: 1, b: { x: 1 } }, { a: 2, b: { x: 1 } }, { a: 1, b: { x: 1, y: 2 } }), { a: 2, b: { x: 1, y: 2 } }, 'objetos anidados');
igual(fusionar({ a: 1, b: 2 }, { a: 1 }, { a: 1, b: 2, c: 3 }), { a: 1, c: 3 }, 'borrar una clave se respeta');
igual(fusionar(['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c']), ['a', 'b', 'c'], 'lo mismo agregado por los dos no se duplica');
igual(fusionar({ Catalina: 'x', Diego: 'y' }, { Catalina: 'x', Diego: 'yo' }, { Catalina: 'ella', Diego: 'y' }), { Catalina: 'ella', Diego: 'yo' }, 'los estados de cada uno');
{ const b = { fecha: '2026-12-23', texto: 'P0', usadas: ['P0'], respuestas: { '2026-12-23': { pregunta: 'P0', Catalina: 'a', Diego: 'b' } } };
  const m = { fecha: '2026-12-24', texto: 'PM', usadas: ['P0', 'PM'], respuestas: { ...c(b.respuestas), '2026-12-24': { pregunta: 'PM', Catalina: '', Diego: 'mi respuesta' } } };
  const s = { fecha: '2026-12-24', texto: 'PS', usadas: ['P0', 'PS'], respuestas: { ...c(b.respuestas), '2026-12-24': { pregunta: 'PS', Catalina: 'la suya', Diego: '' } } };
  const r = fusionarRama('preguntaDia', b, m, s);
  ok(r.texto === 'PS' && r.respuestas['2026-12-24'].pregunta === 'PS' && r.respuestas['2026-12-24'].Catalina === 'la suya' && r.respuestas['2026-12-24'].Diego === 'mi respuesta' && r.usadas.length === 3, 'pregunta del día: vale la primera y no se pierde ninguna respuesta', r); }

/* Al azar: ningún agregado se pierde y ningún borrado revive. */
let semilla = 7; const rnd = () => ((semilla = (semilla * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const entre = (n) => Math.floor(rnd() * n);
let id = 0;
for (let v = 0; v < 6000; v++) {
  const b = Array.from({ length: entre(9) }, () => ({ texto: 'elemento número ' + (++id), listo: false, id }));
  const edita = (quien) => {
    const l = c(b), hecho = { nuevos: [], borrados: [], editados: new Map() };
    for (let k = entre(4); k > 0; k--) {
      const que = entre(3);
      if (que === 0 || !l.length) { const x = { texto: quien + ' agrega ' + (++id), listo: false, id }; l.splice(rnd() < .8 ? l.length : entre(l.length + 1), 0, x); hecho.nuevos.push(x.id); }
      else if (que === 1) { const [x] = l.splice(entre(l.length), 1); if (hecho.nuevos.includes(x.id)) hecho.nuevos = hecho.nuevos.filter((i) => i !== x.id); else hecho.borrados.push(x.id); hecho.editados.delete(x.id); }
      else { const x = l[entre(l.length)]; x.listo = !x.listo; if (!hecho.nuevos.includes(x.id)) hecho.editados.set(x.id, x.listo); }
    }
    return [l, hecho];
  };
  const [m, hm] = edita('A'), [s, hs] = edita('B');
  const r = fusionar(b, m, s), ids = r.map((x) => x.id);
  ok(new Set(ids).size === ids.length, 'sin duplicados', { b, m, s, r });
  for (const n of [...hm.nuevos, ...hs.nuevos]) ok(ids.includes(n), 'se perdió un agregado', { n, b, m, s, r });
  for (const n of hm.borrados) if (!hs.editados.has(n)) ok(!ids.includes(n), 'revivió algo borrado', { n, b, m, s, r });
  for (const x of b) if (!hm.borrados.includes(x.id) && !hs.borrados.includes(x.id)) ok(ids.includes(x.id), 'se perdió algo que nadie borró', { x, m, s, r });
  /* converge: el otro teléfono, al recibir esto, no tiene nada más que subir */
  igual(fusionar(s, s, r), r, 'converge');
}
console.log(malas ? malas + ' fallas' : `Mezcla: ${buenas} comprobaciones, todas bien`);
process.exit(malas ? 1 : 0);
