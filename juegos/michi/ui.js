/* ============================================================
   INTERFAZ — la escena, los cuidados y los gestos
   (las ventanas están en hojas.js y los dibujos en arte.js)
   ============================================================ */

/* ============================================================
   ARRANQUE
   ============================================================ */
function arrancar() {
  document.querySelectorAll('[data-ico]').forEach(b => b.insertAdjacentHTML('afterbegin', ico(b.dataset.ico)));
  const q = quien();
  E = leerLocal(q) || estadoNuevo(q);
  E.duenio = q || E.duenio;
  const nuevo = !E.importado, imp = importarDelRincon();
  avanzarTiempo();
  if (E.despertoSolo) { E.despertoSolo = false; setTimeout(() => decir(pick(FRASES.manana)), 900); }
  conectar();
  irAPieza(E.durmiendo ? 'dormitorio' : 'cocina', true);
  pintarTodo();
  guardar(true);
  setInterval(latido, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { guardar(true); Nube.sincronizar(true); }
    else { avanzarTiempo(); if (E.abuela) encolar(hojaAbuela); revisarRegalos(); pintarTodo(); }
  });
  window.addEventListener('pagehide', () => guardar(true));
  if (!q) encolar(hojaQuien);
  else if (nuevo) encolar(() => hojaBienvenida(imp));
  else { if (E.abuela) encolar(hojaAbuela); revisarRegalos(); }
  if (/^#(diario|juegos)$/.test(location.hash) && q) { const h = location.hash; history.replaceState(null, '', location.pathname + location.search); irAPieza('juegos', true); encolar(h === '#diario' ? () => abrirJuego(juegoDelDia().id) : hojaJuegos); }
  alConectar();
}
function alConectar() {
  Nube.leer().then(() => {
    const mejor = Nube.respaldoMejor();
    if (mejor) encolar(() => hojaRespaldo(mejor)); else Nube.sincronizar(true);
    revisarCorreo(); pintarVisita();
  }).catch(() => { /* sin conexión: el juego sigue en este teléfono */ });
}
function revisarRegalos() {
  const r = cobrarRegalos();
  if (!r) return;
  aviso('🎁', '+' + fmt(r.monedas) + ' monedas', 'Se las mandó ' + r.de);
  Sonido.play('moneda'); saltarMonedas(); guardar(true); pintarBarra();
}

/* ============================================================
   EL LATIDO (cada segundo)
   ============================================================ */
let segundos = 0, eraNoche = null;
function latido() {
  if (document.hidden || !E) return;
  segundos++;
  const estabaDurmiendo = E.durmiendo;
  avanzarTiempo();
  if (estabaDurmiendo && !E.durmiendo) {
    E.despertoSolo = false;
    aviso('☀️', E.nombre + ' despertó', 'Con toda la energía');
    decir(pick(FRASES.manana)); pintarEscena(); pintarBandeja();
  }
  pintarNecesidades(); pintarMichi();
  if (!$('#mini').hidden) return;
  if (E.durmiendo) { if (segundos % 2 === 0 && UI.pieza === 'dormitorio') zzz(); }
  else {
    if (!UI.comiendo && !UI.duchando && !UI.pluma && !UI.hoja && Date.now() - UI.ultimaFrase > 26000 + Math.random() * 20000) fraseSola();
    if (segundos % 9 === 0) moverOreja();
    if (segundos % 23 === 0 && !UI.herramienta && Math.random() < .6) saltar();
  }
  if (UI.pieza === 'patio' && segundos % 3 === 0) pintarHuerto();
  if (segundos % 20 === 0) { if (eraNoche !== null && eraNoche !== esNoche()) pintarEscena(); pintarPiezas(); }
  if (segundos % 30 === 0) { guardar(); Nube.sincronizar(false); }
  if (Date.now() > UI.regalitoT) ponerRegalito();
}

/* ============================================================
   PINTAR
   ============================================================ */
function pintarTodo() { pintarBarra(); pintarNecesidades(); pintarEscena(); pintarMichi(true); pintarBandeja(); pintarAvisos(); pintarPiezas(); }

function pintarBarra() {
  const pr = progresoNivel(E.xp);
  $('#nombreMichi').textContent = E.nombre;
  $('#nivelN').textContent = pr.nivel;
  $('#nivelTxt').textContent = fmt(pr.actual) + ' de ' + fmt(pr.falta);
  $('#anilloNivel').style.setProperty('--p', (pr.actual / pr.falta * 100).toFixed(1));
  $('#btnPerfil').setAttribute('aria-label', E.nombre + ', nivel ' + pr.nivel + '. Abrir su perfil');
  $('#monedasN').textContent = fmt(E.monedas);
}
function saltarMonedas() { const m = $('#btnMonedas'); m.classList.remove('salta'); void m.offsetWidth; m.classList.add('salta'); }

function pintarNecesidades() {
  const cont = $('#necesidades');
  if (!cont.children.length) cont.innerHTML = NECESIDADES.map(n => `<button class="nec" data-nec="${n.id}" style="--c:${n.color}">${ico(n.id)}<span class="nec-barra"><i></i></span></button>`).join('');
  for (const n of NECESIDADES) {
    const el = cont.querySelector(`[data-nec="${n.id}"]`), v = Math.round(E.nec[n.id]);
    if (el.dataset.v === String(v)) continue;
    el.dataset.v = v;
    el.style.setProperty('--v', v);
    el.classList.toggle('bajo', v < 25);
    el.setAttribute('aria-label', n.nombre + ' ' + v + '%');
  }
}
function pintarAvisos() {
  const poner = (id, n) => { const a = $(id); a.hidden = !n; a.textContent = n; };
  poner('#avisoDiario', (diarioDisponible() ? 1 : 0) + (ruletaDisponible() ? 1 : 0) + pendientesMisiones());
  poner('#avisoLogros', logrosPorCobrar());
}
function pintarPiezas() {
  const n = $('#piezas');
  if (!n.children.length) n.innerHTML = PIEZAS.map(p => `<button data-pieza="${p.id}">${ico(p.id)}<span>${p.nombre}</span><i class="punto" hidden></i></button>`).join('');
  for (const p of PIEZAS) {
    const b = n.querySelector(`[data-pieza="${p.id}"]`), aqui = p.id === UI.pieza;
    b.classList.toggle('activa', aqui);
    if (aqui) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    b.querySelector('.punto').hidden = aqui || !(p.id === 'patio' ? listosHuerto() : p.id === 'juegos' ? !hechoHoy() : p.id === 'bano' ? E.enfermo : false);
  }
}

