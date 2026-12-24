/* ============================================================
   MÁS JUEGOS — los más jugados en las plataformas de casino:
   lluvia de frutas (cascada), limbo, mayor o menor, torres, keno,
   baccarat y video póker. Reglas y pagos en reglas.js.
   ============================================================ */

/* ---------- LLUVIA DE FRUTAS (cascada 6×5) ----------
   Cada casilla es un elemento propio: al pagar, las que ganan revientan, las demás
   caen y entran nuevas por arriba. La jugada completa ya está sorteada al empezar. */
let casc = null, cCeldas = [];
const celdaFruta = x => { const d = document.createElement('span'); d.className = 'cc' + (x.e === CASCADA.scatter.e ? ' paleta' : '') + (x.m ? ' orbe' : ''); d.dataset.e = x.e; d.innerHTML = `<i>${sim(x.e)}${x.m ? `<b>×${x.m}</b>` : ''}</i>`; return d; };
function moverFruta(el, k, r, seg, demora) { el.style.left = k * 100 / CASCADA.cols + '%'; el.style.transitionDuration = seg + 'ms'; el.style.transitionDelay = demora + 'ms'; el.style.transform = `translateY(${r * 100}%)`; }
/* toda la grilla nueva: las viejas salen por abajo y las nuevas llegan por arriba */
function llueve(grid, quieta) {
  const caja = $('#cascada'); if (!caja) return;
  const viejas = [...caja.children]; cCeldas = grid.map((col, k) => col.map((x, r) => { const el = celdaFruta(x); moverFruta(el, k, quieta ? r : r - CASCADA.filas - 1, 0, 0); caja.appendChild(el); return el; }));
  if (quieta) return; void caja.offsetWidth;
  viejas.forEach(v => { v.style.transitionDuration = ms(260) + 'ms'; v.style.transitionDelay = '0ms'; v.style.transform = 'translateY(620%)'; }); setTimeout(() => viejas.forEach(v => v.remove()), ms(280));
  cCeldas.forEach((col, k) => col.forEach((el, r) => moverFruta(el, k, r, ms(330), ms(50 * k + 22 * (CASCADA.filas - 1 - r)))));
}
/* después de pagar: se van las que ganaron, bajan las que quedan y entran las que faltan */
function caen(ganan, siguiente) {
  const caja = $('#cascada'); if (!caja) return; const fuera = new Set(ganan.map(g => g.e));
  cCeldas = cCeldas.map((col, k) => {
    const quedan = col.filter(el => { if (!fuera.has(el.dataset.e)) return true; el.remove(); return false; }), faltan = CASCADA.filas - quedan.length;
    const nuevas = Array.from({ length: faltan }, (_, r) => { const el = celdaFruta(siguiente[k][r]); moverFruta(el, k, r - faltan, 0, 0); caja.appendChild(el); return el; });
    return nuevas.concat(quedan);
  });
  void caja.offsetWidth; cCeldas.forEach((col, k) => col.forEach((el, r) => moverFruta(el, k, r, ms(300), ms(16 * k))));
}
function textoCascada(t) { const e = $('#cTexto'); if (e) e.innerHTML = t; }
function bandaGratis(c) { const e = $('#cGratis'); if (!e) return; e.classList.toggle('ve', !!c); if (c) e.innerHTML = `${sim('paleta')}<b>Gratis ${c.va} de ${c.total}</b><span>Llevas ${fmt(c.lleva)}</span>`; $('#escena').classList.toggle('en-gratis', !!c); }
JUEGOS.push({
  id: 'cascada', e: '🍉', n: 'Lluvia de frutas', col: '#5b2a78', rtp: s => NORMAL * s,
  ocupado: () => !!(casc && casc.animando),
  alSalir() { const c = casc; if (c && c.animando) { c.animando = false; pagar(c.m * c.j.x, c.costo, this); } },
  info() {
    const s = factor(), st = CASCADA.stats;
    return `<p>Paga con 8 o más frutas iguales, estén donde estén. Las que pagan desaparecen y caen otras: puede volver a pagar en la misma tirada.</p>
      <table class="tabla"><tr><th></th><th>8–9</th><th>10–11</th><th>12+</th></tr>${CASCADA.simbolos.map(m => `<tr><td>${sim(m.e)}</td><td>${fmtX(pagoCascada(m, 8, s))}</td><td>${fmtX(pagoCascada(m, 10, s))}</td><td>${fmtX(pagoCascada(m, 12, s))}</td></tr>`).join('')}</table>
      <p>${sim('paleta')} Con 4 vienen ${CASCADA.gratis} tiradas gratis (y pagan ${fmtX(pagoScatter(4, s))}; 5, ${fmtX(pagoScatter(5, s))}; 6, ${fmtX(pagoScatter(6, s))}). Tres más dentro dan ${CASCADA.regratis} extra.</p>
      <p>${sim('orbe')} Solo en las gratis: multiplican todo lo ganado en esa tirada. Si caen varios, se suman.</p>
      <p>Medido en 800.000 jugadas: gana algo en ${fmtP(st.gana)} de las tiradas, muchas veces menos que lo apostado, y las gratis salen 1 de cada ${st.gratisCada}. Comprarlas cuesta ${CASCADA.precioBono} apuestas y devuelven ${(st.bono * s).toLocaleString('es-CL', { maximumFractionDigits: 1 })} en promedio.</p>`;
  },
  escena: () => '<div class="banda-gratis" id="cGratis"></div><div class="marco-frutas"><div class="cascada" id="cascada"></div></div><div class="texto-frutas" id="cTexto">Ocho iguales pagan, estén donde estén</div>',
  montar() { let g; do g = tiradaCascada(azar, 1, false).pasos[0]; while (g.ganan.length); llueve(g.grid, true); },
  opciones: () => `<button class="paso ancho" id="cComprar">${sim('paleta')} Comprar ${CASCADA.gratis} tiradas gratis<small>${fmtX(CASCADA.precioBono)} la apuesta</small></button>`,
  boton: () => 'Tirar',
  conectar() {
    const b = $('#cComprar'); if (b) b.onclick = () => {
      if (this.ocupado() || auto) return; const m = Math.floor(+$('#monto').value) || 0, costo = m * CASCADA.precioBono; if (m < 1) return aviso('Elige cuánto apostar');
      if (costo > C.fichas) return aviso(`Cuestan ${fmt(costo)}: baja la apuesta`);
      tarjeta(`<div class="dibujo">${sim('paleta')}</div><h3>${CASCADA.gratis} tiradas gratis</h3><p>Con apuestas de ${fmt(m)}, cuestan <b>${fmt(costo)} fichas</b>. En promedio devuelven ${fmt(m * CASCADA.stats.bono * factor())}, pero casi siempre es bastante menos… o muchísimo más.</p><button class="grande" id="siComprar">Comprar</button><button class="grande claro" onclick="cerrar()">Mejor no</button>`);
      $('#siComprar').onclick = () => { cerrar(); this.jugarRapido(m, true); };
    };
  },
  jugar() { return this.jugarRapido(revisarMonto()); },
  async jugarRapido(m, bono) {
    const costo = bono ? m * CASCADA.precioBono : m;
    if (!m || (casc && casc.animando) || !apostar(costo)) return null;
    const s = factor(), j = bono ? bonoCascada(azar, s) : jugadaCascada(azar, s), c = casc = { j, m, costo, animando: true };
    let gratis = null, total = 0; trabarBoton(true); const b = $('#cComprar'); if (b) b.disabled = true;
    const entrar = async () => { gratis = { va: 0, total: CASCADA.gratis, lleva: 0 }; bandaGratis(gratis); Sonido.play('premio'); golpe(CASCADA.gratis + ' gratis', 'Los orbes multiplican'); await espera(ms(1300)); };
    if (bono) await entrar();
    for (let i = 0; i < j.tiradas.length && c.animando; i++) {
      const t = j.tiradas[i]; let suma = 0;
      if (gratis) { gratis.va++; bandaGratis(gratis); }
      textoCascada('&nbsp;');
      for (let p = 0; p < t.pasos.length && c.animando; p++) {
        const paso = t.pasos[p];
        if (p === 0) { llueve(paso.grid); Sonido.play('reparte'); } else { caen(t.pasos[p - 1].ganan, paso.grid); Sonido.play('clavo'); }
        await espera(ms(p === 0 ? 690 : 400));
        if (paso.ganan.length) {
          suma += paso.x; const ids = paso.ganan.map(g => g.e);
          cCeldas.flat().forEach(el => { if (ids.includes(el.dataset.e)) el.classList.add('gana'); });
          textoCascada(`${paso.ganan.map(g => `${sim(g.e)}<small>${g.n}</small>`).join('')}<b>+${fmt(m * suma)}</b>`); Sonido.play(p ? 'buena' : 'gana'); vibrar(8);
          await espera(ms(560));
        }
      }
      if (t.scatters >= (gratis ? 3 : 4)) { cCeldas.flat().forEach(el => { if (el.classList.contains('paleta')) el.classList.add('late'); }); Sonido.play('gema'); await espera(ms(700)); }
      if (t.mult > 1) { cCeldas.flat().forEach(el => { if (el.classList.contains('orbe')) el.classList.add('late'); }); textoCascada(`<b>${fmt(m * suma)} ×${t.mult} = +${fmt(m * suma * t.mult)}</b>`); Sonido.play('buena'); await espera(ms(950)); }
      total += t.x;
      if (gratis) { gratis.lleva = m * total; if (t.gratis) { gratis.total += t.gratis; golpe('+' + t.gratis, 'tiradas más'); } bandaGratis(gratis); await espera(ms(260)); }
      else if (t.gratis && c.animando) await entrar();
      else if (!suma) textoCascada('Sin premio');
    }
    if (!c.animando) return null;                         // ya se pagó al cerrar la página
    c.animando = false; if (gratis) setTimeout(() => bandaGratis(null), ms(1500)); if (j.x) textoCascada(`<b>+${fmt(m * j.x)}</b>`);
    pagar(m * j.x, costo, this); pintarMandos();
    return { apuesta: costo, pago: m * j.x };
  },
});

