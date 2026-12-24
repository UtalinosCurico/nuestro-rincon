/* ============================================================
   HOJAS — las ventanas que suben desde abajo
   Se abren con abrirHoja(). Las que aparecen solas (regalos, nivel
   nuevo, la abuela) pasan por encolar(): esperan a que no haya otra
   abierta ni un minijuego andando.
   ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('es-CL');
const pick = l => l[Math.floor(Math.random() * l.length)];
const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
const laOtra = () => PERSONAS.find(p => p !== quien()) || 'Diego';

const UI = {
  pieza: 'cocina', herramienta: null, tab: { vestidor: 'ropa', tienda: 'comida', logros: 'logros', casa: 'cocina' },
  claveMichi: '', cara: null, caraHasta: 0, comiendo: false, espuma: 0, espumaMax: 0, duchando: null, enjuagueSolo: false,
  ultimaFrase: 0, regalitoT: Date.now() + 6 * 60000, regalitosHoy: { d: '', n: 0 }, hoja: null, arrastre: null, pluma: null,
};

function abrirHoja(titulo, html, alPintar, op = {}) {
  UI.hoja = { titulo, alPintar };
  const h = $('#hoja');
  h.onclick = null;
  h.setAttribute('aria-label', titulo.replace(/<[^>]*>/g, ''));
  h.innerHTML = `<div class="hoja-cab"><h2>${titulo}</h2>${op.saldo ? `<span class="saldo">${ico('moneda')}<b>${fmt(E.monedas)}</b></span>` : ''}<button class="cerrar" data-cerrar aria-label="Cerrar">${ico('cerrar')}</button></div>${html}`;
  $('#hojaFondo').hidden = false;
  h.scrollTop = 0;
  h.querySelector('[data-cerrar]').onclick = cerrarHoja;
  $('#hojaFondo').onclick = ev => { if (ev.target.id === 'hojaFondo') cerrarHoja(); };
  if (alPintar) alPintar(h);
}
function cerrarHoja() {
  $('#hojaFondo').hidden = true; $('#hoja').innerHTML = '';
  UI.hoja = null;
  pintarAvisos(); pintarPiezas();
  setTimeout(siguienteHoja, 260);
}
/* Vuelve a pintar la misma hoja sin perder el lugar. */
function repintarHoja(pintar) { const y = $('#hoja').scrollTop; pintar(); $('#hoja').scrollTop = y; }
const colaHojas = [];
function encolar(f) { colaHojas.push(f); setTimeout(siguienteHoja, 300); }
function siguienteHoja() { if (!UI.hoja && $('#mini').hidden && colaHojas.length) colaHojas.shift()(); }

const contento = () => Object.assign(visualMichi(), { ojos: 'feliz', boca: 'lengua', enfermo: false });
const retrato = (o, cls = '') => `<div class="retrato michi ${cls}">${michiSVG(o)}</div>`;
const precio = (n, cls = '') => `<span class="precio-item ${cls || (E.monedas < n ? 'no' : '')}">${ico('moneda')}${fmt(n)}</span>`;
const visualDe = m => ({ pelaje: m.pelaje, ropa: m.ropa, sombrero: m.sombrero, accesorio: m.accesorio, ojos: 'feliz', boca: 'sonrisa' });

/* ============================================================
   TIENDA
   ============================================================ */
