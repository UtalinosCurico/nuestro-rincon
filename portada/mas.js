/* ============================================================
   MÁS — este teléfono, la página y los respaldos
   ============================================================ */

/* ---------- tema: cada teléfono el suyo ---------- */
const temaElegido = () => { try{ return localStorage.getItem('rinconTema') || (datos.oscuro ? 'oscuro' : 'claro'); }catch(e){ return 'claro'; } };
const prefiereOscuro = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function aplicarTema(){
  const t = temaElegido(), oscuro = t === 'oscuro' || (t === 'auto' && !!(prefiereOscuro && prefiereOscuro.matches));
  document.body.classList.toggle('oscuro', oscuro);
  try{ localStorage.setItem('rinconOscuro', oscuro ? '1' : '0'); }catch(e){}   // para pintar bien desde el primer instante
  const m = document.querySelector('meta[name=theme-color]'); if(m) m.content = oscuro ? '#1d1c17' : '#faf7f1';
}
if(prefiereOscuro && prefiereOscuro.addEventListener) prefiereOscuro.addEventListener('change', aplicarTema);
function elegirTema(t){ try{ localStorage.setItem('rinconTema', t); }catch(e){} aplicarTema(); pintarMas(); }

/* ---------- la canción de la página ---------- */
const CANCION = { titulo: 'Te Quiero Tanto', artista: 'Kevin Kaarl' };
async function alternarMusica(){
  const a = porId('audioFondo');
  try{ if(a.paused){ await a.play(); avisar('Suena ' + CANCION.titulo + ', de ' + CANCION.artista); } else a.pause(); }
  catch(e){ avisar('No se pudo reproducir. Revisa la conexión y toca de nuevo.'); }
}
function pintarMusica(){
  const suena = !porId('audioFondo').paused;
  document.querySelectorAll('[data-musica]').forEach(b => { b.setAttribute('aria-label', (suena ? 'Pausar ' : 'Escuchar ') + CANCION.titulo); b.setAttribute('aria-pressed', String(suena)); b.replaceChildren(dibujo(suena ? 'pausa' : 'musica')); });
}

/* ---------- instalarla ---------- */
let instalador = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; pintarMas(); });
window.addEventListener('appinstalled', () => { instalador = null; pintarMas(); });
const estaInstalada = () => navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
const esIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pasosIphone = () => abrirHoja((caja, cerrar) => { cabezaHoja(caja, cerrar, 'Dejarla en la pantalla de inicio', 'En iPhone se hace desde Safari:');
  caja.append(el('ol', { style: 'padding-left:22px;display:grid;gap:10px;font-size:1.07rem' }, ['Toca el botón Compartir, el cuadrado con una flecha hacia arriba.', 'Baja y elige «Agregar a inicio».', 'Toca «Agregar» y ábrela desde el ícono nuevo.'].map(t => el('li', {}, t))), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => cerrar() }, 'Entendido'))); });

/* ---------- la llave ---------- */
let llaveInfo = null;
async function mirarLlave(){
  if(llaveInfo || location.protocol === 'file:') return;
  try{ const r = await fetch(API_ENTRAR, { cache: 'no-store' }); if(r.ok){ llaveInfo = await r.json(); pintarMas(); } }catch(e){}
}