/* ---------- LIMBO ---------- */
let lObjetivo = 2, lHist = [], lVa = null;
const enBarra = x => Math.min(100, Math.log(Math.max(1, x)) / Math.log(1000) * 100).toFixed(1) + '%';
function pintarLimbo() { const t = $('#lTxt'); if (!t) return; t.innerHTML = `<div><small>Probabilidad</small><b>${fmtP(pLimbo(lObjetivo, factor()))}</b></div><div><small>Paga</small><b>${fmtX(lObjetivo)}</b></div>`; $('#lMeta').style.left = enBarra(lObjetivo); $('#lMeta').firstChild.textContent = fmtX(lObjetivo); }
JUEGOS.push({
  id: 'limbo', e: '📈', n: 'Limbo', col: '#8a4420', rtp: rtpLimbo, ocupado: () => !!lVa,
  alSalir() { const l = lVa; if (l) { lVa = null; pagar(l.pago, l.m, this); } },
  info: () => { const s = factor(); return `<p>Eliges hasta dónde tiene que llegar y sale un número al instante. Si llega, ganas tu apuesta por ese objetivo. Mientras más alto, menos probable.</p>${tablaHTML([1.5, 2, 3, 5, 10, 50, 100, 1000].map(x => [fmtX(x), fmtP(pLimbo(x, s))]))}`; },
  escena: () => `${historialHTML(lHist)}<div class="mult" id="lNum">×1</div><div class="regla log" id="lBarra"><i id="lLlena"></i><div class="tope" id="lMeta"><span></span></div><div class="cifras"><i>×1</i><i>×10</i><i>×100</i><i>×1.000</i></div></div><div class="trio duo" id="lTxt"></div>`,
  montar: pintarLimbo,
  opciones: () => `<div class="fila2"><label class="campo"><small>Objetivo</small><input id="objetivo" type="number" inputmode="decimal" step="0.01" min="1.01" value="${lObjetivo}"></label>${segmentos('obj', [[1.5, '×1,5'], [2, '×2'], [5, '×5'], [10, '×10'], [100, '×100']], lObjetivo)}</div>`,
  boton: () => 'Jugar',
  conectar() {
    alElegir('obj', v => { if (lVa) return; lObjetivo = +v; pintarLimbo(); pintarMandos(); });
    const i = $('#objetivo'); if (i) { i.oninput = () => { const v = +i.value; if (v >= 1.01) { lObjetivo = Math.min(1e6, Math.round(v * 100) / 100); pintarLimbo(); } }; i.onblur = () => { i.value = lObjetivo; }; i.onfocus = () => i.select(); }
  },
  jugar() { return this.jugarRapido(revisarMonto()); },
  async jugarRapido(m) {
    if (!m || lVa || !apostar(m)) return null;
    const T = lObjetivo, x = resultadoLimbo(azar(), factor()), gano = x >= T, pago = gano ? m * T : 0, n = $('#lNum'), b = $('#lLlena');
    lVa = { m, pago }; trabarBoton(true); Sonido.play('sube');
    if (n) { n.className = 'mult'; b.style.transitionDuration = '0ms'; b.style.width = '0%'; b.className = ''; void b.offsetWidth; b.style.transitionDuration = ms(520) + 'ms'; b.style.width = enBarra(x); }
    for (let i = 1; i <= 12; i++) { if (n) n.textContent = fmtX(Math.floor(Math.exp(Math.log(x) * i / 12) * 100) / 100); await espera(ms(42)); }
    if (n) { n.textContent = fmtX(x); n.className = 'mult ' + (gano ? 'bien' : 'boom'); b.className = gano ? 'bien' : 'mal'; }
    lHist.unshift({ txt: fmtX(x), bien: gano }); lHist = lHist.slice(0, 16); if (enJuego('limbo')) pintarHistorial(lHist);
    if (lVa) { lVa = null; pagar(pago, m, this); } trabarBoton(false);
    return { apuesta: m, pago };
  },
});