/* Dormido, Michi está en su cama: en las otras piezas no hay nadie. */
const ausente = () => E.durmiendo && UI.pieza !== 'dormitorio';
function pintarEscena() {
  const d = E.decor[UI.pieza], s = $('#escena'), patio = UI.pieza === 'patio', pared = $('#pared');
  s.dataset.pieza = UI.pieza;
  eraNoche = esNoche();
  s.toggleAttribute('data-noche', eraNoche);
  s.toggleAttribute('data-duerme', E.durmiendo && UI.pieza === 'dormitorio');
  s.toggleAttribute('data-ausente', ausente());
  if (patio) { pared.removeAttribute('data-papel'); $('#piso').dataset.piso = 'pasto'; } else { pared.dataset.papel = d.papel; $('#piso').dataset.piso = d.piso; }
  pared.innerHTML = patio ? `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${paisaje(0, 0, 400, 400, { horizonte: .8, astro: 21, escala: 1.7, estrellas: 44 })}</svg>` : '';
  $('#capaArriba').innerHTML = capaPieza(UI.pieza, 'arriba');
  $('#capaAbajo').innerHTML = capaPieza(UI.pieza, 'abajo');
  claveHuerto = '';
  if (patio) pintarHuerto(); else $('#capaDelante').innerHTML = capaPieza(UI.pieza, 'delante');
  pintarVisita();
}
let claveHuerto = '';
function pintarHuerto() {
  if (UI.pieza !== 'patio') return;
  const clave = E.huerto.map(h => h ? h.c + Math.floor(faseHuerto(h) * 24) + (puedeRegar(h) ? 'r' : '') + textoFalta(h) : '-').join('|');
  if (clave === claveHuerto) return;
  claveHuerto = clave;
  $('#capaDelante').innerHTML = `<svg viewBox="0 0 400 320" aria-hidden="true">${objetosEn('patio', 'delante')}${E.huerto.map(camaSVG).join('')}</svg>`;
}
const textoTiempo = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; };
const textoFalta = h => faseHuerto(h) >= 1 ? '¡Lista!' : textoTiempo(h.listo - Date.now());
function camaSVG(h, i) {
  const x = 70 + i * 130, f = faseHuerto(h), lista = h && f >= 1, n = h && (h.c === 'sandia' || h.c === 'zapallo') ? [-24, 24] : [-34, 0, 34];
  return `<g class="toca" data-cama="${i}" role="button" aria-label="Cajón ${i + 1}">
    <rect x="${x - 62}" y="196" width="124" height="122" fill="transparent"/><ellipse cx="${x}" cy="309" rx="60" ry="7" fill="#2f5a2a" opacity=".3"/>
    <path d="M${x - 58} 262h116l-6 45h-104z" fill="#a9714a"/><path d="M${x - 58} 262h116l-1 11h-114z" fill="#c98f5f"/><path d="M${x - 56} 285h112" stroke="#8b5836" stroke-width="2.4"/><ellipse cx="${x}" cy="262" rx="55" ry="7" fill="#5b3a22"/>
    ${h ? `<g class="${lista ? 'lista-ya' : ''}">${n.map((dx, k) => `<g transform="translate(${x + dx} ${263 + k % 2 * 3}) scale(${n.length === 2 ? 1.05 : .92})">${plantaHuerto(h.c, f)}</g>`).join('')}</g>` : `<g transform="translate(${x} 262)"><path d="M0 0v-30" stroke="#8b5e3c" stroke-width="4"/><rect x="-21" y="-46" width="42" height="24" rx="6" fill="#fffaf0" stroke="#c98f5f" stroke-width="2"/><path d="M0-41v14M-7-34H7" stroke="#3f9a63" stroke-width="4" stroke-linecap="round"/></g>`}
    <rect x="${x - 40}" y="281" width="80" height="20" rx="10" fill="${lista ? '#ffcb52' : '#fffaf0'}"/><text x="${x}" y="296" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="14" fill="#4a3b33">${h ? textoFalta(h) : 'Plantar'}</text>
    ${puedeRegar(h) ? `<g class="flota-suave"><circle cx="${x + 48}" cy="214" r="14" fill="#fff"/><path d="M${x + 48} 204q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14z" fill="#46aeea"/></g>` : ''}</g>`;
}
function pintarVisita() {
  const v = $('#visita'), otro = Nube.otro(), hay = UI.pieza === 'patio' && !ausente() && otro && otro.nombre;
  v.hidden = !hay;
  if (hay) { v.innerHTML = michiSVG(visualDe(otro)) + `<small>${esc(otro.nombre)} de ${esc(otro.persona)}</small>`; v.setAttribute('aria-label', `${otro.nombre}, de ${otro.persona}, está de visita. Dejarle un regalo`); }
}

function visualMichi() {
  const n = E.nec, desnudo = UI.pieza === 'bano';
  let ojos = 'normal', boca = 'sonrisa';
  if (E.durmiendo) ojos = 'cerrados';
  else if (UI.cara && Date.now() < UI.caraHasta) { ojos = UI.cara.ojos; boca = UI.cara.boca; }
  else if (E.enfermo) { ojos = 'cansados'; boca = 'triste'; }
  else if (n.energia < 18) ojos = 'cansados';
  else if (n.hambre < 20 || n.animo < 20 || n.limpieza < 15) { ojos = 'tristes'; boca = 'triste'; }
  else if (Math.min(n.hambre, n.animo, n.limpieza, n.energia) > 70) boca = 'lengua';
  return {
    pelaje: E.efectos.arcoiris ? 'arcoiris' : E.pelaje,
    ropa: desnudo ? null : E.puesto.ropa, sombrero: desnudo || E.durmiendo ? null : E.puesto.sombrero, accesorio: desnudo || E.durmiendo ? null : E.puesto.accesorio,
    ojos, boca, enfermo: E.enfermo,
    sucio: n.limpieza >= 55 ? 0 : Math.round((55 - n.limpieza) / 55 * 10) / 10,
  };
}
function pintarMichi(forzar) {
  const v = visualMichi(), clave = JSON.stringify(v), el = $('#michi');
  if (forzar || clave !== UI.claveMichi) { el.innerHTML = michiSVG(v); UI.claveMichi = clave; }
  el.classList.toggle('dormido', E.durmiendo);
  el.classList.toggle('enfermo', E.enfermo);
  el.classList.toggle('contento', !E.durmiendo && !E.enfermo && E.nec.animo > 75);
  el.style.transform = 'scale(' + (E.efectos.tamano ? E.efectos.tamano.v : 1) + ')';
  pintarMoscas();
}
function pintarMoscas() {
  const cont = $('#efectos'), quiere = E.nec.limpieza < 28 && !E.durmiendo && UI.pieza !== 'bano', hay = cont.querySelectorAll('.mosca');
  if (quiere && !hay.length) {
    const r = rectRelativo($('#michi'), cont);
    for (let i = 0; i < 2; i++) {
      const m = document.createElement('span'); m.className = 'mosca';
      m.style.cssText = `left:${r.x + r.w * (0.25 + i * 0.5)}px;top:${r.y + r.h * 0.12}px;animation-delay:${i * -1.1}s`;
      cont.appendChild(m);
    }
  } else if (!quiere && hay.length) hay.forEach(m => m.remove());
}

/* ============================================================
   PIEZAS Y BANDEJA
   ============================================================ */
