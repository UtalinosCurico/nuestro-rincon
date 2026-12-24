/* ============================================================
   LOS JUEGOS — cada uno se registra en JUEGOS (ver en nucleo.js qué
   partes tiene). Lo que paga sale siempre de reglas.js, con el factor
   de suerte del momento en que se apostó.
   Regla de oro: el resultado se decide y se paga por reloj, nunca por
   una animación. `alSalir` paga lo que quede en el aire al cerrar.
   ============================================================ */
const espera = t => new Promise(r => setTimeout(r, t));
const tablaHTML = filas => `<table class="tabla">${filas.map(([a, b, c]) => `<tr><td>${a}</td>${c != null ? `<td>${c}</td>` : ''}<td>${b}</td></tr>`).join('')}</table>`;
const segmentos = (nombre, ops, sel) => `<div class="segmentos" role="group">${ops.map(([id, n]) => `<button data-${nombre}="${id}" aria-pressed="${String(id) === String(sel)}">${n}</button>`).join('')}</div>`;
const alElegir = (nombre, fn) => document.querySelectorAll(`#mandos [data-${nombre}]`).forEach(b => b.onclick = () => { Sonido.play('tap'); fn(b.dataset[nombre]); });

/* ---------- RULETA: el paño entero; al girar, la rueda baja encima ---------- */
let rFichas = {}, rOrden = [], rAnterior = null, rValor = 50, rHist = [], rGiro = null, rAngulo = 0, rLienzo = null, rImagen = null;
const totalPaño = f => Object.values(f).reduce((a, b) => a + b, 0);
const DICHO = { rojo: 'Rojo', negro: 'Negro', d1: 'Primera docena', d2: 'Segunda docena', d3: 'Tercera docena', c1: 'Primera columna', c2: 'Segunda columna', c3: 'Tercera columna' };
function lugarHTML(id, txt, cls, estilo) { const m = rFichas[id]; return `<button class="lugar ${cls}" data-lugar="${id}" style="${estilo}" aria-label="${DICHO[id] || txt}, paga ${fmtX(pagoLugar(id, 1))}${m ? `, ${m} apostadas` : ''}">${txt}${m ? fichaHTML(m, 'mini') : ''}</button>`; }
function pañoHTML() {
  const fuera = [['bajo', '1–18'], ['par', 'Par'], ['rojo', sim('rombo')], ['negro', sim('rombo')], ['impar', 'Impar'], ['alto', '19–36']];
  let h = '<div class="ultimos">' + (rHist.length ? rHist.slice(0, 5).map(n => `<span class="num ${colorDe(n)}">${n}</span>`).join('') : '<small>Toca para poner fichas</small>') + '</div>' + lugarHTML('n0', '0', 'num v', 'grid-area:1/3/2/6');
  fuera.forEach(([id, t], i) => { h += lugarHTML(id, t, 'fuera ' + id, `grid-area:${2 + i * 2}/1/${4 + i * 2}/2`); });
  ['1ª 12', '2ª 12', '3ª 12'].forEach((t, i) => { h += lugarHTML('d' + (i + 1), t, 'fuera docena', `grid-area:${2 + i * 4}/2/${6 + i * 4}/3`); });
  for (let n = 1; n <= 36; n++) h += lugarHTML('n' + n, String(n), 'num ' + colorDe(n), `grid-area:${2 + Math.floor((n - 1) / 3)}/${3 + (n - 1) % 3}`);
  for (let c = 1; c <= 3; c++) h += lugarHTML('c' + c, '2 a 1', 'fuera', `grid-area:14/${2 + c}`);
  return h;
}
function repintarPaño() { const p = $('#pano'); if (!p) return; p.innerHTML = pañoHTML(); conectarPaño(); pintarMandos(); }
function conectarPaño() {
  document.querySelectorAll('[data-lugar]').forEach(b => b.onclick = () => {
    if (rGiro) return;
    if (totalPaño(rFichas) + rValor > C.fichas) return aviso('No te alcanzan las fichas');
    const id = b.dataset.lugar; rFichas[id] = (rFichas[id] || 0) + rValor; rOrden.push([id, rValor]);
    Sonido.play('ficha'); vibrar(8); repintarPaño();
  });
}
function imagenRueda(R) {
  if (rImagen && rImagen.R === R) return rImagen.cv;
  const k = 2, cv = document.createElement('canvas'); cv.width = cv.height = R * 2 * k; const g = cv.getContext('2d'); g.scale(k, k); g.translate(R, R);
  const aro = (r, a, b) => { const d = g.createLinearGradient(-r, -r, r, r); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  aro(R, '#8a5a30', '#3b1f0e'); aro(R * .84, '#ffe59a', '#a5690f'); aro(R * .825, '#1a120c', '#1a120c');
  const a = 6.283185 / 37;
  ORDEN.forEach((n, i) => {
    g.save(); g.rotate(i * a); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * .82, -Math.PI / 2 - a / 2, -Math.PI / 2 + a / 2); g.closePath(); g.fillStyle = { v: '#259a58', r: '#c5303a', n: '#1b191e' }[colorDe(n)]; g.fill(); g.strokeStyle = '#d9a94a'; g.lineWidth = .8; g.stroke();
    g.fillStyle = '#fff'; g.font = `600 ${(R * .085).toFixed(1)}px "Barlow Condensed", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, -R * .755); g.restore();
  });
  g.strokeStyle = '#d9a94a'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, R * .69, 0, 7); g.stroke();
  aro(R * .53, '#9b6a3a', '#4a2812'); aro(R * .34, '#7d5229', '#5a3216');
  g.strokeStyle = '#f0c763'; g.lineCap = 'round'; g.lineWidth = R * .045; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R * .27); g.stroke(); g.fillStyle = '#ffe59a'; g.beginPath(); g.arc(0, -R * .27, R * .04, 0, 7); g.fill(); g.restore(); }
  aro(R * .09, '#fff0ab', '#b0701a');
  rImagen = { R, cv }; return cv;
}
function dibujarRuleta(g, w, h, dt, t) {
  const R = Math.min(w, h) * .47, G = rGiro, cx = w / 2, cy = h / 2;
  rAngulo -= dt * (G ? .9 : .22);
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = '#3b1f0e'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(cx, cy); g.rotate(rAngulo); g.drawImage(imagenRueda(Math.round(R)), -R, -R, R * 2, R * 2); g.restore();
  if (G) {
    const u = Math.min(1, (performance.now() - G.t0) / G.T), a = 6.283185 / 37, v = Math.max(0, (u - .58) / .42);
    const ang = rAngulo + G.i * a - 6.283185 * 6 * Math.pow(1 - u, 2.4), r = R * (.755 - .115 + (.915 - .64) * (u < .58 ? 1 : (1 - v) * (1 - v) * Math.abs(Math.cos(v * 10.2))));
    const x = cx + Math.sin(ang) * r, y = cy - Math.cos(ang) * r;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x + 2, y + 3, R * .037, 0, 7); g.fill();
    const d = g.createRadialGradient(x - R * .012, y - R * .014, 0, x, y, R * .04); d.addColorStop(0, '#fff'); d.addColorStop(1, '#c9c4b8'); g.fillStyle = d; g.beginPath(); g.arc(x, y, R * .037, 0, 7); g.fill();
  }
}
function pagarRuleta() {
  const G = rGiro; if (!G || G.pagado) return; G.pagado = true;
  rHist = [G.n].concat(rHist).slice(0, 14); rAnterior = G.fichas;
  pagar(cobroRuleta(G.fichas, G.n, G.s), G.total, juegoDe('ruleta'));
}
JUEGOS.push({
  id: 'ruleta', e: '🎡', n: 'Ruleta', col: '#1f5a40', rtp: rtpRuleta, ocupado: () => !!rGiro, sinApuesta: true,
  alSalir() { if (rGiro) { pagarRuleta(); rGiro = null; } },
  info: () => `<p>Pon todas las fichas que quieras, donde quieras, y gira. La rueda tiene un solo cero.</p>${tablaHTML([['Rojo, negro, par, impar, 1–18, 19–36', 18], ['Docena o columna', 12], ['Un número', 1]].map(([n, c]) => [n, fmtX(pagoRuleta(c, factor())), fmtP(c / 37)]))}`,
  escena: () => `<div class="pano" id="pano">${pañoHTML()}</div><div class="rueda-sobre" id="ruedaSobre"><div class="sale-num" id="saleNum"></div></div>`,
  montar() { conectarPaño(); },
  opciones() {
    const vals = valoresFicha(), hay = rOrden.length > 0; if (!vals.includes(rValor)) rValor = vals[0];
    return `<div class="hilera">${vals.map(v => `<button data-valor="${v}" class="${v === rValor ? 'sel' : ''}" aria-label="Fichas de ${v}" ${v > C.fichas ? 'disabled' : ''}>${fichaHTML(v)}</button>`).join('')}</div>
      <div class="acciones4"><button id="rDes" ${hay ? '' : 'disabled'}>Deshacer</button><button id="rBor" ${hay ? '' : 'disabled'}>Borrar</button><button id="rDob" ${hay ? '' : 'disabled'}>Doblar</button><button id="rRep" ${rAnterior && !hay ? '' : 'disabled'}>Repetir</button></div>`;
  },
  boton: () => { const t = totalPaño(rFichas); return t ? `Girar<small>${fmt(t)}</small>` : 'Pon una ficha'; },
  conectar() {
    alElegir('valor', v => { rValor = +v; pintarMandos(); });
    const poner = (id, fn) => { const b = $(id); if (b) b.onclick = () => { if (rGiro) return; Sonido.play('ficha'); fn(); repintarPaño(); }; };
    poner('#rDes', () => { const [id, m] = rOrden.pop(); rFichas[id] -= m; if (rFichas[id] <= 0) delete rFichas[id]; });
    poner('#rBor', () => { rFichas = {}; rOrden = []; });
    poner('#rDob', () => { if (totalPaño(rFichas) * 2 > C.fichas) return aviso('No te alcanza para doblar'); rOrden = rOrden.concat(rOrden.map(x => x.slice())); for (const k in rFichas) rFichas[k] *= 2; });
    poner('#rRep', () => { if (totalPaño(rAnterior) > C.fichas) return aviso('No te alcanza para repetir'); rFichas = Object.assign({}, rAnterior); rOrden = Object.entries(rFichas); });
    const b = $('#jugar'); if (b) b.disabled = !!rGiro || !totalPaño(rFichas);
  },
  jugar() {
    const total = totalPaño(rFichas); if (rGiro || !total) return;
    if (!apostar(total)) return aviso('No te alcanzan las fichas');
    const n = Math.floor(azar() * 37), sobre = $('#ruedaSobre'), T = ms(5200);
    rGiro = { n, i: ORDEN.indexOf(n), t0: performance.now(), T, total, fichas: Object.assign({}, rFichas), s: factor() };
    trabarBoton(true); $('#saleNum').className = 'sale-num'; sobre.classList.add('va'); lienzo(sobre, dibujarRuleta);
    const tic = setInterval(() => Sonido.play('bolita'), ms(170)); setTimeout(() => clearInterval(tic), T * .62);
    for (const u of [.66, .75, .84, .93]) setTimeout(() => Sonido.play('clavo'), T * u);
    setTimeout(() => {
      if (!rGiro) return;
      const e = $('#saleNum'); if (e) { e.textContent = n; e.className = 'sale-num ve ' + colorDe(n); }
      pagarRuleta();
      setTimeout(() => {
        rGiro = null; if (totalPaño(rFichas) > C.fichas) { rFichas = {}; rOrden = []; }
        const s = $('#ruedaSobre'); if (s) { s.classList.remove('va'); setTimeout(() => { if (!rGiro) s.querySelectorAll('canvas').forEach(c => c.remove()); }, 350); }
        repintarPaño(); const c = document.querySelector(`[data-lugar="n${n}"]`); if (c) c.classList.add('salio');
      }, ms(1500) + 200);
    }, T);
  },
});

/* ---------- RUEDA DE LA FORTUNA ---------- */
let fGiro = 0, fPartes = [], fGirando = null;
function ruedaSVG(tabla) {
  const c = 160, R = 146, t = [], orden = [0, 2, 1, 3, 0, 4, 1, 5, 0, 2, 6, 3], partes = orden.map(k => ({ k, p: tabla[k].p / orden.filter(x => x === k).length })); let ang = 0;
  fPartes = [];
  for (const s of partes) {
    const d = s.p * 360, a0 = (ang - 90) * Math.PI / 180, a1 = (ang + d - 90) * Math.PI / 180, g = tabla[s.k], p = a => [c + R * Math.cos(a), c + R * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
    t.push(`<path d="M${c} ${c}L${p(a0)}A${R} ${R} 0 ${d > 180 ? 1 : 0} 1 ${p(a1)}Z" fill="${g.c}" stroke="#2a1a10" stroke-width="2"/>`);
    if (d > 9) t.push(`<text x="160" y="52" fill="#fff" font-size="${d > 24 ? 24 : 17}" font-weight="700" text-anchor="middle" transform="rotate(${(ang + d / 2).toFixed(1)} 160 160)">${g.x ? fmtX(g.x) : '0'}</text>`);
    fPartes.push({ k: s.k, desde: ang, hasta: ang + d }); ang += d;
  }
  return `<svg viewBox="0 0 320 320"><circle cx="160" cy="163" r="157" fill="#000" opacity=".35"/><circle cx="160" cy="160" r="157" fill="url(#gOro)"/><g class="rueda-giro" id="giroF" style="transform:rotate(${fGiro}deg)">${t.join('')}</g><g fill="#fff6cf">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(160 + 151.5 * Math.sin(i * .2618)).toFixed(1)}" cy="${(160 - 151.5 * Math.cos(i * .2618)).toFixed(1)}" r="2.6"/>`).join('')}</g><circle cx="160" cy="160" r="26" fill="url(#gOro)" stroke="#7a4710" stroke-width="3"/>${uso('estrella', 144, 143, 32)}</svg>`;
}
const pagarRueda = () => { const f = fGirando; if (!f) return; fGirando = null; pagar(f.m * f.x, f.m, juegoDe('rueda')); };
JUEGOS.push({
  id: 'rueda', e: '🎯', n: 'Rueda', col: '#7a4a1c', rtp: rtpRueda, ocupado: () => !!fGirando, alSalir: pagarRueda,
  info: () => `<p>Cada gajo mide lo que pesa: si es el doble de grande, sale el doble de veces.</p>${tablaHTML(rueda(factor()).map(g => [`<i style="background:${g.c}"></i>${g.x ? 'Multiplica' : 'Pierdes la apuesta'}`, g.x ? fmtX(g.x) : '—', fmtP(g.p)]))}`,
  escena: () => { const t = rueda(factor()); return `<div class="rueda-caja"><div class="puntero"></div>${ruedaSVG(t)}</div><div class="leyenda">${t.map((g, i) => `<span id="ley${i}" style="--k:${g.c}"><b>${g.x ? fmtX(g.x) : '×0'}</b><small>${fmtP(g.p)}</small></span>`).join('')}</div>`; },
  boton: () => 'Girar',
  jugar() { return this.jugarRapido(revisarMonto()); },
  jugarRapido(m) {
    return new Promise(res => {
      if (!m || fGirando || !apostar(m)) return res(null);
      const tabla = rueda(factor()), g = elegirPeso(tabla, azar), k = tabla.indexOf(g), ops = fPartes.filter(s => s.k === k), sg = ops[Math.floor(azar() * ops.length)], dentro = sg.desde + (sg.hasta - sg.desde) * (.15 + azar() * .7), T = ms(4600);
      fGirando = { m, x: g.x }; trabarBoton(true);
      fGiro += 360 * 6 + ((360 - dentro - fGiro) % 360 + 360) % 360;
      const el = $('#giroF'); document.querySelectorAll('.leyenda .va').forEach(e => e.classList.remove('va'));
      if (el) { el.style.transitionDuration = T + 'ms'; el.style.transform = `rotate(${fGiro}deg)`; }
      const tics = []; for (let i = 0; i < 26; i++) tics.push(setTimeout(() => Sonido.play('tic'), T * (1 - Math.pow(1 - i / 26, .42))));
      setTimeout(() => {
        const l = $('#ley' + k); if (l) l.classList.add('va');
        if (fGirando) pagarRueda();
        trabarBoton(false); res({ apuesta: m, pago: m * g.x });
      }, T + 60);
    });
  },
});

/* ---------- CAJAS ---------- */
let cajaSel = 'madera', cajaN = 1, abriendo = null;
const ANCHO_ITEM = 92, TOPE_MOCHILA = 60;
const itemHTML = it => { const r = RAREZAS.find(x => x.id === it.r) || RAREZAS[0]; return `<div class="item" style="--k:${r.c}"><span class="emo">${it.e}</span><b>${esc(it.n)}</b><small>${fmt(it.v)}</small></div>`; };
const tiraHTML = caja => `<div class="tira-caja"><div class="tira">${Array.from({ length: 7 }, () => itemHTML(sacarDeCaja(caja, factor(), azar))).join('')}</div></div>`;
function venderCosas(lista) {
  const t = lista.reduce((a, x) => a + x.v, 0); if (!t) return;
  C.inv = C.inv.filter(x => !lista.includes(x)); C.ganado += t; C.fichas += t; guardar(); Sonido.play('gana'); aviso('Vendido: +' + fmt(t) + ' fichas', 'gana'); Nube.programar();
  if (enJuego('cajas')) pintarMandos();
}
function hojaMochila() {
  const total = C.inv.reduce((a, x) => a + x.v, 0);
  tarjeta(`<h3>Lo que guardaste</h3><p>${C.inv.length ? `${C.inv.length} ${C.inv.length === 1 ? 'cosa' : 'cosas'} · ${fmt(total)} fichas. Toca una para venderla.` : 'Todavía no guardas nada.'}</p><div class="inv">${C.inv.map((it, i) => `<button data-vender="${i}">${itemHTML(it)}</button>`).join('')}</div>
    ${C.inv.length ? `<button class="grande" id="venderTodo">Vender todo · ${fmt(total)}</button>` : ''}<button class="grande claro" onclick="cerrar()">Cerrar</button>`, 'izq');
  document.querySelectorAll('[data-vender]').forEach(b => b.onclick = () => { venderCosas([C.inv[+b.dataset.vender]]); hojaMochila(); });
  const v = $('#venderTodo'); if (v) v.onclick = () => { venderCosas(C.inv.slice()); cerrar(); };
}
JUEGOS.push({
  id: 'cajas', e: '📦', n: 'Cajas', col: '#6b4420', rtp: rtpCajas, ocupado: () => !!abriendo, sinApuesta: true,
  info: () => { const s = factor(), c = CAJAS.find(x => x.id === cajaSel); return `<p>Abres una caja y sale algo al azar. Lo vendes por fichas o lo guardas. Casi siempre vale menos que la caja; a veces, muchísimo más.</p>${tablaHTML(RAREZAS.map(r => [`<i style="background:${r.c}"></i>${r.n}`, '~' + fmt(c.precio * r.v * s), fmtP(r.p)]))}`; },
  escena() { const c = CAJAS.find(x => x.id === cajaSel); return `<div class="cofre k-${c.id} ${cajaN > 1 ? 'tres' : ''}" id="cofre">${sim('caja')}</div><div class="tiras" id="tiras">${Array.from({ length: cajaN }, () => tiraHTML(c)).join('')}</div><div class="rarezas">${RAREZAS.map(r => `<span style="--k:${r.c}">${r.n}<small>${fmtP(r.p)}</small></span>`).join('')}</div>`; },
  opciones: () => segmentos('caja', CAJAS.map(c => [c.id, `${c.id[0].toUpperCase() + c.id.slice(1)}<small>${fmt(c.precio)}</small>`]), cajaSel) + `<div class="fila2">${segmentos('cuantas', [[1, 'Una'], [3, 'Tres']], cajaN)}<button class="paso" id="mochila">Guardadas ${C.inv.length}</button></div>`,
  boton: () => `Abrir<small>${fmt(CAJAS.find(c => c.id === cajaSel).precio * cajaN)}</small>`,
  conectar() {
    alElegir('caja', id => { if (abriendo) return; cajaSel = id; pintar(); }); alElegir('cuantas', n => { if (abriendo) return; cajaN = +n; pintar(); });
    $('#mochila').onclick = hojaMochila;
  },
  jugar() {
    const caja = CAJAS.find(c => c.id === cajaSel), costo = caja.precio * cajaN; if (abriendo) return;
    if (C.fichas < costo) { if (C.fichas <= 0) quiebra(); else aviso('No te alcanzan las fichas'); return; }
    apostar(costo); trabarBoton(true);
    const s = factor(), ganan = Array.from({ length: cajaN }, () => sacarDeCaja(caja, s, azar)), yo = this;
    ganan.forEach(g => { g.v = Math.min(g.v, caja.precio + CFG.tope); });            // el máximo por jugada también vale aquí
    /* quedan guardadas de inmediato: si se cierra la página, no se pierden */
    C.inv = ganan.concat(C.inv); anotarJugada(yo, ganan.reduce((a, x) => a + x.v, 0), costo); guardar();
    abriendo = ganan; $('#cofre').classList.add('abre');
    document.querySelectorAll('#tiras .tira').forEach((tira, i) => {
      const items = Array.from({ length: 44 }, (_, k) => (k === 38 ? ganan[i] : sacarDeCaja(caja, s, azar)));
      tira.style.transition = 'none'; tira.style.transform = 'translateX(0)'; tira.innerHTML = items.map(itemHTML).join('');
      const destino = 38 * ANCHO_ITEM + ANCHO_ITEM / 2 - 3 - tira.parentNode.clientWidth / 2 + (azar() - .5) * 56; void tira.offsetWidth;
      tira.style.transition = `transform ${ms(4600 + i * 500)}ms cubic-bezier(.08,.62,.12,1)`; tira.style.transform = `translateX(${-destino}px)`;
    });
    for (let i = 0; i < 30; i++) setTimeout(() => Sonido.play('tic'), ms(4600) * (1 - Math.pow(1 - i / 30, .4)));
    setTimeout(() => {
      abriendo = null; const total = ganan.reduce((a, x) => a + x.v, 0), mejor = ganan.slice().sort((a, b) => b.v - a.v)[0], r = RAREZAS.find(x => x.id === mejor.r);
      document.querySelectorAll('#tiras .tira').forEach(t => { const e = t.children[38]; if (e) e.classList.add('gana'); });
      const c = $('#cofre'); if (c) c.classList.remove('abre');
      const viejas = C.inv.slice(TOPE_MOCHILA); if (viejas.length) { venderCosas(viejas); aviso(`Tenías ${TOPE_MOCHILA} cosas guardadas: se ${viejas.length === 1 ? 'vendió la más antigua' : 'vendieron las más antiguas'} por ${fmt(viejas.reduce((a, x) => a + x.v, 0))}`); }
      if (mejor.r === 'leyenda' || mejor.r === 'epico') { confeti(mejor.r === 'leyenda' ? 200 : 90, true); Sonido.play('grande'); } else Sonido.play('gana');
      if (total - costo >= costo * 9) { C.grandes.unshift({ e: '📦', j: 'cajas', n: 'Cajas', neto: total - costo, x: Math.round(total / costo * 100) / 100, t: Date.now() }); C.grandes = C.grandes.slice(0, 8); }
      setTimeout(() => {
        if (!enJuego('cajas')) return;
        tarjeta(`<p style="color:${r.c};font-weight:700">${r.n}</p><div class="inv n${ganan.length}">${ganan.map(itemHTML).join('')}</div><p>Costó ${fmt(costo)}. Vale <b>${fmt(total)}</b>.</p><button class="grande" id="vAhora">Vender · ${fmt(total)}</button><button class="grande claro" id="vGuardar">Guardar</button>`);
        $('#vAhora').onclick = () => { venderCosas(ganan); cerrar(); }; $('#vGuardar').onclick = () => { cerrar(); pintarMandos(); };
        pintarMandos();
      }, ms(700));
    }, ms(4600 + (cajaN - 1) * 500) + 80);
  },
});

/* ---------- COHETE ----------
   El resultado (`techo`) se sortea al despegar. Un reloj aparte revisa el retiro y la
   explosión: si la pantalla se apaga, el retiro automático igual se cumple en su valor. */
let vuelo = null, estela = null, hCohete = [], autoRetiro = 2, cChispas = [], cEstrellas = [];
const xEn = t => Math.floor(Math.exp(.11 * t) * 100 + 1e-9) / 100, tEn = x => Math.log(x) / .11;
const segVuelo = v => { const s = (performance.now() - v.t0) / 1000 * (C.turbo ? 2 : 1); return v.cobro ? v.tCobro + (s - v.tCobro) * 4 : s; };
function revisarVuelo() {
  const v = vuelo; if (!v) return;
  const x = xEn(segVuelo(v)), max = Math.max(1.01, 1 + CFG.tope / v.m), meta = Math.min(v.auto || Infinity, Math.floor(max * 100) / 100), mu = $('#mult');
  if (!v.cobro && meta <= v.techo && x >= meta) return cobrarVuelo(meta);
  if (x >= v.techo) {
    clearInterval(v.reloj); vuelo = null; estela = { v, x: v.techo, t: performance.now() };
    hCohete.unshift({ txt: fmtX(v.techo), bien: v.techo >= 2 }); hCohete = hCohete.slice(0, 16); pintarHistorial(hCohete);
    if (mu) { mu.textContent = fmtX(v.techo); mu.className = 'mult ' + (v.cobro ? 'gris' : 'boom'); $('#nota').textContent = v.cobro ? `Te retiraste en ${fmtX(v.cobro)}` : 'Explotó'; }
    v.revienta = true;
    if (!v.cobro) { Sonido.play('boom'); vibrar([60, 40, 90]); pagar(0, v.m, juegoDe('cohete')); if (enJuego('cohete')) pintarMandos(); if (v.res) v.res({ apuesta: v.m, pago: 0 }); }
    return;
  }
  if (mu) mu.textContent = fmtX(v.cobro || x);
  const b = $('#retirar'); if (b) b.innerHTML = `Retirarse<small>${fmt(v.m * x)}</small>`;
}
function cobrarVuelo(x) {
  const v = vuelo; if (!v || v.cobro) return;
  v.cobro = x; v.tCobro = tEn(x); v.t0 = performance.now() - v.tCobro * 1000 / (C.turbo ? 2 : 1);
  const mu = $('#mult'); if (mu) { mu.textContent = fmtX(x); mu.className = 'mult bien'; $('#nota').textContent = 'Te retiraste. Mira hasta dónde llegaba.'; }
  pagar(v.m * x, v.m, juegoDe('cohete')); if (enJuego('cohete')) pintarMandos();
  if (v.res) v.res({ apuesta: v.m, pago: v.m * x });
}
function dibujarCohete(g, w, h, dt) {
  const v = vuelo || (estela && performance.now() - estela.t < 1600 ? estela.v : null), quieto = !vuelo, t = v ? (vuelo ? segVuelo(v) : tEn(estela.x)) : 0, x = v ? Math.exp(.11 * t) : 1;
  if (cEstrellas.length < 70) for (let i = 0; i < 70; i++) cEstrellas.push({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.5, k: .25 + Math.random() });
  const vel = vuelo ? Math.min(3.2, .25 + Math.log(x + .5)) : .05;
  g.fillStyle = '#fff'; for (const e of cEstrellas) { e.y += dt * .07 * vel * e.k; e.x -= dt * .035 * vel * e.k; if (e.y > 1) { e.y = 0; e.x = Math.random(); } if (e.x < 0) e.x = 1; g.globalAlpha = .25 + .6 * e.k / 1.25; g.beginPath(); g.arc(e.x * w, e.y * h, e.r, 0, 7); g.fill(); } g.globalAlpha = 1;
  const x0 = 34, y0 = h - 30, W = w - x0 - 46, H = h - 130, tm = Math.max(7, t * 1.08), ym = Math.max(2, x * 1.06), px = q => x0 + q / tm * W, py = q => y0 - (q - 1) / (ym - 1) * H;
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.fillStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.font = '500 12px Barlow, sans-serif'; g.textAlign = 'right';
  const pasoY = [.25, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(p => (ym - 1) / p <= 5) || 2000; for (let q = 1; q <= ym; q += pasoY) { g.beginPath(); g.moveTo(x0, py(q)); g.lineTo(w - 10, py(q)); g.stroke(); g.fillText(fmtX(q), x0 - 5, py(q) + 4); }
  if (!v) { const img = imagenDe('cohete'); if (img.complete) g.drawImage(img, x0 - 6, y0 - 50, 52, 52); return; }
  g.beginPath(); g.moveTo(px(0), py(1)); for (let i = 1; i <= 44; i++) { const q = t * i / 44; g.lineTo(px(q), py(Math.exp(.11 * q))); }
  const tx = px(t), ty = py(x), col = v.cobro ? '#7fe0a8' : v.revienta ? '#ff6a5a' : '#ffc95e';
  g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  g.lineTo(tx, y0); g.lineTo(x0, y0); g.closePath(); const d = g.createLinearGradient(0, ty, 0, y0); d.addColorStop(0, col + '66'); d.addColorStop(1, col + '00'); g.fillStyle = d; g.fill();
  if (v.cobro) { const a = px(v.tCobro), b = py(v.cobro); g.fillStyle = '#7fe0a8'; g.beginPath(); g.arc(a, b, 7, 0, 7); g.fill(); g.fillStyle = '#0a1024'; g.beginPath(); g.arc(a, b, 3, 0, 7); g.fill(); }
  if (!quieto) {
    const ang = Math.atan2(W / tm, .11 * x * H / (ym - 1)), img = imagenDe('cohete');
    if (Math.random() < .8) cChispas.push({ x: tx - Math.sin(ang) * 20, y: ty + Math.cos(ang) * 20, vx: -Math.sin(ang) * 90 + (Math.random() - .5) * 50, vy: Math.cos(ang) * 90 + (Math.random() - .5) * 50, t: 0, T: .3 + Math.random() * .4, c: Math.random() < .5 ? '#ffb23e' : '#ff6a3d', r: 2 + Math.random() * 3 });
    g.save(); g.translate(tx, ty); g.rotate(ang); if (img.complete) g.drawImage(img, -26, -26, 52, 52); g.restore();
  } else if (v.revienta && !v.sono) { v.sono = 1; chispas(cChispas, tx, ty, 70, ['#ff5a3d', '#ffb23e', '#fff3bf', '#8a94a0'], 300); }
  dibujarChispas(g, cChispas, dt, 60);
}
JUEGOS.push({
  id: 'cohete', e: '🚀', n: 'Cohete', col: '#1c3566', rtp: rtpCohete, ocupado: () => !!(vuelo && !vuelo.cobro),
  alSalir() { if (vuelo) { clearInterval(vuelo.reloj); if (!vuelo.cobro) { const x = Math.min(vuelo.techo, xEn(segVuelo(vuelo))); if (x < vuelo.techo) cobrarVuelo(x); else pagar(0, vuelo.m, juegoDe('cohete')); } vuelo = null; } },
  info: () => { const s = factor(); return `<p>El multiplicador sube hasta que el cohete explota, y eso puede pasar en cualquier momento. Si te retiras antes, ganas tu apuesta por el multiplicador.</p>${tablaHTML([1.5, 2, 3, 5, 10, 50, 100].map(m => ['Llega a ' + fmtX(m), fmtP(pCohete(m, s))]).concat([['Explota apenas despega', fmtP(Math.max(0, 1 - pCohete(1.01, s)))]]))}`; },
  escena: () => `${historialHTML(hCohete)}<div class="mult" id="mult">×1</div><div class="nota-escena" id="nota">Retírate antes de que explote</div>`,
  montar(e) { cChispas = []; lienzo(e, dibujarCohete); },
  opciones: () => `<label class="campo linea"><small>Retiro automático</small><input id="retiroAuto" type="number" step="0.1" min="0" inputmode="decimal" placeholder="no" value="${autoRetiro || ''}"></label>`,
  ronda: () => (vuelo && !vuelo.cobro && !auto ? '<div class="ronda-sola"><button class="jugar verde alto" id="retirar">Retirarse</button></div>' : ''),
  boton: () => 'Despegar',
  conectar() {
    const r = $('#retiroAuto'); if (r) r.onchange = () => { autoRetiro = Math.max(0, Math.round((+r.value || 0) * 100) / 100); if (autoRetiro && autoRetiro < 1.01) autoRetiro = 1.01; r.value = autoRetiro || ''; };
    const b = $('#retirar'); if (b) { b.onpointerdown = b.onclick = () => { const v = vuelo; if (v && !v.cobro) { const x = xEn(segVuelo(v)); if (x < v.techo) cobrarVuelo(Math.max(1, x)); } }; }
  },
  jugar() { const m = revisarMonto(); if (m) this.despegar(m); },
  despegar(m, res) {
    if (vuelo && !vuelo.cobro) return false;
    if (vuelo) { clearInterval(vuelo.reloj); vuelo = null; }
    if (!apostar(m)) return false;
    vuelo = { m, techo: techoCohete(azar(), factor()), t0: performance.now(), auto: autoRetiro, res }; cChispas = [];
    const mu = $('#mult'); if (mu) { mu.className = 'mult'; $('#nota').textContent = autoRetiro ? `Retiro automático en ${fmtX(autoRetiro)}` : ''; }
    Sonido.play('sube'); vuelo.reloj = setInterval(revisarVuelo, 40); pintarMandos(); return true;
  },
  jugarRapido(m) { if (!autoRetiro) { aviso('Pon primero un retiro automático'); return Promise.resolve(null); } return new Promise(res => { if (!m || !this.despegar(m, res)) res(null); }); },
});

/* ---------- DOBLE O NADA ---------- */
let pozo = 0, pozoInicial = 0, volteando = false, lado = 'sol', dobleSeg = 0;
function cobrarPozo() { const g = pozo; pozo = 0; dobleSeg = 0; pagar(g, pozoInicial, juegoDe('doble')); }
const escalaDoble = () => `<ol class="escala">${[1, 2, 3, 4, 5, 6, 7].map(i => `<li class="${dobleSeg >= i ? 'ya' : ''}">×${Math.pow(2, i)}</li>`).join('')}</ol>`;
JUEGOS.push({
  id: 'doble', e: '🪙', n: 'Doble o nada', col: '#1f5a48', rtp: rtpDoble, ocupado: () => pozo > 0 || volteando,
  alSalir() { if (pozo) cobrarPozo(); },
  info: () => { const p = pDoble(factor()); return `<p>Eliges sol o luna y tiras la moneda. Si aciertas, doblas; después cobras o arriesgas todo de nuevo.</p>${tablaHTML([1, 2, 3, 5, 7].map(n => [`${n} ${n === 1 ? 'acierto' : 'aciertos seguidos'}`, '×' + Math.pow(2, n), fmtP(Math.pow(p, n))]))}`; },
  escena: () => `${escalaDoble()}<div class="moneda3d" id="moneda"><div class="canto"><div class="cara a">${sim('disco')}${sim('sol', 'grabado')}</div><div class="cara b">${sim('disco')}${sim('luna', 'grabado')}</div></div></div><div class="nota-escena" id="nota">${pozo ? `Pozo: ${fmt(pozo)}` : 'Sol o luna'}</div>`,
  ladoHTML: () => segmentos('lado', [['sol', 'Sol'], ['luna', 'Luna']], lado),
  opciones() { return this.ladoHTML(); },
  ronda() {
    if (!pozo) return '';
    const topa = pozo * 2 - pozoInicial > CFG.tope;
    return `${topa ? `<p class="aviso-ronda">Doblar otra vez pasaría el máximo por jugada: toca cobrar.</p>` : this.ladoHTML()}<div class="accion dos"><button class="jugar verde" id="cobrar" ${volteando ? 'disabled' : ''}>Cobrar<small>${fmt(pozo)}</small></button>${topa ? '' : `<button class="jugar" id="doblar" ${volteando ? 'disabled' : ''}>Doblar<small>a ${fmt(pozo * 2)}</small></button>`}</div>`;
  },
  boton: () => 'Tirar la moneda',
  conectar() {
    alElegir('lado', l => { if (volteando) return; lado = l; pintarMandos(); });
    const d = $('#doblar'); if (d) d.onclick = () => this.tirar(pozo); const c = $('#cobrar'); if (c) c.onclick = () => { if (volteando) return; cobrarPozo(); $('#nota').textContent = 'Sol o luna'; this.marcar(); pintarMandos(); };
  },
  marcar() { const e = document.querySelector('.escala'); if (e) e.outerHTML = escalaDoble(); },
  jugar() { const m = revisarMonto(); if (!m || volteando || !apostar(m)) return; pozoInicial = m; dobleSeg = 0; this.marcar(); this.tirar(m); },
  tirar(base) {
    if (volteando) return; volteando = true; pintarMandos(); trabarBoton(true); Sonido.play('voltea');
    const gano = azar() < pDoble(factor()), sale = gano ? lado : lado === 'sol' ? 'luna' : 'sol', mo = $('#moneda .canto');
    this.giro = (this.giro || 0) + 360 * 5; const fin = this.giro - this.giro % 360 + (sale === 'sol' ? 0 : 180); this.giro = fin;
    if (mo) { mo.parentNode.classList.remove('salta'); void mo.offsetWidth; mo.parentNode.classList.add('salta'); mo.style.transitionDuration = ms(1100) + 'ms'; mo.style.transform = `rotateX(${fin}deg)`; }
    /* mientras gira, el pozo ya no se puede cobrar: si se cierra aquí, vale lo sorteado */
    pozo = gano ? base * 2 : 0;
    setTimeout(() => {
      volteando = false; const nota = $('#nota');
      if (gano && !pozo) { if (nota) nota.textContent = 'Se cobró al cerrar la página'; }
      else if (gano) { dobleSeg++; Sonido.play('buena'); vibrar(20); if (nota) nota.textContent = `Pozo: ${fmt(pozo)}`; golpe('×' + Math.pow(2, dobleSeg), fmt(pozo)); }
      else { dobleSeg = 0; pagar(0, pozoInicial, juegoDe('doble')); if (nota) nota.textContent = `Salió ${sale}`; }
      this.marcar(); pintarMandos();
    }, ms(1150));
  },
});

/* ---------- TRAGAMONEDAS ---------- */
let tragaGiro = null, tragaUlt = ['🍒', '🔔', '💎'];
const simbTira = e => `<div class="simb">${sim(e)}</div>`;
const pagarTraga = () => { const g = tragaGiro; if (!g) return; tragaGiro = null; pagar(g.pago, g.m, juegoDe('traga')); };
JUEGOS.push({
  id: 'traga', e: '🎰', n: 'Tragamonedas', col: '#7a2440', rtp: rtpTraga, ocupado: () => !!tragaGiro, alSalir: pagarTraga,
  info: () => { const t = tablaTraga(factor()); return `<p>Paga la línea del medio. Una sola cereza ya devuelve algo.</p>${tablaHTML(t.map(f => [f.txt.replace(/\p{Extended_Pictographic}️?/gu, e => sim(e)), fmtX(f.x), fmtP(f.p)]))}<p>Sale algo en ${fmtP(t.reduce((a, f) => a + f.p, 0))} de las tiradas, a veces menos que lo apostado.</p>`; },
  escena: () => `<div class="traga" id="traga"><div class="luces">${'<i></i>'.repeat(14)}</div><div class="rodillos">${[0, 1, 2].map(i => `<div class="rodillo"><div class="tira-r" id="rod${i}">${[RODILLO[(i + 2) % 7].e, tragaUlt[i], RODILLO[(i + 4) % 7].e].map(simbTira).join('')}</div></div>`).join('')}<div class="linea-pago"></div></div></div>
    <div class="pagos">${tablaTraga(factor()).map((f, i) => { const n = f.txt.startsWith('Una') ? 1 : f.txt.startsWith('Dos') ? 2 : 3; return `<span id="pg${i}"><i>${sim(n < 3 ? 'cereza' : [...f.txt][0]).repeat(n)}</i><b>${fmtX(f.x)}</b></span>`; }).join('')}</div>`,
  boton: () => 'Tirar',
  jugar() { return this.jugarRapido(revisarMonto()); },
  jugarRapido(m) {
    return new Promise(listo => {
      if (!m || tragaGiro || !apostar(m)) return listo(null);
      const s = factor(), res = [giroRodillo(azar), giroRodillo(azar), giroRodillo(azar)], pago = m * pagoLinea(res[0], res[1], res[2], s), caja = $('#traga');
      tragaGiro = { m, pago }; trabarBoton(true); document.querySelectorAll('.pagos .va').forEach(e => e.classList.remove('va')); if (caja) caja.className = 'traga gira';
      res.forEach((r, i) => {
        const tira = $('#rod' + i), T = ms(900 + i * 420); if (!tira) return;
        const lista = Array.from({ length: 16 + i * 7 }, () => RODILLO[Math.floor(azar() * 7)].e).concat([giroRodillo(azar), r, giroRodillo(azar)]);
        tira.style.transition = 'none'; tira.style.transform = 'translateY(0)'; tira.innerHTML = lista.map(simbTira).join(''); void tira.offsetWidth;
        tira.style.transition = `transform ${T}ms cubic-bezier(.2,.7,.25,1.06)`; tira.style.transform = `translateY(${-(lista.length - 3) / lista.length * 100}%)`;
        setTimeout(() => { Sonido.play('clavo'); vibrar(6); }, T);
      });
      setTimeout(() => {
        tragaUlt = res; if (caja) caja.className = 'traga' + (pago > 0 ? ' gano' : '');
        const tres = res[0] === res[1] && res[1] === res[2], cer = res.filter(e => e === '🍒').length, f = tablaTraga(s).findIndex(x => (tres ? x.txt.startsWith(res[0]) : cer === 2 ? x.txt.startsWith('Dos') : cer === 1 && x.txt.startsWith('Una'))), e = $('#pg' + f); if (e) e.classList.add('va');
        document.querySelectorAll('.rodillo').forEach((r, i) => { const x = r.querySelector('.tira-r').children, c = x[x.length - 2]; if (c && pago > 0 && (res[i] === '🍒' || res[0] === res[1] && res[1] === res[2])) c.classList.add('brilla'); });
        pagarTraga(); trabarBoton(false); listo({ apuesta: m, pago });
      }, ms(900 + 2 * 420) + 120);
    });
  },
});

/* ---------- MINAS ---------- */
let minasN = 3, ronda = null;
function cobrarMinas() {
  const r = ronda; if (!r || r.fin || !r.abiertas.size) return;
  r.fin = true; mostrarMinas();
  pagar(r.apuesta * multMinas(r.abiertas.size, r.m, r.s), r.apuesta, juegoDe('minas'));
  if (enJuego('minas')) { pintarMandos(); pintarMetas(); }
}
/* al terminar se ve dónde estaban todas */
function mostrarMinas() {
  const r = ronda; document.querySelectorAll('#grilla .casilla').forEach((b, i) => { if (!r.abiertas.has(i)) { const mala = r.minas.has(i); b.innerHTML = `<i>${sim(mala ? (r.pisada === i ? 'estallido' : 'mina') : 'gema')}</i>`; b.classList.add('vuelta', mala ? 'mala' : 'buena', 'resto'); if (r.pisada === i) b.classList.add('pisada'); } b.disabled = true; });
}
function pintarMetas() {
  const c = $('#metas'); if (!c) return; const r = ronda && !ronda.fin ? ronda : null, m = r ? r.m : minasN, s = r ? r.s : factor(), k = r ? r.abiertas.size : 0, max = CASILLAS - m, de = Math.max(1, Math.min(k, max - 4));
  c.innerHTML = Array.from({ length: Math.min(5, max) }, (_, i) => de + i).filter(n => n <= max).map(n => `<span class="${n === k ? 'va' : n < k ? 'ya' : ''}"><small>${n} ${n === 1 ? 'gema' : 'gemas'}</small><b>${fmtX(multMinas(n, m, s))}</b></span>`).join('');
}
JUEGOS.push({
  id: 'minas', e: '💣', n: 'Minas', col: '#1f5560', rtp: rtpMinas, ocupado: () => !!(ronda && !ronda.fin),
  soltar() { const r = ronda; if (!r || r.fin || r.abiertas.size) return false; r.fin = true; devolver(r.apuesta); return true; },
  alSalir() { if (!this.soltar()) cobrarMinas(); },
  info: () => { const s = factor(); return `<p>Hay 25 casillas y tú decides cuántas minas esconden. Cada gema sube el premio; si pisas una mina, lo pierdes. Cobras cuando quieras.</p><table class="tabla"><tr><th>Minas</th><th>Primera segura</th><th>Cinco gemas</th></tr>${[1, 3, 5, 10, 20].map(m => `<tr><td>${m}</td><td>${fmtP(pSegura(0, m))}</td><td>${fmtX(multMinas(Math.min(5, CASILLAS - m), m, s))}</td></tr>`).join('')}</table>`; },
  escena: () => `<div class="metas" id="metas"></div><div class="minas" id="grilla">${Array.from({ length: CASILLAS }, (_, i) => `<button class="casilla" data-c="${i}" aria-label="Casilla ${i + 1}"></button>`).join('')}</div>`,
  montar() {
    const r = ronda; if (r && !r.fin) r.abiertas.forEach(i => this.poner(i)); else ronda = null;
    pintarMetas(); document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => this.pisar(+b.dataset.c));
    $('#grilla').classList.toggle('espera', !ronda);
  },
  poner(i) { const b = document.querySelector(`[data-c="${i}"]`); if (b) { b.innerHTML = `<i>${sim('gema')}</i>`; b.classList.add('vuelta', 'buena'); b.disabled = true; } },
  opciones: () => `<label class="campo deslizar"><small>Minas <b id="nMinas">${minasN}</b></small><input type="range" id="rMinas" min="1" max="24" value="${minasN}"></label>`,
  ronda() {
    const r = ronda; if (!r || r.fin) return ''; const k = r.abiertas.size;
    return `<p class="aviso-ronda">Próxima segura: <b>${fmtP(pSegura(k, r.m))}</b> y pasa a <b>${fmtX(multMinas(k + 1, r.m, r.s))}</b></p><div class="accion dos"><button class="jugar claro" id="azarMina">Una al azar</button><button class="jugar verde" id="cobrarMinas" ${k ? '' : 'disabled'}>Cobrar<small>${k ? fmt(r.apuesta * multMinas(k, r.m, r.s)) : 'elige una'}</small></button></div>`;
  },
  boton: () => 'Empezar',
  conectar() {
    const r = $('#rMinas'); if (r) r.oninput = () => { minasN = +r.value; $('#nMinas').textContent = minasN; pintarMetas(); };
    const c = $('#cobrarMinas'); if (c) c.onclick = cobrarMinas;
    const a = $('#azarMina'); if (a) a.onclick = () => { const libres = Array.from({ length: CASILLAS }, (_, i) => i).filter(i => !ronda.abiertas.has(i)); this.pisar(libres[Math.floor(azar() * libres.length)]); };
  },
  jugar() {
    const m = revisarMonto(); if (!m || !apostar(m)) return;
    const minas = new Set(); while (minas.size < minasN) minas.add(Math.floor(azar() * CASILLAS));
    ronda = { m: minasN, apuesta: m, s: factor(), minas, abiertas: new Set(), fin: false }; pintar();
  },
  pisar(i) {
    const r = ronda; if (!r || r.fin) return aviso('Aprieta Empezar para esconder las minas');
    if (r.abiertas.has(i)) return;
    if (r.minas.has(i)) { r.fin = true; r.pisada = i; Sonido.play('boom'); vibrar([70, 40, 90]); mostrarMinas(); const g = $('#grilla'); g.classList.add('tiembla'); pagar(0, r.apuesta, this); pintarMandos(); pintarMetas(); return; }
    r.abiertas.add(i); this.poner(i); Sonido.play('gema'); vibrar(10);
    if (r.abiertas.size >= CASILLAS - r.m || r.apuesta * multMinas(r.abiertas.size, r.m, r.s) - r.apuesta >= CFG.tope) return cobrarMinas();
    pintarMandos(); pintarMetas();
  },
});

/* ---------- PLINKO ---------- */
let bolas = [], pFilas = 12, pRiesgo = 'medio', pGolpes = [], pCae = [], hPlinko = [];
const colorPlinko = x => { const u = Math.max(0, Math.min(1, Math.log(x * 5 + 1) / Math.log(140))); return `hsl(${(48 - u * 50 + 360) % 360} 90% ${(52 + u * 6).toFixed(0)}%)`; };
function geoPlinko(w, h, n) { const paso = Math.min((w - 12) / (n + 1.4), (h - 64) / (n * .94)), alto = Math.min(paso * 1.02, (h - 70) / n); return { paso, alto, x0: w / 2, y0: Math.max(28, (h - alto * n - 44) / 2 + 14) }; }
function dibujarPlinko(g, w, h, dt) {
  const n = pFilas, { paso, alto, x0, y0 } = geoPlinko(w, h, n), ahora = performance.now(), mult = plinko(factor(), n, pRiesgo);
  for (let f = 0; f < n; f++) for (let c = 0; c < f + 3; c++) { const k = f * 40 + c, t = pGolpes[k] ? (ahora - pGolpes[k]) / 320 : 1; if (t >= 1) delete pGolpes[k]; const x = x0 + (c - (f + 2) / 2) * paso, y = y0 + f * alto; if (t < 1) { g.fillStyle = `rgba(255,220,130,${.55 * (1 - t)})`; g.beginPath(); g.arc(x, y, paso * .18 + 9 * t, 0, 7); g.fill(); } g.fillStyle = t < 1 ? '#ffe59a' : '#f4e9ff'; g.beginPath(); g.arc(x, y, Math.max(1.8, paso * .11), 0, 7); g.fill(); }
  const yb = y0 + n * alto - alto * .1, alt = Math.min(30, Math.max(20, paso)); g.textAlign = 'center'; g.textBaseline = 'middle';
  mult.forEach((x, k) => {
    const t = pCae[k] ? (ahora - pCae[k]) / 420 : 1, dy = t < 1 ? Math.sin(t * Math.PI) * 9 : 0, cx = x0 + (k - n / 2) * paso; if (t >= 1) pCae[k] = 0;
    g.fillStyle = colorPlinko(x); g.beginPath(); g.roundRect(cx - paso * .46, yb + dy, paso * .92, alt, 5); g.fill(); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(cx - paso * .46 + 3, yb + dy + alt - 3, paso * .92 - 6, 3);
    g.fillStyle = '#2a1206'; const txt = x >= 1000 ? '1K' : x.toLocaleString('es-CL', { maximumFractionDigits: 1 }); g.font = `700 ${Math.min(14, paso * (txt.length > 3 ? .42 : .52)).toFixed(1)}px "Barlow Condensed", sans-serif`; g.fillText(txt, cx, yb + dy + alt / 2);
  });
  let hay = false;
  for (const b of bolas) {
    const q = (ahora - b.t0) / b.paso; if (q < 0) { hay = true; continue; } hay = true;
    const f = Math.min(b.n, Math.floor(q)), u = Math.min(1, q - f); let x, y;
    if (q < 1) { x = x0 + b.dx; y = y0 - 26 + (26 - paso * .3) * u * u; }
    else { const izq = b.pasos.slice(0, f - 1).filter(Boolean).length, a = (izq - (f - 1) / 2) * paso, s = b.pasos[f - 1] ? .5 : -.5; if (f > b.n) { x = x0 + a; y = yb; } else { x = x0 + a + s * paso * u; y = y0 + (f - 1) * alto - paso * .3 + alto * (u * u * 1.5 - u * .5) + (f === b.n ? alto * .55 * u * u : 0); } const k = (f - 1) * 40 + izq + 1; if (!b.toco || b.toco < f) { b.toco = f; pGolpes[k] = ahora; Sonido.play('clavo'); } }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 1.5, y + 3, paso * .27, 0, 7); g.fill();
    const d = g.createRadialGradient(x - paso * .08, y - paso * .1, 0, x, y, paso * .3); d.addColorStop(0, '#ffd0d4'); d.addColorStop(.45, '#ff5a6e'); d.addColorStop(1, '#b3203a'); g.fillStyle = d; g.beginPath(); g.arc(x, y, paso * .27, 0, 7); g.fill();
  }
  return hay || Object.keys(pGolpes).length > 0 || pCae.some(Boolean);
}
JUEGOS.push({
  id: 'plinko', e: '🔴', n: 'Plinko', col: '#5e2a6b', rtp: s => rtpPlinko(s, pFilas, pRiesgo), ocupado: () => bolas.length > 0,
  alSalir() { const b = bolas; bolas = []; for (const x of b) pagar(x.pago, x.m, juegoDe('plinko')); },
  info: () => { const n = pFilas, m = plinko(factor(), n, pRiesgo); return `<p>La bolita rebota a un lado o al otro en cada fila, mitad y mitad. Las orillas pagan mucho y casi nunca llega. Con más riesgo, el premio se va a las orillas. Puedes soltar varias seguidas.</p>${tablaHTML(m.slice(0, n / 2 + 1).map((x, k) => [k === n / 2 ? 'Al medio' : k === 0 ? 'Las orillas' : `Casilleros ${k + 1} y ${n + 1 - k}`, fmtX(x), fmtP(k === n / 2 ? pPlinko(k, n) : 2 * pPlinko(k, n))]))}`; },
  escena: () => historialHTML(hPlinko),
  montar(e) { this.l = lienzo(e, dibujarPlinko); },
  opciones: () => `<div class="fila2">${segmentos('riesgo', Object.entries(PLINKO_RIESGO), pRiesgo)}${segmentos('filas', PLINKO_FILAS.map(f => [f, f]), pFilas)}</div>`,
  boton: () => 'Soltar',
  conectar() { const cambia = fn => v => { if (bolas.length) return aviso('Espera que caigan las bolitas'); fn(v); pintarMandos(); this.l.despertar(); }; alElegir('riesgo', cambia(v => { pRiesgo = v; })); alElegir('filas', cambia(v => { pFilas = +v; })); },
  jugar() { this.jugarRapido(revisarMonto()); },
  jugarRapido(m) {
    return new Promise(res => {
      if (!m) return res(null);
      if (bolas.length >= 12) { aviso('Espera que caigan algunas'); return res(null); }
      if (!apostar(m)) return res(null);
      const n = pFilas, pasos = Array.from({ length: n }, () => azar() < .5), k = pasos.filter(Boolean).length, x = plinko(factor(), n, pRiesgo)[k], paso = ms(n === 16 ? 165 : 190);
      const b = { m, pago: m * x, pasos, n, t0: performance.now(), paso, dx: (azar() - .5) * 6 }; bolas.push(b); if (this.l) this.l.despertar();
      /* en automática no espera a que caiga: suelta otra mientras tanto */
      const fin = () => { const i = bolas.indexOf(b); if (i < 0) return; bolas.splice(i, 1); pCae[k] = performance.now(); hPlinko.unshift({ txt: fmtX(x), bien: x >= 1 }); hPlinko = hPlinko.slice(0, 16); if (enJuego('plinko')) { pintarHistorial(hPlinko); if (this.l) this.l.despertar(); } pagar(b.pago, m, this); };
      setTimeout(fin, paso * (n + 1)); setTimeout(() => res({ apuesta: m, pago: b.pago }), Math.min(paso * (n + 1), 500));
    });
  },
});

/* ---------- RASPE Y GANE ---------- */
let carton = null;
function terminarRaspe() {
  const c = carton; if (!c || c.listo) return; c.listo = true;
  const capa = $('#capa'); if (capa) capa.classList.add('fuera');
  if (c.premio) document.querySelectorAll('#carton span').forEach(s => { if (s.dataset.e === c.premio.e) s.classList.add('brilla'); });
  pagar(c.premio ? c.apuesta * c.premio.x : 0, c.apuesta, juegoDe('raspe'));
  if (enJuego('raspe')) pintarMandos();
}
JUEGOS.push({
  id: 'raspe', e: '🎟️', n: 'Raspe y gane', col: '#1f6652', rtp: rtpRaspe, ocupado: () => !!(carton && !carton.listo), alSalir: () => terminarRaspe(),
  info: () => { const t = raspe(factor()); return `<p>Raspa con el dedo: si aparecen tres símbolos iguales, ganas lo que vale ese símbolo.</p>${tablaHTML(t.map(r => ['Tres ' + sim(r.e), fmtX(r.x), fmtP(r.p)]).concat([['Sin premio', '—', fmtP(1 - t.reduce((a, r) => a + r.p, 0))]]))}`; },
  escena: () => `<div class="carton-marco"><div class="carton-tit">Tres iguales ganan</div><div class="carton" id="carton">${(carton ? carton.celdas : ['⭐', '🍒', '💎', '🔔', '🍋', '⭐', '🍒', '🔔', '💎']).map(e => `<span data-e="${e}">${sim(e)}</span>`).join('')}<canvas id="capa" width="330" height="330"></canvas></div><div class="carton-pie">${raspe(factor()).map(r => `<span>${sim(r.e)}<b>${fmtX(r.x)}</b></span>`).join('')}</div></div>`,
  montar() {
    const cv = $('#capa'), g = cv.getContext('2d'), d = g.createLinearGradient(0, 0, 330, 330); d.addColorStop(0, '#aeb6bd'); d.addColorStop(.5, '#e9edf0'); d.addColorStop(1, '#98a1a9');
    if (carton && carton.listo) { cv.classList.add('fuera'); return; }
    g.fillStyle = d; g.fillRect(0, 0, 330, 330); g.fillStyle = 'rgba(70,82,92,.28)'; g.font = '700 26px "Barlow Condensed", sans-serif'; g.textAlign = 'center';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) g.fillText(x % 2 ? '★' : 'RINCÓN', 35 + x * 66, 34 + y * 42 + (x % 2) * 12);
    if (!carton) return;
    let ult = null, movs = 0;
    const raspar = e => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 330 / r.width, y = (e.clientY - r.top) * 330 / r.height;
      g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 48; g.beginPath(); if (ult) { g.moveTo(ult[0], ult[1]); g.lineTo(x, y); g.stroke(); } else { g.arc(x, y, 24, 0, 7); g.fill(); } ult = [x, y];
      if (++movs % 5 === 0) { Sonido.play('raspar'); const p = g.getImageData(0, 0, 330, 330).data; let llenos = 0, total = 0; for (let yy = 5; yy < 330; yy += 13) for (let xx = 5; xx < 330; xx += 13) { total++; if (p[(yy * 330 + xx) * 4 + 3] > 40) llenos++; } if (1 - llenos / total > .62) terminarRaspe(); }
    };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); ult = null; raspar(e); }; cv.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') raspar(e); }; cv.onpointerup = () => { ult = null; };
  },
  ronda: () => (carton && !carton.listo && !auto ? '<p class="aviso-ronda">Raspa con el dedo</p><div class="accion"><button class="jugar claro" id="rasparTodo">Raspar todo</button></div>' : ''),
  boton: () => 'Comprar un cartón',
  conectar() { const t = $('#rasparTodo'); if (t) t.onclick = terminarRaspe; },
  jugar() { const m = revisarMonto(); if (!m || !apostar(m)) return; carton = Object.assign(sortearRaspe(factor(), azar), { apuesta: m, listo: false }); pintar(); },
  async jugarRapido(m) { if (!m || !apostar(m)) return null; carton = Object.assign(sortearRaspe(factor(), azar), { apuesta: m, listo: false }); if (enJuego('raspe')) pintar(); await espera(ms(450)); const c = carton; terminarRaspe(); return { apuesta: m, pago: c.premio ? m * c.premio.x : 0 }; },
});