/* ---------- MAYOR O MENOR ---------- */
let hilo = null, hUltima = null;
const cartaHilo = az => { const v = Math.floor(az() * 13); return { v, r: VALORES_HILO[v], p: PALOS[Math.floor(az() * 4)] }; };
function cobrarHilo() { const h = hilo; if (!h || h.fin || h.justo <= 1) return; h.fin = true; pagar(h.apuesta * pagoHilo(h.justo, h.s), h.apuesta, juegoDe('hilo')); if (enJuego('hilo')) { pintarHilo(); pintarMandos(); } }
function pintarHilo() {
  const h = hilo, m = $('#hMult'); if (!m) return;
  m.innerHTML = h && !h.fin ? `<b>${fmtX(pagoHilo(h.justo, h.s))}</b><small>${fmt(h.apuesta * pagoHilo(h.justo, h.s))} fichas</small>` : h ? `<small>${h.perdio ? 'No era: perdiste la apuesta' : 'Cobrado'}</small>` : '<small>Saca la primera carta</small>';
  $('#hCadena').innerHTML = h ? h.cadena.slice(-9).map(x => `<span class="${x.ok ? '' : 'mal'}"><b class="${x.p === '♥' || x.p === '♦' ? 'roja' : ''}">${x.r}</b>${x.dir === 'salta' ? '·' : x.dir === 'sube' ? '▲' : '▼'}</span>`).join('') : '';
}
function sacarHilo(c) { const e = $('#hCarta'); if (!e) return; e.innerHTML = cartaHTML(c, true, 'llega'); Sonido.play('carta'); const n = e.firstElementChild; setTimeout(() => n.classList.remove('tapada'), ms(90) + 30); }
JUEGOS.push({
  id: 'hilo', e: '↕️', n: 'Mayor o menor', col: '#3d3a94', rtp: rtpHilo, ocupado: () => !!(hilo && !hilo.fin),
  /* cambiar la carta es gratis: hasta el primer acierto no hay nada jugado */
  soltar() { const h = hilo; if (!h || h.fin || h.justo > 1) return false; h.fin = true; devolver(h.apuesta); return true; },
  alSalir() { if (!this.soltar()) cobrarHilo(); },
  info: () => `<p>Sale una carta y adivinas si la próxima será mayor o menor. Si sale igual, ganas igual. Cada acierto sube el premio; cobras cuando quieras, y si una carta no te gusta, la cambias gratis.</p>${tablaHTML([['Después de un 2, menor o igual', 0], ['Después de un 5, menor o igual', 3], ['Después de un 8, menor o igual', 6], ['Después de una J, menor o igual', 9]].map(([t, v]) => [t, fmtX(pagoHilo(1 / pMenorIgual(v), factor())), fmtP(pMenorIgual(v))]))}<p>El orden es 2, 3 … 10, J, Q, K, A.</p>`,
  escena: () => `<div class="hilo-cadena" id="hCadena"></div><div class="hilo-mesa"><div class="mazo"><div class="carta tapada"><div class="hoja"><div class="frente"></div><div class="dorso"></div></div></div></div><div class="mano" id="hCarta">${hUltima ? cartaHTML(hUltima) : ''}</div></div><div class="hilo-mult" id="hMult"></div>`,
  montar: pintarHilo,
  ronda() {
    const h = hilo; if (!h || h.fin) return ''; const v = h.carta.v;
    const op = (dir, p, txt, f) => `<button class="jugar claro op-h" data-dir="${dir}" ${p >= 1 || h.espera ? 'disabled' : ''}><i>${f}</i>${txt}<small>${p >= 1 ? 'segura: no suma' : `${fmtP(p)} · ${fmtX(pagoHilo(h.justo / p, h.s))}`}</small></button>`;
    return `<div class="accion dos">${op('sube', pMayorIgual(v), 'Mayor o igual', '▲')}${op('baja', pMenorIgual(v), 'Menor o igual', '▼')}</div><div class="accion dos"><button class="jugar claro bajo" id="saltar" ${h.espera ? 'disabled' : ''}>Cambiar carta</button><button class="jugar verde bajo" id="cobrarHilo" ${h.justo > 1 && !h.espera ? '' : 'disabled'}>Cobrar${h.justo > 1 ? ' ' + fmt(h.apuesta * pagoHilo(h.justo, h.s)) : ''}</button></div>`;
  },
  boton: () => 'Sacar carta',
  conectar() {
    document.querySelectorAll('[data-dir]').forEach(b => { if (!hilo || hilo.fin) return; b.onclick = () => this.adivina(b.dataset.dir); });
    const s = $('#saltar'); if (s) s.onclick = () => { const h = hilo; h.cadena.push(Object.assign({ dir: 'salta', ok: true }, h.carta)); hUltima = h.carta = cartaHilo(azar); sacarHilo(h.carta); pintarHilo(); pintarMandos(); };
    const c = $('#cobrarHilo'); if (c) c.onclick = cobrarHilo;
  },
  jugar() { const m = revisarMonto(); if (!m || !apostar(m)) return; hilo = { apuesta: m, s: factor(), carta: cartaHilo(azar), justo: 1, cadena: [], fin: false }; hUltima = hilo.carta; sacarHilo(hilo.carta); pintarHilo(); pintarMandos(); },
  adivina(dir) {
    const h = hilo; if (!h || h.fin || h.espera) return;
    const v = h.carta.v, p = dir === 'sube' ? pMayorIgual(v) : pMenorIgual(v), n = cartaHilo(azar), ok = dir === 'sube' ? n.v >= v : n.v <= v;
    h.cadena.push(Object.assign({ dir, ok }, h.carta)); hUltima = h.carta = n; sacarHilo(n);
    /* el resultado vale desde ya; en pantalla se ve cuando la carta termina de darse vuelta */
    if (!ok) { h.fin = h.perdio = true; } else h.justo /= p;
    h.espera = true; pintarMandos();
    setTimeout(() => {
      h.espera = false;
      if (!ok) { vibrar(40); pagar(0, h.apuesta, this); } else { Sonido.play('gema'); vibrar(10); if (h.apuesta * pagoHilo(h.justo, h.s) - h.apuesta >= CFG.tope) return cobrarHilo(); }
      if (enJuego('hilo')) { pintarHilo(); pintarMandos(); }
    }, ms(420) + 60);
  },
});