function hojaTienda(tab, pieza) {
  if (tab) UI.tab.tienda = tab;
  if (pieza) UI.tab.casa = pieza;
  const pintar = () => {
    const t = UI.tab.tienda, nv = nivel();
    const tabs = [['comida', 'cocina', 'Comida'], ['botiquin', 'botiquin', 'Botiquín'], ['casa', 'mueble', 'Casa']];
    let cuerpo = '';
    if (t === 'comida' || t === 'botiquin') {
      const lista = (t === 'comida' ? COMIDAS : POCIONES).filter(deTemporada), inv = t === 'comida' ? E.comida : E.pociones;
      cuerpo = `<div class="grilla">${lista.sort((a, b) => a.nivel - b.nivel).map(x => {
        const bloq = nv < x.nivel;
        const efecto = t === 'comida'
          ? `<small class="sube"><span>${ico('hambre')}${x.llena}</span>${x.animo ? `<span>${ico('animo')}${x.animo}</span>` : ''}${x.energia ? `<span>${ico('energia')}${x.energia}</span>` : ''}</small>`
          : `<small>${x.desc}</small>`;
        return `<button class="item ${bloq ? 'bloq' : ''}" data-comprar="${x.id}"><span class="e">${x.emoji}</span><b>${esc(x.nombre)}</b>${efecto}
          ${inv[x.id] ? `<span class="tengo">${inv[x.id]}</span>` : ''}${bloq ? `<span class="precio-item">Nivel ${x.nivel}</span>` : precio(x.precio)}</button>`;
      }).join('')}</div>`;
    } else {
      const pz = UI.tab.casa, d = E.decor[pz], fuera = pz === 'patio';
      const cuadro = (tipo, x) => {
        const tiene = decorTiene(E, tipo, x.id), bloq = nv < x.nivel && !tiene, puesto = d[tipo] === x.id;
        return `<button class="item ${puesto ? 'puesto' : ''} ${bloq ? 'bloq' : ''}" data-decor="${tipo}:${x.id}">
          <span class="muestra ${tipo === 'papel' ? 'pared' : 'suelo'}" data-${tipo}="${x.id}"></span><b>${esc(x.nombre)}</b>
          ${puesto ? '<span class="precio-item si">Puesto</span>' : tiene ? '<span class="precio-item si">Usar</span>' : bloq ? `<span class="precio-item">Nivel ${x.nivel}</span>` : precio(x.precio)}</button>`;
      };
      const objeto = o => {
        const tiene = o.id in E.objetos, puesto = E.objetos[o.id] === 1, bloq = nv < o.nivel && !tiene;
        return `<button class="item ${puesto ? 'puesto' : ''} ${bloq ? 'bloq' : ''}" data-objeto="${o.id}">
          <span class="muestra"><svg data-caja viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet"><g>${o.svg()}</g></svg></span><b>${esc(o.nombre)}</b>
          ${puesto ? '<span class="precio-item si">Guardar</span>' : tiene ? '<span class="precio-item si">Poner</span>' : bloq ? `<span class="precio-item">Nivel ${o.nivel}</span>` : precio(o.precio)}</button>`;
      };
      cuerpo = `<div class="pestanas">${PIEZAS.map(p => `<button class="pestana ${pz === p.id ? 'activa' : ''}" data-pz="${p.id}" aria-label="${p.nombre}">${ico(p.id)}</button>`).join('')}</div>
        <h3 class="subtitulo">Cosas para ${fuera ? 'el patio' : pz === 'bano' || pz === 'vestidor' ? 'el ' + PIEZAS.find(p => p.id === pz).nombre.toLowerCase() : pz === 'juegos' ? 'la sala de juegos' : 'la ' + PIEZAS.find(p => p.id === pz).nombre.toLowerCase()}</h3>
        <div class="grilla">${OBJETOS.filter(o => o.pieza === pz).map(objeto).join('')}</div>
        ${fuera ? '<p class="suave">En el patio la pared es el cielo de verdad.</p>' : `<h3 class="subtitulo">Papel de la pared</h3><div class="grilla">${PAPELES.map(x => cuadro('papel', x)).join('')}</div>
        <h3 class="subtitulo">Piso</h3><div class="grilla">${PISOS.map(x => cuadro('piso', x)).join('')}</div>
        <p class="suave">Los papeles y los pisos se compran una vez y sirven en todas las piezas.</p>`}`;
    }
    abrirHoja('Tienda', `<div class="pestanas">${tabs.map(x => `<button class="pestana ${t === x[0] ? 'activa' : ''}" data-tabt="${x[0]}">${ico(x[1])}${x[2]}</button>`).join('')}</div>${cuerpo}`, h => {
      h.querySelectorAll('svg[data-caja]').forEach(s => { try { const b = s.firstElementChild.getBBox(); if (b.width) s.setAttribute('viewBox', [b.x - 4, b.y - 4, b.width + 8, b.height + 8].join(' ')); } catch (e) { /* sin medir */ } });
      h.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.tabt) { UI.tab.tienda = b.dataset.tabt; Sonido.play('tap'); return pintar(); }
        if (b.dataset.pz) { UI.tab.casa = b.dataset.pz; Sonido.play('tap'); return repintarHoja(pintar); }
        const falla = r => { aviso('🛍️', 'Todavía no', r.motivo); Sonido.play('error'); };
        if (b.dataset.comprar) {
          const r = comprar(UI.tab.tienda === 'comida' ? 'comida' : 'pocion', b.dataset.comprar, 1);
          if (!r.ok) return falla(r);
          Sonido.play('compra'); saltarMonedas(); pintarBarra(); pintarBandeja(); guardar();
          return repintarHoja(pintar);
        }
        if (b.dataset.objeto) {
          const id = b.dataset.objeto, o = objetoDe(id);
          if (id in E.objetos) { E.objetos[id] = E.objetos[id] ? 0 : 1; Sonido.play('tap'); }
          else {
            const r = comprar('objeto', id);
            if (!r.ok) return falla(r);
            Sonido.play('compra'); saltarMonedas(); ganarXp(10);
            aviso('🛋️', o.nombre, 'Quedó en ' + (o.pieza === 'patio' ? 'el patio' : 'su lugar') + (o.toca ? '. Tócalo a ver qué hace' : ''));
          }
          if (UI.pieza !== o.pieza) irAPieza(o.pieza, true); else pintarEscena();
          pintarBarra(); guardar(true);
          return repintarHoja(pintar);
        }
        if (b.dataset.decor) {
          const [tipo, id] = b.dataset.decor.split(':');
          if (!decorTiene(E, tipo, id)) {
            const r = comprar(tipo, id);
            if (!r.ok) return falla(r);
            Sonido.play('compra'); saltarMonedas();
          } else Sonido.play('tap');
          aplicarDecor(UI.tab.casa, tipo, id);
          if (UI.tab.casa !== UI.pieza) irAPieza(UI.tab.casa, true); else pintarEscena();
          pintarBarra(); guardar();
          return repintarHoja(pintar);
        }
      };
    }, { saldo: true });
  };
  pintar();
}