/* ---------- respaldos ---------- */
const cuandoRespaldo = v => { const d = new Date(v); return conMayuscula(fechaConDia(fechaClaveDe(d))) + ', ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }); };
const MOTIVOS = { automatico: 'Automática', manual: 'Hecha a mano', 'antes de restaurar': 'Antes de restaurar', 'antes de importar': 'Antes de abrir un archivo' };
async function pedirRespaldos(op){ const r = await RinconNube.pedir(API_BACKUPS, Object.assign({ espera: 30000 }, op)); const j = await r.json().catch(() => ({})); if(!r.ok) throw new Error(j.error || 'HTTP ' + r.status); return j; }
const accionRespaldo = cuerpo => pedirRespaldos({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
async function copiarAhora(ev){
  const b = ev.currentTarget; b.setAttribute('aria-busy', 'true');
  try{ if(ramasCambiadas().length) await guardarRemoto(); await accionRespaldo({ accion: 'crear', motivo: 'manual' }); avisar('Copia guardada en la nube'); }
  catch(e){ avisar('No se pudo guardar la copia. Revisa la conexión y prueba de nuevo.'); }
  b.removeAttribute('aria-busy');
}
/* Deja la página exactamente como quedó en la nube y parte de nuevo. */
function empezarCon(data){
  cargaInicialLista = false;   // nada de lo que había aquí vuelve a subir
  try{ localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(sinRamasDeJuegos(Object.assign({}, data)))); localStorage.removeItem(CLAVE_PENDIENTE); }catch(e){}
  location.hash = '#hoy'; location.reload();
}
async function verCopias(){
  let lista;
  try{ lista = (await pedirRespaldos()).backups || []; }catch(e){ return avisar('No se pudieron leer las copias. Revisa la conexión y prueba de nuevo.'); }
  if(!lista.length) return avisar('Todavía no hay copias en la nube.');
  const i = await elegirAccion('Copias en la nube', lista.map((b, n) => ({ texto: cuandoRespaldo(b.createdAt), sub: (MOTIVOS[b.motivo] || String(b.motivo || 'Copia')) + ': ' + [cuantos(b.fotos, 'foto', 'fotos'), cuantos(b.momentos, 'momento', 'momentos'), cuantos(b.notas, 'nota', 'notas')].join(', '), valor: n })), 'Toca una para volver la página a ese día.');
  if(i == null) return;
  const b = lista[i];
  if(!await confirmar('¿Volver a esta copia?', { detalle: 'La página queda como estaba el ' + cuandoRespaldo(b.createdAt).toLowerCase() + ', para los dos. Los juegos no cambian, y antes se guarda una copia de cómo está ahora.', textoOk: 'Volver a esa copia', peligro: true })) return;
  try{ const r = await accionRespaldo({ accion: 'restaurar', id: b.id }); empezarCon(r.data || {}); }catch(e){ avisar('No se pudo restaurar. La página sigue como estaba.'); }
}
async function descargarTodo(ev){
  const b = ev.currentTarget; b.setAttribute('aria-busy', 'true');
  let todo = datos;
  try{ const r = await RinconNube.pedir(API_ESTADO, { espera: 40000 }); if(r.ok) todo = Object.assign({}, (await r.json()).data, datos); }catch(e){ avisar('Sin conexión: el archivo lleva solo lo que hay en este teléfono.'); }
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(todo, null, 2)], { type: 'application/json' })), download: 'nuestro-rincon-' + fechaHoyClave() + '.json' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  b.removeAttribute('aria-busy');
}
async function abrirArchivo(){
  const [a] = await elegirArchivos({ tipo: 'application/json,.json' }); if(!a) return;
  let d;
  try{ d = JSON.parse(await a.text()); if(!esObjetoPlano(d) || !['fotos', 'timeline', 'notas', 'razones'].some(k => Array.isArray(d[k]))) throw 0; }catch(e){ return avisar('Ese archivo no es una copia de nuestro rincón.'); }
  d = Object.fromEntries(Object.entries(sinRamasDeJuegos(d)).filter(([k]) => /^[A-Za-z][\w-]{0,39}$/.test(k)));
  const n = k => Array.isArray(d[k]) ? d[k].length : 0;
  if(!await confirmar('¿Usar esta copia?', { detalle: 'Trae ' + [cuantos(n('fotos'), 'foto', 'fotos'), cuantos(n('timeline'), 'momento', 'momentos'), cuantos(n('notas'), 'nota', 'notas')].join(', ') + '. Reemplaza lo que hay ahora, para los dos; antes se guarda una copia en la nube.', textoOk: 'Usarla', peligro: true })) return;
  try{
    await accionRespaldo({ accion: 'crear', motivo: 'antes de importar' });
    const r = await RinconNube.pedir(API_ESTADO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: d, forzar: true }), espera: 60000 });
    if(!r.ok) throw new Error('HTTP ' + r.status);
    empezarCon(Object.assign({}, datos, d));
  }catch(e){ avisar('No se pudo guardar esa copia. La página sigue como estaba.'); }
}

