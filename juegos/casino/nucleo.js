/* ============================================================
   NÚCLEO DEL CASINO — fichas, nube, vestíbulo y cuentas.
   Las fichas de cada persona viven en el localStorage de su
   teléfono (`casinoRincon_v1__<Persona>`, más `_copia`). A Neon
   sube la rama `datos.casino`:
     config   lo que fija Diego en el panel secreto (devolución,
              hora feliz, premios, máximo por jugada)
     canjes   los vales de premios de verdad (se ven en los dos teléfonos)
     regalos  fichas que alguien le regala a otra persona
     marcador / respaldo  por persona, con las guardas de siempre
   Siempre se relee justo antes de postear.
   ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.floor(n || 0).toLocaleString('es-CL');
const objeto = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
function azar() { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
const uid = () => Date.now().toString(36) + Math.floor(azar() * 1e6).toString(36);

const PERSONAS = ['Catalina', 'Diego'];
const INICIAL = 1000, RESCATE = 200;
const RAMA = 'casino';
const quien = () => RinconNube.quien();
const otraDe = p => PERSONAS.find(x => x !== p) || null;
const clave = () => 'casinoRincon_v1__' + (quien() || 'invitado');
const FECHA = (() => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }); } catch (e) { return null; } })();
const hoy = (t = Date.now()) => (FECHA ? FECHA.format(new Date(t)) : new Date(t).toISOString().slice(0, 10));

/* ============================================================
   FICHAS (local, por persona)
   ============================================================ */
function nuevo() { return { v: 2, fichas: INICIAL, mayor: INICIAL, apostado: 0, ganado: 0, jugadas: 0, quiebras: 0, rescate: null, inv: [], mejor: null, diario: { fecha: null, racha: 0 }, pendientes: [], canjeado: 0, regalado: 0, grandes: [], porJuego: {}, ultimos: [], semana: null, meta: null, monto: 50, paño: 'verde', dorso: 'granate' }; }
function normalizarC(d) {
  const c = Object.assign(nuevo(), objeto(d));
  for (const a of ['inv', 'pendientes', 'grandes', 'ultimos']) if (!Array.isArray(c[a])) c[a] = [];
  for (const k of ['fichas', 'mayor', 'apostado', 'ganado', 'jugadas', 'quiebras', 'canjeado', 'regalado']) if (!Number.isFinite(c[k])) c[k] = k === 'fichas' || k === 'mayor' ? INICIAL : 0;
  c.diario = Object.assign({ fecha: null, racha: 0 }, objeto(c.diario));
  c.porJuego = objeto(c.porJuego);
  return c;
}
function leer() {
  for (const k of [clave(), clave() + '_copia']) {
    try { const d = JSON.parse(localStorage.getItem(k) || 'null'); if (d && Number.isFinite(d.fichas)) return normalizarC(d); } catch (e) { /* sigue */ }
  }
  return nuevo();
}
/* un perfil recién creado en este teléfono (nunca jugó, nunca cobró nada) */
const esPerfilNuevo = c => c.jugadas === 0 && !c.diario.fecha && !c.canjeado && !c.regalado && c.fichas === INICIAL && !c.inv.length;
let C = leer();
function guardar() {
  C.mayor = Math.max(C.mayor, C.fichas);
  C.t = Date.now();
  try {
    const v = localStorage.getItem(clave()); if (v) localStorage.setItem(clave() + '_copia', v);
    localStorage.setItem(clave(), JSON.stringify(C));
    localStorage.setItem('casinoResumen__' + (quien() || 'invitado'), JSON.stringify({ t: Date.now(), fichas: C.fichas, mayor: C.mayor, deben: valesQueDebo().length }));
  } catch (e) { /* nada */ }
  pintarFichas();
}
let fichasAntes = C.fichas, contador = 0;
/* el contador sube o baja de a poco hasta el saldo de verdad */
function pintarFichas() {
  const f = $('#fichas'), n = $('#nFichas'); if (!f) return;
  const de = fichasAntes, a = C.fichas; fichasAntes = a;
  clearInterval(contador);
  if (de === a) { n.textContent = fmt(a); return; }
  f.classList.remove('sube', 'baja'); void f.offsetWidth; f.classList.add(a > de ? 'sube' : 'baja');
  const t0 = performance.now(), dura = ms(a > de ? 650 : 260);
  contador = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / dura); n.textContent = fmt(de + (a - de) * (1 - Math.pow(1 - u, 3))); if (u >= 1) clearInterval(contador); }, 33);
}
/* se cobra la apuesta al empezar y se paga lo ganado al final */
function apostar(m, extra) {
  if (!(m > 0) || m > C.fichas) return false;
  C.fichas -= m; C.apostado += m; if (!extra) C.jugadas++;
  Sonido.play('ficha'); guardar(); return true;
}
/* la jugada no alcanzó a empezar: vuelve la apuesta y no cuenta */
function devolver(m) { C.fichas += m; C.apostado -= m; C.jugadas--; guardar(); }
/* semana (de lunes a domingo, en hora de Chile): para la carrera entre los dos */
function semanaActual() { const [y, m, d] = hoy().split('-').map(Number), f = new Date(Date.UTC(y, m - 1, d)); f.setUTCDate(f.getUTCDate() - (f.getUTCDay() + 6) % 7); return f.toISOString().slice(0, 10); }
function anotarJugada(juego, m, apuesta) {
  if (!juego || !juego.id || !(apuesta > 0)) return;
  const x = Math.round(m / apuesta * 100) / 100, p = C.porJuego[juego.id] = Object.assign({ j: 0, x: 0, neto: 0 }, C.porJuego[juego.id]);
  p.j++; p.neto += m - apuesta; if (x > p.x) p.x = x;
  C.ultimos = [juego.id].concat(C.ultimos.filter(k => k !== juego.id)).slice(0, 6);
  const sem = semanaActual();
  if (!C.semana || C.semana.id !== sem) C.semana = { id: sem, x: 0, j: '' };
  if (x > C.semana.x && x > 1) C.semana = { id: sem, x, j: juego.n };
}
function pagar(m, apuesta, juego) {
  m = Math.floor(m);
  /* lo máximo que se gana en una jugada (lo fija Diego): un golpe de suerte enorme no se lleva todos los premios */
  let topado = false;
  if (m - apuesta > CFG.tope) { m = apuesta + CFG.tope; topado = true; }
  if (m > 0) { C.fichas += m; C.ganado += m; }
  const neto = m - apuesta, x = m / apuesta, nivelAntes = nivelClub().n;
  if (C.mejor == null || neto > C.mejor) C.mejor = neto;
  if (C.fichas <= 0) C.quiebras++;
  anotarJugada(juego, m, apuesta);
  const grande = neto >= Math.max(300, apuesta * 9);
  if (grande) { C.grandes.unshift({ e: juego ? juego.e : '🎰', j: juego ? juego.id : '', n: juego ? juego.n : 'Casino', neto, x: Math.round(x * 100) / 100, t: Date.now() }); C.grandes = C.grandes.slice(0, 8); }
  guardar();
  if (grande) celebrar(x, neto);
  else if (neto > 0) { Sonido.play(x >= 3 ? 'buena' : 'gana'); vibrar(18); golpe(fmtX(x), '+' + fmt(neto)); }
  else if (m > 0) { Sonido.play('tibio'); golpe(fmtX(x), neto ? '−' + fmt(-neto) : 'recuperas', 'tibio'); }
  else Sonido.play('pierde');
  if (topado) setTimeout(() => aviso('Llegaste al máximo por jugada: ' + fmt(CFG.tope) + ' fichas'), 500);
  if (nivelClub().n > nivelAntes) setTimeout(subioDeNivel, grande ? 2600 : 900);
  if (C.fichas <= 0) setTimeout(() => { if (C.fichas <= 0 && !estaOcupado()) quiebra(); }, ms(1400));
  Nube.programar();
}