/* ============================================================
   LOS MINIJUEGOS
   ============================================================ */
function hojaJuegos() {
  const nv = nivel(), dia = juegoDelDia(), otro = Nube.otro(), rec = (otro && otro.records) || {}, hoy = hechoHoy(), suyo = Nube.otroHoy();
  const tarjeta = m => {
    const bloq = nv < m.nivel, yo = E.records[m.id] || 0, el = rec[m.id] || 0, med = medallaDe(m.id);
    return `<button class="juego ${bloq ? 'bloq' : ''}" data-juego="${m.id}">${tapaJuego(m.id)}${bloq ? ico('candado', 'cand') : med ? medallaSVG(med, 'med') : ''}
      <span class="pie-juego"><b>${esc(m.nombre)}</b><small>${bloq ? 'Se abre en nivel ' + m.nivel : (yo ? 'Tu récord ' + fmt(yo) : 'Sin jugar') + (el ? '<br>' + esc(otro.persona) + ' ' + fmt(el) : '')}</small></span></button>`;
  };
  abrirHoja('Minijuegos', `
    <button class="del-dia" data-juego="${dia.id}">${tapaJuego(dia.id, '0 15 160 66')}<span class="sello">Juego del día · paga doble</span>
      <span class="pie-juego"><span><b>${esc(dia.nombre)}</b><small>${hoy ? 'Hoy llevas ' + fmt(hoy) : 'Todavía no lo juegas hoy'}${suyo ? ' · ' + esc(laOtra()) + ' hizo ' + fmt(suyo) : ''}</small></span>${ico('play')}</span></button>
    <div class="juegos">${MINIJUEGOS.filter(m => m.id !== dia.id).sort((a, b) => a.nivel - b.nivel).map(tarjeta).join('')}</div>`, h => {
    h.onclick = ev => { const b = ev.target.closest('[data-juego]'); if (b) abrirJuego(b.dataset.juego); };
  });
}
function abrirJuego(id) {
  const m = MINIJUEGOS.find(x => x.id === id);
  if (nivel() < m.nivel && juegoDelDia().id !== id) { aviso('🔒', m.nombre, 'Se abre en nivel ' + m.nivel); Sonido.play('error'); return; }
  const p = puedeJugar();
  if (!p.ok) { if (UI.hoja) aviso('💤', 'Ahora no', p.motivo); else { decir(p.motivo); sacudir(); } Sonido.play('error'); return; }
  Sonido.play('tap');
  if (UI.hoja) { $('#hojaFondo').hidden = true; $('#hoja').innerHTML = ''; UI.hoja = null; }
  Mini.abrir(m);
}
Mini.alTerminar = (m, puntos) => {
  const r = terminarMinijuego(m.id, puntos);
  r.premioMedalla = cobrarMedallas(m.id);
  pintarTodo(); guardar(true);
  if (r.record || r.delDia) Nube.sincronizar(true);
  return r;
};

/* ============================================================
   REGALO DIARIO, RULETA Y MISIONES
   ============================================================ */
