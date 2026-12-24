#!/usr/bin/env node
/* Prueba las reglas del casino: las devoluciones exactas, y lo que de verdad sale
   al jugar, contra lo que las pantallas dicen. Dura unos segundos.
     node scripts/pruebas/casino.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const archivo = path.join(__dirname, '../../juegos/casino/reglas.js');
const nombres = ['NORMAL', 'APUESTAS', 'LUGARES', 'pagoLugar', 'cobroRuleta', 'rtpRuleta', 'rueda', 'rtpRueda', 'elegirPeso', 'CAJAS', 'sacarDeCaja', 'rtpCajas', 'techoCohete', 'pCohete',
  'pDoble', 'RODILLO', 'pagoLinea', 'giroRodillo', 'rtpTraga', 'tablaTraga', 'multMinas', 'pSegura', 'PLINKO_FILAS', 'PLINKO_RIESGO', 'plinko', 'pPlinko', 'rtpPlinko', 'raspe', 'sortearRaspe', 'rtpRaspe',
  'pagoDados', 'nuevaCarta', 'valorMano', 'multTorre', 'pPiso', 'MODOS_TORRE', 'pMayorIgual', 'pMenorIgual', 'pagoHilo', 'tablaKeno', 'sorteoKeno', 'rtpKeno', 'jugarBaccarat', 'probsBaccarat', 'pagosBaccarat',
  'rtpBaccarat', 'CASCADA', 'jugadaCascada', 'bonoCascada', 'DEVOLUCIONES', 'evaluarPoker', 'mazoBarajado'];
const R = vm.runInNewContext(fs.readFileSync(archivo, 'utf8') + `;({${nombres.join(',')}})`, { module: {}, Math, Object, Array, Set });

let malas = 0, buenas = 0;
const ok = (c, n, d) => { if (c) buenas++; else { malas++; console.log('  ✗ ' + n + (d !== undefined ? ' → ' + JSON.stringify(d) : '')); } };
let semilla = 20261224;
const az = () => { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* cuánto devuelve en promedio, y si calza con lo esperado dentro de 4,5 errores */
function medir(nombre, esperado, jugar, n = 400000) {
  let s = 0, s2 = 0;
  for (let i = 0; i < n; i++) { const x = jugar(); s += x; s2 += x * x; }
  const m = s / n, error = Math.sqrt(Math.max(1e-12, s2 / n - m * m) / n);
  ok(Math.abs(m - esperado) < 4.5 * error + 1e-9, nombre, { medido: +m.toFixed(4), esperado: +esperado.toFixed(4), error: +error.toFixed(4) });
}