/* ============================================================
   SONIDOS (comparten el silencio del Rincón: jxMute)
   ============================================================ */
const Sonido = {
  ctx: null, ultimo: {},
  mudo() { try { return localStorage.getItem('jxMute') === '1'; } catch (e) { return false; } },
  alternar() { const m = !this.mudo(); try { localStorage.setItem('jxMute', m ? '1' : '0'); } catch (e) { /* nada */ } return !m; },
  listo() { if (this.mudo()) return null; try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; } catch (e) { return null; } },
  tono(f, dur, o = {}) {
    const c = this.listo(); if (!c) return;
    const { tipo = 'sine', vol = .07, cuando = 0, f2 = null } = o, t = c.currentTime + cuando;
    const os = c.createOscillator(), g = c.createGain();
    os.type = tipo; os.frequency.setValueAtTime(f, t); if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    os.connect(g); g.connect(c.destination); os.start(t); os.stop(t + dur + .03);
  },
  ruido(dur, frec, vol) {
    const c = this.listo(); if (!c) return;
    const t = c.currentTime, b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const n = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    n.buffer = b; fl.type = 'lowpass'; fl.frequency.setValueAtTime(frec, t); fl.frequency.exponentialRampToValueAtTime(Math.max(60, frec / 5), t + dur);
    g.gain.value = vol; n.connect(fl); fl.connect(g); g.connect(c.destination); n.start(t);
  },
  play(n) {
    if (this.mudo()) return;
    const ahora = performance.now(); if (ahora - (this.ultimo[n] || 0) < 35) return; this.ultimo[n] = ahora;
    const s = this;
    ({
      tap: () => s.tono(660, .05, { tipo: 'triangle', vol: .035 }),
      ficha: () => { s.tono(1400, .04, { tipo: 'triangle', vol: .04 }); s.tono(1800, .05, { tipo: 'triangle', vol: .03, cuando: .04 }); },
      tic: () => s.tono(1100, .025, { tipo: 'square', vol: .015 }),
      gana: () => [659, 880, 1047].forEach((f, i) => s.tono(f, .18, { tipo: 'triangle', vol: .06, cuando: i * .07 })),
      buena: () => [659, 831, 988, 1319, 1661].forEach((f, i) => s.tono(f, .22, { tipo: 'triangle', vol: .06, cuando: i * .06 })),
      tibio: () => s.tono(523, .12, { tipo: 'triangle', vol: .035 }),
      reparte: () => s.ruido(.09, 2600, .05),
      voltea: () => s.ruido(.07, 3800, .04),
      clavo: () => s.tono(1500 + azar() * 700, .03, { tipo: 'triangle', vol: .022 }),
      bolita: () => s.tono(2300 + azar() * 500, .025, { tipo: 'triangle', vol: .03 }),
      sube: () => s.tono(300, .22, { tipo: 'triangle', vol: .03, f2: 620 }),
      grande: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => s.tono(f, .3, { tipo: 'triangle', vol: .07, cuando: i * .09 })),
      pierde: () => { s.tono(247, .16, { tipo: 'triangle', vol: .04, f2: 196 }); s.tono(185, .24, { tipo: 'triangle', vol: .035, f2: 147, cuando: .11 }); },
      boom: () => { s.ruido(.5, 500, .16); s.tono(110, .5, { tipo: 'sawtooth', vol: .05, f2: 38 }); },
      carta: () => s.ruido(.09, 2600, .05),
      gema: () => s.tono(1320, .12, { vol: .05, f2: 1760 }),
      raspar: () => s.tono(200 + azar() * 150, .03, { tipo: 'triangle', vol: .012 }),
      premio: () => [784, 988, 1175, 1568].forEach((f, i) => s.tono(f, .4, { vol: .06, cuando: i * .12 })),
    }[n] || (() => {}))();
  },
};
function vibrar(ms) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) { /* nada */ } }

/* ============================================================
   LO QUE FIJA DIEGO (config) — se lee de la nube, con copia local
   ============================================================ */
/* Los precios se piensan en días de regalo diario. Con la casa ganando (tasa
   bajo 100%), en promedio nadie saca en premios más fichas que las que recibe
   gratis: apostar todo de una vez cambia CUÁNDO llega un premio, no CUÁNTOS.
   Así el precio dice cada cuánto sale, juegue como juegue. */