/* ---------- DADOS ---------- */
let dChance = 50, dDir = 'menor', dTirando = null, dHist = [];
const fmtD = n => (n / 100).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const limiteDados = () => (dDir === 'menor' ? dChance : 100 - dChance);
function pintarRegla() { const r = $('#regla'); if (!r) return; const l = limiteDados(); r.style.setProperty('--l', l + '%'); r.dataset.dir = dDir; $('#limite').textContent = l; $('#dTxt').innerHTML = `<div><small>Ganas si sale</small><b>${dDir === 'menor' ? 'menos de ' + l : l + ' o más'}</b></div><div><small>Probabilidad</small><b>${dChance}%</b></div><div><small>Paga</small><b>${fmtX(pagoDados(dChance, factor()))}</b></div>`; }
JUEGOS.push({
  id: 'dados', e: '🎲', n: 'Dados', col: '#6b2430', rtp: rtpDados, ocupado: () => !!dTirando,
  alSalir() { const d = dTirando; if (d) { dTirando = null; pagar(d.pago, d.m, this); } },
  info: () => `<p>Sale un número del 0,00 al 99,99. Tú mueves el límite: mientras menos probable, más paga.</p>${tablaHTML([90, 75, 50, 25, 10, 2].map(c => [c + '% de ganar', fmtX(pagoDados(c, factor()))]))}`,
  escena: () => `${historialHTML(dHist)}<div class="dado-num" id="dadoNum">50,00</div><div class="regla" id="regla"><div class="zona"></div><div class="tope"><span id="limite"></span></div><div class="marca" id="marca">${sim('dado')}</div><div class="cifras"><i>0</i><i>25</i><i>50</i><i>75</i><i>100</i></div></div><div class="trio" id="dTxt"></div>`,
  montar: pintarRegla,
  opciones: () => `${segmentos('dir', [['menor', 'Menor que'], ['mayor', 'Mayor que']], dDir)}<label class="campo deslizar"><small>Probabilidad <b id="nChance">${dChance}%</b></small><input type="range" id="chance" min="2" max="95" value="${dChance}"></label>`,
  boton: () => 'Tirar',
  conectar() { alElegir('dir', d => { if (dTirando) return; dDir = d; pintarRegla(); pintarMandos(); }); const r = $('#chance'); if (r) r.oninput = () => { dChance = +r.value; $('#nChance').textContent = dChance + '%'; pintarRegla(); }; },
  jugar() { return this.jugarRapido(revisarMonto()); },
  async jugarRapido(m) {
    if (!m || dTirando || !apostar(m)) return null;
    const s = factor(), n = Math.floor(azar() * 10000), gano = dDir === 'menor' ? n < dChance * 100 : n >= (100 - dChance) * 100, pago = gano ? m * pagoDados(dChance, s) : 0;
    dTirando = { m, pago }; trabarBoton(true);
    const el = $('#dadoNum'), ma = $('#marca'); if (el) el.className = 'dado-num'; if (ma) { ma.className = 'marca ve'; ma.style.transitionDuration = ms(620) + 'ms'; ma.style.left = n / 100 + '%'; }
    for (let i = 0; i < 9; i++) { if (el) el.textContent = fmtD(Math.floor(azar() * 10000)); Sonido.play('tic'); await espera(ms(65)); }
    if (el) { el.textContent = fmtD(n); el.className = 'dado-num ' + (gano ? 'bien' : 'mal'); } if (ma) ma.classList.add(gano ? 'bien' : 'mal');
    dHist.unshift({ txt: fmtD(n), bien: gano }); dHist = dHist.slice(0, 14); if (enJuego('dados')) pintarHistorial(dHist);
    if (dTirando) { dTirando = null; pagar(pago, m, this); } trabarBoton(false);
    return { apuesta: m, pago };
  },
});

