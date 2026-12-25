/* ============================================================
   INVERNADERO · el jardín
   Camas de cultivo de madera, techo de vidrio y decoración dibujada.
   Lo que se mueve (agua, avance, estado) cambia sin volver a dibujar la
   planta: en el teléfono hay hasta 48 plantas a la vez.
   ============================================================ */
'use strict';

/* ---------- Decoración: dibujos de 56×56 apoyados en y=54; `cuelga` baja del techo ---------- */
const DECO_SVG = {
  maceta:   '<path d="M28 26C26 14 20 9 11 8c0 9 6 16 17 18zM28 26c2-10 8-15 17-15 0 9-6 14-17 15z" fill="#7fb26b"/><path d="M28 26c-2-8-1-15 2-21 3 7 3 14-2 21z" fill="#98c97f"/><path d="M14 31h28l-4 23H18z" fill="#c4714d"/><path d="M12 26h32v7H12z" fill="#d98a63"/><path d="M15.6 40h24.8l-.9 5.4H16.5z" fill="#f3e3c3"/>',
  banco:    '<path d="M6 20h44v5H6zM6 28h44v5H6z" fill="#c98f54"/><path d="M9 18h4v20H9zM43 18h4v20h-4zM9 43h5v11H9zM42 43h5v11h-5z" fill="#9a6b3d"/><path d="M4 37h48v6H4z" fill="#dca66b"/>',
  farol:    '<path d="M28 0v12M28 47v7" stroke="#8a5a34" stroke-width="2"/><path d="M19 12h18v4H19zM19 44h18v4H19z" fill="#e9bb4e"/><path d="M18 16h20c6 6 6 22 0 28H18c-6-6-6-22 0-28z" fill="#e2705a"/><path d="M24 16c-3 8-3 20 0 28M32 16c3 8 3 20 0 28M28 16v28" stroke="#b84f3d" stroke-width="1.6" fill="none"/><ellipse cx="28" cy="30" rx="6" ry="9" fill="#ffe6a6" opacity=".6"/>',
  cartel:   '<path d="M25 28h5v26h-5z" fill="#9a6b3d"/><path d="M8 8h36l6 9-6 9H8z" fill="#dca66b"/><path d="M12 11.6h29M12 22.4h29" stroke="#b07c42" stroke-width="1.4"/><circle cx="18" cy="17" r="4" fill="#e28a9b"/><circle cx="18" cy="17" r="1.6" fill="#f7d26b"/><path d="M26 17h13" stroke="#7c5232" stroke-width="3" stroke-linecap="round"/>',
  fuente:   '<path d="M28 5c-6 2-9 8-10 14M28 5c6 2 9 8 10 14M28 3v15" stroke="#8fc6df" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 22h8v18h-8z" fill="#aab2b2"/><path d="M12 20h32c0 6-6 9-16 9s-16-3-16-9z" fill="#cdd4d3"/><ellipse cx="28" cy="20" rx="16" ry="3.6" fill="#a9d8ec"/><path d="M4 41h48c0 9-8 13-24 13S4 50 4 41z" fill="#bdc5c4"/><ellipse cx="28" cy="41" rx="24" ry="5" fill="#8fc6df"/>',
  arbolito: '<path d="M10 45h36l-3 9H13z" fill="#5f7d8c"/><path d="M8 41h40v5H8z" fill="#7d9ca3"/><path d="M27 42c0-8-6-9-5-16 4 3 6 5 7 9 2-4 6-5 9-9 0 8-6 9-6 16z" fill="#8a5f3c"/><ellipse cx="18" cy="21" rx="12" ry="8" fill="#6fa067"/><ellipse cx="37" cy="17" rx="13" ry="9" fill="#7fb26b"/><ellipse cx="27" cy="11" rx="9" ry="6.6" fill="#98c97f"/>',
  valla:    '<path d="M6 16v38M18 12v42M30 16v38M42 12v42M52 16v38" stroke="#a5703c" stroke-width="4" stroke-linecap="round"/><path d="M3 24c6 4 10-4 16 0s10-4 16 0 12-4 18 0M3 34c6-4 10 4 16 0s10 4 16 0 12 4 18 0M3 44c6 4 10-4 16 0s10-4 16 0 12-4 18 0" stroke="#d6a56a" stroke-width="4.4" fill="none" stroke-linecap="round"/>',
  camino:   '<ellipse cx="38" cy="33" rx="9" ry="3.4" fill="#bcb8ad"/><ellipse cx="20" cy="39" rx="10" ry="4" fill="#aaa69b"/><ellipse cx="37" cy="45" rx="13" ry="4.6" fill="#c7c3b8"/><ellipse cx="15" cy="50" rx="12" ry="4" fill="#b7b3a8"/><path d="M7 45c2-4 2-7 1-10M50 39c2-3 2-6 1-9M27 33c1-3 1-6 0-9" stroke="#7fb26b" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  colmena:  '<path d="M6 41h44v5H6zM12 46h5v8h-5zM39 46h5v8h-5z" fill="#a5703c"/><path d="M28 8c11 0 18 9 18 21 0 5-1 9-3 12H13c-2-3-3-7-3-12C10 17 17 8 28 8z" fill="#e8b64f"/><path d="M13 19h30M10.4 27h35.2M10.6 35h34.8" stroke="#c98f2e" stroke-width="2.4"/><path d="M22 41a6 6 0 0 1 12 0z" fill="#5a3d1d"/><ellipse cx="48" cy="8.6" rx="2.6" ry="3.2" fill="#dcebf3"/><ellipse cx="49" cy="13" rx="4.2" ry="3" fill="#efbf4e"/><path d="M48 10.2v5.6M51 10.8v4.4" stroke="#4b3a26" stroke-width="1.4"/>',
  estatua:  '<path d="M12 46h32v8H12z" fill="#a4a69f"/><path d="M39 46c6 0 8-6 5-9" stroke="#bfc1ba" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M17 46c-1-12 2-18 6-20l-3-11 7 5h3l7-5-3 12c5 4 6 11 4 19z" fill="#c9cbc4"/><path d="M17 46c-1-12 2-18 6-20-1 7-1 13 1 20z" fill="#dfe1db"/><circle cx="25.6" cy="24" r="1.3" fill="#74766f"/><circle cx="32" cy="24" r="1.3" fill="#74766f"/><path d="M27.6 27.4h2.4" stroke="#74766f" stroke-width="1.4" stroke-linecap="round"/>',
  invernaculo:'<circle cx="28" cy="6" r="3" fill="#a37f52"/><path d="M10 50V30C10 17 17 9 28 9s18 8 18 21v20z" fill="#cfe7ec" opacity=".8"/><path d="M28 50c0-8-1-12-5-17M28 50c0-9 2-13 6-17" stroke="#5f8f52" stroke-width="2.4" fill="none"/><circle cx="22" cy="31" r="4.6" fill="#ec93a7"/><circle cx="35" cy="31" r="4.6" fill="#f2c55c"/><path d="M15.6 44V30c0-7 3-12 8-14" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M6 49h44v5H6z" fill="#a5703c"/>',
  reloj:    '<path d="M22 34h12l3 20H19z" fill="#b5b9b2"/><ellipse cx="28" cy="33" rx="20" ry="6.4" fill="#c9cdc6"/><ellipse cx="28" cy="31" rx="20" ry="6.4" fill="#e6e8e3"/><path d="M28 31l10-18v18z" fill="#c9942f"/><path d="M12 31h3M41 31h3M28 26.4v1.6M28 34v1.6" stroke="#8a8d86" stroke-width="1.6"/>',
  lampara:  '<path d="M16 0v14M40 0v14" stroke="#7b8580" stroke-width="2"/><path d="M9 26h38l6 28H3z" fill="#d9a7ff" opacity=".3"/><path d="M8 14h40l4 9H4z" fill="#5f6f6a"/><path d="M6 23h44v3.4H6z" fill="#f3d0ff"/>',
  mariposas:'<path d="M28 0v9" stroke="#8a5a34" stroke-width="2"/><path d="M15 16l13-6 13 6v32H15z" fill="#d7a870"/><path d="M11 17 28 8l17 9-2 4-15-7-15 7z" fill="#c8685a"/><path d="M21 25v15M28 25v15M35 25v15" stroke="#7c5232" stroke-width="3" stroke-linecap="round"/><path d="M8 36c-7-7 0-13 3-4 3-9 10-3 3 4 6 5 0 9-3 3-3 6-9 2-3-3z" fill="#8fb4e8"/><path d="M47 27c-5-5 0-9 2-3 2-6 7-2 2 3 4 3 0 6-2 2-2 4-6 1-2-2z" fill="#f0a9bb"/>',
  pajarera: '<path d="M28 0v8" stroke="#8a5a34" stroke-width="2"/><path d="M14 20h28v28H14z" fill="#8fc0b2"/><path d="M9 23 28 6l19 17z" fill="#c8685a"/><circle cx="28" cy="31" r="5.6" fill="#3f3428"/><path d="M28 41v5" stroke="#7c5232" stroke-width="3" stroke-linecap="round"/><path d="M33 45c4-4 10-3 12 1l5 1-5 2c-2 4-9 5-12 1z" fill="#6f9fd1"/><circle cx="43.6" cy="46" r="1.1" fill="#22333f"/>',
  estanque: '<ellipse cx="28" cy="45" rx="26" ry="9.4" fill="#98a39c"/><ellipse cx="28" cy="44" rx="23" ry="7.4" fill="#7fbad6"/><path d="M11 43a8 3.4 0 1 0 9-3.4L15 43z" fill="#6fa067"/><path d="M35 48a7 2.8 0 1 0 6-4.4L40 47z" fill="#7fb26b"/><path d="M34 41c-5-1-7-4-7-8 3 0 6 2 7 5 0-5 2-8 5-10 2 5 1 8-1 11 3-2 6-2 8 0-2 3-7 4-12 2z" fill="#f3b3c2"/>',
  cristal:  '<path d="M6 54l8-24 8 24zM35 54l7-20 9 20z" fill="#c9b6ec"/><path d="M42 34l9 20h-9z" fill="#a88bd8"/><path d="M17 54 27 8l11 46z" fill="#dccdf6"/><path d="M27 8l11 46H27z" fill="#b49ae0"/><path d="M23.4 26l3.6-13" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  sauce:    '<path d="M26 54c-1-12 0-20 1-28h4c0 8 1 17 3 28z" fill="#8a5f3c"/><path d="M28 5c14 0 24 10 24 24 0 7-1 11-2 15-2-6-2-10-4-14 0 8-1 12-3 16-2-6-2-11-4-16-1 6-2 10-4 13-2-6-3-10-5-14-1 5-2 10-4 14-2-5-3-9-4-14-2 5-3 10-5 16-2-4-3-9-3-16-2 4-3 8-4 14-2-4-3-9-3-15C7 15 15 5 28 5z" fill="#86b378"/><path d="M28 5c9 0 15 3 19 9-9-3-26-4-38 4 3-8 10-13 19-13z" fill="#a5cf8e"/>',
  templete: '<path d="M4 48h48v6H4z" fill="#d6c5aa"/><path d="M9 24h4v24H9zM43 24h4v24h-4zM26 24h4v14h-4z" fill="#fbf1e0"/><path d="M13 38h30v3H13z" fill="#e8d9bf"/><path d="M28 5 52 20H4z" fill="#c8685a"/><path d="M28 5l24 15H36z" fill="#a9503f"/><path d="M6 20h44v4H6z" fill="#f3e6cf"/><circle cx="28" cy="4.6" r="3" fill="#e9bb4e"/>',
  aurora:   '<path d="M16 16h24v4c5 4 7 9 7 15v11a8 8 0 0 1-8 8H17a8 8 0 0 1-8-8V35c0-6 2-11 7-15z" fill="#2f3a63"/><path d="M12 46c4-15 9-6 13-17s9-4 18-7c2 4 4 8 4 13v10a9 9 0 0 1-9 9H18a8 8 0 0 1-6-8z" fill="#58c7ae" opacity=".8"/><path d="M12 48c6-8 11-2 16-9s9-3 17-6" stroke="#b38be8" stroke-width="4" fill="none" opacity=".85"/><path d="M15 8h26v8H15z" fill="#a5703c"/><circle cx="20" cy="25" r="1.2" fill="#fff"/><circle cx="36" cy="21" r="1" fill="#fff"/><path d="M13.6 34c0-4 1-7 4-10" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>',
  nube:     '<path d="M11 36a10 10 0 0 1 1-19 13 13 0 0 1 24-4 11 11 0 0 1 9 19 7 7 0 0 1-3 4z" fill="#fff"/><path d="M11 36a10 10 0 0 1-6-14c2 6 8 8 14 8 10 1 19-2 26-5a11 11 0 0 1-3 11z" fill="#d5e3ec"/><path d="M15 41l-2 7M25 41l-2 7M35 41l-2 7" stroke="#6db1dd" stroke-width="2.6" stroke-linecap="round"/><circle cx="21" cy="24" r="1.6" fill="#5b6d7c"/><circle cx="32" cy="24" r="1.6" fill="#5b6d7c"/><path d="M24.6 27.4c1.4 1 2.6 1 4 0" stroke="#5b6d7c" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  meteorito:'<path d="M8 41c-2-10 8-20 20-20s22 8 20 20c-1 9-10 13-20 13S9 50 8 41z" fill="#6d6077"/><path d="M28 21c12 0 22 8 20 20-1 9-10 13-20 13 10-6 12-21 0-33z" fill="#564a60"/><circle cx="20" cy="37" r="4" fill="#4a3f54"/><circle cx="35" cy="45" r="3" fill="#43384c"/><circle cx="33" cy="30" r="2.4" fill="#43384c"/><path d="M13 31l4 6-2 5 5 4M39 33l-4 5 3 6" stroke="#ffb45e" stroke-width="2" fill="none"/><path d="M10 14l5 5M28 6v8M46 13l-5 6" stroke="#ffcf7f" stroke-width="2.6" stroke-linecap="round"/>',
};
const DECO_CUELGA = ['farol', 'lampara', 'mariposas', 'pajarera', 'nube'];
const decoDibujo = id => `<svg class="deco-svg" viewBox="0 0 56 56" aria-hidden="true">${DECO_SVG[id] || ''}</svg>`;