const REGALO_TOPE = 550;                       // el regalo diario con la racha completa
const diasDe = precio => Math.max(1, Math.round(precio / REGALO_TOPE));
const PREMIOS_BASE = [
  { id: 'sushi', e: '🍣', n: 'Sushi acevichado del Tokyo', d: 'El premio mayor', precio: 100000, peso: 0.4, activo: true },
  { id: 'sorpresa', e: '🎁', n: 'Premio sorpresa', d: 'Quien lo debe elige qué es', precio: 30000, peso: 1.5, activo: true },
  { id: 'masaje', e: '💆', n: 'Masaje de 15 minutos', d: 'Sin apuro', precio: 18000, peso: 3, activo: true },
  { id: 'cafe', e: '☕', n: 'Cafecito con algo dulce', d: 'Donde tú quieras', precio: 15000, peso: 4, activo: true },
  { id: 'helado', e: '🍦', n: 'Helado', d: 'Del sabor que elijas', precio: 12000, peso: 6, activo: true },
  { id: 'chocolate', e: '🍫', n: 'Chocolate', d: 'Uno rico, no de máquina', precio: 9000, peso: 7, activo: true },
  { id: 'pelicula', e: '🍿', n: 'Noche de película', d: 'Tú eliges la película', precio: 7000, peso: 6, activo: true },
];
function configBase() { return { v: 1, t: 0, devolucion: { Catalina: NORMAL, Diego: NORMAL }, evento: null, premios: PREMIOS_BASE.map(p => Object.assign({}, p)), antojoPrecio: 5000, tope: 50000 }; }
function normalizarConfig(c) {
  const b = configBase(); c = objeto(c);
  const num = (v, d, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : d);
  const out = { v: 1, t: num(c.t, 0, 0, 9e15), antojoPrecio: Math.round(num(c.antojoPrecio, b.antojoPrecio, 1, 1e7)), tope: Math.round(num(c.tope, b.tope, 1000, 1e7)) };
  out.devolucion = {}; for (const p of PERSONAS) out.devolucion[p] = num(objeto(c.devolucion)[p], NORMAL, 0.5, 1.6);
  const ev = objeto(c.evento);
  out.evento = ev.hasta > Date.now() ? { hasta: +ev.hasta, valor: num(ev.valor, 1.1, 0.5, 1.6), para: ['todos', ...PERSONAS].includes(ev.para) ? ev.para : 'todos' } : null;
  out.premios = (Array.isArray(c.premios) && c.premios.length ? c.premios : b.premios).filter(p => p && p.id && p.n).map(p => ({
    id: String(p.id).slice(0, 40), e: String(p.e || '🎁').slice(0, 8), n: String(p.n).slice(0, 60), d: String(p.d || '').slice(0, 80),
    precio: Math.round(num(p.precio, 5000, 1, 1e8)), peso: num(p.peso, 0, 0, 100), activo: p.activo !== false,
  }));
  return out;
}
function cacheConfig() { try { return JSON.parse(localStorage.getItem('casinoConfig_v1') || 'null'); } catch (e) { return null; } }
let CFG = normalizarConfig(cacheConfig());
function aplicarConfig(c) { CFG = normalizarConfig(c); try { localStorage.setItem('casinoConfig_v1', JSON.stringify(CFG)); } catch (e) { /* nada */ } }
function eventoPara(p) { const ev = CFG.evento; return ev && ev.hasta > Date.now() && (ev.para === 'todos' || ev.para === p) ? ev : null; }
/* la devolución que le toca a quien juega en este teléfono */
function devolucionDe(p) { const ev = eventoPara(p); return ev ? ev.valor : CFG.devolucion[p] || NORMAL; }
const factor = () => devolucionDe(quien() || 'Catalina') / NORMAL;

/* ============================================================
   NUBE — rama `datos.casino`
   ============================================================ */
function normalizarRemoto(o) {
  o = objeto(o);
  return { config: normalizarConfig(o.config), canjes: Array.isArray(o.canjes) ? o.canjes.filter(v => v && v.id) : [], seq: Number.isFinite(o.seq) ? o.seq : 0,
    regalos: objeto(o.regalos), marcador: objeto(o.marcador), respaldo: objeto(o.respaldo) };
}
const Nube = {
  lista: false, remoto: null, enVuelo: false, ultimaSubida: 0, timer: 0,
  async leer() {
    this.remoto = normalizarRemoto(await RinconNube.leer(RAMA));
    this.lista = true;
    aplicarConfig(this.remoto.config);
    return this.remoto;
  },
  /* Relee, aplica el cambio y sube la rama. Si el otro guardó entremedio se
     repite sobre lo nuevo, así que `mutar` puede correr más de una vez. */
  async escribir(mutar) {
    let res;
    await RinconNube.escribir(RAMA, async () => { res = mutar(await this.leer()); return this.remoto; });
    aplicarConfig(this.remoto.config);
    return res;
  },
  /* subir marcador y respaldo un rato después de jugar (no en cada jugada) */
  programar() { clearTimeout(this.timer); this.timer = setTimeout(() => sincronizar(true), 90000); },
};
const progresoDe = c => (c ? (c.jugadas || 0) + Math.floor((c.canjeado || 0) / 1000) : 0);
async function sincronizar(subir) {
  if (Nube.enVuelo) return;
  Nube.enVuelo = true;
  try {
    await Nube.leer();
    const q = quien();
    const guardado = q && Nube.remoto.respaldo[q];
    if (guardado && guardado.save && esPerfilNuevo(C) && progresoDe(guardado.save) > 0) {
      const pend = C.pendientes;
      C = normalizarC(guardado.save);
      C.pendientes = pend.concat(C.pendientes).filter((v, i, a) => a.findIndex(x => x.id === v.id) === i);
      fichasAntes = C.fichas; guardar();
      aviso('Seguimos con tus fichas de la nube');
    }
    const regalos = q ? (Nube.remoto.regalos[q] || []) : [];
    const pend = C.pendientes.slice();
    if (q && (regalos.length || pend.length || subir || Date.now() - Nube.ultimaSubida > 10 * 60000)) {
      let tomados = [];
      await Nube.escribir(R => {
        tomados = Array.isArray(R.regalos[q]) ? R.regalos[q] : [];
        R.regalos[q] = [];
        for (const v of pend) if (!R.canjes.some(x => x.id === v.id)) { R.seq = (R.seq || 0) + 1; R.canjes.push(Object.assign({}, v, { num: R.seq })); }
        /* se guardan los últimos 150 vales; los cumplidos viejos se van primero */
        if (R.canjes.length > 150) { const fuera = R.canjes.filter(v => v.estado === 'cumplido').slice(0, R.canjes.length - 150).map(v => v.id); R.canjes = R.canjes.filter(v => !fuera.includes(v.id)); }
        R.marcador[q] = { t: Date.now(), fichas: C.fichas, mayor: C.mayor, jugadas: C.jugadas, canjeado: C.canjeado, semana: C.semana, nivel: nivelClub().n };
        const g = R.respaldo[q];
        if (!(progresoDe(C) < 5 && g && g.save && progresoDe(g.save) > progresoDe(C))) R.respaldo[q] = { t: Date.now(), v: 2, save: C };
      });
      C.pendientes = C.pendientes.filter(v => !pend.some(x => x.id === v.id));
      Nube.ultimaSubida = Date.now();
      if (tomados.length) {
        const total = tomados.reduce((a, x) => a + (+x.fichas || 0), 0);
        C.fichas += total; C.regalado += total;
        Sonido.play('premio'); confeti(100);
        tarjeta(`<div class="dibujo">${sim('regalo')}</div><h3>Te regalaron fichas</h3>${tomados.map(x => `<p><b>+${fmt(x.fichas)}</b> de ${esc(x.de || 'alguien')}${x.msg ? `<br><i>«${esc(x.msg)}»</i>` : ''}</p>`).join('')}<button class="grande" onclick="cerrar()">¡Gracias!</button>`);
      }
      guardar();
    } else guardar();
    /* dentro de un juego solo se repintan los mandos: rehacer la escena cortaría lo que se está viendo */
    if (!estaOcupado() && vista !== 'secreto' && $('#velo').hidden) { if (juegoActual()) pintarMandos(); else pintar(); }
  } catch (e) { /* sin conexión: se intenta después */ }
  finally { Nube.enVuelo = false; }
}
/* vales: los míos y los que debo cumplir */
function todosLosVales() {
  const remotos = Nube.remoto ? Nube.remoto.canjes : [];
  return remotos.concat(C.pendientes.filter(v => !remotos.some(x => x.id === v.id)).map(v => Object.assign({ subiendo: true }, v)));
}
const valesQueDebo = () => (quien() ? todosLosVales().filter(v => v.para === quien() && v.estado !== 'cumplido') : []);