function hojaDiario() {
  const pintar = () => {
    const disp = diarioDisponible(), sigue = E.diario.ultimo && diasEntre(E.diario.ultimo, hoyClave()) <= 2;
    const racha = sigue ? E.diario.racha : 0, hoyIdx = disp ? racha % 7 : (racha - 1) % 7;
    const dias = DIARIO.map((d, i) => {
      const hecho = i < hoyIdx || (!disp && i === hoyIdx);
      return `<div class="dia ${hecho ? 'hecho' : ''} ${disp && i === hoyIdx ? 'hoy' : ''}">Día ${i + 1}${hecho ? ico('check') : d.sorpresa ? ico('regalo') : d.pocion ? ico('energia') : d.comida ? ico('hambre') : ico('moneda')}<b>${d.monedas}</b></div>`;
    }).join('');
    const ms = misionesDeHoy();
    const misiones = ms.lista.map((m, i) => {
      const def = MISIONES.find(x => x.id === m.id), lista = m.progreso >= m.meta;
      return `<div class="mision ${m.cobrada ? 'cobrada' : ''}"><div class="txt">${esc(def.txt(m.meta))}${m.cobrada ? '' : `<div class="avance"><i style="width:${Math.round(m.progreso / m.meta * 100)}%"></i></div>`}</div>
        ${m.cobrada ? ico('check') : lista ? `<button class="boton oro chico" data-mision="${i}">${ico('moneda')}${def.premio}</button>` : `<span class="premio">${ico('moneda')}${def.premio}</span>`}</div>`;
    }).join('');
    abrirHoja('Regalos y misiones', `
      <h3 class="subtitulo">Regalo de cada día${racha > 1 ? `<small>${racha} días seguidos</small>` : ''}</h3>
      <div class="calendario">${dias}</div>
      <div class="fila-botones"><button class="boton" data-diario ${disp ? '' : 'disabled'}>${disp ? ico('regalo') + 'Abrir el de hoy' : 'Mañana hay otro'}</button></div>
      <h3 class="subtitulo">Misiones de hoy<small>${ms.bonus ? 'Cofre cobrado' : 'Las tres dan un cofre'}</small></h3>${misiones}
      <h3 class="subtitulo">Ruleta</h3>
      <div class="ruleta"><div class="ruleta-caja"><div class="ruleta-flecha"></div>${ruedaSVG()}</div>
        <div><p class="suave">Un giro gratis al día: monedas, comida o una poción.</p><button class="boton chico" data-girar ${ruletaDisponible() ? '' : 'disabled'}>${ruletaDisponible() ? 'Girar' : 'Mañana otra vez'}</button></div></div>`, h => {
      h.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-diario')) {
          const r = cobrarDiario(); if (!r) return;
          Sonido.play('logro'); saltarMonedas(); confeti();
          aviso('🎁', '+' + r.monedas + ' monedas', r.extra.length ? 'Y ' + r.extra.join(' y ') : 'Día ' + (r.dia + 1) + ' de 7');
          pintarTodo(); guardar(true); return repintarHoja(pintar);
        }
        if (b.hasAttribute('data-girar')) return girar(b, () => { if (UI.hoja) repintarHoja(pintar); });
        if (b.dataset.mision != null) {
          const r = cobrarMision(+b.dataset.mision); if (!r) return;
          Sonido.play('moneda'); saltarMonedas();
          aviso('✅', 'Misión cumplida', '+' + r.monedas + ' monedas');
          if (r.bonus) setTimeout(() => { confeti(); Sonido.play('nivel'); aviso('🧰', '¡Cofre del día!', '+' + r.bonus.monedas + ' monedas y 2 ' + r.bonus.comida.emoji); }, 500);
          pintarTodo(); guardar(true); return repintarHoja(pintar);
        }
      };
    }, { saldo: true });
  };
  pintar();
}
function ruedaSVG() {
  const n = RULETA.length, r = 100, pt = (a, R) => (Math.cos(a) * R).toFixed(1) + ' ' + (Math.sin(a) * R).toFixed(1);
  return `<svg class="ruleta-rueda" id="rueda" viewBox="-108 -108 216 216" style="transform:rotate(${UI.anguloRueda || 0}deg)" aria-hidden="true"><circle r="107" fill="#cc3d74"/>${RULETA.map((s, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, m = (i + .5) * 360 / n;
    return `<path d="M0 0L${pt(a, r)}A${r} ${r} 0 0 1 ${pt(b, r)}z" fill="${s.color}" stroke="#fff" stroke-width="2.5"/><g transform="rotate(${m})"><text y="-64" text-anchor="middle" font-size="26">${s.emoji}</text>${s.tipo === 'monedas' ? `<text y="-42" text-anchor="middle" font-size="17" font-weight="700" font-family="Fredoka, sans-serif" fill="#4a3b33">${s.n}</text>` : ''}</g>`;
  }).join('')}<circle r="21" fill="#fff" stroke="#cc3d74" stroke-width="5"/>${huellaSVG(0, 1, 1.1, '#cc3d74')}</svg>`;
}
function girar(btn, repintar) {
  const r = girarRuleta(); if (!r) return;
  btn.disabled = true;
  const seg = 360 / RULETA.length, objetivo = 360 - (r.i + 0.5) * seg, base = Math.ceil((UI.anguloRueda || 0) / 360) * 360;
  UI.anguloRueda = base + 5 * 360 + objetivo;
  $('#rueda').style.transform = `rotate(${UI.anguloRueda}deg)`;
  guardar(true);
  let tics = 0; const ticker = setInterval(() => { Sonido.play('ruleta'); if (++tics > 26) clearInterval(ticker); }, 140);
  setTimeout(() => {
    clearInterval(ticker);
    Sonido.play('logro'); confeti(); saltarMonedas();
    aviso(RULETA[r.i].emoji, r.txt, 'Te lo dio la ruleta');
    pintarTodo(); repintar();
  }, 4300);
}