function irAPieza(id, sinAnim) {
  UI.pieza = id; UI.herramienta = null; terminarDucha(); limpiarEspuma(); soltarPluma();
  $('#cursorHerramienta').hidden = true; $('#medidor').hidden = true;
  if (!sinAnim) document.querySelectorAll('.regalito').forEach(r => r.remove());
  pintarEscena(); pintarMichi(true); pintarBandeja(); pintarPiezas();
  if (sinAnim) return;
  Sonido.play('tap');
  if (ausente()) decir('Shh… está durmiendo en su pieza', 2600); else $('#dialogo').hidden = true;
}
function piezaRelativa(d) {
  const i = PIEZAS.findIndex(p => p.id === UI.pieza);
  irAPieza(PIEZAS[(i + d + PIEZAS.length) % PIEZAS.length].id);
}
function pintarBandeja() {
  const b = $('#bandeja'), vieja = b.querySelector('.fila'), x = vieja && b.dataset.de === UI.pieza + UI.tab.vestidor ? vieja.scrollLeft : 0;
  b.innerHTML = BANDEJAS[UI.pieza]();
  b.dataset.de = UI.pieza + UI.tab.vestidor;
  const f = b.querySelector('.fila'); if (f && x) f.scrollLeft = x;
}
const chip = (atr, icono, txt, op = {}) => `<button class="chip ${op.cls || ''}" ${atr}>${op.n ? `<span class="cuenta">${op.n}</span>` : ''}${icono}<small>${esc(txt)}</small></button>`;
const VISTAS = { ropa: '40 122 120 92', sombrero: '30 -16 140 116', ojos: '32 54 136 96', cuello: '44 118 112 88', alas: '0 62 200 150' };
const vistaDe = r => VISTAS[r.slot] || (/gafas|lentes|enamorado/.test(r.id) ? VISTAS.ojos : /alas/.test(r.id) ? VISTAS.alas : VISTAS.cuello);
const recorte = (o, vista) => michiSVG(o).replace('viewBox="0 0 200 210"', `viewBox="${vista}"`).replace('role="img" aria-label="Michi"', 'aria-hidden="true"');
const BANDEJAS = {
  cocina() {
    const lista = COMIDAS.filter(c => E.comida[c.id] > 0);
    return `<div class="fila">${lista.map(c => chip(`data-comida="${c.id}" aria-label="Darle ${esc(c.nombre)}, quedan ${E.comida[c.id]}"`, `<span class="e">${c.emoji}</span>`, c.nombre, { n: E.comida[c.id] })).join('')}${chip('data-acc="tienda" data-tab="comida"', ico('tienda'), 'Comprar', { cls: 'oro' })}</div>
      <p class="nota">${lista.length ? 'Toca una comida o llévala a su boca' : 'Se acabó la comida'}</p>`;
  },
  bano() {
    const h = UI.herramienta, lista = UI.espumaMax >= 30 && h !== 'ducha';
    return `<div class="fila">${chip('data-herr="jabon"', ico('jabon'), 'Jabón', { cls: h === 'jabon' ? 'activo' : '' })}${chip('data-herr="ducha"', ico('ducha'), 'Ducha', { cls: h === 'ducha' ? 'activo' : lista ? 'oro' : '' })}
        ${POCIONES.filter(p => E.pociones[p.id] > 0).map(p => chip(`data-pocion="${p.id}" aria-label="Usar ${esc(p.nombre)}"`, `<span class="e">${p.emoji}</span>`, p.nombre, { n: E.pociones[p.id] })).join('')}${chip('data-acc="tienda" data-tab="botiquin"', ico('botiquin'), 'Botiquín', { cls: 'oro' })}</div>
      <p class="nota">${E.enfermo ? 'Está enfermito: dale el jarabe' : lista ? 'Ya tiene harta espuma: ahora la ducha' : h === 'jabon' ? 'Frótalo con el dedo' : h === 'ducha' ? 'Mantén apretado para enjuagar' : 'Primero el jabón y después la ducha'}</p>`;
  },
  dormitorio() {
    const e = Math.round(E.nec.energia), falta = Math.ceil((100 - E.nec.energia) / 34 * 60);
    return `<div class="dormir"><button class="boton-grande ${E.durmiendo ? 'dia' : ''}" data-acc="luz">${ico(E.durmiendo ? 'sol' : 'luz')}${E.durmiendo ? 'Despertarlo' : 'Apagar la luz'}</button>
      <p class="nota">${E.durmiendo ? `Energía <b>${e}%</b>. Despierta solo en <b>${textoTiempo(falta * 60000)}</b>` : `Energía <b>${e}%</b>. ${e < 40 ? 'Tiene sueñito' : 'Duerme aunque cierres la app'}`}</p></div>`;
  },
  juegos() {
    const nv = nivel(), dia = juegoDelDia(), lista = [dia, ...MINIJUEGOS.filter(m => m.id !== dia.id).sort((a, b) => a.nivel - b.nivel)];
    return `<div class="fila">${chip('data-acc="juegos"', ico('juegos'), 'Ver todos', { cls: 'oro alto' })}${lista.map((m, i) => {
      const bloq = i > 0 && nv < m.nivel, med = medallaDe(m.id);
      return `<button class="tapa-chip ${i ? '' : 'dia'} ${bloq ? 'bloq' : ''}" data-juego="${m.id}">${tapaJuego(m.id)}${i ? '' : '<span class="sello">Hoy ×2</span>'}${bloq ? ico('candado', 'cand') : med ? medallaSVG(med, 'med') : ''}<b>${bloq ? 'Nivel ' + m.nivel : esc(m.nombre)}</b></button>`;
    }).join('')}</div>`;
  },
  vestidor() {
    const tab = UI.tab.vestidor, nv = nivel(), tabs = [['ropa', 'Ropa'], ['sombrero', 'Gorros'], ['accesorio', 'Detalles'], ['pelaje', 'Pelaje']];
    const orden = (tiene, x) => tiene ? 0 : nv >= x.nivel ? 1 : 2;
    const prenda = (x, tiene, puesto, atr, dibujo) => {
      const bloq = nv < x.nivel && !tiene;
      return `<button class="chip prenda ${puesto ? 'activo' : ''} ${tiene ? '' : 'falta'} ${bloq ? 'bloq' : ''}" ${atr} aria-label="${esc(x.nombre)}${puesto ? ', puesto' : tiene ? '' : bloq ? ', se abre en nivel ' + x.nivel : ', cuesta ' + x.precio}"><span class="vista">${dibujo}</span>${tiene ? '' : `<span class="precio">${bloq ? ico('candado') + x.nivel : ico('moneda') + x.precio}</span>`}</button>`;
    };
    const lista = tab === 'pelaje'
      ? [...PELAJES].sort((a, b) => orden(E.pelajes.includes(a.id), a) - orden(E.pelajes.includes(b.id), b)).map(p => prenda(p, E.pelajes.includes(p.id), E.pelaje === p.id, `data-pelaje="${p.id}"`, recorte({ pelaje: p.id }, '30 28 140 130')))
      : ROPA.filter(r => r.slot === tab && (E.ropa.includes(r.id) || deTemporada(r))).sort((a, b) => orden(E.ropa.includes(a.id), a) - orden(E.ropa.includes(b.id), b) || a.nivel - b.nivel)
        .map(r => prenda(r, E.ropa.includes(r.id), E.puesto[r.slot] === r.id, `data-ropa="${r.id}"`, recorte({ pelaje: E.pelaje, [r.slot]: r.id }, vistaDe(r))));
    return `<div class="pestanas">${tabs.map(t => `<button class="pestana ${tab === t[0] ? 'activa' : ''}" data-tabves="${t[0]}">${t[1]}</button>`).join('')}</div><div class="fila">${lista.join('')}</div>`;
  },
  patio() {
    const l = listosHuerto(), r = E.huerto.filter(puedeRegar).length, prox = E.huerto.filter(h => h && faseHuerto(h) < 1).sort((a, b) => a.listo - b.listo)[0];
    return `<div class="fila">${chip('data-herr="pluma"', ico('pluma'), 'Pluma', { cls: UI.herramienta === 'pluma' ? 'activo' : '' })}${chip('data-acc="regar"', ico('regadera'), 'Regar', { cls: r ? '' : 'apagado', n: r || 0 })}${l ? chip('data-acc="cosechar"', ico('patio'), 'Cosechar', { cls: 'oro', n: l }) : ''}${chip('data-acc="regalar"', ico('regalo'), 'Para ' + laOtra(), { cls: 'ancho' })}${chip('data-acc="tienda" data-tab="casa" data-pz="patio"', ico('mueble'), 'Adornar')}</div>
      <p class="nota">${UI.herramienta === 'pluma' ? 'Mueve la pluma: la va a perseguir' : l ? 'Hay algo listo para cosechar' : prox ? `La próxima cosecha, en <b>${textoTiempo(prox.listo - Date.now())}</b>` : 'Toca un cajón para plantar'}</p>`;
  },
};