/* ============================================================
   AVISOS, TARJETAS Y CELEBRACIONES
   ============================================================ */
function aviso(txt, tipo) {
  const c = $('#avisos'), d = document.createElement('div'); d.className = 'aviso ' + (tipo || ''); d.textContent = txt;
  c.appendChild(d); while (c.children.length > 3) c.firstChild.remove(); setTimeout(() => d.remove(), 2400);
}
function tarjeta(html, cls = '') { const t = $('#tarjeta'); t.className = 'tarjeta ' + cls; t.innerHTML = html; $('#velo').hidden = false; t.scrollTop = 0; }
function cerrar() { $('#velo').hidden = true; }
/* lo ganado aparece sobre la mesa y se va solo */
function golpe(titulo, texto, cls = '') {
  const e = $('#escena'); if (!e) return aviso(titulo + ' · ' + texto, 'gana');
  e.querySelectorAll('.golpe').forEach(n => n.remove());
  const d = document.createElement('div'); d.className = 'golpe ' + cls; d.innerHTML = `<b>${esc(titulo)}</b><span>${esc(texto)}</span>`;
  e.appendChild(d); setTimeout(() => d.remove(), ms(1300) + 350);
}
/* premio grande: pantalla completa, con la cuenta subiendo; se cierra sola o al tocar */
let fiesta = null;
function celebrar(x, neto) {
  Sonido.play('grande'); vibrar([30, 40, 60]);
  if (fiesta) fiesta.remove();
  const d = document.createElement('div'); fiesta = d;
  d.className = 'fiesta'; d.setAttribute('role', 'status');
  d.innerHTML = `<div class="rayos"></div><div class="fiesta-txt"><span class="fx">${fmtX(x)}</span><h3>${x >= 100 ? 'Premio de leyenda' : x >= 30 ? 'Premio enorme' : 'Premio grande'}</h3><b class="fn">+0</b></div>`;
  document.body.appendChild(d); confeti(x >= 30 ? 220 : 130, true);
  const n = d.querySelector('.fn'), t0 = performance.now(), dura = ms(1300);
  const t = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / dura); n.textContent = '+' + fmt(neto * (1 - Math.pow(1 - u, 3))); if (u >= 1) clearInterval(t); }, 33);
  const fin = () => { clearInterval(t); d.classList.add('sale'); setTimeout(() => d.remove(), 260); if (fiesta === d) fiesta = null; };
  d.onclick = fin; setTimeout(fin, auto ? 1300 : ms(2600) + 500);
}
function confeti(n = 120, monedas) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'confeti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  const g = cv.getContext('2d'), cols = ['#f2c14e', '#d6463f', '#4f8fd9', '#2fa565', '#f6f1e4', '#f15bb5'];
  const ps = Array.from({ length: n }, (_, i) => (monedas && i % 2 ? { m: 1, x: Math.random() * innerWidth, y: -30 - Math.random() * innerHeight * .7, vx: 0, vy: 3 + Math.random() * 4, r: Math.random() * 6, s: 9 + Math.random() * 9 }
    : { x: innerWidth / 2, y: innerHeight * .38, vx: (Math.random() - .5) * 15, vy: -Math.random() * 14 - 4, c: cols[i % 6], r: Math.random() * 6, s: 5 + Math.random() * 6 }));
  let f = 0;
  (function paso() {
    g.clearRect(0, 0, cv.width, cv.height);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy; p.vy += p.m ? .16 : .35; p.r += p.m ? .13 : .2; g.save(); g.translate(p.x, p.y);
      if (p.m) { const a = Math.abs(Math.cos(p.r)) * .9 + .1; g.scale(a, 1); g.fillStyle = '#a5690f'; g.beginPath(); g.arc(0, 1.5, p.s, 0, 7); g.fill(); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(-p.s * .2, -p.s * .2, p.s * .55, 0, 7); g.fill(); }
      else { g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      g.restore();
    }
    if (++f < 170) requestAnimationFrame(paso); else cv.remove();
  })();
}
function quiebra() {
  const puede = C.rescate !== hoy(), cosas = C.inv.reduce((a, x) => a + x.v, 0);
  tarjeta(`<div class="dibujo">${sim('ficha')}</div><h3>Te quedaste sin fichas</h3><p>Lo perdiste todo. Así es la casa: a la larga siempre gana.</p>
    ${cosas ? `<p>Todavía te queda lo que guardaste de las cajas.</p><button class="grande" id="vendeQuiebra">Venderlo por ${fmt(cosas)}</button>` : ''}
    ${puede ? `<p>${cosas ? 'O bien, ' : ''}Michi te presta <b>${RESCATE} fichas</b> (una vez al día).</p><button class="grande ${cosas ? 'claro' : ''}" onclick="rescatar()">Aceptar el préstamo de Michi</button>`
      : `<p>Michi ya te prestó hoy. ${diarioDisponible() ? 'Pero todavía puedes cobrar el regalo del día.' : 'Vuelve mañana.'}</p><button class="grande ${cosas ? 'claro' : ''}" onclick="cerrar();irA('lobby')">Entendido</button>`}`);
  const v = $('#vendeQuiebra'); if (v) v.onclick = () => { venderCosas(C.inv.slice()); cerrar(); if (juegoActual()) pintarMandos(); else pintar(); };
}
function rescatar() { if (C.rescate === hoy() || C.fichas >= 10) return cerrar(); C.rescate = hoy(); C.fichas += RESCATE; guardar(); cerrar(); aviso('Michi te prestó ' + RESCATE + ' fichas'); if (juegoActual()) pintarMandos(); else pintar(); }
function hojaQuien(alElegir) {
  tarjeta(`<div class="dibujo">${sim('persona')}</div><h3>¿Quién juega?</h3><p>Cada uno tiene sus fichas en su teléfono. Los premios de verdad los cumple la otra persona.</p>
    ${PERSONAS.map(p => `<button class="grande" data-quien="${p}">${p}</button>`).join('')}`);
  document.querySelectorAll('[data-quien]').forEach(b => b.onclick = () => {
    guardar();
    RinconNube.fijarQuien(b.dataset.quien);
    C = leer(); fichasAntes = C.fichas; cerrar(); vestir(); guardar(); pintarCabecera(); pintar(); sincronizar(false);
    if (alElegir) alElegir();
  });
}

/* ============================================================
   REGALO DEL DÍA (racha de hasta 7 días)
   ============================================================ */