/* ============================================================
   LOGROS Y RÉCORDS
   ============================================================ */
function hojaLogros() {
  const pintar = () => {
    const t = UI.tab.logros;
    let cuerpo;
    if (t === 'logros') {
      const orden = l => E.logros[l.id] === 'listo' ? 2 : E.logros[l.id] ? -1 : avanceLogro(l);
      const hechos = LOGROS.filter(l => E.logros[l.id] && E.logros[l.id] !== 'listo').length;
      cuerpo = `<p class="suave centro" style="margin:0 0 12px">${hechos} de ${LOGROS.length} cobrados</p>` + [...LOGROS].sort((a, b) => orden(b) - orden(a)).map(l => {
        const est = E.logros[l.id], av = avanceLogro(l);
        return `<div class="logro ${est === 'listo' ? 'listo' : est ? 'hecho' : 'falta'}"><span class="e">${l.emoji}</span><div class="txt"><b>${esc(l.nombre)}</b><small>${esc(l.txt)}</small>
          ${!est ? `<div class="avance"><i style="width:${Math.round(av * 100)}%"></i></div>` : ''}</div>
          ${est === 'listo' ? `<button class="boton oro chico" data-logro="${l.id}">${ico('moneda')}${l.premio}</button>` : est ? ico('check') : `<span class="precio-item" style="margin:0">${ico('moneda')}${l.premio}</span>`}</div>`;
      }).join('');
    } else {
      const otro = Nube.otro(), hay = otro && otro.records;
      if (!hay) cuerpo = `<p class="suave centro">Cuando ${esc(laOtra())} juegue, aquí se comparan los récords de los dos.</p>`;
      else {
        let yo = 0, el = 0;
        const filas = MINIJUEGOS.map(m => {
          const a = E.records[m.id] || 0, b = otro.records[m.id] || 0; if (a > b) yo++; if (b > a) el++;
          return `<div class="record"><span class="${a > b ? 'gana' : ''}">${a ? fmt(a) : '–'}</span><span class="cual">${esc(m.nombre)}</span><span class="${b > a ? 'gana' : ''}">${b ? fmt(b) : '–'}</span></div>`;
        }).join('');
        cuerpo = `<div class="duelo"><div>${retrato(contento())}<b>${esc(quien() || 'Tú')}</b><small>Nivel ${nivel()}</small></div><div class="marca">${yo} – ${el}</div><div>${retrato(visualDe(otro))}<b>${esc(otro.persona)}</b><small>Nivel ${otro.nivel || 1}</small></div></div>${filas}`;
      }
    }
    abrirHoja('Logros', `<div class="pestanas"><button class="pestana ${t === 'logros' ? 'activa' : ''}" data-tl="logros">Logros</button><button class="pestana ${t === 'records' ? 'activa' : ''}" data-tl="records">Contra ${esc(laOtra())}</button></div>${cuerpo}`, h => {
      h.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.tl) { UI.tab.logros = b.dataset.tl; Sonido.play('tap'); return pintar(); }
        if (b.dataset.logro) {
          const l = cobrarLogro(b.dataset.logro); if (!l) return;
          Sonido.play('moneda'); saltarMonedas(); aviso(l.emoji, l.nombre, '+' + l.premio + ' monedas');
          pintarTodo(); guardar(true); return repintarHoja(pintar);
        }
      };
    });
  };
  pintar();
}

/* ============================================================
   PERFIL Y AJUSTES
   ============================================================ */
