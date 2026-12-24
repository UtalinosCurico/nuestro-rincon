/* ============================================================
   INICIO — las rutas, la bienvenida y el arranque
   ============================================================ */

/* ---------- rutas: #hoy, #recuerdos, #recuerdos/fotos, #planes… ---------- */
const CUARTOS = {
  hoy: { titulo: 'Hoy', pintar: () => pintarHoy() },
  recuerdos: { titulo: 'Recuerdos', pintar: () => ruta.dentro ? pintarCajon(ruta.dentro) : pintarRecuerdos() },
  planes: { titulo: 'Planes', pintar: () => pintarPlanes() },
  juegos: { titulo: 'Juegos', pintar: () => { pintarJuegos(); cargarMarcas(); } },
  mas: { titulo: 'Más', pintar: () => pintarMas() },
};
const ruta = { cuarto: 'hoy', dentro: null };
let rutaAnterior = '';
const alturas = {};
/* ¿Se está viendo esto? Lo que no se ve no se pinta: se pinta al entrar. */
function aLaVista(r){ const [c, d] = r.split('/'); return ruta.cuarto === c && (ruta.dentro || '') === (d || '') || (c === 'juegos' && !d && ruta.cuarto === 'juegos'); }
const repintarCuarto = () => CUARTOS[ruta.cuarto].pintar();
function irA(hash){
  const [c0, d0] = String(hash || '').replace(/^#/, '').split('/');
  if(c0 === 'llave') return pedirLlave(true);
  const c = CUARTOS[c0] ? c0 : 'hoy', dentro = c === 'recuerdos' && CAJONES[d0] ? d0 : c === 'juegos' && d0 === 'clinica' ? d0 : null, foco = c === 'hoy' ? d0 : null;
  const previa = ruta.cuarto + (ruta.dentro ? '/' + ruta.dentro : ''), nueva = c + (dentro ? '/' + dentro : ''), cambia = previa !== nueva;
  if(cambia){ alturas[previa] = window.scrollY; rutaAnterior = '#' + previa; }
  ruta.cuarto = c; ruta.dentro = dentro;
  if(jxPantalla === 'clinica' && dentro !== 'clinica') jxCerrarApp();
  const caja = c === 'recuerdos' && dentro ? 'cuarto-cajon' : 'cuarto-' + c;
  document.querySelectorAll('[data-pagina]').forEach(s => { s.hidden = s.dataset.pagina !== caja; });
  document.querySelectorAll('.dock a').forEach(a => { a.dataset.cuarto === c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.title = (dentro && CAJONES[dentro] ? CAJONES[dentro].titulo : CUARTOS[c].titulo) + ' · Catalina y Diego';
  if(cambia && dentro && c === 'recuerdos') cajon().replaceChildren();
  CUARTOS[c].pintar();
  Jardines.unaVez(); Jardines.andar();
  if(dentro === 'clinica') jxAbrirApp();
  if(cambia){
    const s = porId(caja); s.classList.remove('entra'); void s.offsetWidth; s.classList.add('entra');
    window.scrollTo(0, c === 'recuerdos' && dentro ? 0 : alturas[nueva] || 0);
  }
  const blanco = foco && porId(foco); if(blanco) blanco.scrollIntoView({ block: 'center', behavior: reducirMovimiento || cambia ? 'auto' : 'smooth' });
  if(c === 'hoy') pintarNovedades();
}

/* ---------- la puerta: PIN, llave y los días de celebrar ---------- */
let puerta = null;
function abrirPorton(construir){
  cerrarPorton(true);
  const lienzo = el('canvas', { 'aria-hidden': 'true' }), dentro = el('div', { class: 'porton-dentro' });
  const p = el('div', { class: 'porton', id: 'bienvenida', role: 'dialog', 'aria-modal': 'true' }, lienzo, dentro);
  document.body.append(p); document.body.classList.add('quieto');
  porId('pagina').inert = true;
  puerta = { p, jardin: Jardines.poner(lienzo, { meses: mesesJuntos, visible: () => true, escala: 1.15 }) };
  construir(dentro);
  const f = dentro.querySelector('[autofocus]'); if(f) f.focus();
}
function cerrarPorton(yaMismo){
  if(!puerta) return;
  const { p, jardin } = puerta; puerta = null;
  porId('pagina').inert = false; document.body.classList.remove('quieto');
  const fin = () => { Jardines.sacar(jardin); p.remove(); };
  if(yaMismo || reducirMovimiento) return fin();
  p.classList.add('sale'); setTimeout(fin, 520);
}
const leerSesion = k => { try{ return sessionStorage.getItem(k); }catch(e){ return null; } };
function prepararBienvenida(){
  if(datos.pin && leerSesion('rinconPin') !== datos.pin) return pedirPin();
  if(puerta && puerta.pin) return cerrarPorton();
  const hoy = fechaHoyClave(), n = mesesJuntos(hoy);
  let vista = null; try{ vista = localStorage.getItem('rinconFiesta'); }catch(e){}
  if(hoy.slice(8) !== '28' || n < 1 || vista === hoy || puerta) return;
  const aniv = esAniversario(hoy), anios = Number(hoy.slice(0, 4)) - 2025, yo = quienSoy();
  const entrar = destino => { try{ localStorage.setItem('rinconFiesta', hoy); }catch(e){} cerrarPorton(); if(destino === 'anio') abrirAnio(); else if(destino) location.hash = destino; };
  abrirPorton(d => d.append(
    el('div', { style: 'width:190px;margin:0 auto -8px' }, (() => { const f = deSVG(svgPlantaMes(n, 'abierta')); f.querySelector('.cabeza').style.animation = 'brota 1.8s cubic-bezier(.22,.8,.3,1) .35s both'; return f; })()),
    el('h1', {}, aniv ? (anios === 1 ? 'Un año juntos' : anios + ' años juntos') : cuantos(n, 'mes juntos', 'meses juntos')),
    el('p', {}, (aniv ? 'Feliz aniversario' : 'Feliz 28') + (yo ? ', ' + yo : '') + '. Hoy se abrió ' + articuloFlor(florDelMes(n).nombre).replace(/^un /, 'el ').replace(/^una /, 'la ') + ' de este mes.'),
    aniv ? el('button', { type: 'button', class: 'boton ancho', autofocus: '', onclick: () => entrar('anio') }, 'Ver nuestro año') : el('button', { type: 'button', class: 'boton ancho', autofocus: '', onclick: () => entrar('#recuerdos') }, 'Ver el jardín'),
    el('button', { type: 'button', class: 'enlace', onclick: () => entrar() }, 'Entrar directo')));
  setTimeout(() => jxConfeti(aniv ? 180 : 90, 'confeti'), 1100);
}
function pedirPin(){
  if(puerta && puerta.pin) return;
  let v = '';
  abrirPorton(d => {
    const puntos = el('div', { class: 'pin-puntos', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(() => el('i', {}))), error = el('div', { class: 'error-campo', role: 'alert' });
    const pintar = () => [...puntos.children].forEach((p, i) => p.classList.toggle('on', i < v.length));
    const poner = n => {
      if(v.length > 3) return; v += n; error.textContent = ''; pintar(); jxVibrar(8);
      if(v.length < 4) return;
      if(v === datos.pin){ try{ sessionStorage.setItem('rinconPin', v); }catch(e){} document.removeEventListener('keydown', tecla); return cerrarPorton(); }
      puntos.classList.remove('mal'); void puntos.offsetWidth; puntos.classList.add('mal'); error.textContent = 'Ese no es. Prueba de nuevo.'; setTimeout(() => { v = ''; pintar(); }, 420);
    };
    const quitar = () => { v = v.slice(0, -1); pintar(); };
    const tecla = e => { if(!puerta || !puerta.pin) return document.removeEventListener('keydown', tecla); if(/^\d$/.test(e.key)) poner(e.key); else if(e.key === 'Backspace') quitar(); };
    document.addEventListener('keydown', tecla);
    d.append(el('h1', {}, 'Catalina y Diego'), el('p', {}, 'Escribe el PIN para entrar'), puntos, error,
      el('div', { class: 'teclado' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(n => el('button', { type: 'button', onclick: () => poner(n) }, n)), el('span', {}), el('button', { type: 'button', onclick: () => poner('0') }, '0'), el('button', { type: 'button', class: 'plano', 'aria-label': 'Borrar el último número', onclick: quitar }, dibujo('atras'))));
  });
  puerta.pin = true;
}
/* La llave es la seguridad de verdad: la revisa el servidor. */
function pedirLlave(aPedido){
  if(puerta && puerta.llave) return;
  if(!aPedido && leerSesion('rinconSinLlave')) return;
  abrirPorton(d => {
    const campo = el('input', { type: 'password', class: 'campo', autocomplete: 'current-password', 'aria-label': 'La llave', placeholder: 'La llave', autofocus: '', enterkeyhint: 'go' }), error = el('div', { class: 'error-campo', role: 'alert' }), boton = el('button', { type: 'submit', class: 'boton ancho' }, 'Abrir');
    const salir = () => { if(location.hash === '#llave') location.hash = '#hoy'; };
    d.append(el('h1', {}, 'Nuestro Rincón'), el('p', {}, 'Este teléfono todavía no tiene la llave. Se escribe una sola vez.'),
      el('form', { onsubmit: async ev => {
        ev.preventDefault(); if(!campo.value) return campo.focus();
        boton.setAttribute('aria-busy', 'true'); error.textContent = '';
        try{
          const r = await RinconNube.pedir(API_ENTRAR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ llave: campo.value }) }), j = await r.json().catch(() => ({}));
          if(r.ok){ cerrarPorton(); salir(); ultimoEstadoNube = 'idle'; llaveInfo = null; avisar('Listo, este teléfono ya la tiene.'); cargaInicialLista ? guardarRemoto() : null; return cargarRemoto(); }
          error.textContent = r.status === 429 ? 'Fueron muchos intentos. Prueba en ' + cuantos(Math.max(1, Math.ceil((j.espera || 60) / 60)), 'minuto', 'minutos') + '.' : r.status === 401 ? 'Esa no es la llave.' : 'No se pudo revisar. Prueba de nuevo en un momento.';
          campo.select();
        }catch(e){ error.textContent = 'Sin conexión. Prueba de nuevo cuando vuelva la señal.'; }
        boton.removeAttribute('aria-busy');
      } }, campo, error, boton),
      el('button', { type: 'button', class: 'enlace', onclick: () => { try{ sessionStorage.setItem('rinconSinLlave', '1'); }catch(e){} cerrarPorton(); salir(); } }, 'Ahora no'));
  });
  puerta.llave = true;
}

/* ---------- la nube respondió por primera vez ---------- */
function alAbrirNube(){ cargarMarcas(); }

/* ---------- aplicación instalable ---------- */
function registrarApp(){
  if(!('serviceWorker' in navigator)) return;
  if(ES_LOCAL){   // en local la caché escondía cada cambio
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    if(window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
    return;
  }
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('/sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if(!document.hidden) reg.update().catch(() => {}); });
  }).catch(e => console.warn('No se pudo registrar la aplicación instalable:', e));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if(habia) avisar('Hay una versión nueva.', { texto: 'Actualizar', hacer: () => location.reload() }); });
  navigator.serviceWorker.addEventListener('message', e => { if(e.data && e.data.ir){ location.hash = e.data.ir; cargarRemoto(); } });
}