/* ============================================================
   CONEXIONES (toques)
   ============================================================ */
function conectar() {
  $('#btnVolver').onclick = () => { guardar(true); Nube.sincronizar(true); location.href = '/#juegos'; };
  $('#btnMonedas').onclick = () => hojaTienda();
  $('#btnDiario').onclick = hojaDiario;
  $('#btnLogros').onclick = hojaLogros;
  $('#btnPerfil').onclick = hojaPerfil;
  $('#visita').onclick = () => { if (!gestoFueDeslizar) hojaRegalar(); };
  $('#piezas').onclick = ev => { const b = ev.target.closest('[data-pieza]'); if (b && b.dataset.pieza !== UI.pieza) irAPieza(b.dataset.pieza); };
  $('#necesidades').onclick = ev => { const b = ev.target.closest('[data-nec]'); if (!b) return; const p = PIEZA_DE[b.dataset.nec]; if (p !== UI.pieza) irAPieza(p); else decir(pick(E.nec[b.dataset.nec] < 45 ? FRASES[b.dataset.nec] : FRASES.feliz)); };
  document.addEventListener('keydown', ev => {
    if (!$('#mini').hidden) return;
    if (UI.hoja) { if (ev.key === 'Escape') cerrarHoja(); return; }
    if (ev.key === 'ArrowLeft') piezaRelativa(-1);
    if (ev.key === 'ArrowRight') piezaRelativa(1);
  });

  const b = $('#bandeja');
  b.addEventListener('click', ev => {
    const t = ev.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.acc === 'tienda') return hojaTienda(d.tab, d.pz);
    if (d.acc === 'luz') return alternarLuz();
    if (d.acc === 'juegos') return hojaJuegos();
    if (d.acc === 'regar') return regarTodo();
    if (d.acc === 'cosechar') return E.huerto.forEach((h, i) => { if (h && faseHuerto(h) >= 1) cosecharCama(i); });
    if (d.acc === 'regalar') return hojaRegalar();
    if (d.herr) return elegirHerramienta(d.herr);
    if (d.pocion) return tomarPocion(d.pocion);
    if (d.juego) return abrirJuego(d.juego);
    if (d.tabves) { UI.tab.vestidor = d.tabves; Sonido.play('tap'); return pintarBandeja(); }
    if (d.ropa) return tocarRopa(d.ropa);
    if (d.pelaje) return tocarPelaje(d.pelaje);
  });
  b.addEventListener('pointerdown', inicioArrastreComida);

  const s = $('#escena');
  s.addEventListener('click', ev => {
    if (gestoFueDeslizar) return;
    const t = ev.target.closest('.toca'); if (!t || (UI.herramienta && !t.dataset.cama)) return;
    if (t.dataset.cama) return tocarCama(+t.dataset.cama);
    t.classList.remove('tocado'); void t.getBoundingClientRect(); t.classList.add('tocado');
    if (t.dataset.acc === 'luz') return alternarLuz();
    if (t.dataset.acc === 'arcade') return hojaJuegos();
    if (t.dataset.toca) tocarObjeto(t.dataset.toca, t);
  });
  s.addEventListener('pointerdown', escenaDown);
  s.addEventListener('pointermove', escenaMove);
  window.addEventListener('pointerup', escenaUp);
  window.addEventListener('pointercancel', escenaUp);
}