const diarioDisponible = () => C.diario.fecha !== hoy();
const montoRacha = r => 250 + 50 * (Math.min(7, r) - 1);
function montoDiario() { const r = C.diario.fecha === hoy(Date.now() - 86400000) ? Math.min(7, C.diario.racha + 1) : 1; return { racha: r, m: montoRacha(r) }; }
function cobrarDiario() {
  if (!diarioDisponible()) return;
  const { racha, m } = montoDiario();
  C.diario = { fecha: hoy(), racha }; C.fichas += m; C.regalado += m;
  guardar(); Sonido.play('premio'); confeti(70);
  aviso(`Regalo del día: +${fmt(m)} fichas`, 'gana'); pintar();
}

/* ============================================================
   EL CLUB — jugar abre dorsos y paños. No da fichas: así no cambia
   la economía de los premios de verdad.
   ============================================================ */
const NIVELES_CLUB = ['Primera ficha', 'Mesa chica', 'Cliente de siempre', 'Buena mano', 'De la casa', 'Ojo de lince', 'Mesa grande', 'Sala privada', 'Alfombra roja', 'Leyenda'];
/* cuentan las jugadas, no lo apostado: subir de nivel nunca pide apostar más */
const METAS_CLUB = [0, 50, 150, 350, 650, 1100, 1800, 2800, 4200, 6000];
const puntosClub = () => C.jugadas, metaClub = n => METAS_CLUB[n - 1];
function nivelClub() { const p = puntosClub(); let n = 1; while (n < 10 && p >= metaClub(n + 1)) n++; return { n, nombre: NIVELES_CLUB[n - 1], p, desde: metaClub(n), hasta: n < 10 ? metaClub(n + 1) : null }; }
function subioDeNivel() {
  const n = nivelClub(), abre = Object.values(DORSOS).concat(Object.values(PAÑOS)).filter(x => x.nivel === n.n);
  Sonido.play('premio'); aviso(`Club nivel ${n.n}: ${n.nombre}${abre.length ? ' · nuevo: ' + abre.map(x => x.n.toLowerCase()).join(' y ') : ''}`, 'gana');
}
/* el paño y el dorso elegidos se aplican como variables de estilo */
function vestir() {
  const p = PAÑOS[C.paño] || PAÑOS.verde, d = DORSOS[C.dorso] || DORSOS.granate, r = document.documentElement.style;
  r.setProperty('--fieltro', p.a); r.setProperty('--fieltro2', p.b); r.setProperty('--dorso', d.css);
}

/* ============================================================
   LA APUESTA Y LOS MANDOS (abajo, siempre a la vista)
   ============================================================ */
let monto = Math.max(1, Math.floor(C.monto) || 50);
const valoresFicha = () => (C.fichas >= 40000 ? [100, 500, 1000, 5000, 10000] : C.fichas >= 8000 ? [50, 100, 500, 1000, 5000] : [10, 50, 100, 500, 1000]);
function selectorHTML() {
  const v = Math.max(1, Math.min(monto, C.fichas || 1));
  return `<div class="apuesta"><button class="paso" data-m="mitad" aria-label="La mitad">½</button><label class="campo"><small>Apuesta</small><input id="monto" type="number" inputmode="numeric" min="1" value="${v}"></label><button class="paso" data-m="doble" aria-label="El doble">×2</button><button class="paso" data-m="todo">Todo</button></div>
    <div class="hilera">${valoresFicha().map(x => `<button data-m="${x}" aria-label="Apostar ${x}" class="${x === v ? 'sel' : ''}" ${x > C.fichas ? 'disabled' : ''}>${fichaHTML(x)}</button>`).join('')}</div>`;
}
function conectarSelector() {
  const inp = $('#monto'); if (!inp) return;
  const fijar = v => { monto = Math.max(1, Math.min(C.fichas || 1, Math.floor(v) || 1)); C.monto = monto; inp.value = monto; document.querySelectorAll('.hilera [data-m]').forEach(b => b.classList.toggle('sel', +b.dataset.m === monto)); };
  inp.oninput = () => { monto = Math.floor(+inp.value) || 0; };
  inp.onblur = () => fijar(inp.value); inp.onfocus = () => inp.select();
  document.querySelectorAll('#mandos [data-m]').forEach(b => b.onclick = () => {
    const m = b.dataset.m, v = +inp.value || 0; Sonido.play('ficha');
    fijar(m === 'mitad' ? v / 2 : m === 'doble' ? v * 2 : m === 'todo' ? C.fichas : +m);
  });
}
function revisarMonto() {
  const inp = $('#monto'), m = Math.floor(+(inp ? inp.value : monto)) || 0; monto = m;
  if (m < 1) { aviso('Elige cuánto apostar'); return 0; }
  if (m > C.fichas) { if (C.fichas <= 0) quiebra(); else aviso('No te alcanzan las fichas'); return 0; }
  C.monto = m; return m;
}

const JUEGOS = [];                       // cada archivo de juegos se registra aquí
const juegoDe = id => JUEGOS.find(j => j.id === id);
let vista = 'lobby';
const juegoActual = () => (vista.startsWith('juego:') ? juegoDe(vista.slice(6)) : null);
const enJuego = id => vista === 'juego:' + id;
const estaOcupado = () => JUEGOS.some(j => j.ocupado && j.ocupado()) || !!auto;

/* ---------- modo turbo: las animaciones duran un cuarto ---------- */
const ms = x => (C.turbo ? Math.max(15, Math.round(x / 4)) : x);
/* ---------- las últimas jugadas, en píldoras ---------- */
const historialHTML = items => `<div class="historial" id="historial">${items.map(h => `<span class="pill ${h.bien ? 'bien' : 'mal'}">${h.txt}</span>`).join('')}</div>`;
function pintarHistorial(items) { const h = $('#historial'); if (h) h.outerHTML = historialHTML(items); }

/* Un juego se compone de:
     escena()    lo que ocupa la pantalla            montar()   se llama con la escena ya puesta
     opciones()  sus ajustes, arriba de la apuesta   ronda()    mandos de una ronda en curso (reemplazan la apuesta)
     boton()     el texto del botón grande           jugar()    lo que hace
     jugarRapido(m) → { apuesta, pago }              con eso funciona la apuesta automática
     info()      reglas y probabilidades             conectar() enlaza lo propio, cada vez que se pintan los mandos */