/* ---------- lo que se cambia de la página ---------- */
async function cambiarFrase(){
  const r = await pedirFormulario('La frase de la portada', [{ nombre: 'f', etiqueta: 'Va debajo de los nombres', tipo: 'textarea', filas: 2, valor: datos.frase || '', requerido: true }]);
  if(r){ datos.frase = r.f; guardar(); pintarHero(); pintarMas(); avisar('Frase guardada'); }
}
async function cambiarFondo(){
  const a = datos.fondoHero ? await elegirAccion('El fondo de la portada', [{ ico: 'camara', texto: 'Cambiar la foto', valor: 'foto' }, { ico: 'sol', texto: 'Volver al cielo de Curicó', sub: 'Cambia con la hora y muestra la Luna de verdad', valor: 'cielo' }]) : 'foto';
  if(a === 'cielo') datos.fondoHero = null;
  else if(a === 'foto'){ const src = await pedirFoto(1800, 'hero'); if(!src) return; datos.fondoHero = src; }
  else return;
  guardar(); aplicarFondo(); pintarMas(); avisar('Fondo cambiado');
}
async function configurarPin(){
  if(datos.pin){
    if(!await confirmar('¿Quitar el PIN?', { detalle: 'La página se abrirá directo en los dos teléfonos.', textoOk: 'Quitar' })) return;
    datos.pin = null; guardar(); pintarMas(); return avisar('PIN quitado');
  }
  const r = await pedirFormulario('Poner un PIN', [{ nombre: 'pin', etiqueta: 'Cuatro números', inputmode: 'numeric', maxlength: 4, requerido: true, patron: /^\d{4}$/, mensajePatron: 'Tienen que ser 4 números.' }], { textoOk: 'Poner el PIN', subtitulo: 'Se pide al abrir la página, en los dos teléfonos.' });
  if(!r) return;
  datos.pin = r.pin; try{ sessionStorage.setItem('rinconPin', r.pin); }catch(e){}
  guardar(); pintarMas(); avisar('PIN puesto');
}