/* ---------- TORRES ---------- */
let torreModo = 'normal', torre = null;
function cobrarTorre() { const t = torre; if (!t || t.fin || !t.piso) return; t.fin = true; pagar(t.apuesta * multTorre(t.piso, t.modo, t.s), t.apuesta, juegoDe('torres')); if (enJuego('torres')) { pintarTorre(); pintarMandos(); } }
function pintarTorre() {
  const caja = $('#torre'); if (!caja) return; const t = torre, activa = t && !t.fin, modo = t ? t.modo : torreModo, M = MODOS_TORRE[modo], s = t ? t.s : factor(); let h = '';
  for (let k = PISOS_TORRE - 1; k >= 0; k--) {
    const actual = activa && t.piso === k;
    h += `<div class="piso ${actual ? 'actual' : ''} ${t && k < t.piso ? 'pasado' : ''}"><span>${fmtX(multTorre(k + 1, modo, s))}</span>${Array.from({ length: M.puertas }, (_, i) => {
      const eleg = t && t.elegidas[k] === i, mala = t && t.trampas[k].includes(i), ve = eleg || t && t.fin && mala && k <= t.piso;
      return `<button class="puerta ${ve ? (mala ? 'mala' : 'buena') : ''} ${eleg ? 'eleg' : ''}" ${actual ? `data-puerta="${i}"` : 'disabled'} aria-label="Piso ${k + 1}, puerta ${i + 1}">${ve ? sim(mala ? 'puas' : 'gema') : ''}</button>`;
    }).join('')}</div>`;
  }
  caja.innerHTML = h; caja.className = 'torre p' + M.puertas;
  document.querySelectorAll('[data-puerta]').forEach(b => b.onclick = () => juegoDe('torres').entrar(+b.dataset.puerta));
}
JUEGOS.push({
  id: 'torres', e: '🗼', n: 'Torres', col: '#322d6e', rtp: rtpTorres, ocupado: () => !!(torre && !torre.fin),
  soltar() { const t = torre; if (!t || t.fin || t.piso) return false; t.fin = true; devolver(t.apuesta); return true; },
  alSalir() { if (!this.soltar()) cobrarTorre(); },
  info: () => `<p>Subes eligiendo una puerta en cada piso. Si toca la trampa, pierdes todo; puedes cobrar en cualquier piso.</p>${tablaHTML(Object.keys(MODOS_TORRE).map(id => { const M = MODOS_TORRE[id]; return [`${M.n}: ${M.seguras} de ${M.puertas} seguras`, fmtX(multTorre(PISOS_TORRE, id, factor())), fmtP(Math.pow(pPiso(id), PISOS_TORRE))]; }))}<p>La tabla muestra lo que paga llegar arriba y qué tan probable es.</p>`,
  escena: () => '<div class="torre" id="torre"></div>',
  montar: pintarTorre,
  opciones: () => segmentos('modo', Object.keys(MODOS_TORRE).map(id => [id, MODOS_TORRE[id].n]), torreModo),
  ronda() { const t = torre; if (!t || t.fin) return ''; return `<p class="aviso-ronda">${MODOS_TORRE[t.modo].seguras} de ${MODOS_TORRE[t.modo].puertas} puertas son seguras. El próximo piso paga <b>${fmtX(multTorre(t.piso + 1, t.modo, t.s))}</b></p><div class="accion"><button class="jugar verde" id="cobrarTorre" ${t.piso ? '' : 'disabled'}>${t.piso ? `Cobrar<small>${fmt(t.apuesta * multTorre(t.piso, t.modo, t.s))}</small>` : 'Elige una puerta'}</button></div>`; },
  boton: () => 'Empezar',
  conectar() { alElegir('modo', id => { torreModo = id; torre = null; pintarTorre(); pintarMandos(); }); const c = $('#cobrarTorre'); if (c) c.onclick = cobrarTorre; },
  jugar() {
    const m = revisarMonto(); if (!m || !apostar(m)) return; const M = MODOS_TORRE[torreModo];
    const trampas = Array.from({ length: PISOS_TORRE }, () => { const idx = Array.from({ length: M.puertas }, (_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, M.puertas - M.seguras); });
    torre = { apuesta: m, s: factor(), modo: torreModo, piso: 0, trampas, elegidas: [], fin: false }; pintarTorre(); pintarMandos();
  },
  entrar(i) {
    const t = torre; if (!t || t.fin) return; const k = t.piso; t.elegidas[k] = i;
    if (t.trampas[k].includes(i)) { t.fin = true; Sonido.play('boom'); vibrar([60, 40, 80]); pagar(0, t.apuesta, this); pintarTorre(); $('#torre').classList.add('tiembla'); return pintarMandos(); }
    t.piso++; Sonido.play('gema'); vibrar(10);
    if (t.piso >= PISOS_TORRE || t.apuesta * multTorre(t.piso, t.modo, t.s) - t.apuesta >= CFG.tope) return cobrarTorre();
    pintarTorre(); pintarMandos();
  },
});

/* ---------- KENO ---------- */
let kenoSel = [], kenoUlt = null, kenoVa = null;
function pintarKeno() {
  const u = kenoUlt; document.querySelectorAll('#keno [data-kn]').forEach(b => { const x = +b.dataset.kn, sel = kenoSel.includes(x), sale = u && u.sacados.includes(x); b.className = 'kn' + (sel ? ' sel' : '') + (sale ? (sel ? ' acierto' : ' sale') : ''); });
  const t = $('#kPagos'); if (t) t.innerHTML = kenoSel.length ? tablaKeno(kenoSel.length, factor()).map(f => `<span class="${u && u.k === f.k ? 'va' : ''}"><small>${f.k} ${f.k === 1 ? 'acierto' : 'aciertos'}</small><b>${fmtX(f.x)}</b></span>`).join('') : '<small class="pide">Elige de 1 a 10 números</small>';
}
JUEGOS.push({
  id: 'keno', e: '🔢', n: 'Keno', col: '#1d5a70', rtp: s => rtpKeno(s, Math.max(1, kenoSel.length || 5)), ocupado: () => !!kenoVa,
  alSalir() { const k = kenoVa; if (k) { kenoVa = null; pagar(k.pago, k.m, this); } },
  info: () => { const n = kenoSel.length || 5; return `<p>Eliges de 1 a 10 números y salen 10 de los 40. Mientras más aciertes, más paga. Con pocos números ganas seguido; con muchos, puedes ganar enorme.</p><p>Con ${n} ${n === 1 ? 'número' : 'números'}:</p>${tablaHTML(tablaKeno(n, factor()).reverse().map(f => [`${f.k} ${f.k === 1 ? 'acierto' : 'aciertos'}`, fmtX(f.x), fmtP(f.p)]))}`; },
  escena: () => `<div class="keno" id="keno">${Array.from({ length: KENO_N }, (_, i) => `<button class="kn" data-kn="${i + 1}">${i + 1}</button>`).join('')}</div><div class="metas" id="kPagos"></div>`,
  montar() {
    pintarKeno(); document.querySelectorAll('[data-kn]').forEach(b => b.onclick = () => {
      if (kenoVa || auto) return; const x = +b.dataset.kn, i = kenoSel.indexOf(x);
      if (i >= 0) kenoSel.splice(i, 1); else if (kenoSel.length < 10) kenoSel.push(x); else return aviso('Son 10 números como máximo');
      kenoUlt = null; Sonido.play('tap'); pintarKeno(); pintarMandos();
    });
  },
  opciones: () => `<div class="fila2"><button class="paso ancho" id="kAzar">Al azar</button><button class="paso ancho" id="kLimpiar" ${kenoSel.length ? '' : 'disabled'}>Limpiar</button></div>`,
  boton: () => (kenoSel.length ? 'Jugar' : 'Elige números'),
  conectar() {
    const pon = (id, fn) => { const b = $(id); if (b) b.onclick = () => { if (kenoVa || auto) return; fn(); kenoUlt = null; Sonido.play('tap'); pintarKeno(); pintarMandos(); }; };
    pon('#kAzar', () => { kenoSel = sorteoKeno(azar).slice(0, kenoSel.length || 5); }); pon('#kLimpiar', () => { kenoSel = []; });
    if (!kenoSel.length) trabarBoton(true); const a = $('#bAuto'); if (a && !kenoSel.length) a.disabled = true;
  },
  jugar() { return this.jugarRapido(revisarMonto()); },
  async jugarRapido(m) {
    if (!m || kenoVa || !kenoSel.length || !apostar(m)) return null;
    const sel = kenoSel.slice(), sacados = sorteoKeno(azar), k = sel.filter(x => sacados.includes(x)).length, f = tablaKeno(sel.length, factor()).find(t => t.k === k), pago = f ? m * f.x : 0;
    kenoVa = { m, pago }; kenoUlt = null; pintarKeno(); trabarBoton(true);
    for (const x of sacados) { const b = document.querySelector(`[data-kn="${x}"]`); if (b) b.classList.add(sel.includes(x) ? 'acierto' : 'sale'); Sonido.play(sel.includes(x) ? 'gema' : 'tic'); await espera(ms(130)); }
    kenoUlt = { sacados, k }; pintarKeno(); if (kenoVa) { kenoVa = null; pagar(pago, m, this); } trabarBoton(false);
    return { apuesta: m, pago };
  },
});

/* ---------- BACCARAT ---------- */
let bacApuesta = 'jugador', bacRoad = [], bacMano = null, bacVa = null;
const NOMBRE_BAC = { jugador: 'Jugador', banca: 'Banca', empate: 'Empate' };
function pintarPuestos() { const p = probsBaccarat(), pg = pagosBaccarat(factor()), e = $('#bPuestos'); if (!e) return; e.innerHTML = ['jugador', 'empate', 'banca'].map(a => `<button class="puesto-b ${a} ${bacApuesta === a ? 'on' : ''}" data-bac="${a}" aria-pressed="${bacApuesta === a}"><b>${NOMBRE_BAC[a]}</b><small>${fmtP(p[a])}</small><em>${fmtX(pg[a])}</em>${bacApuesta === a ? sim('ficha') : ''}</button>`).join(''); document.querySelectorAll('[data-bac]').forEach(b => b.onclick = () => { if (bacVa || auto) return; bacApuesta = b.dataset.bac; Sonido.play('ficha'); pintarPuestos(); }); }
const caminoHTML = () => Array.from({ length: 48 }, (_, i) => { const r = bacRoad[i]; return `<i class="${r || ''}">${r ? NOMBRE_BAC[r][0] : ''}</i>`; }).join('');
JUEGOS.push({
  id: 'baccarat', e: '🎴', n: 'Baccarat', col: 'var(--fieltro)', rtp: s => rtpBaccarat(s, bacApuesta), ocupado: () => !!bacVa,
  alSalir() { const b = bacVa; if (b) { bacVa = null; pagar(b.pago, b.m, this); } },
  info: () => { const p = probsBaccarat(), pg = pagosBaccarat(factor()); return `<p>Se reparten dos manos y gana la que quede más cerca de 9. Solo cuenta la última cifra: el 10 y las figuras valen cero, el as uno. Las cartas extra se piden solas.</p>${tablaHTML(['jugador', 'banca', 'empate'].map(a => [NOMBRE_BAC[a], fmtX(pg[a]), fmtP(p[a])]))}<p>Si sale empate y apostaste a Jugador o Banca, recuperas tu apuesta.</p>`; },
  escena() { const h = bacMano, lado = (k, n, m, t) => `<div class="lado-bac ${h && h.gana === k ? 'gana' : ''}" id="lb_${k}"><small>${n}</small><b id="t_${k}">${h ? t : ''}</b><div class="mano" id="m_${k}">${h ? m.map(c => cartaHTML(c)).join('') : ''}</div></div>`; return `<div class="mesa-bac">${lado('jugador', 'Jugador', h && h.j, h && h.tj)}${lado('banca', 'Banca', h && h.b, h && h.tb)}</div><div class="camino" id="bCamino" aria-label="Últimas manos">${caminoHTML()}</div><div class="puestos-bac" id="bPuestos"></div>`; },
  montar: pintarPuestos,
  boton: () => 'Repartir',
  jugar() { return this.jugarRapido(revisarMonto()); },
  async jugarRapido(m) {
    if (!m || bacVa || !apostar(m)) return null;
    const a = bacApuesta, r = jugarBaccarat(azar), pg = pagosBaccarat(factor()), pago = r.gana === a ? m * pg[a] : r.gana === 'empate' ? m : 0;
    bacVa = { m, pago }; bacMano = r; trabarBoton(true);
    const tot = c => c.reduce((s, x) => s + valorBac(x), 0) % 10, llevan = { jugador: [], banca: [] };
    for (const k of ['jugador', 'banca']) { const e = $('#m_' + k); if (e) { e.innerHTML = ''; $('#t_' + k).textContent = ''; $('#lb_' + k).classList.remove('gana'); } }
    const orden = [['jugador', r.j[0]], ['banca', r.b[0]], ['jugador', r.j[1]], ['banca', r.b[1]], ['jugador', r.j[2]], ['banca', r.b[2]]].filter(x => x[1]);
    for (const [k, c] of orden) { llevan[k].push(c); ponerCarta('#m_' + k, c); const t = $('#t_' + k); if (t) t.textContent = tot(llevan[k]); await espera(ms(llevan[k].length === 3 ? 620 : 380)); }
    const g = $('#lb_' + r.gana); if (g) g.classList.add('gana');
    if (bacRoad.length >= 48) bacRoad = bacRoad.slice(6); bacRoad.push(r.gana); const cm = $('#bCamino'); if (cm) cm.innerHTML = caminoHTML();
    if (bacVa) { bacVa = null; pagar(pago, m, this); } trabarBoton(false);
    return { apuesta: m, pago };
  },
});

/* ---------- VIDEO PÓKER (Jotas o mejor, 8/5) ---------- */
let vp = null;
function pintarPoker() {
  const h = vp, r = h ? (h.fase === 'fin' ? h.res : evaluarPoker(h.mano)) : null;
  document.querySelectorAll('[data-mp]').forEach(e => e.classList.toggle('va', !!r && r.id === e.dataset.mp));
  document.querySelectorAll('[data-hold]').forEach(b => { const on = h && h.hold[+b.dataset.hold]; b.classList.toggle('guardada', !!on); b.setAttribute('aria-pressed', !!on); });
  const n = $('#nota'); if (n) n.textContent = !h ? 'Desde una pareja de jotas ya paga' : h.fase === 'fin' ? (h.res ? h.res.n : 'Sin premio') : r ? `Tienes ${r.n.toLowerCase()}` : 'Toca las que quieras guardar';
}
function cambiarPoker(sincrono) {
  const h = vp; if (!h || h.fase !== 'elegir') return;
  const nuevas = h.hold.map(x => !x); h.mano = h.mano.map((c, i) => (h.hold[i] ? c : h.mazo.shift())); h.res = evaluarPoker(h.mano); h.fase = 'cambia';
  const fin = () => { if (h.fase === 'fin') return; h.fase = 'fin'; pagar(h.res ? h.apuesta * h.res.x : 0, h.apuesta, juegoDe('poker')); if (enJuego('poker')) { pintarPoker(); pintarMandos(); } };
  if (sincrono) return fin();
  pintarMandos(); let k = 0; nuevas.forEach((va, i) => { if (va) setTimeout(() => { const b = document.querySelector(`[data-hold="${i}"]`); if (b) { b.innerHTML = cartaHTML(h.mano[i], false, 'llega'); Sonido.play('carta'); } }, ms(130 * k++)); });
  setTimeout(fin, ms(130 * k + 360));
}
JUEGOS.push({
  id: 'poker', e: '♠️', n: 'Video póker', col: 'var(--fieltro)', ocupado: () => !!(vp && vp.fase !== 'fin'),
  alSalir() { if (vp && vp.fase === 'elegir') cambiarPoker(true); else if (vp && vp.fase === 'cambia') { vp.fase = 'fin'; pagar(vp.res ? vp.apuesta * vp.res.x : 0, vp.apuesta, this); } },
  info: () => `<p>Te tocan 5 cartas. Guardas las que quieras y cambias el resto una sola vez. Paga según la mano final, desde una pareja de jotas.</p>${tablaHTML(MANOS_POKER.map(m => [m.n, fmtX(m.x)]))}<p>Este juego no cambia con la suerte del día: depende de cómo juegues. Jugando perfecto, de cada 100 fichas vuelven 97,3.</p>`,
  escena: () => `<div class="vp-tabla">${MANOS_POKER.map(m => `<span data-mp="${m.id}">${m.n.replace('Pareja de jotas o más', 'Jotas o más')}<b>${fmtX(m.x)}</b></span>`).join('')}</div><div class="vp-mano">${Array.from({ length: 5 }, (_, i) => `<button class="vp-carta" data-hold="${i}" aria-label="Carta ${i + 1}">${vp ? cartaHTML(vp.mano[i]) : cartaHTML(null, true)}</button>`).join('')}</div><div class="nota-escena" id="nota"></div>`,
  montar() { pintarPoker(); document.querySelectorAll('[data-hold]').forEach(b => b.onclick = () => { if (!vp || vp.fase !== 'elegir') return; const i = +b.dataset.hold; vp.hold[i] = !vp.hold[i]; Sonido.play('tap'); vibrar(6); pintarPoker(); pintarMandos(); }); },
  ronda() { const h = vp; if (!h || h.fase === 'fin') return ''; const n = h.hold.filter(x => !x).length; return `<p class="aviso-ronda">${h.fase === 'cambia' ? 'Cambiando…' : n === 5 ? 'Toca las cartas que quieras guardar' : `Guardas ${5 - n}`}</p><div class="accion"><button class="jugar" id="cambiarVP" ${h.fase === 'elegir' ? '' : 'disabled'}>${n ? `Cambiar ${n === 5 ? 'todas' : n}` : 'Quedarme con todas'}</button></div>`; },
  boton: () => 'Repartir',
  conectar() { const c = $('#cambiarVP'); if (c) c.onclick = () => cambiarPoker(); },
  async jugar() {
    const m = revisarMonto(); if (!m || !apostar(m)) return;
    const mazo = mazoBarajado(azar), h = vp = { apuesta: m, mazo, mano: mazo.splice(0, 5), hold: [false, false, false, false, false], fase: 'elegir', res: null };
    pintarPoker(); pintarMandos();
    for (let i = 0; i < 5; i++) { const b = document.querySelector(`[data-hold="${i}"]`); if (b && vp === h) { b.innerHTML = cartaHTML(h.mano[i], false, 'llega'); Sonido.play('carta'); } await espera(ms(90)); }
  },
});