/* ---------- Techo de vidrio ---------- */
function techoSVG() {
  const linea = (d, c, w) => `<path d="${d}" class="${c}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
  let vigas = '';
  for (let i = 1; i < 6; i++) {                 // vigas paralelas a cada agua
    const y = 6 + i * 13;
    vigas += `M195 ${y}L-10 ${y + 64}M195 ${y}L400 ${y + 64}`;
  }
  let montantes = '';
  for (let x = 0; x <= 390; x += 65) montantes += `M${x} ${6 + Math.abs(x - 195) * .312}V170`;
  return `<svg viewBox="0 0 390 170" preserveAspectRatio="none" aria-hidden="true">
    <path d="M195 4 400 69V170H-10V69z" class="vidrio-techo"/>
    <path d="M195 4 400 69 400 80 195 16z" class="vidrio-brillo"/>
    <path d="M40 170 150 30h26L74 170z" class="vidrio-brillo"/>
    ${linea(montantes, 'hierro fino', 2)}${linea(vigas, 'hierro fino', 1.4)}
    ${linea('M-10 70.5 195 5.5 400 70.5', 'hierro sombra', 7)}
    ${linea('M-10 69 195 4 400 69', 'hierro', 5)}
    ${linea('M195 4V170', 'hierro', 3)}
  </svg>`;
}

/* ---------- Camas de cultivo ---------- */
let firmaCamas = '', estadoCamas = null;
function columnasCama() {
  const c = $('#parcelas');
  const w = (c && c.clientWidth) || window.innerWidth;
  return w < 560 ? 3 : lim(Math.floor(w / 126), 4, 8);
}
/** ms que le faltan a una planta, con el clima de su cama incluido. */
function faltaParcela(p) {
  const pl = p.planta;
  if (!pl || pl.prog >= 1) return 0;
  const f = fenEn(pl.cod, p), bio = BIOMAS[biomaDeParcela(p)];
  const v = bonos().crec * bio.crec * (f.vigor ? 1.35 : 1) *
    (p.agua <= 1 ? 0.12 : p.agua < 22 ? 0.55 : 1) * (p.plaga ? 0.5 : 1) * (0.55 + pl.salud / 220);
  return (1 - pl.prog) * duracionCrec(f) / Math.max(0.01, v);
}
function tiempoMini(ms) {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return s + ' s';
  const m = Math.ceil(s / 60);
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 : '');
}

function pintarParcelas() {
  const cont = $('#parcelas');
  const cols = columnasCama(), abiertas = parcelasAbiertas();
  const firma = cols + '|' + abiertas + '|' + E.parcelas.map(p => biomaDeParcela(p)[0]).join('');
  if (firma !== firmaCamas || estadoCamas !== E) {
    firmaCamas = firma; estadoCamas = E;
    cont.style.setProperty('--cols', cols);
    const huecos = Math.min(JUEGO.parcelasMax, abiertas + 1);
    const total = Math.ceil(huecos / cols) * cols;
    let html = '';
    for (let i = 0; i < total; i += cols) {
      html += '<div class="cama">';
      for (let j = i; j < i + cols; j++) {
        const p = E.parcelas[j];
        html += !p || j >= huecos ? '<div class="parcela tapada"><div class="tierra"></div></div>'
          : p.abierta ? htmlParcela(p)
          : `<button class="parcela cerrada" data-abrir="${j}" aria-label="Abrir una parcela nueva por ${monedas(costoParcela())} monedas">
              <div class="tierra"></div><span class="cartel-venta">${ico('suma')}<b>${monedas(costoParcela())}</b>${ico('moneda')}</span></button>`;
      }
      html += '</div>';
    }
    cont.innerHTML = html;
    cacheParcela.length = 0;
    refrescarParcelas(true);
  } else {
    const venta = $('.cartel-venta b', cont);
    if (venta) venta.textContent = monedas(costoParcela());
    refrescarParcelas();
  }
  pintarDeco();
}
function htmlParcela(p) {
  const bio = BIOMAS[biomaDeParcela(p)];
  return `<button class="parcela bio-${bio.id}" data-parcela="${p.i}">
    <span class="tierra"></span><span class="capa-planta"></span>
    <span class="riego" aria-hidden="true"></span><span class="burbuja" hidden></span>
    <span class="tablita"><i></i><b></b></span>
    ${bio.id !== 'patio' ? `<span class="marca-bioma">${ico(bio.id)}</span>` : ''}
  </button>`;
}

/** Cambia solo lo que se movió. `forzar` vuelve a dibujar todas las plantas. */
function refrescarParcelas(forzar) {
  const cont = $('#parcelas');
  if (!cont || !E) return;
  const sembrando = !!(sel && sel.tipo === 'semilla' && sel.sembrar);
  cont.classList.toggle('sembrando', sembrando);
  E.parcelas.forEach(p => {
    if (!p.abierta) return;
    let c = cacheParcela[p.i];
    if (!c || !c.el || !c.el.isConnected) {
      const el = $(`[data-parcela="${p.i}"]`, cont);
      if (!el) return;
      c = cacheParcela[p.i] = { el, capa: $('.capa-planta', el), tab: $('.tablita', el), txt: $('.tablita b', el), bur: $('.burbuja', el) };
    }
    const pl = p.planta, cod = pl ? pl.cod : '', etapa = pl ? etapaDe(pl.prog) : -1;
    const f = pl ? fenEn(cod, p) : null;
    if (forzar || c.cod !== cod || c.etapa !== etapa) {
      c.cod = cod; c.etapa = etapa;
      c.capa.innerHTML = pl ? svgPlanta(f, pl.prog, { id: 'p' + p.i, vista: '20 3 60 91', sombra: false }) : '';
      c.tab.style.setProperty('--rar', pl ? rarezaPorId(f.rareza).color : 'transparent');
      c.el.classList.toggle('con-planta', !!pl);
      c.el.classList.toggle('rara', !!pl && RAREZAS.indexOf(rarezaPorId(f.rareza)) >= 3);
    }
    const lista = !!pl && pl.prog >= 1;
    if (c.lista !== lista) { c.lista = lista; c.el.classList.toggle('lista', lista); }
    const hum = Math.round(p.agua / 5) * 5;
    if (c.hum !== hum) { c.hum = hum; c.el.style.setProperty('--hum', hum / 100); c.el.classList.toggle('seca', hum < 22); }
    const estado = !pl || lista ? '' : p.plaga ? 'oruga' : p.agua < 22 ? 'gota' : '';   // en flor lo que toca es cosechar
    if (c.estado !== estado) {
      c.estado = estado;
      c.bur.hidden = !estado;
      c.bur.className = 'burbuja ' + estado;
      c.bur.innerHTML = estado ? ico(estado) : '';
    }
    const txt = !pl ? (sembrando ? 'Aquí' : 'Libre') : lista ? 'Cosechar' : tiempoMini(faltaParcela(p));
    if (c.ult !== txt) { c.ult = txt; c.txt.textContent = txt; }
    const av = pl ? Math.round(pl.prog * 50) * 2 : 0;
    if (c.av !== av) { c.av = av; c.tab.style.setProperty('--av', av + '%'); }
    const elegida = !!sel && sel.tipo === 'parcela' && sel.idx === p.i;
    if (c.sel !== elegida) { c.sel = elegida; c.el.classList.toggle('sel', elegida); }
    const nombre = !pl ? `Parcela ${p.i + 1}, libre` : `${f.nombre}, ${lista ? 'lista para cosechar' : 'falta ' + txt}${p.plaga ? ', con plaga' : ''}`;
    if (c.nombre !== nombre) { c.nombre = nombre; c.el.setAttribute('aria-label', nombre); }
  });
}

/** Repisa colgante con lo comprado en Decoración. */
let firmaDeco = null;
function pintarDeco() {
  const firma = E.deco.join();
  if (firma === firmaDeco) return;
  firmaDeco = firma;
  const c = $('#decoEstante');
  c.hidden = !E.deco.length;
  c.innerHTML = E.deco.map(id => {
    const d = decoPorId(id);
    return d ? `<span class="deco-pieza ${DECO_CUELGA.includes(id) ? 'cuelga' : ''}" data-tip="<b>${d.nombre}</b><br>${d.desc}">${decoDibujo(id)}</span>` : '';
  }).join('');
}

/** Chorrito de agua sobre las parcelas regadas. */
function mojar(indices) {
  if (window.__silencio || !E.ajustes.particulas) return;
  indices.slice(0, 18).forEach((i, n) => {
    const c = cacheParcela[i];
    if (!c || !c.el) return;
    c.el.style.setProperty('--turno', Math.min(n, 11) * 45 + 'ms');
    c.el.classList.remove('regada'); void c.el.offsetWidth; c.el.classList.add('regada');
    setTimeout(() => c.el.classList.remove('regada'), 1500);
  });
}

/** La flor cortada salta de la cama a la bolsa. */
function volarFlor(idx, f, turno) {
  if (window.__silencio || !E.ajustes.particulas || E.ajustes.ahorro) return;
  const de = cacheParcela[idx] && cacheParcela[idx].el, a = $('#navMovil [data-hoja="izq"]');
  if (!de) return;
  const r = de.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  const q = a && a.offsetParent ? a.getBoundingClientRect() : { left: 40, top: window.innerHeight * .4, width: 0, height: 0 };
  const el = document.createElement('div');
  el.className = 'flor-vuela';
  el.innerHTML = svgPlanta(f, 1, { sombra: false, vista: '20 3 60 91' });
  el.style.cssText = `left:${r.left}px;top:${r.top - 20}px;width:${r.width}px;height:${r.height}px`;
  $('#flotantes').appendChild(el);
  const dx = q.left + q.width / 2 - (r.left + r.width / 2), dy = q.top + q.height / 2 - (r.top - 20 + r.height / 2);
  el.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * .12}px,-46px) rotate(-8deg) scale(1.06)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.5,0,.8,.5)' },
    { transform: `translate(${dx}px,${dy}px) rotate(14deg) scale(.12)`, opacity: .7 },
  ], { duration: 780, delay: turno || 0, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' }).onfinish = () => {
    el.remove();
    if (a) { a.classList.remove('salta'); void a.offsetWidth; a.classList.add('salta'); }
  };
}

/* ---------- Personas del equipo: bustos de 56×56 ---------- */
const ROL_LOOK = {
  jardinero:     { piel: '#e8b48c', pelo: '#6b4328', ropa: '#5d8a4f' },
  cientifico:    { piel: '#f2c9a5', pelo: '#3c2a22', ropa: '#f1f4f4' },
  investigador:  { piel: '#c98f66', pelo: '#2b2220', ropa: '#4b5f8f' },
  vendedor:      { piel: '#f0c29c', pelo: '#a4552f', ropa: '#c9605a' },
  coleccionista: { piel: '#e3a97f', pelo: '#d9b25c', ropa: '#7a68b5' },
  limpiador:     { piel: '#d9a179', pelo: '#4a3a2e', ropa: '#4f93a8' },
};
function rolDibujo(rol) {
  const c = ROL_LOOK[rol] || ROL_LOOK.jardinero;
  const flequillo = `<path d="M17.4 23q.2-11 10.6-11t10.6 11q-7.6-.6-11.6-5.4-3.6 4.6-9.6 5.4z" fill="${c.pelo}"/>`;
  const corto = `<path d="M17 22q-1-11 11-11t11 11l-2.4-3.6q-8.6-3-17.2 0z" fill="${c.pelo}"/>`;
  const atras = { cientifico: `<path d="M14.5 41q-3-30 13.5-30t13.5 30z" fill="${c.pelo}"/>`,
    vendedor: `<path d="M37 18q10 2 7 15-1 6-5 6-1-8-4-13z" fill="${c.pelo}"/>` }[rol] || '';
  const encima = {
    jardinero: `<path d="M20 40v16M36 40v16" stroke="#3f6a3a" stroke-width="4"/>${corto}
      <ellipse cx="28" cy="15" rx="19" ry="4.6" fill="#d2a94f"/><path d="M18 14q1-10 10-10t10 10z" fill="#e8c673"/><path d="M18 14.4q10 3 20 0v-2.8q-10 3-20 0z" fill="#b5503f"/>`,
    cientifico: `<path d="M22 39l6 10 6-10z" fill="#8fb8d8"/><path d="M20 39l8 13-10-3zM36 39l-8 13 10-3z" fill="#d5dddf"/>${flequillo}
      <g fill="#fff" fill-opacity=".3" stroke="#4b5f6b" stroke-width="1.3"><circle cx="23.6" cy="25" r="3.8"/><circle cx="32.4" cy="25" r="3.8"/></g>`,
    investigador: `<path d="M24 39l4 5 4-5z" fill="#f4f1e6"/><path d="M28 44l-2 9 2 3 2-3z" fill="#c9605a"/>${corto}
      <path d="M19 13v5q9 4 18 0v-5z" fill="#3c4c75"/><path d="M28 4l18 7-18 7-18-7z" fill="#2e3b5c"/><path d="M42 12.5v8" stroke="#efc25a" stroke-width="1.6"/><circle cx="42" cy="21.5" r="2" fill="#efc25a"/>`,
    vendedor: `<path d="M19 41q9 5 18 0l1 15H18z" fill="#fbf3e0"/><path d="M23 47h10v6H23z" fill="#c9605a"/><path d="M25 50h6" stroke="#fff" stroke-width="1.3"/>${flequillo}`,
    coleccionista: `<path d="M18 40q10 7 20 0l1 5q-11 6-22 0z" fill="#f1c24f"/>${corto}
      <path d="M15 17q-1-11 14-11 15 0 12 9-3 4-26 2z" fill="#8a3f52"/><path d="M29 6.5l1-3.5" stroke="#8a3f52" stroke-width="2" stroke-linecap="round"/>`,
    limpiador: `${corto}<path d="M17 17q0-11 11-11t11 11z" fill="#3c7386"/><path d="M32 15q12 0 14 3.5-7 1.5-14-.5z" fill="#2e5a69"/>
      <path d="M47 12v30" stroke="#a9743f" stroke-width="2.8" stroke-linecap="round"/><path d="M42 40h10l2 13H40z" fill="#e0b45c"/><path d="M44 53l1-9M47 53v-9M50 53l-1-9" stroke="#b98a35" stroke-width="1.2"/>`,
  }[rol] || corto;
  return `<svg class="busto" viewBox="0 0 56 56" aria-hidden="true">${atras}
    <path d="M5 56q1-15 14-17h18q13 2 14 17z" fill="${c.ropa}"/><path d="M23 32h10v7.5q-5 4.5-10 0z" fill="${c.piel}"/><path d="M23 36q5 3 10 0v-3H23z" fill="#000" opacity=".12"/>
    <circle cx="17.6" cy="25" r="2.4" fill="${c.piel}"/><circle cx="38.4" cy="25" r="2.4" fill="${c.piel}"/><ellipse cx="28" cy="24" rx="10.5" ry="11.5" fill="${c.piel}"/>
    <circle cx="21.6" cy="28.5" r="2.2" fill="#e0705f" opacity=".32"/><circle cx="34.4" cy="28.5" r="2.2" fill="#e0705f" opacity=".32"/>
    <circle cx="23.8" cy="25" r="1.4" fill="#38281f"/><circle cx="32.2" cy="25" r="1.4" fill="#38281f"/><path d="M24.5 30q3.5 3 7 0" stroke="#8a4a35" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    ${encima}</svg>`;
}