/* ---------- toques en la escena: cariño, jabón, ducha, pluma, deslizar ---------- */
let gesto = null, gestoFueDeslizar = false, miradaT = 0;
function puntoEn(el, ev) { const r = el.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top, w: r.width, h: r.height }; }
function sobreMichi(ev) {
  if (ausente()) return false;
  const r = $('#michi').getBoundingClientRect();
  return ev.clientX > r.left + r.width * 0.08 && ev.clientX < r.right - r.width * 0.08 && ev.clientY > r.top && ev.clientY < r.bottom;
}
/* Los ojos siguen el dedo. */
function mirar(ev) {
  const m = $('#michi'), r = m.getBoundingClientRect(); if (!r.width) return;
  const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * .47), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90);
  m.style.setProperty('--ox', (dx / d * 3.6 * k).toFixed(1) + 'px'); m.style.setProperty('--oy', (dy / d * 3 * k).toFixed(1) + 'px');
  clearTimeout(miradaT); miradaT = setTimeout(() => { m.style.setProperty('--ox', '0px'); m.style.setProperty('--oy', '0px'); }, 1500);
}
function escenaDown(ev) {
  gestoFueDeslizar = false;
  if (ev.target.closest('.regalito')) return;
  const p = puntoEn($('#escena'), ev), otra = !!ev.target.closest('.toca, .visita');
  gesto = { x0: ev.clientX, y0: ev.clientY, michi: !otra && sobreMichi(ev), otra, movido: 0, ultimo: p };
  mirar(ev);
  if (UI.herramienta === 'jabon') { moverCursor(p); if (sobreMichi(ev)) frotar(ev); }
  if (UI.herramienta === 'ducha') { moverCursor(p); empezarDucha(p.x); }
  if (UI.herramienta === 'pluma') moverPluma(p);
}
function escenaMove(ev) {
  mirar(ev);
  if (UI.herramienta && !gesto) { const p = puntoEn($('#escena'), ev); if (UI.herramienta === 'pluma') moverPluma(p); else moverCursor(p); return; }
  if (!gesto) return;
  const p = puntoEn($('#escena'), ev);
  gesto.movido = Math.max(gesto.movido, Math.hypot(ev.clientX - gesto.x0, ev.clientY - gesto.y0));
  if (UI.herramienta === 'pluma') return moverPluma(p);
  if (UI.herramienta) moverCursor(p);
  if (UI.herramienta === 'jabon' && sobreMichi(ev)) frotar(ev);
  if (UI.herramienta === 'ducha' && UI.duchando) UI.duchando.x = p.x;
  if (!UI.herramienta && gesto.michi && gesto.movido > 25 && Math.hypot(p.x - gesto.ultimo.x, p.y - gesto.ultimo.y) > 40) { gesto.ultimo = p; acariciar(p, true); }
}
function escenaUp(ev) {
  if (!gesto) return;
  const g = gesto; gesto = null;
  if (UI.herramienta === 'ducha') terminarDucha();
  if (UI.herramienta) return;
  const dx = ev.clientX - g.x0, dy = ev.clientY - g.y0;
  if (!g.michi && Math.abs(dx) > 55 && Math.abs(dy) < 70) { gestoFueDeslizar = true; piezaRelativa(dx < 0 ? 1 : -1); return; }
  if (g.michi && g.movido < 12) acariciar(puntoEn($('#escena'), ev), false);
}
function moverCursor(p) {
  const c = $('#cursorHerramienta');
  if (c.hidden || c.dataset.h !== UI.herramienta) { c.hidden = false; c.dataset.h = UI.herramienta; c.className = 'cursor-herramienta'; c.innerHTML = ico(UI.herramienta); }
  c.style.transform = `translate(${p.x - 27}px, ${p.y - (UI.herramienta === 'ducha' ? 46 : 30)}px)`;
}

function acariciar(p, frotando) {
  if (E.durmiendo) { decir(pick(['zzz…', '5 minutitos más…', '*ronca suavecito*'])); return; }
  const subio = carino();
  Sonido.play(frotando ? 'ronroneo' : Math.random() < 0.3 ? 'miau' : 'ronroneo');
  vibrar(8);
  for (let i = 0; i < (subio ? 2 : 1); i++) fx(p.x + (Math.random() - .5) * 50, p.y - 20 - Math.random() * 24, ico('animo'), `font-size:${20 + Math.random() * 14}px;animation-delay:${i * .12}s`);
  ponerCara('feliz', 'lengua', 1400);
  if (!frotando) saltar();
  if (Math.random() < 0.18) decir(pick(Math.random() < 0.5 ? FRASES.feliz : (quien() === 'Diego' ? FRASES.diego : FRASES.catalina)));
  pintarNecesidades(); pintarAvisos(); guardar();
}
function revivir(el, clase) { el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase); }
const saltar = () => revivir($('#michi'), 'salta'), sacudir = () => revivir($('#michi'), 'sacude'), moverOreja = () => revivir($('#michi'), 'oreja');
function ponerCara(ojos, boca, ms) { UI.cara = { ojos, boca }; UI.caraHasta = Date.now() + ms; pintarMichi(); }

/* ---------- comer ---------- */
function inicioArrastreComida(ev) {
  const c = ev.target.closest('[data-comida]'); if (!c) return;
  const id = c.dataset.comida, a = { id, x0: ev.clientX, y0: ev.clientY, el: null };
  UI.arrastre = a;
  const mover = e => {
    const d = Math.hypot(e.clientX - a.x0, e.clientY - a.y0);
    if (!a.el && d > 10 && Math.abs(e.clientY - a.y0) > Math.abs(e.clientX - a.x0) && !ausente()) {
      a.el = document.createElement('div');
      a.el.textContent = COMIDAS.find(x => x.id === id).emoji;
      a.el.style.cssText = 'position:fixed;z-index:50;font-size:58px;pointer-events:none;transform:translate(-50%,-60%);font-family:var(--emoji);filter:drop-shadow(0 6px 8px rgba(0,0,0,.25))';
      document.body.appendChild(a.el);
      ponerCara('sorpresa', 'o', 4000);
    }
    if (a.el) { e.preventDefault(); a.el.style.left = e.clientX + 'px'; a.el.style.top = e.clientY + 'px'; mirar(e); if (sobreMichi(e)) ponerCara('sorpresa', 'abierta', 900); }
  };
  const soltar = e => {
    window.removeEventListener('pointermove', mover);
    window.removeEventListener('pointerup', soltar);
    window.removeEventListener('pointercancel', soltar);
    UI.arrastre = null;
    if (a.el) {
      const sobre = sobreMichi(e);
      a.el.remove(); UI.cara = null;
      if (sobre) darComida(id, null); else pintarMichi();
    } else if (e.type === 'pointerup' && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 10) darComida(id, c);
  };
  window.addEventListener('pointermove', mover, { passive: false });
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);
}
function darComida(id, desde) {
  if (UI.comiendo) return;
  const r = comer(id);
  if (!r.ok) { if (!ausente()) { sacudir(); decir(r.motivo); } else aviso('💤', E.nombre + ' está durmiendo', 'Come cuando despierte'); Sonido.play('error'); UI.cara = null; pintarMichi(); return; }
  UI.comiendo = true;
  const boca = rectRelativo($('#michi'), $('#efectos')), bx = boca.x + boca.w * 0.5, by = boca.y + boca.h * 0.58;
  if (desde) volar(desde, r.c.emoji, bx, by);
  ponerCara('sorpresa', 'abierta', 500);
  let n = 0;
  const masticar = () => {
    ponerCara('feliz', n % 2 ? 'masca' : 'abierta', 400);
    if (n % 2 === 0) { Sonido.play('comer'); for (let i = 0; i < 4; i++) fx(bx + (Math.random() - 0.5) * 50, by + 10, '●', `color:#c99a6a;font-size:${6 + Math.random() * 6}px;animation-delay:${i * .04}s`, 'cae'); }
    if (++n < 6) return setTimeout(masticar, 190);
    UI.comiendo = false; ponerCara('feliz', 'lengua', 1200);
    fx(bx, by - 40, '+' + r.c.llena + ico('hambre'), 'font-size:22px;color:#a3520e');
    if (Math.random() < 0.35) decir(pick(['¡Ñam!', 'Qué rico 😋', 'Mmm…', '¡Gracias!']));
    Sonido.play('nam');
    pintarNecesidades(); pintarBandeja(); pintarAvisos(); guardar();
  };
  setTimeout(masticar, desde ? 280 : 60);
}