/* ---------- el cuarto ---------- */
const interruptor = (nombre, puesto, alternar) => el('button', { type: 'button', class: 'interruptor', role: 'switch', 'aria-checked': String(!!puesto), 'aria-label': nombre, onclick: alternar });
const filaAjuste = (ico, titulo, texto, control, acciones) => el('li', {}, dibujo(ico, 'ico-fila'), el('b', {}, titulo), control || el('span', {}), texto ? el('p', {}, texto) : null, acciones || null);
const botones = (...b) => el('div', { class: 'acciones' }, b.filter(Boolean).map(([t, f]) => el('button', { type: 'button', class: 'boton suave chico', onclick: f }, t)));
const elegible = (nombre, opciones, actual, f) => el('div', { class: 'chips', role: 'radiogroup', 'aria-label': nombre }, opciones.map(([v, t, c]) => el('button', { type: 'button', role: 'radio', class: 'chip ' + (c || ''), 'aria-checked': String(v === actual), onclick: () => f(v) }, t)));
function pintarMas(){
  if(typeof aLaVista !== 'function' || !aLaVista('mas')) return;
  const yo = quienSoy(), instalada = estaInstalada();
  porId('masDentro').replaceChildren(
    el('section', {}, el('ul', { class: 'ajustes', role: 'list' },
      filaAjuste('persona', '¿De quién es este teléfono?', 'Tus respuestas, tus notas y tus juegos quedan a ese nombre.', null, elegible('De quién es este teléfono', PERSONAS.map(p => [p, p, 'de-' + p.toLowerCase()]), yo, q => { elegirQuien(q); pintarMas(); })),
      filaAjuste(document.body.classList.contains('oscuro') ? 'luna' : 'sol', 'Colores', null, null, elegible('Colores', [['claro', 'Claros'], ['oscuro', 'Oscuros'], ['auto', 'Como el teléfono']], temaElegido(), elegirTema)),
      instalada ? null : instalador ? filaAjuste('telefono', 'Dejarla en la pantalla de inicio', 'Se abre como una aplicación más y funciona sin señal.', null, botones(['Instalar', async () => { const i = instalador; instalador = null; i.prompt(); await i.userChoice.catch(() => {}); pintarMas(); }]))
        : esIphone() ? filaAjuste('telefono', 'Dejarla en la pantalla de inicio', 'Se abre como una aplicación más, a pantalla completa.', null, botones(['Cómo se hace', pasosIphone])) : null)),
    el('section', { class: 'bloque' }, el('h2', {}, 'La página'), el('ul', { class: 'ajustes', role: 'list' },
      filaAjuste('estrella', 'Nuestro año', 'Todo lo guardado, contado como una historia.', null, botones(['Verlo', () => abrirAnio()])),
      filaAjuste('musica', CANCION.titulo, CANCION.artista + '. La canción de esta página.', el('button', { type: 'button', class: 'redondo', 'data-musica': '', onclick: alternarMusica })),
      filaAjuste('corazon', 'La frase', datos.frase || 'Sin frase', null, botones(['Cambiarla', cambiarFrase])),
      filaAjuste('camara', 'El fondo', datos.fondoHero ? 'Una foto de ustedes.' : 'El cielo de Curicó a esta hora, con una flor por cada mes.', null, botones([datos.fondoHero ? 'Cambiarlo' : 'Poner una foto', cambiarFondo])),
      filaAjuste('candado', 'PIN al entrar', datos.pin ? 'Se piden cuatro números al abrir.' : 'Un candado sencillo, para que no la abra cualquiera que tome el teléfono.', interruptor('PIN al entrar', !!datos.pin, configurarPin)),
      llaveInfo && (llaveInfo.protegido || yo === 'Diego') ? filaAjuste('llave', 'La llave', llaveInfo.protegido ? 'Solo entran los teléfonos que la tienen. Este la tiene.' : 'Hoy cualquiera que tenga el enlace puede ver y cambiar la página. Para cerrarla, agrega en Vercel la variable RINCON_LLAVE con una frase larga y vuelve a publicar.', null,
        llaveInfo.protegido ? botones(['Olvidarla en este teléfono', async () => { if(await confirmar('¿Olvidar la llave?', { detalle: 'Este teléfono dejará de sincronizar hasta que la escriban de nuevo.', textoOk: 'Olvidarla', peligro: true })){ await fetch(API_ENTRAR, { method: 'DELETE' }).catch(() => {}); location.reload(); } }]) : null) : null)),
    el('section', { class: 'bloque' }, el('h2', {}, 'Respaldos'), el('p', { class: 'nube-aviso' }, dibujo('nube'), el('span', { 'data-texto-nube': '' }, textoNube())), el('ul', { class: 'ajustes', role: 'list', style: 'margin-top:6px' },
      filaAjuste('reloj', 'Copias en la nube', 'Se hace una sola cada vez que cambian algo, como mucho una cada media hora.', null, botones(['Ver las copias', verCopias], ['Hacer una ahora', copiarAhora])),
      filaAjuste('descargar', 'Copia en un archivo', 'Con fotos, notas, cartas y las partidas de los juegos.', null, botones(['Descargar', descargarTodo], ['Abrir un archivo', abrirArchivo])),
      datos.juegos && datos.juegos.clinica ? filaAjuste('otra', 'Reiniciar la Clínica', 'Parte de cero para los dos. Los demás juegos se reinician desde adentro de cada uno.', null, botones(['Reiniciar', jxReiniciarProgreso])) : null)),
    el('footer', { class: 'fin' }, el('b', {}, 'Catalina y Diego'), 'Desde el 28 de diciembre de 2025', el('br'), el('small', {}, 'Versión ' + (VERSION_WEB.replace(/\D/g, '') || 'local'))));
  pintarMusica(); mirarLlave();
}
