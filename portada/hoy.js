/* ============================================================
   HOY — lo que se hace a diario, primero
   ============================================================ */

/* ---------- el jardín de arriba ---------- */
function pintarHero(){
  porId('frase').textContent = datos.frase || '';
  pintarFalta();
}
function pintarFalta(){
  const hoy = fechaHoyClave(), b = porId('falta'), n = mesesJuntos(hoy);
  const aniv = proximaAnual(INICIO_CLAVE), faltan = diasEntre(hoy, aniv), anio = Number(aniv.slice(0, 4)) - 2025;
  let texto, ico = 'sigue', fiesta = false;
  if(esAniversario(hoy)){ texto = 'Hoy cumplimos ' + cuantos(Number(hoy.slice(0, 4)) - 2025, 'año', 'años'); ico = 'corazon'; fiesta = true; }
  else if(hoy.slice(8) === '28' && n > 0){ texto = 'Hoy cumplimos ' + cuantos(n, 'mes', 'meses'); ico = 'corazon'; fiesta = true; }
  else if(faltan <= 60) texto = (faltan === 1 ? 'Falta 1 día' : 'Faltan ' + faltan + ' días') + ' para nuestro ' + (anio === 1 ? 'primer año' : anio === 2 ? 'segundo año' : 'año ' + anio);
  else { const f = diasEntre(hoy, fechaDelMes(n + 1)); texto = (f === 1 ? 'Falta 1 día' : 'Faltan ' + f + ' días') + ' para los ' + (n + 1) + ' meses'; }
  b.className = 'falta' + (fiesta ? ' fiesta' : '');
  b.replaceChildren(el('span', {}, texto), dibujo(ico, ico === 'corazon' ? 'lleno' : ''));
  b.setAttribute('aria-label', texto + '. Ver nuestro año');
}
function latirContador(){
  const seg = Math.max(0, Math.floor((Date.now() - INICIO) / 1000));
  porId('dias').textContent = Math.floor(seg / 86400).toLocaleString('es-CL');
  porId('reloj').textContent = Math.floor(seg % 86400 / 3600) + ' h ' + Math.floor(seg % 3600 / 60) + ' min ' + String(seg % 60).padStart(2, '0') + ' s';
}
function aplicarFondo(){
  const h = porId('hero');
  h.style.backgroundImage = datos.fondoHero ? 'url("' + String(datos.fondoHero).replace(/["\\\n]/g, encodeURIComponent) + '")' : '';
  h.classList.toggle('con-foto', !!datos.fondoHero);
}

/* Una línea de almanaque: el día, la Luna y la puesta de sol de verdad. */
function almanaque(){
  const ahora = new Date(), hoy = fechaHoyClave(), f = faseLunar(ahora);
  const luna = f < .035 || f > .965 ? 'Luna nueva' : f < .22 ? 'Luna creciente' : f < .285 ? 'Cuarto creciente' : f < .465 ? 'Luna casi llena' : f < .535 ? 'Luna llena' : f < .72 ? 'Luna menguante' : f < .785 ? 'Cuarto menguante' : 'Luna menguante';
  // busca el minuto en que el sol cruza el horizonte hoy
  let sale = null, pone = null, antes = null;
  const hora = t => t.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false });
  const base = diaUTC(hoy) * 86400000;
  for(let m = 9 * 60; m < 26 * 60; m += 2){
    const t = new Date(base + m * 60000), arriba = solEn(t).alt > -.83;
    if(antes === false && arriba) sale = t;
    if(antes === true && !arriba){ pone = t; break; }
    antes = arriba;
  }
  const sol = pone && ahora < pone ? (sale && ahora < sale ? 'El sol sale a las ' + hora(sale) : 'El sol se pone a las ' + hora(pone)) : '';
  return conMayuscula(fechaConDia(hoy)) + '. ' + luna + (sol ? '. ' + sol : '') + '.';
}
function pintarSaludo(){
  const yo = quienSoy();
  porId('saludo').replaceChildren(el('h2', {}, yo ? 'Hola, ' + yo : 'Hola'), el('p', {}, almanaque()));
  const caja = porId('quienCaja');
  caja.hidden = !!yo;
  if(!yo) caja.replaceChildren(el('h2', { style: 'font-size:1.25rem' }, '¿De quién es este teléfono?'),
    el('p', { style: 'color:var(--gris);margin:4px 0 14px' }, 'Así tus respuestas y tus juegos quedan a tu nombre.'),
    el('div', { class: 'chips' }, PERSONAS.map(p => el('button', { type: 'button', class: 'chip', onclick: () => elegirQuien(p) }, p))));
}
function elegirQuien(q){
  const antes = quienSoy();
  fijarQuien(q);
  if(antes !== q){ avisar('Listo: este teléfono es de ' + q + '.'); }
  repintarCuarto();
}