function mandosHTML(j) {
  const r = j.ronda ? j.ronda() : '';
  if (r) return r;
  const a = auto && auto.juego === j.id ? auto : null;
  return `${j.opciones ? j.opciones() : ''}${j.sinApuesta ? '' : selectorHTML()}
    <div class="accion">${j.jugarRapido ? `<button class="lado ${a ? 'on' : ''}" id="bAuto" ${a ? 'disabled' : ''}>${sim('auto')}<small>Auto</small></button>` : ''}
      ${a ? `<button class="jugar rojo" id="pararAuto" ${a.parar ? 'disabled' : ''}>${a.parar ? 'Parando…' : 'Parar'}<small>${a.hechas}${a.total ? ' de ' + a.total : ''} · ${a.neto >= 0 ? '+' : '−'}${fmt(Math.abs(a.neto))}</small></button>` : `<button class="jugar" id="jugar">${j.boton()}</button>`}
      <button class="lado ${C.turbo ? 'on' : ''}" id="bTurbo" aria-pressed="${!!C.turbo}">${sim('rayo')}<small>Turbo</small></button></div>`;
}
function pintarMandos() {
  const j = juegoActual(), m = $('#mandos'); if (!j || !m) return;
  if (m.contains(document.activeElement) && document.activeElement.id === 'monto') return;       // no borrar lo que se está escribiendo
  m.innerHTML = mandosHTML(j);
  /* con una ronda en curso los mandos son otros, pero ocupan lo mismo: así la mesa no salta */
  if ($('#jugar') || $('#pararAuto')) { m.style.minHeight = ''; altoMandos = m.offsetHeight; } else m.style.minHeight = altoMandos + 'px';
  conectarSelector(); if (j.conectar) j.conectar();
  const b = $('#jugar'); if (b) b.onclick = () => { Sonido.listo(); j.jugar(); };
  const t = $('#bTurbo'); if (t) t.onclick = () => { C.turbo = !C.turbo; guardar(); t.classList.toggle('on', C.turbo); t.setAttribute('aria-pressed', C.turbo); aviso(C.turbo ? 'Turbo: animaciones rápidas' : 'Turbo apagado'); };
  const au = $('#bAuto'); if (au) au.onclick = () => hojaAuto(j);
  const p = $('#pararAuto'); if (p) p.onclick = () => { if (auto) auto.parar = true; pintarMandos(); };
}
let altoMandos = 0;
const trabarBoton = si => { const b = $('#jugar'); if (b) b.disabled = !!si; };

/* ---------- apuesta automática (juegos con `jugarRapido`) ---------- */
let auto = null;
function hojaAuto(j) {
  const m = revisarMonto(); if (!m) return;
  tarjeta(`<h3>Apuesta automática</h3><p>${esc(j.n)} · ${fmt(m)} fichas por jugada</p>
    <div class="campos"><label>Jugadas<select id="autoN"><option>10</option><option selected>25</option><option>50</option><option>100</option><option value="0">Sin límite</option></select></label>
      <label>Si pierdo<select id="autoPerder"><option value="igual">Repito la apuesta</option><option value="doble">La doblo</option></select></label>
      <label>Parar si gano<input id="autoGano" type="number" inputmode="numeric" min="0" placeholder="nunca"></label>
      <label>Parar si pierdo<input id="autoPierdo" type="number" inputmode="numeric" min="0" placeholder="nunca"></label></div>
    <button class="grande" id="empezarAuto">Empezar</button><button class="grande claro" onclick="cerrar()">Ahora no</button>`);
  $('#empezarAuto').onclick = () => {
    auto = { juego: j.id, base: m, actual: m, total: +$('#autoN').value, hechas: 0, neto: 0, alPerder: $('#autoPerder').value, gano: +$('#autoGano').value || 0, pierdo: +$('#autoPierdo').value || 0, parar: false };
    cerrar(); correrAuto(j);
  };
}
async function correrAuto(j) {
  const a = auto;
  if (enJuego(j.id)) pintarMandos();
  while (auto === a && !a.parar && (!a.total || a.hechas < a.total)) {
    if (a.actual > C.fichas) { aviso(a.actual > a.base ? 'No alcanza para doblar: la automática se detiene' : 'Sin fichas para seguir'); break; }
    const r = await j.jugarRapido(a.actual);
    if (!r) break;
    a.hechas++; a.neto += r.pago - r.apuesta;
    a.actual = r.pago >= r.apuesta || a.alPerder === 'igual' ? a.base : a.actual * 2;
    if (a.gano && a.neto >= a.gano) { aviso('Llegaste a tu meta de ganancia', 'gana'); break; }
    if (a.pierdo && -a.neto >= a.pierdo) { aviso('Llegaste a tu límite de pérdida'); break; }
    if (enJuego(j.id)) pintarMandos();
    await new Promise(res => setTimeout(res, ms(600)));
  }
  if (auto === a) auto = null;
  if (enJuego(j.id)) pintarMandos();
}

/* ---------- reglas, probabilidades y mi historia con el juego ---------- */
function hojaInfo(j) {
  const p = C.porJuego[j.id];
  tarjeta(`<h3>${esc(j.n)}</h3>${j.info()}${j.rtp ? `<p class="devuelve">De cada 100 fichas apostadas, en promedio vuelven <b>${(Math.round(j.rtp(factor()) * 1000) / 10).toLocaleString('es-CL')}</b>.</p>` : ''}
    ${p ? `<div class="mio"><div><small>Jugadas</small><b>${fmt(p.j)}</b></div><div><small>Mejor</small><b>${p.x > 0 ? fmtX(p.x) : '—'}</b></div><div><small>Saldo</small><b>${p.neto >= 0 ? '+' : '−'}${fmt(Math.abs(p.neto))}</b></div></div>` : ''}
    <button class="grande" onclick="cerrar()">Entendido</button>`, 'izq');
}

/* ============================================================
   VESTÍBULO, NAVEGACIÓN Y CUENTAS
   ============================================================ */