/* ---------- arranque ---------- */
(function arrancar(){
  cargar();
  aplicarTema();
  ponerIconos(document);
  prepararHoy(); prepararAnio();
  Jardines.poner(porId('jardinHoy'), { meses: mesesJuntos, visible: () => ruta.cuarto === 'hoy' && window.scrollY < 700, sinCielo: () => !!datos.fondoHero });
  window.addEventListener('scroll', () => Jardines.andar(), { passive: true });
  porId('audioFondo').addEventListener('play', pintarMusica); porId('audioFondo').addEventListener('pause', pintarMusica);
  porId('btnMusica').addEventListener('click', alternarMusica);
  porId('agregarFecha').addEventListener('click', agregarFecha);
  porId('jxBack').addEventListener('click', () => { jxSonido('tap'); jxAtras(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && jxPantalla === 'clinica' && !document.querySelector('dialog[open]') && !porId('jxCelebra').classList.contains('on')) jxAtras(); });
  document.querySelector('[data-volver]').addEventListener('click', e => { if(rutaAnterior === '#recuerdos'){ e.preventDefault(); history.back(); } });
  document.querySelectorAll('.dock a').forEach(a => a.addEventListener('click', e => {
    const mismo = location.hash.replace(/^#/, '').split('/')[0] === a.dataset.cuarto || (!location.hash && a.dataset.cuarto === 'hoy');
    if(mismo && !ruta.dentro){ e.preventDefault(); window.scrollTo({ top: 0, behavior: reducirMovimiento ? 'auto' : 'smooth' }); }
  }));
  if('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', () => irA(location.hash));
  // al volver de un juego con el botón atrás, el navegador puede mostrar la página congelada
  window.addEventListener('pageshow', e => { if(e.persisted){ marcas.t = 0; repintarCuarto(); cargarRemoto(); cargarMarcas(); Jardines.andar(); } });
  window.addEventListener('rincon:llave', () => { ultimoEstadoNube = 'llave'; marcarNube(); if(!puerta) pedirLlave(); });
  irA(location.hash);
  marcarNube(); pintarMusica();
  prepararBienvenida();
  empezarSincronizacion();
  registrarApp();
})();