/* ---------- lo que hizo la otra persona mientras no mirabas ---------- */
let novedades = (() => { try{ return JSON.parse(sessionStorage.getItem('rinconNovedades') || '[]'); }catch(e){ return []; } })();
function contarNovedades(antes, ahora, inicial){
  const yo = quienSoy(), otra = yo ? laOtraPersona(yo) : null;
  if(!otra || (inicial && !localStorage.getItem('rinconVisto'))) { try{ localStorage.setItem('rinconVisto', '1'); }catch(e){} return; }
  const nuevos = k => { const vistos = new Set((antes[k] || []).map(jsonCanonico)); return (ahora[k] || []).filter(x => !vistos.has(jsonCanonico(x))); };
  const agregados = k => Math.max(0, (ahora[k] || []).length - (antes[k] || []).length) ? nuevos(k) : [];
  const n = [];
  const notas = agregados('notas').filter(x => x.de === otra);
  if(notas.length) n.push({ k: 'notas', texto: notas.length === 1 ? 'Te dejó una nota' : 'Te dejó ' + notas.length + ' notas', ir: '#hoy/buzon' });
  const ra = (antes.preguntaDia && antes.preguntaDia.respuestas) || {}, rd = (ahora.preguntaDia && ahora.preguntaDia.respuestas) || {};
  const resp = Object.keys(rd).filter(f => rd[f] && rd[f][otra] && !(ra[f] && ra[f][otra]));
  if(resp.length) n.push({ k: 'resp', texto: resp.includes(fechaHoyClave()) ? 'Respondió la pregunta de hoy' : resp.length === 1 ? 'Respondió una pregunta' : 'Respondió ' + resp.length + ' preguntas', ir: resp.includes(fechaHoyClave()) ? '#hoy/pregunta' : '#recuerdos/respuestas' });
  const la = latidoDe(otra, antes), ld = latidoDe(otra, ahora);
  if(ld && (!la || ld.t !== la.t)) n.push({ k: 'latido', texto: 'Pensó en ti', ir: '#hoy/animo' });
  else if((antes.estados || {})[otra] !== (ahora.estados || {})[otra] && ahora.estados[otra]) n.push({ k: 'animo', texto: 'Cambió cómo está: ' + sinEntidades(ahora.estados[otra]).toLowerCase(), ir: '#hoy/animo' });
  const sueltas = [['cartas', 'una carta', 'cartas', '#recuerdos/cartas'], ['fotos', 'una foto', 'fotos', '#recuerdos/fotos'], ['timeline', 'un momento', 'momentos', '#recuerdos/historia'],
    ['recuerdos', 'un recuerdo al frasco', 'recuerdos al frasco', '#recuerdos/frasco'], ['razones', 'una razón', 'razones', '#recuerdos/razones'], ['canciones', 'una canción', 'canciones', '#recuerdos/musica'],
    ['momentosEspeciales', 'una fecha', 'fechas', '#planes']];
  for(const [k, uno, varios, ir] of sueltas){ const c = agregados(k).filter(x => !x || !x.de || x.de === otra).length; if(c) n.push({ k, texto: 'Agregó ' + (c === 1 ? uno : c + ' ' + varios), ir }); }
  if(['suenos', 'metas', 'series', 'lugares'].some(k => agregados(k).length)) n.push({ k: 'planes', texto: 'Sumó algo a los planes', ir: '#planes' });
  if(!n.length) return;
  novedades = n.concat(novedades.filter(v => !n.some(x => x.k === v.k))).slice(0, 6);
  try{ sessionStorage.setItem('rinconNovedades', JSON.stringify(novedades)); }catch(e){}
  pintarNovedades();
  if(!inicial && !aLaVista('hoy')) avisar(otra + ': ' + n[0].texto.charAt(0).toLowerCase() + n[0].texto.slice(1), { texto: 'Ver', hacer: () => { location.hash = n[0].ir; } });
}
function pintarNovedades(){
  const caja = porId('novedades'), otra = quienSoy() ? laOtraPersona() : null;
  const punto = document.querySelector('.dock [data-cuarto=hoy]');
  punto.toggleAttribute('data-novedad', !!novedades.length && !aLaVista('hoy'));
  caja.hidden = !novedades.length || !otra;
  if(caja.hidden) return;
  caja.replaceChildren(
    el('div', { style: 'flex:1' }, el('b', { style: 'font-weight:500' }, 'Mientras no estabas, ' + otra + ':'),
      el('ul', { role: 'list' }, novedades.map(n => el('li', {}, el('a', { href: n.ir }, n.texto))))),
    el('button', { type: 'button', class: 'redondo', 'aria-label': 'Quitar las novedades', onclick: () => { novedades = []; try{ sessionStorage.removeItem('rinconNovedades'); }catch(e){} pintarNovedades(); } }, dibujo('cerrar')));
}

