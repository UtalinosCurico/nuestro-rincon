/* ============================================================
   CONSOLA DE JUEGOS
   Lo que comparten la portada y la Clínica: cómo se dibuja Michi, los sonidos,
   las monedas y la pantalla completa donde corre la Clínica. Los demás juegos
   viven en su propia página.
   La progresión de la Clínica está en `datos.juegos`, que se sincroniza con el
   resto de la portada.
   ============================================================ */
/* Escenarios: gradiente + decoración SVG (se vuelve fondo CSS, sin tocar el DOM). */
const JX_ESCENAS = {
  'fondo:pradera':   { grad:'linear-gradient(180deg,#dff0d8,#bcd9a3)',
    deco:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><circle cx="82" cy="16" r="11" fill="#fff4c2" opacity=".8"/><g fill="#fff" opacity=".85"><ellipse cx="24" cy="22" rx="11" ry="5"/><ellipse cx="32" cy="20" rx="8" ry="4"/><ellipse cx="62" cy="30" rx="9" ry="4"/></g><path d="M0 78 q25 -12 50 0 t50 0 v22 H0z" fill="#a6cd86" opacity=".7"/><path d="M0 88 q30 -8 50 0 t50 0 v12 H0z" fill="#8fbd6e" opacity=".8"/><g fill="#f4b8d0"><circle cx="14" cy="90" r="2"/><circle cx="86" cy="92" r="2"/></g><g fill="#fff2a8"><circle cx="14" cy="90" r="1"/><circle cx="86" cy="92" r="1"/></g></svg>` },
  'fondo:atardecer': { grad:'linear-gradient(180deg,#ffd9a0,#f3a9a0)',
    deco:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><circle cx="50" cy="46" r="20" fill="#ffefc0" opacity=".75"/><circle cx="50" cy="46" r="13" fill="#fff" opacity=".5"/><path d="M0 64 H100" stroke="#e7897f" stroke-width="1" opacity=".5"/><g stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"><path d="M16 24 q4 -4 8 0 q4 -4 8 0"/><path d="M70 18 q3 -3 6 0 q3 -3 6 0"/></g><g fill="#f3a9a0" opacity=".5"><path d="M0 70 q25 -6 50 0 t50 0 v30 H0z"/></g></svg>` },
  'fondo:noche':     { grad:'linear-gradient(180deg,#2b2f4a,#4a4f72)',
    deco:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><path d="M80 12a11 11 0 1 0 6 20 13 13 0 1 1-6-20z" fill="#f3eecf" opacity=".9"/><g fill="#fff"><circle cx="18" cy="16" r="1"/><circle cx="34" cy="26" r=".8"/><circle cx="50" cy="14" r="1.1"/><circle cx="64" cy="30" r=".7"/><circle cx="12" cy="40" r=".8"/><circle cx="26" cy="52" r="1"/><circle cx="46" cy="44" r=".7"/><circle cx="90" cy="48" r=".9"/><circle cx="72" cy="56" r=".8"/></g><path d="M0 80 q25 -8 50 0 t50 0 v20 H0z" fill="#1f233a" opacity=".7"/></svg>` },
};
const JX_NIVEL_XP = 120;

function jxDefaultJuegos(){
  return {
    monedas: 0,
    mascota: { nombre:'Michi', xp:0, equipado:{ ropa:null, sombrero:null, accesorio:null, fondo:'fondo:pradera' } },
    comprados: ['fondo:pradera'],
    clinica: null,   // se completa al cargar la clínica
    diario: { ultimo:null, racha:0 },
  };
}
/* Juegos que ya no existen (se quitaron en nov-2026). Sus puntajes no tienen
   dónde mostrarse, así que se podan del estado para que no viajen a Neon. */
const JX_JUEGOS_RETIRADOS = ['sudoku','zip','dosmil','snake','jardin','memo','triqui','detective'];
function asegurarJuegos(){
  if(!datos.juegos || typeof datos.juegos !== 'object') datos.juegos = {};
  const j = datos.juegos;
  if(typeof j.monedas !== 'number') j.monedas = 0;
  if(!j.mascota || typeof j.mascota !== 'object') j.mascota = {};
  const m = j.mascota;
  if(typeof m.nombre !== 'string' || !m.nombre) m.nombre = 'Michi';
  if(typeof m.xp !== 'number') m.xp = 0;
  if(!m.equipado || typeof m.equipado !== 'object') m.equipado = {};
  if(!('ropa' in m.equipado)) m.equipado.ropa = null;
  if(!('sombrero' in m.equipado)) m.equipado.sombrero = null;
  if(!('accesorio' in m.equipado)) m.equipado.accesorio = null;
  if(!m.equipado.fondo) m.equipado.fondo = 'fondo:pradera';
  if(!Array.isArray(j.comprados)) j.comprados = [];
  if(!j.comprados.includes('fondo:pradera')) j.comprados.push('fondo:pradera');
  for(const viejo of JX_JUEGOS_RETIRADOS) if(viejo in j) delete j[viejo];
  if(!j.diario || typeof j.diario !== 'object') j.diario = { ultimo:null, racha:0 };
  // La clínica se carga aparte (juegos/clinica/clinica.js): su normalización vive allá.
  if(j.clinica && typeof j.clinica !== 'object') j.clinica = null;
  if(typeof clAsegurar === 'function') clAsegurar(j);
}

function jxNivel(){ asegurarJuegos(); return Math.floor(datos.juegos.mascota.xp / JX_NIVEL_XP) + 1; }

/* A Michi lo dibuja juegos/michi/michi.js, el mismo archivo que usa su casita. */
function jxVestido(){   // solo lee: dibujar a Michi en la portada nunca debe cambiar `datos`
  const r = michiVestido();
  return r || ((datos.juegos || {}).mascota || {}).equipado || {};
}
function jxPetHTML(){
  const v = jxVestido(), dormido = !!v.durmiendo;
  return michiSVG({ pelaje: v.pelaje, ropa: v.ropa, sombrero: v.sombrero, accesorio: v.accesorio, enfermo: !!v.enfermo,
    ojos: dormido ? 'cerrados' : v.enfermo ? 'cansados' : v.animo < 30 ? 'tristes' : 'normal', boca: v.enfermo || v.animo < 30 ? 'triste' : dormido ? 'sonrisa' : 'lengua' });
}
function jxFondoCss(fondoId){
  const e = JX_ESCENAS[fondoId] || JX_ESCENAS['fondo:pradera'];
  const uri = 'data:image/svg+xml,' + encodeURIComponent(e.deco);
  return "url('" + uri + "') center/cover no-repeat, " + e.grad;
}

/* ===== Sonido suave (WebAudio) + vibración ===== */
let jxAudio = null;
function jxMute(){ try{ return localStorage.getItem('jxMute') === '1'; }catch(e){ return false; } }
function jxSonido(tipo){
  if(jxMute()) return;
  try{
    jxAudio = jxAudio || new (window.AudioContext || window.webkitAudioContext)();
    if(jxAudio.state === 'suspended') jxAudio.resume();
    const t = jxAudio.currentTime;
    const notas = { tap:[440], bien:[660,880], gana:[523,659,784,1047], compra:[392,587], mal:[180,140] }[tipo] || [440];
    notas.forEach((f, i) => {
      const o = jxAudio.createOscillator(), g = jxAudio.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const ini = t + i * 0.09;
      g.gain.setValueAtTime(0, ini);
      g.gain.linearRampToValueAtTime(0.06, ini + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ini + 0.22);
      o.connect(g); g.connect(jxAudio.destination);
      o.start(ini); o.stop(ini + 0.24);
    });
  }catch(e){}
}
/* Solo después del primer toque: antes, Chrome bloquea la vibración y llena la consola de errores. iPhone no vibra desde la web. */
function jxVibrar(ms){
  try{
    if(!navigator.vibrate) return;
    if(navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate(ms);
  }catch(e){}
}

/* ===== Monedas que vuelan ===== */
function jxVolarMonedas(desdeEl, cantidad){
  const destino = document.getElementById('jxCoins');
  if(!destino || !desdeEl) return;
  const a = desdeEl.getBoundingClientRect();
  const b = destino.getBoundingClientRect();
  const n = Math.min(12, Math.max(5, Math.round(cantidad/3)));
  for(let i = 0; i < n; i++){
    const c = document.createElement('div');
    c.className = 'jx-monedita'; c.textContent = '🪙';
    c.style.left = (a.left + a.width/2 - 10) + 'px';
    c.style.top = (a.top + a.height/2 - 10) + 'px';
    document.body.appendChild(c);
    const dx = b.left + b.width/2 - (a.left + a.width/2);
    const dy = b.top + b.height/2 - (a.top + a.height/2);
    requestAnimationFrame(() => {
      c.style.transitionDelay = (i*0.04) + 's';
      c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.5)';
      c.style.opacity = '0';
    });
    setTimeout(() => c.remove(), 1000 + i*40);
  }
  setTimeout(() => { destino.classList.remove('bump'); void destino.offsetWidth; destino.classList.add('bump'); }, 380);
}
/* ===== Michi vive en su casita (juego aparte, en /juegos/michi/) =====
   Cada persona tiene su propio Michi en el localStorage de su aparato. El
   hub lee el resumen que deja el juego (`michiResumen__<persona>`) y las
   monedas que ganan los otros juegos le llegan por `rinconMichiPendiente`,
   que cobra la casita al abrirse. */
function michiResumenLocal(){
  try{
    const q = localStorage.getItem('rinconQuien') || 'invitado';
    return JSON.parse(localStorage.getItem('michiResumen__' + q) || 'null');
  }catch(e){ return null; }
}
/* En un teléfono nuevo todavía no hay casita: se dibuja con lo que hay en la nube. */
function michiVestido(){
  const r = michiResumenLocal(); if(r) return r;
  try{ return marcaDe('michi', quienSoy()); }catch(e){ return null; }
}
function michiPendiente(){
  try{ return JSON.parse(localStorage.getItem('rinconMichiPendiente') || 'null') || { monedas:0, xp:0 }; }
  catch(e){ return { monedas:0, xp:0 }; }
}
function michiRegalar(monedas, xp, de){
  if(!(monedas > 0 || xp > 0)) return;
  try{
    const p = michiPendiente();
    p.monedas = (p.monedas || 0) + (monedas || 0);
    p.xp = (p.xp || 0) + (xp || 0);
    p.de = (p.de && p.de !== de) ? 'Los juegos' : de;
    localStorage.setItem('rinconMichiPendiente', JSON.stringify(p));
  }catch(e){}
}
function jxMonedasMichi(){
  const r = michiResumenLocal();
  if(!r){ asegurarJuegos(); return datos.juegos.monedas; }
  return (r.monedas || 0) + Math.round(michiPendiente().monedas || 0);
}
function jxActualizarCoins(){
  const n = jxMonedasMichi();
  const a = document.getElementById('jxCoinsN'); if(a) a.textContent = n;
}
function jxRecompensar(monedas, xp, opc){
  opc = opc || {};
  asegurarJuegos();
  const nivelAntes = jxNivel();
  datos.juegos.monedas += monedas;
  datos.juegos.mascota.xp += xp;
  // lo que se gana aquí (la Clínica) le llega a Michi en su casita
  michiRegalar(monedas, Math.round(xp / 5), opc.de || 'La Clínica');
  jxActualizarCoins();
  if(opc.desde) jxVolarMonedas(opc.desde, monedas);
  guardar();
  return { subioNivel: jxNivel() > nivelAntes, nivel: jxNivel() };
}

/* ===== La pantalla completa =====
   La abre y la cierra la ruta (#juegos/clinica), así el botón atrás del
   teléfono también sirve para salir. */
let jxPantalla = 'hub';
function jxAbrirApp(){
  asegurarJuegos();
  const app = document.getElementById('jxApp');
  app.classList.add('abierta'); app.setAttribute('aria-hidden', 'false');
  document.body.classList.add('quieto');
  jxPantalla = 'clinica';
  jxActualizarCoins();
  document.getElementById('jxScreenClinica').scrollTop = 0;
  jxMostrarClinica();
}
function jxCerrarApp(){
  const app = document.getElementById('jxApp');
  if(!app.classList.contains('abierta')) return;
  app.classList.remove('abierta'); app.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('quieto');
  jxPantalla = 'hub';
  const cel = document.getElementById('jxCelebra'); cel.classList.remove('on'); cel.setAttribute('aria-hidden', 'true');
  if(typeof clLoop !== 'undefined' && clLoop){ cancelAnimationFrame(clLoop); clLoop = null; clAsentar(); clGuardar(true); }
  if(typeof c3Destruir === 'function') c3Destruir();
}
function jxAtras(){ if(rutaAnterior === '#juegos') history.back(); else location.hash = '#juegos'; }

/* El mismo día para los dos: el de Chile. */
function jxHoyClave(){ return fechaHoyClave(); }

async function jxReiniciarProgreso(){
  const ok = await confirmar('¿Reiniciar la Clínica?', {
    detalle: 'La Clínica vuelve a empezar de cero para los dos. Michi, los otros juegos y el resto de la página no se tocan.',
    textoOk: 'Reiniciar', peligro: true,
  });
  if(!ok) return;
  datos.juegos = jxDefaultJuegos();
  asegurarJuegos();
  guardar(); pintarJuegos();
  avisar('La Clínica empezó de cero');
}

/* ===== Celebración ===== */
function jxCelebrar(opc){
  jxSonido('gana'); jxVibrar([20,40,20]); jxConfeti(150);
  const cel = document.getElementById('jxCelebra');
  cel.innerHTML =
    '<div class="jx-celebra-caja">' +
      '<div class="jx-celebra-gato">' + jxPetHTML() + '</div>' +
      (opc.subioNivel ? '<div class="jx-nivelup">¡Subió a nivel ' + opc.nivel + '! 🎉</div>' : '') +
      '<h3>' + (opc.titulo || '¡Resuelto!') + '</h3><p>' + (opc.sub || '¡Bien jugado!') + '</p>' +
      ((opc.monedas || opc.xp) ? '<div class="jx-premios"><div class="jx-premio">+' + (opc.monedas || 0) + ' 🪙</div><div class="jx-premio">+' + (opc.xp || 0) + ' XP</div></div>' : '<div style="height:12px"></div>') +
      '<button class="jx-btn rosa" id="jxCelNext">' + (opc.textoNext || 'Seguir jugando') + '</button>' +
    '</div>';
  cel.classList.add('on'); cel.setAttribute('aria-hidden', 'false');
  document.getElementById('jxCelNext').onclick = () => { cel.classList.remove('on'); cel.setAttribute('aria-hidden', 'true'); if(opc.onNext) opc.onNext(); };
}

window.addEventListener('resize', () => { if(jxPantalla === 'clinica' && typeof c3Ajustar === 'function') c3Ajustar(); });

/* ===== Carga de la clínica =====
   La clínica (contenido clínico, motor, pauta, 3D) pesa más que todo el resto
   de la página junto. Se baja recién cuando se abre el Rincón de juegos, así
   la portada abre rápido en el teléfono. */
let clCargando = null;
function jxCargarClinica(){
  if(typeof clMostrar === 'function') return Promise.resolve();
  if(clCargando) return clCargando;
  clCargando = new Promise((ok, mal) => {
    if(!document.getElementById('clCss')){
      const css = document.createElement('link');
      css.id = 'clCss'; css.rel = 'stylesheet'; css.href = '/juegos/clinica/clinica.css' + VERSION_WEB;
      document.head.appendChild(css);
    }
    const sc = document.createElement('script');
    sc.src = '/juegos/clinica/clinica.js' + VERSION_WEB;
    sc.onload = () => { asegurarJuegos(); ok(); };
    sc.onerror = () => { clCargando = null; sc.remove(); mal(new Error('No se pudo cargar la clínica')); };
    document.body.appendChild(sc);
  });
  return clCargando;
}
function jxMostrarClinica(){
  const el = document.getElementById('jxScreenClinica');
  if(typeof clMostrar === 'function') return clMostrar();
  el.innerHTML = '<div class="jx-cargando" role="status">Abriendo la clínica…</div>';
  jxCargarClinica().then(() => { if(jxPantalla === 'clinica') clMostrar(); })
    .catch(() => {
      el.innerHTML = '<div class="jx-cargando">No se pudo abrir la clínica. Revisa la conexión.' +
        '<button class="jx-btn" id="clReintentar" style="margin-top:14px">Reintentar</button></div>';
      document.getElementById('clReintentar').onclick = jxMostrarClinica;
    });
}