/* ---------- baño ---------- */
function elegirHerramienta(h) {
  if (E.durmiendo) { decir('Shh… está durmiendo'); return; }
  UI.herramienta = UI.herramienta === h ? null : h;
  soltarPluma();
  $('#cursorHerramienta').hidden = true;
  Sonido.play('tap');
  if (UI.herramienta === 'pluma') sacarPluma();
  pintarBandeja();
}
function pintarMedidor() {
  const m = $('#medidor'), v = Math.min(100, Math.round(UI.espuma / 30 * 100));
  m.hidden = !UI.espumaMax;
  m.style.setProperty('--v', v);
  m.querySelector('span').textContent = UI.duchando ? 'Enjuagando' : v >= 100 ? '¡Harta espuma!' : 'Espuma';
}
let ultimaBurbuja = null;
function frotar(ev) {
  if (E.durmiendo) return;
  const cont = $('#espuma'), p = puntoEn(cont, ev);
  if (ultimaBurbuja && Math.hypot(p.x - ultimaBurbuja.x, p.y - ultimaBurbuja.y) < 14) return;
  ultimaBurbuja = p;
  if (UI.espuma >= 46) return;
  const i = document.createElement('i'), s = 20 + Math.random() * 30;
  i.style.cssText = `left:${p.x - s / 2 + (Math.random() - .5) * 16}px;top:${p.y - s / 2 + (Math.random() - .5) * 16}px;width:${s}px;height:${s}px`;
  cont.appendChild(i);
  UI.espuma++; UI.espumaMax = Math.max(UI.espumaMax, UI.espuma);
  pintarMedidor();
  if (UI.espuma === 30) { pintarBandeja(); vibrar(20); Sonido.play('bien'); }
  else if (UI.espuma % 3 === 0) Sonido.play('burbuja');
  if (UI.espuma % 8 === 0) ponerCara('feliz', 'lengua', 900);
}
function empezarDucha(x) {
  if (E.durmiendo) return;
  UI.duchando = { x, t0: Date.now(), timer: null, sonido: 0 };
  ponerCara('cerrados', 'sonrisa', 60000);
  const d = UI.duchando;
  d.timer = setInterval(() => {
    const cont = $('#efectos'), c = $('#cursorHerramienta').getBoundingClientRect(), base = cont.getBoundingClientRect(), y0 = c.height ? c.bottom - base.top - 8 : 20;
    for (let k = 0; k < 4; k++) {
      const g = document.createElement('i');
      g.className = 'gota';
      g.style.left = (d.x + (Math.random() - 0.5) * 60) + 'px'; g.style.top = (y0 + Math.random() * 16) + 'px';
      cont.appendChild(g); setTimeout(() => g.remove(), 620);
    }
    if (Date.now() - d.sonido > 480) { Sonido.play('ducha'); d.sonido = Date.now(); }
    const burbujas = [...$('#espuma').querySelectorAll('i:not(.chau)')];
    for (let k = 0; k < 2 && burbujas.length; k++) {
      const b = burbujas.splice(Math.floor(Math.random() * burbujas.length), 1)[0];
      b.classList.add('chau'); setTimeout(() => b.remove(), 420);
      UI.espuma = Math.max(0, UI.espuma - 1);
    }
    pintarMedidor();
    if (UI.espumaMax > 0 && UI.espuma === 0) terminarBano();
    else if (UI.espumaMax === 0 && Date.now() - d.t0 > 1600 && !UI.enjuagueSolo) {
      UI.enjuagueSolo = true;
      const r = banar(0.15);
      fx(d.x, 80, '+' + Math.round(r.subio) + ico('limpieza'), 'font-size:22px;color:#1f6d8f');
      decir('Mejor con jabón primero');
      pintarNecesidades(); guardar();
    }
  }, 80);
}
function terminarDucha() {
  if (!UI.duchando) return;
  clearInterval(UI.duchando.timer);
  UI.duchando = null; UI.enjuagueSolo = false;
  if (UI.cara && UI.cara.ojos === 'cerrados') { UI.cara = null; pintarMichi(); }
}
function terminarBano() {
  const cantidad = Math.min(1, UI.espumaMax / 30);
  UI.espumaMax = 0; UI.espuma = 0;
  terminarDucha(); pintarMedidor();
  const r = banar(cantidad), z = rectRelativo($('#michi'), $('#efectos'));
  fx(z.x + z.w / 2, z.y + 10, '+' + Math.round(r.subio) + ico('limpieza'), 'font-size:24px;color:#1f6d8f');
  if (r.completo) {
    for (let i = 0; i < 7; i++) fx(z.x + z.w * Math.random(), z.y + z.h * (.1 + Math.random() * .5), ico('estrella'), `font-size:${14 + Math.random() * 14}px;animation-delay:${i * .09}s`);
    decir(pick(['¡Quedé brillante! ✨', 'Huelo a flores 🌸', '¡Qué rico el agüita!'])); Sonido.play('bien'); saltar(); UI.herramienta = null; $('#cursorHerramienta').hidden = true;
  } else decir('Me quedó una orejita sucia…');
  ponerCara('feliz', 'lengua', 1600);
  pintarNecesidades(); pintarAvisos(); pintarBandeja(); guardar();
}
function limpiarEspuma() { $('#espuma').innerHTML = ''; UI.espuma = 0; UI.espumaMax = 0; }

function tomarPocion(id) {
  const r = usarPocion(id);
  if (!r.ok) { decir(r.motivo); sacudir(); Sonido.play('error'); return; }
  Sonido.play('bien'); saltar();
  const z = rectRelativo($('#michi'), $('#efectos'));
  fx(z.x + z.w / 2, z.y + 20, r.p.emoji, 'font-size:38px');
  decir(id === 'medicina' ? 'Ya me siento mejor 💛' : id === 'gigante' ? '¡Soy gigante!' : id === 'mini' ? 'Soy chiquitito' : '¡Wiii!');
  pintarTodo(); guardar();
}

/* ---------- dormir ---------- */
function alternarLuz() {
  Sonido.play('luz');
  if (E.durmiendo) { dormir(false); decir(E.nec.energia < 40 ? 'Mmm… tenía sueño 😾' : pick(FRASES.manana)); }
  else {
    if (E.nec.energia >= 95) { decir('¡No tengo sueño!'); sacudir(); return; }
    if (E.enfermo) { decir('Primero mi jarabe…'); sacudir(); return; }
    dormir(true); Sonido.play('bostezo'); decir('Buenas noches 💤');
    limpiarEspuma(); UI.herramienta = null;
  }
  pintarTodo(); guardar();
}
function zzz() {
  const z = rectRelativo($('#michi'), $('#efectos')), s = document.createElement('span');
  s.className = 'zzz'; s.textContent = 'z';
  s.style.left = (z.x + z.w * 0.62) + 'px'; s.style.top = (z.y + z.h * 0.12) + 'px';
  $('#efectos').appendChild(s); setTimeout(() => s.remove(), 2600);
}