/* ============================================================
   LA PREGUNTA DEL DÍA
   Sale de la fecha y de las que ya se usaron: los dos teléfonos eligen la
   misma sin coordinarse, y abrir la página nunca escribe en la nube. Recién
   queda asignada cuando alguien responde.
   ============================================================ */
function normalizarPreguntaDia(){
  if(!esObjetoPlano(datos.preguntaDia)) datos.preguntaDia = { fecha: null, texto: null, usadas: [], respuestas: {} };
  const p = datos.preguntaDia;
  if(!esObjetoPlano(p.respuestas)) p.respuestas = {};
  if(!Array.isArray(p.usadas)) p.usadas = [];
}
const respuestaDe = (r, q) => r && typeof r[q] === 'string' ? r[q] : '';
/* La pregunta que ya quedó fija para un día, si alguna quedó. */
function preguntaAsignadaA(fecha){
  const r = datos.preguntaDia.respuestas[fecha];
  return r && typeof r === 'object' && typeof r.pregunta === 'string' && r.pregunta ? r.pregunta : null;
}
function preguntaPara(fecha, vuelta = 0){
  const especial = PREGUNTAS_FECHA[fecha.slice(5)];
  if(especial && !vuelta) return especial;
  const usadas = new Set(datos.preguntaDia.usadas);
  const rapidas = PREGUNTAS_RAPIDAS.map(p => p[0]).filter(p => !usadas.has(p)), largas = PREGUNTAS_DIA.filter(p => !usadas.has(p));
  let banco = (diaUTC(fecha) + vuelta) % 2 ? largas : rapidas;
  if(!banco.length) banco = largas.length ? largas : rapidas;
  if(!banco.length){   // se acabaron todas: vuelven las que salieron hace más tiempo
    const ultima = new Map();
    for(const f of Object.keys(datos.preguntaDia.respuestas).sort()) ultima.set(datos.preguntaDia.respuestas[f].pregunta, f);
    banco = [...TODAS_LAS_PREGUNTAS].sort((a, b) => (ultima.get(a) || '').localeCompare(ultima.get(b) || '')).slice(0, 80);
  }
  return banco[semillaDe(fecha + '·' + vuelta) % banco.length];
}
function preguntaDeHoy(){
  normalizarPreguntaDia();
  const hoy = fechaHoyClave();
  return preguntaAsignadaA(hoy) || preguntaPara(hoy);
}
/* Fija la pregunta del día y devuelve su registro, listo para escribir. */
function registroDe(fecha, pregunta){
  normalizarPreguntaDia();
  const p = datos.preguntaDia;
  let r = p.respuestas[fecha];
  if(!esObjetoPlano(r)) r = p.respuestas[fecha] = { pregunta, Catalina: '', Diego: '', actualizadoCatalina: '', actualizadoDiego: '' };
  if(!r.pregunta) r.pregunta = pregunta;
  if(!p.usadas.includes(r.pregunta)) p.usadas.push(r.pregunta);
  if(fecha === fechaHoyClave()){ p.fecha = fecha; p.texto = r.pregunta; }
  return r;
}
function responder(fecha, pregunta, quien, texto){
  const r = registroDe(fecha, pregunta), nueva = !respuestaDe(r, quien);
  r[quien] = texto; r['actualizado' + quien] = new Date().toISOString();
  guardar();
  const o = respuestaDe(r, laOtraPersona(quien));
  if(nueva && o && RAPIDAS_POR_TEXTO.has(r.pregunta) && o === texto && fecha === fechaHoyClave()) setTimeout(() => jxConfeti(70, 'confeti'), 200);
}
const cuandoFue = v => { const t = Date.parse(v); if(!isNaN(t) && /T/.test(v)) return haceCuanto(t); return String(v || '').split(' ')[0].replace(/^(\d+)\/(\d+)\/\d+$/, (_, d, m) => Number(d) + ' ' + (MESES[m - 1] || '').slice(0, 3)); };
/* Días seguidos en que respondieron los dos. */
function rachaPreguntas(){
  const r = datos.preguntaDia.respuestas, hoy = diaUTC(fechaHoyClave());
  const completa = n => { const x = r[deDiaUTC(n)]; return !!(respuestaDe(x, 'Catalina') && respuestaDe(x, 'Diego')); };
  let n = completa(hoy) ? hoy : hoy - 1, c = 0;
  while(completa(n)){ c++; n--; }
  return c;
}