function hojaPerfil() {
  const pr = progresoNivel(E.xp), q = quien(), dias = Math.max(1, Math.round((Date.now() - E.creado) / 86400000));
  abrirHoja(esc(E.nombre), `
    ${retrato(contento())}
    <p class="suave centro">Nivel ${pr.nivel}. Le faltan ${fmt(pr.falta - pr.actual)} puntos para el ${pr.nivel + 1}.</p>
    <div class="ficha"><div><b>${fmt(dias)}</b>días juntos</div><div><b>${fmt(E.stats.comidas)}</b>comidas</div><div><b>${fmt(E.stats.banos)}</b>baños</div><div><b>${fmt(E.stats.carinos)}</b>cariños</div><div><b>${fmt(E.stats.partidas)}</b>partidas</div><div><b>${fmt(E.stats.cosechas)}</b>cosechas</div></div>
    <div class="fila-botones dos"><button class="boton claro chico" data-renombrar>${ico('lapiz')}Cambiar nombre</button><button class="boton claro chico" data-sonido></button></div>
    <h3 class="subtitulo">Quién juega en este teléfono</h3>
    <div class="fila-botones dos" style="margin-top:0">${PERSONAS.map(p => `<button class="boton chico ${q === p ? '' : 'claro'}" data-quien="${p}">${p}</button>`).join('')}</div>
    <p class="suave">Cada uno tiene su propio Michi. Se guarda en este teléfono y en la nube.</p>
    <div class="fila-botones dos"><button class="boton claro chico" data-nube>${ico('nube')}Traerlo de la nube</button><button class="boton claro chico" data-reiniciar style="color:#b23a34">Empezar de cero</button></div>`, h => {
    const son = h.querySelector('[data-sonido]'), txt = () => { son.innerHTML = Sonido.mudo() ? ico('mudo') + 'Sin sonido' : ico('sonido') + 'Con sonido'; };
    txt();
    son.onclick = () => { Sonido.alternar(); txt(); Sonido.play('tap'); };
    h.querySelector('[data-renombrar]').onclick = hojaNombre;
    h.querySelectorAll('[data-quien]').forEach(b => b.onclick = () => cambiarQuien(b.dataset.quien));
    h.querySelector('[data-nube]').onclick = async () => {
      try { await Nube.leer(); } catch (e) { aviso('☁️', 'Sin conexión', 'Prueba más rato'); return; }
      const g = quien() && Nube.remoto.respaldo[quien()];
      if (!g || !g.save) { aviso('☁️', 'No hay respaldo', 'Todavía no hay un Michi tuyo en la nube'); return; }
      hojaRespaldo(g.save, true);
    };
    h.querySelector('[data-reiniciar]').onclick = () => {
      abrirHoja('¿Empezar de cero?', `<p class="suave centro">${esc(E.nombre)} vuelve al nivel 1, sin monedas, ropa ni cosas de la casa. No se puede deshacer.</p>
        <div class="fila-botones dos"><button class="boton claro" data-no>Mejor no</button><button class="boton" data-si style="background:#c8463f;box-shadow:0 4px 0 #8f2c27">Sí, de cero</button></div>`, h2 => {
        h2.querySelector('[data-no]').onclick = cerrarHoja;
        h2.querySelector('[data-si]').onclick = () => {
          E = estadoNuevo(quien()); E.importado = true; guardar(true); Nube.firma = ''; Nube.sincronizar(true);
          cerrarHoja(); irAPieza('cocina', true); pintarTodo(); aviso('🐣', 'Un nuevo comienzo', 'Michi está listo');
        };
      });
    };
  });
}
function hojaNombre() {
  abrirHoja('Su nombre', `<input class="campo" id="campoNombre" maxlength="16" value="${esc(E.nombre)}" aria-label="Nombre" autocomplete="off">
    <div class="fila-botones"><button class="boton" data-ok>Guardar</button></div>`, h => {
    const c = h.querySelector('#campoNombre'); c.focus(); c.select();
    const ok = () => { const v = c.value.trim(); if (v) { E.nombre = v.slice(0, 16); guardar(true); pintarBarra(); } cerrarHoja(); };
    h.querySelector('[data-ok]').onclick = ok;
    c.onkeydown = ev => { if (ev.key === 'Enter') ok(); };
  });
}
function hojaQuien() {
  abrirHoja('¿Quién juega?', `${retrato(contento())}<p class="suave centro">Cada uno tiene su propio Michi en su teléfono.</p>
    <div class="fila-botones dos">${PERSONAS.map(p => `<button class="boton" data-quien="${p}">${p}</button>`).join('')}</div>`, h => {
    h.querySelectorAll('[data-quien]').forEach(b => b.onclick = () => cambiarQuien(b.dataset.quien, true));
  });
}
function cambiarQuien(p, primeraVez) {
  const antes = quien();
  if (antes === p) { cerrarHoja(); return; }
  if (antes) guardar(true);
  const propio = leerLocal(p), adopta = !antes && !propio && progresoDe(E) > 15;
  RinconNube.fijarQuien(p);
  if (adopta) {
    E.duenio = p;
    try { localStorage.removeItem(claveDe(null)); localStorage.removeItem(claveDe(null) + '_copia'); } catch (e) { /* nada */ }
  } else { E = propio || estadoNuevo(p); E.duenio = p; }
  const imp = importarDelRincon();
  Nube.lista = false; Nube.remoto = null; Nube.ultimoMarcador = 0; Nube.ultimoRespaldo = 0; Nube.firma = '';
  colaHojas.length = 0;
  avanzarTiempo(); guardar(true); cerrarHoja();
  irAPieza(E.durmiendo ? 'dormitorio' : 'cocina', true); pintarTodo();
  if (primeraVez || !propio) encolar(() => hojaBienvenida(imp));
  else { aviso('👋', 'Hola, ' + p, 'Este es tu Michi'); if (E.abuela) encolar(hojaAbuela); }
  alConectar();
}

/* ============================================================
   LAS QUE APARECEN SOLAS
   ============================================================ */