const GRUPOS = [['Lo más jugado', ['cascada', 'cohete', 'minas', 'plinko', 'ruleta', 'veintiuno', 'limbo', 'hilo', 'traga']], ['Mesas', ['ruleta', 'veintiuno', 'baccarat', 'poker']], ['Máquinas', ['cascada', 'traga', 'keno', 'rueda', 'dados']], ['Al límite', ['cohete', 'minas', 'torres', 'doble', 'hilo', 'limbo']], ['Cajas y raspes', ['cajas', 'raspe']]];
let filtro = 0;
const pctDev = s => (Math.round(s * 1000) / 10).toLocaleString('es-CL') + '%';
const tapaHTML = id => { const j = juegoDe(id); return j ? `<button class="tapa" data-j="${id}">${portada(id)}<b>${j.n}</b></button>` : ''; };
/* la meta: el premio elegido o el más barato que todavía no alcanza */
function metaPremio() {
  const act = CFG.premios.filter(p => p.activo).sort((a, b) => a.precio - b.precio);
  return act.find(p => p.id === C.meta) || act.find(p => p.precio > C.fichas) || act[act.length - 1] || null;
}
function vistaLobby() {
  const s = factor(), q = quien(), ev = eventoPara(q || 'Catalina'), debo = valesQueDebo(), meta = metaPremio(), otra = otraDe(q);
  let h = '';
  if (diarioDisponible()) {
    const d = montoDiario();
    h += `<section class="regalo"><div class="regalo-tit">${sim('regalo')}<div><b>Regalo del día</b><small>${d.racha > 1 ? `Vas en ${d.racha} días seguidos` : 'Vuelve cada día y sube solo'}</small></div><button class="grande" id="bDiario">Cobrar ${fmt(d.m)}</button></div>
      <ol class="racha">${[1, 2, 3, 4, 5, 6, 7].map(r => `<li class="${r < d.racha ? 'ya' : r === d.racha ? 'hoy' : ''}">${montoRacha(r)}</li>`).join('')}</ol></section>`;
  }
  if (ev) h += `<div class="cinta verde">${sim('trebol')}<div><b>¡Hora feliz!</b><small>La casa devuelve ${pctDev(ev.valor)} hasta las ${new Date(ev.hasta).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`;
  if (debo.length) h += `<button class="cinta rosa" data-ir="premios">${sim('vale')}<div><b>Tienes ${debo.length} ${debo.length === 1 ? 'vale' : 'vales'} por cumplir</b><small>${esc(debo.map(v => v.n).slice(0, 3).join(', '))}</small></div></button>`;
  if (meta) {
    const falta = meta.precio - C.fichas, pc = Math.max(2, Math.min(100, C.fichas / meta.precio * 100));
    h += `<button class="meta" data-ir="premios"><span class="emo">${esc(meta.e)}</span><div><b>${falta > 0 ? `Te faltan ${fmt(falta)} para ${esc(meta.n.toLowerCase())}` : `Ya te alcanza para ${esc(meta.n.toLowerCase())}`}</b><span class="barra"><i style="width:${pc.toFixed(1)}%"></i></span></div></button>`;
  }
  const ult = C.ultimos.filter(id => id !== 'antojos' && juegoDe(id)).slice(0, 3);
  if (ult.length) h += `<h2>Seguir jugando</h2><div class="tapas">${ult.map(tapaHTML).join('')}</div>`;
  h += `<div class="filtros" role="tablist">${GRUPOS.map(([n], i) => `<button role="tab" aria-selected="${i === filtro}" data-filtro="${i}">${n}</button>`).join('')}</div>
    <div class="tapas" id="tapas">${GRUPOS[filtro][1].map(tapaHTML).join('')}</div>`;
  const mia = C.semana && C.semana.id === semanaActual() ? C.semana : null, suya0 = otra && Nube.remoto ? objeto(Nube.remoto.marcador[otra]).semana : null, suya = suya0 && suya0.id === semanaActual() ? suya0 : null;
  if (mia && mia.x > 0 || suya && suya.x > 0) {
    const fila = (n, w) => `<div class="${w && w.x > 0 && w.x >= Math.max(mia ? mia.x : 0, suya ? suya.x : 0) ? 'gana' : ''}"><b>${esc(n)}</b><span>${w && w.x > 0 ? fmtX(w.x) : '—'}</span><small>${w && w.x > 0 ? esc(w.j) : 'sin premios aún'}</small></div>`;
    h += `<h2>El mejor golpe de la semana</h2><div class="carrera">${fila(q || 'Tú', mia)}${otra ? fila(otra, suya) : ''}</div>`;
  }
  if (C.grandes.length) h += `<h2>Tus premios grandes</h2><div class="grandes">${C.grandes.map(g => `<div><b>+${fmt(g.neto)}</b><small>${esc(g.n)}${g.x ? ' · ' + fmtX(g.x) : ''}</small></div>`).join('')}</div>`;
  h += `<p class="nota">Lo máximo que se gana en una jugada: ${fmt(CFG.tope)} fichas. No son plata de verdad: los premios los regala ${esc(otra || 'tu pareja')}.</p>`;
  return h;
}
function vistaCuentas() {
  const neto = C.ganado - C.apostado, s = factor(), q = quien(), n = nivelClub();
  const por = Object.entries(C.porJuego).filter(([id]) => juegoDe(id)).sort((a, b) => b[1].j - a[1].j);
  const muestra = (x, id, tipo) => { const cerrado = n.n < x.nivel, on = C[tipo] === id; return `<button class="muestra ${on ? 'on' : ''}" data-viste="${tipo}|${id}" ${cerrado ? 'disabled' : ''} style="--m:${tipo === 'dorso' ? x.css : `radial-gradient(circle at 50% 20%,${x.a},${x.b})`}" aria-label="${x.n}${cerrado ? ', se abre en el nivel ' + x.nivel : ''}"><i>${cerrado ? sim('candado') : ''}</i><small>${cerrado ? 'Nivel ' + x.nivel : x.n}</small></button>`; };
  return `<h2 class="primero">Club nivel ${n.n} · ${n.nombre}</h2><div class="barra ancha"><i style="width:${n.hasta ? ((n.p - n.desde) / (n.hasta - n.desde) * 100).toFixed(0) : 100}%"></i></div>
    <p class="sub">${n.hasta ? `Te faltan ${fmt(n.hasta - n.p)} jugadas para «${NIVELES_CLUB[n.n]}». Da lo mismo cuánto apuestes.` : 'Llegaste a lo más alto del club.'}</p>
    <h3 class="chico">Dorso de las cartas</h3><div class="muestras">${Object.entries(DORSOS).map(([id, x]) => muestra(x, id, 'dorso')).join('')}</div>
    <h3 class="chico">Paño de las mesas</h3><div class="muestras">${Object.entries(PAÑOS).map(([id, x]) => muestra(x, id, 'paño')).join('')}</div>
    <h2>Tus cuentas</h2>
    <dl class="cuentas"><div><dt>Fichas</dt><dd>${fmt(C.fichas)}</dd></div><div><dt>Lo más que tuviste</dt><dd>${fmt(C.mayor)}</dd></div><div><dt>Jugadas</dt><dd>${fmt(C.jugadas)}</dd></div><div><dt>Mejor premio</dt><dd>${C.mejor > 0 ? '+' + fmt(C.mejor) : '—'}</dd></div>
      <div><dt>Apostado</dt><dd>${fmt(C.apostado)}</dd></div><div><dt>Ganancia jugando</dt><dd class="${neto >= 0 ? 'bien' : 'mal'}">${neto >= 0 ? '+' : '−'}${fmt(Math.abs(neto))}</dd></div><div><dt>Regalado</dt><dd>${fmt(C.regalado)}</dd></div><div><dt>Gastado en premios</dt><dd>${fmt(C.canjeado)}</dd></div>
      <div><dt>Veces en cero</dt><dd>${C.quiebras}</dd></div></dl>
    ${por.length ? `<h2>Juego por juego</h2><table class="tabla"><tr><th>Juego</th><th>Jugadas</th><th>Mejor</th><th>Saldo</th></tr>${por.map(([id, p]) => `<tr><td>${juegoDe(id).n}</td><td>${fmt(p.j)}</td><td>${p.x > 0 ? fmtX(p.x) : '—'}</td><td class="${p.neto >= 0 ? 'bien' : 'mal'}">${p.neto >= 0 ? '+' : '−'}${fmt(Math.abs(p.neto))}</td></tr>`).join('')}</table>` : ''}
    <h2>Cuánto devuelve cada juego hoy</h2><p class="sub">De cada 100 fichas apostadas, en promedio vuelven:</p>
    <table class="tabla dos">${DEVOLUCIONES(s).map(([nom, r]) => `<tr><td>${nom}</td><td class="${r >= 1 ? 'bien' : ''}">${(Math.round(r * 1000) / 10).toLocaleString('es-CL')}</td></tr>`).join('')}<tr><td>Veintiuno (jugando bien)</td><td>~99</td></tr><tr><td>Video póker (jugando perfecto)</td><td>~97,3</td></tr></table>
    <p class="sub">${s > 1.0001 ? 'Hoy la casa está generosa.' : s < 0.9999 ? 'Hoy la casa está más dura que de costumbre.' : 'Debajo de 100 la casa gana a la larga: se puede perder todo.'}</p>
    <details class="porque"><summary>¿Por qué los premios cuestan tanto?</summary><p>${s > 1.0001 ? 'Hoy la casa está generosa: jugando, las fichas crecen en promedio.' : 'Como la casa gana a la larga, en promedio nadie saca en premios más fichas que las que recibe gratis (el regalo del día, de hasta ' + fmt(REGALO_TOPE) + ', el préstamo de Michi y los regalos). Apostar todo de una vez cambia cuándo llega un premio, no cuántos llegan.'} Por eso las fichas no se reinician, y lo máximo que se gana en una jugada es ${fmt(CFG.tope)}.</p></details>
    <div class="pie"><button id="cSonido">${sim(Sonido.mudo() ? 'mudo' : 'sonido')}${Sonido.mudo() ? 'Sonido apagado' : 'Sonido encendido'}</button><button id="cQuien">${sim('persona')}${esc(q || 'Quién juega')}</button></div>
    <p class="nota">Fichas de juego: no son plata de verdad ni se pueden cambiar por plata.</p>`;
}
function conectarCuentas() {
  $('#cSonido').onclick = () => { Sonido.alternar(); pintar(); };
  $('#cQuien').onclick = () => hojaQuien();
  document.querySelectorAll('[data-viste]').forEach(b => b.onclick = () => { const [t, id] = b.dataset.viste.split('|'); C[t] = id; vestir(); guardar(); Sonido.play('voltea'); document.querySelectorAll(`[data-viste^="${t}|"]`).forEach(x => x.classList.toggle('on', x === b)); });
}
/* se puede salir de una ronda donde todavía no se abrió nada: la apuesta vuelve entera */
function puedeSalir() {
  const j = juegoActual();
  if (j && j.soltar && !auto && j.soltar()) aviso('Te devolvimos la apuesta');
  if (!estaOcupado()) return true;
  aviso(auto ? 'Detén primero la apuesta automática' : j && j.ronda && j.ronda() ? 'Termina la ronda antes de salir' : 'Espera que termine la jugada');
  return false;
}
function irA(v) {
  if (v === vista || !puedeSalir()) return;
  vista = v; pintar(); scrollTo(0, 0);
}
function pintar() {
  const m = $('#mesa'), j = juegoActual();
  document.body.classList.toggle('jugando', !!j);
  document.body.style.setProperty('--c', j && j.col || '#1f4a37');
  if (j) {
    m.innerHTML = `<section class="escena e-${j.id}" id="escena" aria-label="${esc(j.n)}">${j.escena()}</section><section class="mandos" id="mandos"></section>`;
    pintarMandos(); if (j.montar) j.montar($('#escena'));
  } else if (vista === 'lobby') {
    m.innerHTML = vistaLobby();
    m.querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => {
      filtro = +b.dataset.filtro; Sonido.play('tap');
      m.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-selected', x === b));
      $('#tapas').innerHTML = GRUPOS[filtro][1].map(tapaHTML).join(''); conectarTapas();
    });
  } else if (vista === 'cuentas') { m.innerHTML = vistaCuentas(); conectarCuentas(); }
  else if (vista === 'premios') { m.innerHTML = vistaPremios(); conectarPremios(); }
  else if (vista === 'secreto') { m.innerHTML = vistaSecreto(); conectarSecreto(); }
  conectarTapas();
  m.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { Sonido.listo(); irA(b.dataset.ir); });
  const d = $('#bDiario'); if (d) d.onclick = () => { Sonido.listo(); cobrarDiario(); };
  $('#tabs').innerHTML = [['lobby', 'casa', 'Casino'], ['premios', 'vale', 'Premios'], ['cuentas', 'cuentas', 'Cuentas']].map(([id, e, n]) => `<button ${vista === id ? 'aria-current="page"' : ''} data-tab="${id}">${sim(e)}${n}</button>`).join('');
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { Sonido.listo(); Sonido.play('tap'); irA(b.dataset.tab); });
  pintarCabecera();
}
function conectarTapas() { document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { Sonido.listo(); Sonido.play('tap'); irA('juego:' + b.dataset.j); }); }
function pintarCabecera() {
  const j = juegoActual(), q = quien();
  $('#titulo b').textContent = j ? j.n : 'Casino del Rincón';
  $('#txtQuien').textContent = j ? '' : (q ? q + ' · ' : '') + (eventoPara(q || 'Catalina') ? 'hora feliz' : 'nivel ' + nivelClub().n);
  $('#btnVolver').setAttribute('aria-label', vista === 'lobby' ? 'Volver a Nuestro Rincón' : 'Volver al casino');
  const b = $('#btnInfo'); b.hidden = !(j && j.info); b.onclick = () => hojaInfo(j);
}
function volver() {
  const j = juegoActual();
  if (vista === 'lobby') { guardar(); location.href = '/#juegos'; return; }
  if (!puedeSalir()) return;
  vista = j && j.grupo === 'premios' ? 'premios' : 'lobby'; pintar(); scrollTo(0, 0);
}
function arrancar() {
  $('#btnVolver').onclick = volver;
  $('#velo').onclick = e => { if (e.target.id === 'velo' && !$('#tarjeta').querySelector('[data-quien]')) cerrar(); };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#velo').hidden) { if (!$('#tarjeta').querySelector('[data-quien]')) cerrar(); } else volver(); return; }
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName) && $('#velo').hidden) { const b = $('#jugar') || document.querySelector('#mandos .jugar'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  });
  addEventListener('pagehide', () => { JUEGOS.forEach(j => j.alSalir && j.alSalir()); guardar(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(false); else guardar(); });
  setInterval(() => { if (!document.hidden) sincronizar(false); }, 3 * 60000);
  vestir(); $('#nFichas').textContent = fmt(C.fichas);
  /* un enlace puede abrir un juego directo: …/casino/#minas */
  const pide = location.hash.slice(1); if (juegoDe(pide)) vista = 'juego:' + pide;
  pintar();
  if (!quien()) hojaQuien(); else if (C.fichas <= 0) quiebra();
  sincronizar(false);
}