let editandoRespuesta = false, destapada = null;
const textosSinEnviar = { get(k){ try{ return sessionStorage.getItem('sinEnviar:' + k) || ''; }catch(e){ return ''; } }, set(k, v){ try{ v ? sessionStorage.setItem('sinEnviar:' + k, v) : sessionStorage.removeItem('sinEnviar:' + k); }catch(e){} } };

/* Una respuesta o una nota, con quién la escribió y su corazón. */
function globo(o){   // { quien, mio, texto, cuando, gusta, alGustar, extra }
  const acciones = [];
  if(o.alGustar) acciones.push(el('button', { type: 'button', class: 'redondo' + (o.gusta ? ' querido' : ''), 'aria-pressed': String(!!o.gusta), 'aria-label': o.gusta ? 'Quitar el corazón' : 'Darle un corazón', onclick: o.alGustar }, dibujo('corazon', o.gusta ? 'lleno' : '')));
  if(o.extra) acciones.push(...o.extra);
  return el('div', { class: 'dicho de-' + o.quien.toLowerCase() + (o.mio ? ' mio' : '') },
    el('div', { class: 'quien' }, o.quien, o.cuando ? el('time', {}, o.cuando) : null, o.mio && o.gusta ? el('small', {}, 'le gustó a ' + laOtraPersona(o.quien)) : null),
    el('p', {}, o.texto),
    acciones.length ? el('div', { class: 'dicho-acciones' }, acciones) : null);
}
const leGusta = (x, q) => !!(x && x.gusta && x.gusta[q]);
function alternarGusta(x, q){ x.gusta = Object.assign({}, x.gusta); if(x.gusta[q]) delete x.gusta[q]; else x.gusta[q] = true; guardar(); }

/* Las dos respuestas de un día. Se usa hoy y en el archivo. */
function globosDeRespuesta(r, yo, repintar, editar){
  const otra = yo ? laOtraPersona(yo) : null, lista = [];
  for(const q of yo ? [otra, yo] : PERSONAS){
    const t = respuestaDe(r, q);
    if(!t) continue;
    const mio = q === yo, campo = 'gusta' + q;    // gustaDiego: a quién le gustó lo que dijo Diego
    const caja = { gusta: r[campo] };
    lista.push(globo({ quien: q, mio, texto: t, cuando: cuandoFue(r['actualizado' + q]), gusta: mio ? leGusta(caja, otra) : yo ? leGusta(caja, yo) : false,
      alGustar: yo && !mio ? () => { alternarGusta(caja, yo); r[campo] = caja.gusta; guardar(); repintar(); } : null,
      extra: mio && editar ? [el('button', { type: 'button', class: 'redondo', 'aria-label': 'Cambiar mi respuesta', onclick: editar }, dibujo('lapiz'))] : null }));
  }
  return lista;
}

/* El cuadro para responder: botones o texto, según la pregunta. */
function cuadroRespuesta(pregunta, clave, previo, alEnviar, cancelar){
  const opciones = RAPIDAS_POR_TEXTO.get(pregunta);
  if(opciones) return el('div', { class: 'opciones' }, opciones.map(o => el('button', { type: 'button', class: 'opcion', 'aria-pressed': String(o === previo), onclick: () => alEnviar(o) }, o)));
  const t = queCrezca(el('textarea', { class: 'campo', rows: '2', placeholder: 'Escribe tu respuesta', 'aria-label': 'Tu respuesta' }));
  t.value = textosSinEnviar.get(clave) || previo || '';
  t.addEventListener('input', () => { textosSinEnviar.set(clave, t.value === previo ? '' : t.value); });
  const error = el('div', { class: 'error-campo', role: 'alert', hidden: true });
  return el('form', { onsubmit: ev => { ev.preventDefault(); const v = t.value.trim(); if(!v){ error.hidden = false; error.textContent = 'Escribe algo antes de guardar.'; t.focus(); return; } textosSinEnviar.set(clave, ''); alEnviar(v); } },
    t, error, el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, el('button', { type: 'submit', class: 'boton' }, previo ? 'Guardar el cambio' : 'Responder'), cancelar ? el('button', { type: 'button', class: 'boton suave', onclick: cancelar }, 'Cancelar') : null));
}