/* ---------- vestidor ---------- */
function tocarRopa(id) {
  if (!E.ropa.includes(id)) return ofrecerCompra('ropa', ROPA.find(x => x.id === id));
  ponerse(id); Sonido.play('ropa'); saltar(); pintarMichi(); pintarBandeja(); guardar();
}
function tocarPelaje(id) {
  if (!E.pelajes.includes(id)) return ofrecerCompra('pelaje', PELAJES.find(x => x.id === id));
  if (cambiarPelaje(id)) { Sonido.play('ropa'); saltar(); pintarMichi(); pintarBandeja(); guardar(); }
}
function ofrecerCompra(tipo, x) {
  const bloq = nivel() < x.nivel, falta = x.precio - E.monedas, v = Object.assign(contento(), { ropa: E.puesto.ropa, sombrero: E.puesto.sombrero, accesorio: E.puesto.accesorio });
  if (tipo === 'pelaje') v.pelaje = x.id; else v[x.slot] = x.id;
  abrirHoja(x.nombre, `${retrato(v)}<p class="suave centro">${bloq ? 'Se abre en nivel ' + x.nivel + '. Vas en el ' + nivel() + '.' : falta > 0 ? `Te faltan ${fmt(falta)} monedas. Los minijuegos son lo que más paga.` : x.meses ? 'Es de temporada, pero se queda en su clóset para siempre.' : 'Se queda en su clóset para siempre.'}</p>
    <div class="fila-botones"><button class="boton oro" data-comprar ${bloq || falta > 0 ? 'disabled' : ''}>${ico('moneda')}Comprar por ${fmt(x.precio)}</button></div>`, h => {
    h.querySelector('[data-comprar]').onclick = () => {
      const r = comprar(tipo, x.id);
      if (!r.ok) { aviso('🛍️', 'Todavía no', r.motivo); return; }
      if (tipo === 'ropa') ponerse(x.id); else cambiarPelaje(x.id);
      Sonido.play('compra'); saltarMonedas(); cerrarHoja(); confeti(14);
      saltar(); pintarTodo(); guardar(true); decir(pick(['¡Me encanta!', '¿Cómo me veo?', '¡Qué elegancia!']));
    };
  }, { saldo: true });
}

/* ---------- el huerto ---------- */
function tocarCama(i) {
  const h = E.huerto[i];
  if (!h) return hojaPlantar(i);
  if (faseHuerto(h) >= 1) return cosecharCama(i);
  if (puedeRegar(h)) return regarCama(i);
  const c = CULTIVOS.find(x => x.id === h.c);
  aviso(COMIDAS.find(x => x.id === h.c).emoji, c.nombre, `Falta ${textoTiempo(h.listo - Date.now())}. Ya la regaste hace poquito`);
}
function puntoCama(i) { const r = document.querySelector(`[data-cama="${i}"]`), e = $('#efectos').getBoundingClientRect(); if (!r) return { x: e.width / 2, y: e.height * .7 }; const b = r.getBoundingClientRect(); return { x: b.left - e.left + b.width / 2, y: b.top - e.top + b.height * .45 }; }
function cosecharCama(i) {
  const p = puntoCama(i), r = cosechar(i); if (!r) return;
  const f = COMIDAS.find(x => x.id === r.c.id);
  for (let k = 0; k < r.n; k++) fx(p.x + (k - (r.n - 1) / 2) * 24, p.y - k % 2 * 14, f.emoji, `font-size:32px;animation-delay:${k * .08}s`);
  Sonido.play('cosecha'); vibrar(20); saltar();
  aviso(f.emoji, '+' + r.n + ' ' + r.c.nombre.toLowerCase(), 'Quedaron en la despensa');
  pintarHuerto(); pintarBandeja(); pintarPiezas(); pintarAvisos(); pintarBarra(); guardar(true);
}
function regarCama(i) {
  const p = puntoCama(i); if (!regar(i)) return false;
  Sonido.play('regar');
  for (let k = 0; k < 7; k++) fx(p.x + (Math.random() - .5) * 76, p.y - 40 + Math.random() * 20, ico('limpieza'), `font-size:${10 + Math.random() * 8}px;animation-delay:${k * .05}s`, 'cae');
  pintarHuerto(); pintarBandeja(); pintarBarra(); guardar();
  return true;
}
function regarTodo() {
  let n = 0;
  E.huerto.forEach((h, i) => { if (puedeRegar(h) && regarCama(i)) n++; });
  if (!n) decir(E.huerto.some(Boolean) ? 'La tierra ya está mojadita' : 'No hay nada plantado');
  else decir('¡Crezcan, crezcan!');
}

/* ---------- la pluma: Michi la persigue ---------- */
function sacarPluma() {
  const s = $('#escena').getBoundingClientRect();
  UI.pluma = { x: s.width * .72, y: s.height * .3, px: s.width * .72, py: s.height * .3, mx: 0, giro: 0, recorrido: 0, racha: 0, t: performance.now(), raf: 0 };
  const c = $('#cursorHerramienta');
  c.hidden = false; c.dataset.h = 'pluma'; c.className = 'cursor-herramienta pluma'; c.innerHTML = ico('pluma');
  const paso = t => { const p = UI.pluma; if (!p) return; pasoPluma(Math.min(.05, (t - p.t) / 1000)); p.t = t; p.raf = requestAnimationFrame(paso); };
  pasoPluma(0); UI.pluma.raf = requestAnimationFrame(paso);
}
function soltarPluma() {
  if (UI.pluma) { cancelAnimationFrame(UI.pluma.raf); UI.pluma = null; $('#cursorHerramienta').hidden = true; }
  $('#escena').style.removeProperty('--mx');
}
function moverPluma(p) { const f = UI.pluma; if (!f) return; f.recorrido += Math.hypot(p.x - f.x, p.y - f.y); f.x = p.x; f.y = p.y; }
function pasoPluma(dt) {
  const f = UI.pluma, s = $('#escena'), W = s.clientWidth, H = s.clientHeight;
  const antes = f.px;
  f.px += (f.x - f.px) * Math.min(1, dt * 18); f.py += (f.y - f.py) * Math.min(1, dt * 18);
  f.giro += (clamp((f.px - antes) * 3, -50, 50) - f.giro) * Math.min(1, dt * 9);
  $('#cursorHerramienta').style.transform = `translate(${f.px - 70}px, ${f.py - 12}px) rotate(${f.giro.toFixed(1)}deg)`;
  const meta = clamp(f.px - W / 2, -W * .27, W * .27), dx = meta - f.mx, vel = 460 * dt;
  f.mx += clamp(dx, -vel, vel);
  s.style.setProperty('--mx', f.mx.toFixed(1) + 'px');
  if (Math.abs(dx) < 30 && f.recorrido > 210 && f.py > H * .22 && f.py < H * .9) {
    f.recorrido = 0; f.racha++;
    const subio = atraparPluma();
    Sonido.play('pluma'); vibrar(12); saltar(); ponerCara('feliz', 'abierta', 700);
    fx(f.px, f.py, subio ? '+1' + ico('animo') : ico('estrella'), 'font-size:22px;color:#a02c5b');
    if (f.racha % 6 === 0) decir(pick(FRASES.pluma), 1600);
    pintarNecesidades(); pintarAvisos(); guardar();
  }
}