/* ---------- CARTAS SOBRE LA MESA ---------- */
function ponerCarta(caja, c, tapada) { const e = typeof caja === 'string' ? $(caja) : caja; if (!e) return null; e.insertAdjacentHTML('beforeend', cartaHTML(c, tapada, 'llega')); Sonido.play('carta'); return e.lastElementChild; }

/* ---------- VEINTIUNO ---------- */
let mano = null;
/* con un as que todavía puede valer 1 u 11 se muestran las dos cuentas, solo mientras se juega */
const cuentaMano = (m, jugando) => { const v = valorMano(m); return jugando && v.blanda && v.t < 21 ? `${v.t - 10}/${v.t}` : String(v.t); };
function pintarCuentas21() {
  const h = mano; if (!h) return; const b = $('#totB'); if (b) b.textContent = h.b.length ? cuentaMano(h.vista ? h.b : h.b.slice(0, 1)) : '';
  h.manos.forEach((m, i) => { const t = $('#totJ' + i), c = $('#cajaJ' + i); if (t) t.textContent = m.cartas.length ? cuentaMano(m.cartas, h.fase === 'jugar') : ''; if (c) c.className = 'mano-j' + (h.fase === 'jugar' && i === h.act && h.manos.length > 1 ? ' va' : '') + (m.res ? ' r-' + m.res : ''); const r = $('#resJ' + i); if (r) r.textContent = m.res ? { gana: 'Gana', pierde: 'Pierde', empate: 'Empate', pasa: 'Se pasó', bj: 'Veintiuno' }[m.res] : ''; });
}
function resolver21() {
  const h = mano, vb = valorMano(h.b).t, bjB = esBlackjack(h.b); let pago = 0, total = 0;
  for (const m of h.manos) {
    const v = valorMano(m.cartas).t, bj = h.manos.length === 1 && esBlackjack(m.cartas); total += m.apuesta;
    if (v > 21) m.res = 'pasa'; else if (bj && !bjB) { m.res = 'bj'; pago += m.apuesta * 2.5; } else if (bjB && !bj) m.res = 'pierde';
    else if (vb > 21 || v > vb) { m.res = 'gana'; pago += m.apuesta * 2; } else if (v === vb) { m.res = 'empate'; pago += m.apuesta; } else m.res = 'pierde';
  }
  h.fase = 'fin'; h.vista = true; pintarCuentas21(); pagar(pago, total, juegoDe('veintiuno')); if (enJuego('veintiuno')) pintarMandos();
}
async function turnoBanca(sincrono) {
  const h = mano; h.fase = 'banca'; h.vista = true;
  const sigue = () => h.manos.some(m => valorMano(m.cartas).t <= 21) && valorMano(h.b).t < 17;
  if (sincrono) { while (sigue()) h.b.push(nuevaCarta(azar)); return resolver21(); }
  pintarMandos(); const t = document.querySelector('#manoB .tapada'); if (t) { t.classList.remove('tapada'); Sonido.play('voltea'); } pintarCuentas21(); await espera(ms(620));
  while (mano === h && h.fase === 'banca' && sigue()) { const c = nuevaCarta(azar); h.b.push(c); ponerCarta('#manoB', c); pintarCuentas21(); await espera(ms(620)); }
  if (mano === h && h.fase === 'banca') resolver21();
}
JUEGOS.push({
  id: 'veintiuno', e: '🃏', n: 'Veintiuno', col: 'var(--fieltro)', ocupado: () => !!(mano && mano.fase !== 'fin'),
  alSalir() { if (mano && mano.fase !== 'fin') { if (mano.fase === 'reparte') { while (mano.b.length < 2) mano.b.push(nuevaCarta(azar)); while (mano.manos[0].cartas.length < 2) mano.manos[0].cartas.push(nuevaCarta(azar)); } turnoBanca(true); } },
  info: () => `<p>Acércate a 21 sin pasarte. La banca pide hasta 17. Veintiuno a la primera paga 3 a 2.</p><p>Con dos cartas puedes <b>doblar</b>: apuestas otra vez lo mismo y recibes una sola carta. Si son iguales puedes <b>dividir</b> en dos manos.</p><p>Este juego no cambia con la suerte del día: depende de cómo juegues. Jugando bien, de cada 100 fichas vuelven unas 99.</p>`,
  escena() { const h = mano; return `<div class="mesa-cartas"><div class="lema">La banca se planta en 17 · Veintiuno paga 3 a 2</div><div class="lado-b"><div class="mano" id="manoB">${h ? h.b.map((c, i) => cartaHTML(c, i === 1 && !h.vista)).join('') : ''}</div><span class="total" id="totB"></span></div>
    <div class="lado-j" id="ladoJ">${(h ? h.manos : [{ cartas: [], apuesta: 0 }]).map((m, i) => this.manoHTML(m, i)).join('')}</div></div>`; },
  manoHTML: (m, i) => `<div class="mano-j" id="cajaJ${i}"><span class="total" id="totJ${i}"></span><div class="mano" id="manoJ${i}">${m.cartas.map(c => cartaHTML(c)).join('')}</div><span class="puesto">${m.apuesta ? fichaHTML(m.apuesta, 'mini') : ''}<em id="resJ${i}"></em></span></div>`,
  montar: pintarCuentas21,
  ronda() {
    const h = mano; if (!h || h.fase === 'fin') return '';
    if (h.fase !== 'jugar') return `<p class="aviso-ronda">${h.fase === 'reparte' ? 'Repartiendo…' : 'Juega la banca'}</p>`;
    const m = h.manos[h.act], dos = m.cartas.length === 2, val = c => (['J', 'Q', 'K'].includes(c.r) ? '10' : c.r), par = dos && h.manos.length === 1 && val(m.cartas[0]) === val(m.cartas[1]), alcanza = C.fichas >= m.apuesta;
    return `<div class="acciones21"><button class="jugar" id="pedir">Pedir</button><button class="jugar verde" id="plantarse">Plantarse</button><button class="jugar claro" id="doblar21" ${dos && alcanza ? '' : 'disabled'}>Doblar</button><button class="jugar claro" id="dividir" ${par && alcanza ? '' : 'disabled'}>Dividir</button></div>`;
  },
  boton: () => 'Repartir',
  conectar() {
    const h = mano, en = (id, fn) => { const b = $(id); if (b) b.onclick = () => { if (h.fase === 'jugar') fn(h.manos[h.act]); }; };
    en('#pedir', m => { this.carta(m); if (valorMano(m.cartas).t >= 21) this.sigue(); else pintarMandos(); });
    en('#plantarse', () => this.sigue());
    en('#doblar21', m => { if (!apostar(m.apuesta, true)) return; m.apuesta *= 2; const p = $(`#cajaJ${h.act} .ficha`); if (p) p.outerHTML = fichaHTML(m.apuesta, 'mini'); this.carta(m); this.sigue(); });
    en('#dividir', m => {
      if (!apostar(m.apuesta, true)) return;
      h.manos = [{ cartas: [m.cartas[0]], apuesta: m.apuesta }, { cartas: [m.cartas[1]], apuesta: m.apuesta }]; h.act = 0;
      $('#ladoJ').innerHTML = h.manos.map((x, i) => this.manoHTML(x, i)).join(''); h.manos.forEach((x, i) => { const c = nuevaCarta(azar); x.cartas.push(c); ponerCarta('#manoJ' + i, c); }); pintarCuentas21();
      if (valorMano(h.manos[0].cartas).t === 21) this.sigue(); else pintarMandos();
    });
  },
  carta(m) { const c = nuevaCarta(azar); m.cartas.push(c); ponerCarta('#manoJ' + mano.act, c); pintarCuentas21(); },
  sigue() { const h = mano; if (h.act < h.manos.length - 1) { h.act++; pintarCuentas21(); if (valorMano(h.manos[h.act].cartas).t === 21) return this.sigue(); return pintarMandos(); } turnoBanca(); },
  async jugar() {
    const m = revisarMonto(); if (!m || !apostar(m)) return;
    const h = mano = { manos: [{ cartas: [], apuesta: m }], act: 0, b: [], fase: 'reparte', vista: false }; pintar();
    const j = h.manos[0].cartas;
    for (const [d, caja, tapada] of [[j, '#manoJ0'], [h.b, '#manoB'], [j, '#manoJ0'], [h.b, '#manoB', true]]) { if (mano !== h || h.fase !== 'reparte') return; const c = nuevaCarta(azar); d.push(c); ponerCarta(caja, c, tapada); pintarCuentas21(); await espera(ms(290)); }
    if (mano !== h || h.fase !== 'reparte') return;
    if (esBlackjack(j) || esBlackjack(h.b)) return turnoBanca();
    h.fase = 'jugar'; pintarCuentas21(); pintarMandos();
  },
});