function escribiendoEn(caja){ const a = document.activeElement; return caja.contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.value !== ''; }
function pintarPregunta(forzar){
  if(!aLaVista('hoy')) return;
  const caja = porId('pregunta');
  if(!forzar && escribiendoEn(caja)){ caja.dataset.pendiente = '1'; return; }   // no se repinta encima de lo que se está escribiendo
  delete caja.dataset.pendiente;
  normalizarPreguntaDia();
  const hoy = fechaHoyClave(), pregunta = preguntaDeHoy(), r = datos.preguntaDia.respuestas[hoy], yo = quienSoy(), otra = yo ? laOtraPersona(yo) : null;
  const mia = yo ? respuestaDe(r, yo) : '', suya = otra ? respuestaDe(r, otra) : '';
  const hijos = [el('h2', { id: 'tituloPregunta' }, pregunta)];
  const enviar = q => v => { editandoRespuesta = false; responder(hoy, pregunta, q, v); pintarPregunta(true); };
  if(!yo){
    const globos = globosDeRespuesta(r, null);
    if(globos.length) hijos.push(el('div', { class: 'dichos' }, globos));
    else hijos.push(el('p', { style: 'color:var(--gris);margin-top:12px' }, 'Elige arriba de quién es este teléfono para responder.'));
  }else if(!mia || editandoRespuesta){
    if(suya && !mia) hijos.push(el('div', { class: 'dichos' }, destapada === hoy ? globosDeRespuesta(Object.assign({}, r, { [yo]: '' }), yo, () => pintarPregunta(true))
      : el('div', { class: 'dicho tapado de-' + otra.toLowerCase() }, el('div', { class: 'quien' }, otra), el('p', {}, 'Ya respondió. Se destapa cuando respondas tú.'),
          el('button', { type: 'button', class: 'enlace', onclick: () => { destapada = hoy; pintarPregunta(true); } }, dibujo('ojo'), 'Verla igual'))));
    hijos.push(cuadroRespuesta(pregunta, 'pregunta', mia, enviar(yo), mia ? () => { editandoRespuesta = false; textosSinEnviar.set('pregunta', ''); pintarPregunta(true); } : null));
  }else{
    const globos = globosDeRespuesta(r, yo, () => pintarPregunta(true), () => { editandoRespuesta = true; pintarPregunta(true); const t = caja.querySelector('textarea'); if(t) t.focus(); });
    if(!suya) globos.unshift(el('div', { class: 'dicho tapado de-' + otra.toLowerCase() }, el('div', { class: 'quien' }, otra), el('p', {}, 'Todavía no responde.')));
    else if(RAPIDAS_POR_TEXTO.has(pregunta) && mia === suya) globos.push(el('div', { class: 'coinciden' }, dibujo('corazon', 'lleno'), 'Dijeron lo mismo'));
    hijos.push(el('div', { class: 'dichos' }, globos));
  }
  const racha = rachaPreguntas(), nadie = !respuestaDe(r, 'Catalina') && !respuestaDe(r, 'Diego');
  hijos.push(el('div', { class: 'pregunta-pie' },
    racha > 1 ? el('span', { class: 'racha' }, dibujo('corazon', 'lleno'), racha + ' días seguidos respondiendo los dos')
      : yo && nadie ? el('button', { type: 'button', class: 'enlace', onclick: otraPregunta }, dibujo('otra'), 'Otra pregunta') : el('span', {}),
    el('a', { class: 'enlace', href: '#recuerdos/respuestas' }, 'Las anteriores')));
  caja.replaceChildren(...hijos);
}
function otraPregunta(){
  const hoy = fechaHoyClave(), actual = preguntaDeHoy(), p = datos.preguntaDia;
  let vuelta = 1, nueva = actual;
  while(nueva === actual && vuelta < 12){ nueva = preguntaPara(hoy, (Number(p.vuelta && p.vuelta[hoy]) || 0) + vuelta); vuelta++; }
  if(p.respuestas[hoy]) p.usadas = p.usadas.filter(u => u !== actual);    // no se respondió: vuelve al banco
  p.vuelta = { [hoy]: (Number(p.vuelta && p.vuelta[hoy]) || 0) + vuelta - 1 };
  p.respuestas[hoy] = { pregunta: nueva, Catalina: '', Diego: '', actualizadoCatalina: '', actualizadoDiego: '' };
  p.fecha = hoy; p.texto = nueva;
  textosSinEnviar.set('pregunta', '');
  guardar(); pintarPregunta(true);
}

/* ============================================================
   CÓMO ESTAMOS + EL LATIDO
   ============================================================ */