function hojaBienvenida(imp) {
  const q = quien();
  abrirHoja('¡Hola' + (q ? ', ' + q : '') + '!', `${retrato(contento())}
    <p class="centro" style="font-size:18px;line-height:1.45;margin:12px 0 0">Soy <b>${esc(E.nombre)}</b> y esta es mi casita. Cuídame, vísteme y juguemos: con cada partida ganas monedas para comprar cosas lindas.</p>
    ${imp ? `<p class="recuadro">Me traje lo que tenía en el Rincón de juegos: ${[imp.prendas && plural(imp.prendas, 'prenda', 'prendas'), imp.monedas && fmt(imp.monedas) + ' monedas'].filter(Boolean).join(' y ')}.</p>` : ''}
    <p class="suave centro">Si no puedes venir unos días, me voy donde la abuela y te espero.</p>
    <div class="fila-botones"><button class="boton" data-ok>¡Vamos!</button></div>`, h => {
    h.querySelector('[data-ok]').onclick = () => { cerrarHoja(); Sonido.play('miau'); saltar(); revisarRegalos(); };
  });
}
function hojaAbuela() {
  const r = volverDeLaAbuela(); if (!r) return siguienteHoja();
  guardar(true); pintarTodo();
  const d = Math.round(r.horas / 24);
  abrirHoja('¡Volviste!', `${retrato(Object.assign(contento(), { boca: 'abierta' }))}
    <p class="centro" style="font-size:18px;line-height:1.45;margin:12px 0 0">${d >= 2 ? `Estos ${d} días me quedé` : 'Mientras no estabas me quedé'} donde la abuela. Me dio comida, me bañó y dormí harto.${r.comida ? ` Además te mandó <b>${r.n} ${r.comida.emoji}</b>` : ''}</p>
    <div class="fila-botones"><button class="boton" data-ok>Te eché de menos</button></div>`, h => {
    h.querySelector('[data-ok]').onclick = () => { cerrarHoja(); Sonido.play('miau'); saltar(); decir(pick(FRASES.abuela)); };
  });
}
function hojaRespaldo(save, pedido) {
  const hace = save.t ? Math.max(1, Math.round((Date.now() - save.t) / 60000)) : null, p = save.puesto || {};
  abrirHoja('Tu Michi en la nube', `${retrato(visualDe({ pelaje: save.pelaje, ropa: p.ropa, sombrero: p.sombrero, accesorio: p.accesorio }))}
    <p class="centro" style="font-size:18px;margin:12px 0 0">${esc(save.nombre || 'Michi')}, nivel ${nivelDe(save.xp || 0)}, con ${fmt(save.monedas || 0)} monedas</p>
    <p class="suave centro">${hace ? 'Guardado hace ' + (hace >= 1440 ? plural(Math.round(hace / 1440), 'día', 'días') : hace >= 60 ? plural(Math.round(hace / 60), 'hora', 'horas') : plural(hace, 'minuto', 'minutos')) + '. ' : ''}${pedido ? 'Si lo traes, reemplaza al Michi de este teléfono.' : 'Parece que jugaste en otro teléfono. ¿Lo traigo aquí?'}</p>
    <div class="fila-botones dos"><button class="boton claro" data-no>Dejar este</button><button class="boton" data-si>Traerlo</button></div>`, h => {
    h.querySelector('[data-no]').onclick = () => { cerrarHoja(); Nube.sincronizar(true); };
    h.querySelector('[data-si]').onclick = () => {
      E = normalizar(JSON.parse(JSON.stringify(save))); E.duenio = quien(); E.importado = true;
      avanzarTiempo(); guardar(true); cerrarHoja(); irAPieza(E.durmiendo ? 'dormitorio' : 'cocina', true); pintarTodo();
      aviso('☁️', 'Michi llegó', 'Nivel ' + nivel());
      if (E.abuela) encolar(hojaAbuela);
    };
  });
}
/* La otra persona dejó algo. */
async function revisarCorreo() {
  const l = Nube.correoMio().filter(g => g && !(E.recibidos || []).includes(g.id));
  if (!l.length) return;
  encolar(() => {
    const cosas = l.filter(g => COMIDAS.some(c => c.id === g.comida));
    abrirHoja(esc(l[0].de) + ' pasó por tu casita', `${retrato(contento(), 'chico')}
      ${cosas.map(g => { const c = COMIDAS.find(x => x.id === g.comida); return `<div class="recuadro"><b style="font-size:18px">${g.n} ${c.emoji} ${esc(c.nombre)}</b>${g.recado ? `<br>${esc(g.recado)}` : ''}</div>`; }).join('')}
      <div class="fila-botones"><button class="boton" data-ok>Guardar en la despensa</button></div>`, h => {
      const listo = () => { Nube.recoger(l); pintarTodo(); };
      h.querySelector('[data-ok]').onclick = () => { listo(); cerrarHoja(); Sonido.play('logro'); saltar(); ponerCara('feliz', 'lengua', 1600); };
      h.querySelector('[data-cerrar]').onclick = () => { listo(); cerrarHoja(); };
    });
  });
}
function hojaRegalar() {
  const o = laOtra(), hoy = E.envio === hoyClave(), lista = COMIDAS.filter(c => E.comida[c.id] > 0);
  const otro = Nube.otro();
  if (hoy || !lista.length) {
    abrirHoja('Para ' + o, `${otro && otro.nombre ? retrato(visualDe(otro), 'chico') : ''}<p class="suave centro">${hoy ? 'Hoy ya le dejaste algo. Mañana puedes llevarle otra cosa.' : 'Tu despensa está vacía. Compra o cosecha algo primero.'}</p>
      <div class="fila-botones"><button class="boton" data-ok>Ya</button></div>`, h => { h.querySelector('[data-ok]').onclick = cerrarHoja; });
    return;
  }
  let elegida = lista[0].id;
  abrirHoja('Dejarle algo a ' + o, `${otro && otro.nombre ? retrato(visualDe(otro), 'chico') : ''}
    <p class="suave centro">Le llega cuando abra su casita. Uno al día, hasta 2 de lo que elijas.</p>
    <div class="fila" style="margin:12px -10px 0">${lista.map(c => `<button class="chip ${c.id === elegida ? 'activo' : ''}" data-c="${c.id}"><span class="cuenta">${E.comida[c.id]}</span><span class="e">${c.emoji}</span><small>${esc(c.nombre)}</small></button>`).join('')}</div>
    <input class="campo" id="recado" maxlength="80" placeholder="Un recadito (si quieres)" aria-label="Recado" autocomplete="off" style="margin-top:10px">
    <div class="fila-botones"><button class="boton" data-ok>${ico('regalo')}Dejar el regalo</button></div>`, h => {
    h.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { elegida = b.dataset.c; h.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('activo', x === b)); Sonido.play('tap'); });
    const ok = h.querySelector('[data-ok]');
    ok.onclick = async () => {
      ok.disabled = true;
      const r = await Nube.regalar(elegida, h.querySelector('#recado').value.trim());
      if (!r.ok) { ok.disabled = false; aviso('🎁', 'No se pudo', r.motivo); Sonido.play('error'); return; }
      Sonido.play('logro'); cerrarHoja(); pintarTodo(); aviso('🎁', 'Quedó en su casita', o + ' lo verá al entrar');
    };
  });
}