/* ---------- objetos que hacen algo ---------- */
function tocarObjeto(que, el) {
  const r = el.getBoundingClientRect(), e = $('#efectos').getBoundingClientRect(), x = r.left - e.left + r.width / 2, y = r.top - e.top;
  const sube = (html, n = 3, sep = 18) => { for (let i = 0; i < n; i++) fx(x + (i - (n - 1) / 2) * sep, y - i % 2 * 12, html, `font-size:24px;animation-delay:${i * .14}s`); };
  switch (que) {
    case 'vapor': Sonido.play('tetera'); sube('💨', 2); decir('¿Un tecito?', 1800); break;
    case 'cueca': Sonido.play('cueca'); sube('🎵'); if (!ausente()) { saltar(); ponerCara('feliz', 'abierta', 2200); setTimeout(saltar, 700); setTimeout(saltar, 1400); } break;
    case 'musica': Sonido.play('vals'); sube('🎶'); if (!ausente()) ponerCara('feliz', 'sonrisa', 3000); break;
    case 'cuac': Sonido.play('cuac'); break;
    case 'peces': Sonido.play('burbuja'); sube('🫧', 3, 12); break;
    case 'pajaro': Sonido.play('pajaro'); sube('🎵', 2); break;
    case 'abrazo': Sonido.play('ronroneo'); sube(ico('animo'), 3); break;
  }
}

/* ============================================================
   EFECTOS, AVISOS, FRASES
   ============================================================ */
function rectRelativo(el, cont) {
  const a = el.getBoundingClientRect(), b = cont.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}
function fx(x, y, html, estilo = '', clase = '') {
  const s = document.createElement('span');
  s.className = 'fx ' + clase; s.innerHTML = html;
  s.style.cssText = `left:${x}px;top:${y}px;transform:translateX(-50%);animation-fill-mode:both;${estilo}`;
  $('#efectos').appendChild(s);
  setTimeout(() => s.remove(), 2200);
}
function volar(desde, emoji, x, y) {
  const a = desde.getBoundingClientRect(), b = $('#efectos').getBoundingClientRect(), s = document.createElement('span');
  s.textContent = emoji;
  s.style.cssText = `position:fixed;left:${a.left + a.width / 2}px;top:${a.top + 20}px;font-size:44px;font-family:var(--emoji);transform:translate(-50%,-50%);transition:left .28s ease-in,top .28s cubic-bezier(.3,-.6,.6,1),transform .28s;z-index:50;pointer-events:none`;
  document.body.appendChild(s); void s.offsetWidth;
  s.style.left = b.left + x + 'px'; s.style.top = b.top + y + 'px'; s.style.transform = 'translate(-50%,-50%) scale(.5)';
  setTimeout(() => s.remove(), 320);
}
function aviso(emoji, titulo, txt = '') {
  const a = document.createElement('div');
  a.className = 'aviso';
  a.innerHTML = `<span class="e">${emoji}</span><div><b>${esc(titulo)}</b>${txt ? esc(txt) : ''}</div>`;
  const cont = $('#avisos');
  cont.appendChild(a);
  while (cont.children.length > 2) cont.firstChild.remove();
  setTimeout(() => { a.classList.add('sale'); setTimeout(() => a.remove(), 320); }, 2900);
}
const COLOR_CONFETI = ['#ff8fb3', '#ffcb52', '#5fbdf0', '#7fd08a', '#b592f0', '#ff9a35'];
function confeti(n = 34) {
  const c = $('#confeti');
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    e.style.cssText = `left:${Math.random() * 100}vw;background:${COLOR_CONFETI[i % 6]};animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s;${i % 3 ? '' : 'border-radius:50%;height:11px'}`;
    c.appendChild(e); setTimeout(() => e.remove(), 4000);
  }
}
let dialogoT = null;
function decir(txt, ms = 3200) {
  const d = $('#dialogo');
  d.textContent = txt; d.hidden = false;
  d.style.animation = 'none'; void d.offsetWidth; d.style.animation = '';
  UI.ultimaFrase = Date.now();
  clearTimeout(dialogoT);
  dialogoT = setTimeout(() => { d.hidden = true; }, ms);
}
function fraseSola() {
  const n = E.nec, bajas = NECESIDADES.filter(x => n[x.id] < 35).sort((a, b) => n[a.id] - n[b.id]);
  let lista;
  if (E.enfermo) lista = FRASES.enfermo;
  else if (bajas.length) lista = FRASES[bajas[0].id];
  else {
    const h = new Date().getHours(), q = quien(), r = Math.random();
    lista = (h >= 23 || h < 6) && r < 0.4 ? FRASES.noche : esNavidad() && !esAniversario() && diaDe() <= 25 && mesDe() === 12 && r < .3 ? FRASES.navidad : UI.pieza === 'patio' && !esNoche() && r < .55 ? FRASES.patio : r < 0.35 && q ? (q === 'Diego' ? FRASES.diego : FRASES.catalina) : FRASES.feliz;
    const aniv = proximoAniversario();
    if (aniv.dias === 0 && r > .4) return decir('¡Hoy es su aniversario! 💛');
    if (aniv.dias <= 30 && r > .85) return decir(aniv.dias === 1 ? 'Mañana es su aniversario 💛' : `Faltan ${aniv.dias} días para su aniversario 💛`);
  }
  decir(pick(lista));
}
function proximoAniversario() {
  const [a, m, d] = hoyClave().split('-').map(Number), ahora = Date.UTC(a, m - 1, d);
  let obj = Date.UTC(a, 11, 28); if (ahora > obj) obj = Date.UTC(a + 1, 11, 28);
  return { dias: Math.round((obj - ahora) / 86400000) };
}

/* ---------- regalitos que aparecen solos ---------- */
function ponerRegalito() {
  UI.regalitoT = Date.now() + (14 + Math.random() * 16) * 60000;
  const hoy = hoyClave();
  if (UI.regalitosHoy.d !== hoy) UI.regalitosHoy = { d: hoy, n: 0 };
  if (UI.regalitosHoy.n >= 5 || E.durmiendo || !$('#mini').hidden || document.querySelector('.regalito')) return;
  UI.regalitosHoy.n++;
  const r = document.createElement('button');
  r.className = 'regalito'; r.innerHTML = ico(pick(['regalo', 'moneda'])); r.setAttribute('aria-label', 'Un regalito');
  r.style.left = (8 + Math.random() * 70) + '%'; r.style.top = (16 + Math.random() * 30) + '%';
  r.onclick = ev => {
    ev.stopPropagation();
    const n = 8 + Math.floor(Math.random() * 18), p = rectRelativo(r, $('#efectos'));
    ganarMonedas(n); Sonido.play('moneda'); saltarMonedas();
    fx(p.x + 27, p.y, '+' + n + ico('moneda'), 'font-size:24px;color:#6b4603');
    r.remove(); pintarBarra(); guardar();
  };
  $('#escena').appendChild(r);
  setTimeout(() => r.remove(), 5 * 60000);
}

arrancar();