const ANIMOS = ['De buen ánimo 😊', 'Pensando en ti ❤️', 'Con ganas de verte 🫶', 'Disponible 👋', 'En clases 🎓', 'Estudiando 📚', 'Trabajando 💼', 'Ocupada/o ⏳', 'En camino 🚌', 'Con hambre 🍜', 'Con sueño 🥱', 'Durmiendo 😴', 'Jugando 🎮', 'Con pena 🥺', 'Enferma/o 🤒', 'Necesito regaloneo 🧸'];
const animoDe = q => sinEntidades((datos.estados || {})[q] || '');
const animoCuando = q => { const c = datos.estados && datos.estados.cuando; return c && c[q] ? haceCuanto(c[q]) : ''; };
function latidoDe(q, d){ const l = (d || datos).estados && (d || datos).estados.latidos; return l && l[q] && l[q].t ? l[q] : null; }
function pintarEstados(){
  if(!aLaVista('hoy')) return;
  const yo = quienSoy(), otra = yo ? laOtraPersona(yo) : null, caja = porId('animo');
  const persona = q => {
    const cont = [el('b', {}, q), el('span', { class: 'como' }, animoDe(q) || (q === yo ? '¿Cómo estás?' : 'Sin contar')), animoCuando(q) ? el('small', {}, animoCuando(q)) : q === yo ? el('small', {}, 'Cambiar') : null];
    return !yo || q === yo ? el('button', { type: 'button', class: 'animo-persona de-' + q.toLowerCase(), 'aria-label': 'Cambiar cómo está ' + q, onclick: () => cambiarEstado(q) }, cont) : el('div', { class: 'animo-persona de-' + q.toLowerCase() }, cont);
  };
  const lSuyo = otra && latidoDe(otra), lMio = yo && latidoDe(yo), fresco = l => l && Date.now() - Date.parse(l.t) < 36 * 3600000;
  const pie = !yo ? '' : fresco(lSuyo) && !(lMio && lMio.t > lSuyo.t) ? otra + ' pensó en ti ' + haceCuanto(lSuyo.t) : fresco(lMio) ? 'Tu latido le llegó a ' + otra + ' ' + haceCuanto(lMio.t) : 'Toca el corazón y le llega a ' + otra;
  caja.replaceChildren(persona('Catalina'),
    el('button', { type: 'button', class: 'latido', id: 'latido', disabled: !yo, 'aria-label': yo ? 'Mandarle un latido a ' + otra : 'Un latido', onclick: mandarLatido }, dibujo('corazon', fresco(lSuyo) ? 'lleno' : '')),
    persona('Diego'), el('p', { class: 'animo-pie', 'aria-live': 'polite' }, pie));
}
async function cambiarEstado(q){
  const actual = animoDe(q);
  const r = await abrirHoja((caja, cerrar) => {
    cabezaHoja(caja, cerrar, q === quienSoy() ? '¿Cómo estás?' : '¿Cómo está ' + q + '?');
    caja.append(el('div', { class: 'grilla' }, ANIMOS.map(a => el('button', { type: 'button', class: 'opcion', 'aria-pressed': String(a === actual), onclick: () => cerrar(a) }, a))));
    const t = el('input', { class: 'campo', maxlength: '40', placeholder: 'O escríbelo con tus palabras', 'aria-label': 'Con tus palabras' });
    if(actual && !ANIMOS.includes(actual)) t.value = actual;
    caja.append(el('form', { class: 'agregar', onsubmit: ev => { ev.preventDefault(); if(t.value.trim()) cerrar(t.value.trim()); } }, t, el('button', { type: 'submit', class: 'boton', 'aria-label': 'Guardar' }, dibujo('check'))));
  });
  if(!r || r === actual) return;
  datos.estados = Object.assign({}, datos.estados, { [q]: r, cuando: Object.assign({}, (datos.estados || {}).cuando, { [q]: new Date().toISOString() }) });
  guardar(); pintarEstados();
}
function mandarLatido(ev){
  const yo = quienSoy(); if(!yo) return;
  const b = ev.currentTarget, l = latidoDe(yo);
  jxVibrar([18, 60, 26]);
  if(!reducirMovimiento){
    b.classList.remove('enviado'); void b.offsetWidth; b.classList.add('enviado');
    const c = b.getBoundingClientRect();
    for(let i = 0; i < 6; i++){
      const p = el('span', { class: 'vuela' }, dibujo('corazon', 'lleno')); p.style.left = c.left + c.width / 2 - 10 + 'px'; p.style.top = c.top + c.height / 2 - 10 + 'px'; document.body.append(p);
      const lado = yo === 'Catalina' ? 1 : -1;
      const a = p.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 1 }, { transform: 'translate(' + (lado * (30 + i * 17)) + 'px,' + (-38 - (i % 3) * 24) + 'px) scale(1) rotate(' + (i * 13 - 30) + 'deg)', opacity: 0 }], { duration: 800 + i * 90, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = a.oncancel = () => p.remove(); setTimeout(() => p.remove(), 1800);
    }
  }
  if(l && Date.now() - Date.parse(l.t) < 20000) return;
  datos.estados = Object.assign({}, datos.estados, { latidos: Object.assign({}, (datos.estados || {}).latidos, { [yo]: { t: new Date().toISOString(), n: ((l && l.n) || 0) + 1 } }) });
  guardar();
  setTimeout(pintarEstados, 900);
}