/* ---------- plantar ---------- */
function hojaPlantar(i) {
  const nv = nivel(), dura = m => m >= 60 ? plural(m / 60, 'hora', 'horas') : m + ' minutos';
  abrirHoja('¿Qué plantamos?', `<div class="grilla">${CULTIVOS.map(c => {
    const bloq = nv < c.nivel, f = COMIDAS.find(x => x.id === c.id);
    return `<button class="item ${bloq ? 'bloq' : ''}" data-c="${c.id}"><span class="e">${f.emoji}</span><b>${c.nombre}</b><small>Da ${c.da}, en ${dura(c.min)}</small>${bloq ? `<span class="precio-item">Nivel ${c.nivel}</span>` : precio(c.precio)}</button>`;
  }).join('')}</div><p class="suave centro">Crecen aunque cierres la app. Si las riegas, crecen más rápido.</p>`, h => {
    h.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const r = plantar(i, b.dataset.c);
      if (!r.ok) { aviso('🌱', 'Todavía no', r.motivo); Sonido.play('error'); return; }
      Sonido.play('plantar'); cerrarHoja(); pintarBarra(); pintarHuerto(); pintarBandeja(); guardar(true);
    });
  }, { saldo: true });
}

/* ---------- subir de nivel ---------- */
Ev.nivel = (lv, premio, desbloqueos) => encolar(() => {
  Sonido.play('nivel'); vibrar(40); confeti();
  abrirHoja('¡Nivel ' + lv + '!', `${retrato(Object.assign(contento(), { boca: 'abierta' }))}
    <div class="premios">${`<span>${ico('moneda')}+${premio}</span>`}</div>
    ${desbloqueos.length ? `<p class="suave centro">Ahora también tienes</p><div class="desbloqueos" style="margin-top:8px">${desbloqueos.map(d => `<span>${esc(d)}</span>`).join('')}</div>` : ''}
    <div class="fila-botones"><button class="boton" data-ok>¡Bien!</button></div>`, h => { h.querySelector('[data-ok]').onclick = () => { cerrarHoja(); pintarTodo(); }; });
});
Ev.logro = l => { setTimeout(() => { aviso(l.emoji, l.nombre, 'Logro listo: cóbralo en la copa'); Sonido.play('logro'); pintarAvisos(); }, 600); };