for (const s of [0.7, 1, 1.3]) {
  console.log('· suerte ' + s);
  /* lo que paga cada lugar de la ruleta, número por número */
  for (const id of Object.keys(R.LUGARES)) {
    let t = 0; for (let n = 0; n < 37; n++) t += R.cobroRuleta({ [id]: 1 }, n, s);
    ok(t / 37 <= 0.973 * s + 1e-9 && t / 37 > 0.95 * s, 'ruleta ' + id, t / 37);
  }
  ok(Object.keys(R.LUGARES).length === 49 && ['c1', 'c2', 'c3', 'd1'].every(c => R.LUGARES[c].length === 12), 'el paño tiene 49 lugares');
  let mezcla = 0; for (let n = 0; n < 37; n++) mezcla += R.cobroRuleta({ rojo: 5, n7: 2, c1: 3 }, n, s);
  ok(Math.abs(mezcla / 37 / 10 - (0.5 * R.rtpRuleta(s) + 0.2 * R.pagoLugar('n7', s) / 37 + 0.3 * 12 * R.pagoLugar('c1', s) / 37)) < 1e-9, 'varias fichas a la vez pagan la suma');
  for (const n of R.PLINKO_FILAS) for (const r of Object.keys(R.PLINKO_RIESGO)) {
    const t = R.rtpPlinko(s, n, r); ok(R.plinko(s, n, r).length === n + 1 && t > 0.95 * s && t < 0.977 * s, `plinko ${n} ${r}`, t);
  }
  medir('plinko 16 medio', R.rtpPlinko(s, 16, 'medio'), () => { let k = 0; for (let i = 0; i < 16; i++) if (az() < 0.5) k++; return R.plinko(s, 16, 'medio')[k]; }, 60000);
  medir('rueda', R.rtpRueda(s), () => R.elegirPeso(R.rueda(s), az).x);
  medir('cajas', R.rtpCajas(s), () => R.sacarDeCaja(R.CAJAS[2], s, az).v / R.CAJAS[2].precio);
  medir('cohete, retiro en ×2', 2 * R.pCohete(2, s), () => (R.techoCohete(az(), s) >= 2 ? 2 : 0));
  medir('cohete, retiro en ×1,5', 1.5 * R.pCohete(1.5, s), () => (R.techoCohete(az(), s) >= 1.5 ? 1.5 : 0));
  medir('tragamonedas', R.rtpTraga(s), () => R.pagoLinea(R.giroRodillo(az), R.giroRodillo(az), R.giroRodillo(az), s), 900000);
  medir('raspe', R.rtpRaspe(s), () => { const c = R.sortearRaspe(s, az); return c.premio ? c.premio.x : 0; });
  medir('keno 5', R.rtpKeno(s, 5), () => { const sal = R.sorteoKeno(az), k = [3, 8, 21, 30, 40].filter(x => sal.includes(x)).length, f = R.tablaKeno(5, s).find(t => t.k === k); return f ? f.x : 0; }, 60000);
  medir('minas, 3 minas y 4 gemas', R.multMinas(4, 3, s) * [0, 1, 2, 3].reduce((a, k) => a * R.pSegura(k, 3), 1), () => { for (let k = 0; k < 4; k++) if (az() >= R.pSegura(k, 3)) return 0; return R.multMinas(4, 3, s); });
  for (const m of Object.keys(R.MODOS_TORRE)) { const t = R.multTorre(3, m, s) * Math.pow(R.pPiso(m), 3); ok(Math.abs(t - R.NORMAL * s) < 0.01, 'torres ' + m, t); }
  { const p = R.pMayorIgual(4), q = R.pMenorIgual(9); const t = p * q * R.pagoHilo(1 / p / q, s); ok(Math.abs(t - R.NORMAL * s) < 0.01, 'mayor o menor', t); }
  { const pb = R.probsBaccarat(), pg = R.pagosBaccarat(s), n = 200000, c = { jugador: 0, banca: 0, empate: 0 };
    for (let i = 0; i < n; i++) c[R.jugarBaccarat(az).gana]++;
    for (const k of Object.keys(c)) ok(Math.abs(c[k] / n - pb[k]) < 0.006, 'baccarat sale ' + k, [c[k] / n, pb[k]]);
    for (const k of Object.keys(pg)) ok(Math.abs(R.rtpBaccarat(s, k) - R.NORMAL * s) < 0.012, 'baccarat devuelve ' + k, R.rtpBaccarat(s, k)); }
}
console.log('· lluvia de frutas (medida, no exacta)');
medir('las tiradas compradas valen lo que dice la pantalla', R.CASCADA.stats.bono, () => R.bonoCascada(az, 1).x, 30000);
{ let gana = 0, bonos = 0, x = 0; const n = 60000; for (let i = 0; i < n; i++) { const j = R.jugadaCascada(az, 1); if (j.tiradas[0].x > 0) gana++; if (j.gratis) bonos++; x += j.x; }
  ok(Math.abs(gana / n - R.CASCADA.stats.gana) < 0.012, 'gana algo tan seguido como dice', gana / n);
  ok(Math.abs(n / bonos - R.CASCADA.stats.gratisCada) < 45, 'las gratis salen tan seguido como dice', n / bonos);
  ok(x / n > 0.85 && x / n < 1.1, 'y devuelve cerca de 97%', x / n); }
ok(R.evaluarPoker([['10', '♠'], ['J', '♠'], ['Q', '♠'], ['K', '♠'], ['A', '♠']].map(([r, p]) => ({ r, p }))).id === 'real', 'póker: escalera real');
ok(R.evaluarPoker([['A', '♠'], ['2', '♥'], ['3', '♠'], ['4', '♠'], ['5', '♦']].map(([r, p]) => ({ r, p }))).id === 'escalera', 'póker: escalera con as abajo');
ok(R.evaluarPoker([['10', '♠'], ['10', '♥'], ['3', '♠'], ['4', '♠'], ['5', '♦']].map(([r, p]) => ({ r, p }))) === null, 'póker: par de dieces no paga');
ok(R.DEVOLUCIONES(1).every(([, r]) => r > 0.93 && r < 0.99), 'nada devuelve fuera de lo anunciado', R.DEVOLUCIONES(1));
console.log(malas ? `\n${malas} pruebas fallaron de ${malas + buenas}` : `\nCasino: ${buenas} pruebas, todas bien`);
process.exit(malas ? 1 : 0);