/* ============================================================
   EL BUZÓN
   ============================================================ */
const isoDeNota = n => n.t ? fechaClaveDe(new Date(n.t)) : aISO(n.fecha);
function globoNota(n, repintar, conMenu){
  const yo = quienSoy(), mio = n.de === yo, otra = laOtraPersona(n.de);
  return globo({ quien: PERSONAS.includes(n.de) ? n.de : 'Diego', mio, texto: n.texto, cuando: n.t ? haceCuanto(n.t) : fechaBonita(isoDeNota(n)), gusta: mio ? leGusta(n, otra) : yo ? leGusta(n, yo) : false,
    alGustar: yo && !mio ? () => { alternarGusta(n, yo); repintar(); } : null,
    extra: conMenu && (mio || !yo) ? [el('button', { type: 'button', class: 'redondo', 'aria-label': 'Borrar esta nota', onclick: () => borrarDe('notas', n, 'Nota borrada', repintar) }, dibujo('borrar'))] : null });
}
function pintarNotas(){
  if(aLaVista('recuerdos/notas')) return pintarTodasLasNotas();
  if(!aLaVista('hoy')) return;
  const n = datos.notas || [], ultimas = n.slice(-3);
  porId('notasLista').replaceChildren(...(ultimas.length ? ultimas.map(x => globoNota(x, pintarNotas)) : [el('p', { class: 'vacio' }, 'Aquí van quedando las notas que se dejan.')]));
  porId('notasTodas').hidden = n.length <= 3;
  porId('notasTodas').textContent = 'Ver las ' + n.length;
  porId('notaNueva').placeholder = quienSoy() ? 'Déjale una nota a ' + laOtraPersona() : 'Escribe una nota';
}
async function mandarNota(ev){
  ev.preventDefault();
  const t = ev.currentTarget.querySelector('textarea'), texto = t.value.trim();
  if(!texto){ t.focus(); return; }
  let de = quienSoy();
  if(!de){ de = await elegirAccion('¿Quién escribe?', PERSONAS.map(p => ({ ico: 'persona', texto: p, valor: p }))); if(!de) return; elegirQuien(de); }
  datos.notas.push({ de, texto, fecha: deISO(fechaHoyClave()), t: new Date().toISOString() });
  t.value = ''; t.dispatchEvent(new Event('input')); textosSinEnviar.set('nota', '');
  guardar(); pintarNotas();
}

/* ============================================================
   PARA HOY: una foto, una razón y algo que pasó un día como este
   ============================================================ */
/* Todo lo guardado que tiene fecha, para el «día como hoy» y para cada mes. */
function cosasConFecha(){
  const c = [];
  (datos.timeline || []).forEach(h => esFecha(h.fecha) && c.push({ iso: h.fecha, tipo: 'historia', titulo: h.titulo, texto: h.desc || '', foto: h.foto || null, ir: '#recuerdos/historia' }));
  (datos.recuerdos || []).forEach(r => { const iso = aISO(r.fecha); if(iso) c.push({ iso, tipo: 'frasco', titulo: 'Un recuerdo del frasco', texto: r.texto, de: r.de, ir: '#recuerdos/frasco' }); });
  (datos.notas || []).forEach(n => { const iso = isoDeNota(n); if(iso) c.push({ iso, tipo: 'nota', titulo: 'Una nota de ' + n.de, texto: n.texto, de: n.de, ir: '#recuerdos/notas' }); });
  const rs = (datos.preguntaDia && datos.preguntaDia.respuestas) || {};
  Object.keys(rs).forEach(f => { const ambas = PERSONAS.filter(q => respuestaDe(rs[f], q)); if(ambas.length && esFecha(f)) c.push({ iso: f, tipo: 'pregunta', titulo: rs[f].pregunta, texto: ambas.map(q => q + ': ' + rs[f][q]).join('\n'), ir: '#recuerdos/respuestas' }); });
  return c.sort((a, b) => a.iso.localeCompare(b.iso));
}
function algoParaHoy(){
  const hoy = fechaHoyClave(), dia = hoy.slice(8), todas = cosasConFecha().filter(c => c.iso < hoy);
  const mismoDia = todas.filter(c => c.iso.slice(5) === hoy.slice(5));
  if(mismoDia.length) return { c: mismoDia[semillaDe(hoy) % mismoDia.length], titulo: 'Un ' + Number(dia) + ' de ' + MESES[Number(hoy.slice(5, 7)) - 1] + ' como hoy' };
  const mismoNumero = todas.filter(c => c.iso.slice(8) === dia);
  if(mismoNumero.length) return { c: mismoNumero[semillaDe(hoy) % mismoNumero.length], titulo: 'Un ' + Number(dia) + ' como hoy' };
  const viejas = todas.filter(c => diasEntre(c.iso, hoy) > 20);
  if(viejas.length) return { c: viejas[semillaDe(hoy) % viejas.length], titulo: 'De nuestros recuerdos' };
  return null;
}
function razonDeHoy(){ const r = datos.razones || []; return r.length ? { n: diaUTC(fechaHoyClave()) % r.length, texto: r[diaUTC(fechaHoyClave()) % r.length] } : null; }
function pintarParaHoy(){
  if(!aLaVista('hoy')) return;
  const hoy = fechaHoyClave(), fotos = (datos.fotos || []).filter(f => f && f.src), razon = razonDeHoy(), algo = algoParaHoy(), hijos = [];
  if(fotos.length){
    const i = semillaDe('foto' + hoy) % fotos.length, f = fotos[i];
    hijos.push(el('button', { type: 'button', class: 'polaroid', 'aria-label': 'Ver la foto de hoy en grande', onclick: () => abrirFotos(i) },
      el('img', { src: f.src, alt: f.caption || 'Foto de Catalina y Diego', loading: 'lazy', decoding: 'async' }), el('span', { class: 'pie' }, f.caption || 'La foto de hoy')));
  }
  if(razon) hijos.push(el('p', { class: 'razon-hoy' }, razon.texto), el('a', { class: 'enlace', href: '#recuerdos/razones' }, 'Las ' + datos.razones.length + ' razones'));
  if(algo) hijos.push(el('article', { class: 'papel un-dia' }, el('h3', {}, algo.titulo), algo.c.foto ? el('img', { src: algo.c.foto, alt: algo.c.titulo, loading: 'lazy' }) : null,
    el('p', {}, algo.c.tipo === 'historia' ? el('b', { style: 'font-weight:500' }, algo.c.titulo + (algo.c.texto ? '. ' : '')) : null, algo.c.tipo === 'pregunta' ? algo.c.titulo + '\n' : null, algo.c.texto),
    el('small', {}, conMayuscula(fechaConDia(algo.c.iso)) + ' de ' + algo.c.iso.slice(0, 4) + (algo.c.de && algo.c.tipo !== 'nota' ? ', guardado por ' + algo.c.de : algo.c.tipo === 'nota' ? ', nota de ' + algo.c.de : ''))));
  porId('paraHoy').replaceChildren(...hijos);
  porId('bloqueParaHoy').hidden = !hijos.length;
}

function pintarHoy(){
  pintarHero(); aplicarFondo(); latirContador(); pintarSaludo(); pintarNovedades(); pintarPregunta(); pintarEstados(); pintarNotas(); pintarParaHoy(); pintarLoQueViene(); pintarJuegosHoy();
}
function prepararHoy(){
  porId('falta').addEventListener('click', () => abrirAnio());
  porId('jardinToque').addEventListener('click', () => { location.hash = '#recuerdos'; });
  porId('escribirNota').addEventListener('submit', mandarNota);
  const t = queCrezca(porId('notaNueva'), 190);
  t.value = textosSinEnviar.get('nota');
  t.addEventListener('input', () => textosSinEnviar.set('nota', t.value));
  porId('pregunta').addEventListener('focusout', () => setTimeout(() => { if(porId('pregunta').dataset.pendiente) pintarPregunta(); }, 50));
  setInterval(() => { if(!document.hidden && aLaVista('hoy')) latirContador(); }, 1000);
  // a medianoche cambian la pregunta, la foto y la cuenta; cada minuto, los «hace 5 min»
  let dia = fechaHoyClave();
  setInterval(() => {
    if(document.hidden) return;
    if(fechaHoyClave() !== dia){ dia = fechaHoyClave(); editandoRespuesta = false; destapada = null; repintarCuarto(); Jardines.repoblar(); }
    else if(aLaVista('hoy')) pintarEstados();
    marcarNube();
  }, 60000);
}
