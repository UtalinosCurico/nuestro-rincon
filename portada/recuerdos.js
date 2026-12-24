/* ============================================================
   RECUERDOS — el jardín de los meses y todo lo guardado
   ============================================================ */

/* ---------- el jardín de los meses ---------- */
let anioCantero = null;    // qué año se mira; null = el que va corriendo
const anioQueCorre = () => Math.floor(Math.max(0, mesesJuntos() - 1) / 12);
const ordinalAnio = n => ['primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'][n] || (n + 1) + '.º';
function pintarCantero(){
  const hoy = fechaHoyClave(), n = mesesJuntos(hoy), corre = anioQueCorre(), a = anioCantero == null ? corre : Math.min(anioCantero, corre);
  const estrena = hoy.slice(8) === '28' && n > 0 ? n : 0;
  const filas = [0, 6].map(d => el('div', { class: 'cantero-fila' }, [1, 2, 3, 4, 5, 6].map(i => {
    const k = a * 12 + d + i, abierta = k <= n, dia = fechaDelMes(k), mes = MESES[Number(dia.slice(5, 7)) - 1];
    return el('button', { type: 'button', class: 'flor' + (abierta ? '' : ' cerrada') + (k === estrena ? ' brota' : ''),
      'aria-label': abierta ? 'Mes ' + k + ', flor de ' + florDelMes(k).nombre + '. Ver qué pasó' : 'La flor de ' + mes + ' todavía no se abre', onclick: () => abrirMes(k) },
      deSVG(svgPlantaMes(k, abierta ? 'abierta' : 'capullo')), el('span', {}, mes.slice(0, 3)));
  })));
  const abiertas = Math.max(0, Math.min(12, n - a * 12)), sigue = fechaDelMes(n + 1), faltan = diasEntre(hoy, sigue);
  const pie = estrena ? 'Hoy se abrió la flor de los ' + n + ' meses. Tócala.'
    : a < corre ? 'Las doce flores del ' + ordinalAnio(a) + ' año. Toca una para ver ese mes.'
    : (abiertas ? cuantos(abiertas, 'flor abierta', 'flores abiertas') + ', una por cada mes. ' : '') + 'La próxima se abre el 28 de ' + MESES[Number(sigue.slice(5, 7)) - 1] + (faltan < 32 ? ', en ' + cuantos(faltan, 'día', 'días') : '') + '.';
  return el('div', {}, corre > 0 ? el('div', { class: 'tira', role: 'group', 'aria-label': 'Año' }, Array.from({ length: corre + 1 }, (_, i) =>
      el('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === a), onclick: () => { anioCantero = i; pintarRecuerdos(); } }, conMayuscula(ordinalAnio(i)) + ' año'))) : null,
    el('div', { class: 'cantero' }, filas), el('p', { class: 'cantero-pie' }, pie));
}
async function abrirMes(k){
  const n = mesesJuntos(), abre = fechaDelMes(k);
  if(k > n){ const f = diasEntre(fechaHoyClave(), abre); return avisar('Esa flor se abre el 28 de ' + MESES[Number(abre.slice(5, 7)) - 1] + ', en ' + cuantos(f, 'día', 'días') + '.'); }
  const desde = fechaDelMes(k - 1), hasta = deDiaUTC(diaUTC(abre) - 1);
  const cosas = cosasConFecha().filter(c => c.iso >= desde && c.iso <= hasta);
  const r = await abrirHoja((caja, cerrar) => {
    cabezaHoja(caja, cerrar, 'El mes ' + k, 'Del ' + fechaEntera(desde).replace(desde.slice(0, 4) === hasta.slice(0, 4) ? / de \d{4}$/ : /$^/, '') + ' al ' + fechaEntera(hasta) + '. Su flor es ' + articuloFlor(florDelMes(k).nombre) + '.');
    caja.append(el('div', { style: 'width:150px;margin:0 auto' }, deSVG(svgPlantaMes(k, 'abierta'))));
    if(!cosas.length) caja.append(el('p', { class: 'vacio' }, el('b', {}, 'De este mes no quedó nada guardado'), 'Si se acuerdan de algo, todavía se puede agregar a la historia.'));
    caja.append(el('ul', { class: 'lista-larga', role: 'list' }, cosas.map(c => el('li', {}, dibujo(c.tipo, ''), el('div', {},
      c.foto ? el('img', { src: c.foto, alt: c.titulo, loading: 'lazy', style: 'border-radius:14px;margin-bottom:10px;max-height:300px;width:100%;object-fit:cover' }) : null,
      el('b', { style: 'font-weight:500' }, c.titulo), c.texto ? el('p', { style: 'white-space:pre-wrap' }, c.texto) : null, el('small', {}, fechaConDia(c.iso)))))));
    caja.append(el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton suave', onclick: () => cerrar('agregar') }, dibujo('mas_'), 'Agregar un momento')));
  });
  if(r === 'agregar') editarMomento(null, desde);
}
const articuloFlor = n => (/^(tulipán|lirio|girasol|narciso|copihue|aromo)$/.test(n) ? 'un ' : 'una ') + n;

/* ---------- los cajones ---------- */
const respondidas = () => { const r = (datos.preguntaDia && datos.preguntaDia.respuestas) || {}; return Object.keys(r).filter(f => respuestaDe(r[f], 'Catalina') || respuestaDe(r[f], 'Diego')).sort(); };
const recorte = (s, n = 90) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const cartaAbrible = c => !esFecha(c.fecha) || c.fecha <= fechaHoyClave();
const CAJONES = {
  fotos: { titulo: 'Fotos', ico: 'camara', cuantos: () => datos.fotos.filter(f => f.src).length, mas: 'Agregar fotos', agregar: () => agregarFotos(), pintar: () => pintarFotos(),
    previa: () => { const f = datos.fotos.filter(x => x.fav).length; return f ? cuantos(f, 'favorita', 'favoritas') : 'Marca con un corazón las que más les gustan'; } },
  historia: { titulo: 'Nuestra historia', ico: 'historia', cuantos: () => datos.timeline.length, mas: 'Agregar un momento', agregar: () => editarMomento(null), pintar: () => pintarTimeline(),
    previa: () => { const u = momentosEnOrden().pop(); return u ? 'Lo último: ' + u.titulo : 'Los momentos que nos trajeron hasta aquí'; } },
  respuestas: { titulo: 'Respuestas', ico: 'pregunta', cuantos: () => respondidas().length, pintar: () => pintarRespuestas(),
    previa: () => { const u = respondidas().pop(); return u ? datos.preguntaDia.respuestas[u].pregunta : 'Las preguntas de cada día, con lo que dijo cada uno'; } },
  notas: { titulo: 'Notas', ico: 'nota', cuantos: () => datos.notas.length, pintar: () => pintarTodasLasNotas(),
    previa: () => { const u = datos.notas[datos.notas.length - 1]; return u ? u.de + ': ' + recorte(u.texto) : 'El buzón está vacío'; } },
  cartas: { titulo: 'Cartas', ico: 'carta', cuantos: () => datos.cartas.length, mas: 'Escribir una carta', agregar: () => escribirCarta(null), pintar: () => pintarCartas(),
    previa: () => { const listas = datos.cartas.filter(cartaAbrible).length, sig = datos.cartas.filter(c => !cartaAbrible(c)).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
      return sig ? 'La próxima se abre el ' + fechaBonita(sig.fecha) : listas ? cuantos(listas, 'lista para abrir', 'listas para abrir') : 'Se escriben hoy y se abren cuando llegue el día'; } },
  frasco: { titulo: 'El frasco', ico: 'frasco', cuantos: () => datos.recuerdos.length, mas: 'Guardar un recuerdo', agregar: () => guardarRecuerdo(null), pintar: () => pintarFrasco(),
    previa: () => { const u = datos.recuerdos[datos.recuerdos.length - 1]; return u ? 'El último lo guardó ' + u.de : 'Momentos felices para sacar al azar'; } },
  razones: { titulo: 'Razones', ico: 'razones', cuantos: () => datos.razones.length, mas: 'Agregar una razón', agregar: () => editarRazon(-1), pintar: () => pintarRazones(),
    previa: () => { const r = razonDeHoy(); return r ? 'La de hoy: ' + r.texto : 'Por qué se aman'; } },
  musica: { titulo: 'Nuestra música', ico: 'musica', cuantos: () => datos.canciones.length, mas: 'Agregar una canción', agregar: () => editarCancion(null), pintar: () => pintarCanciones(),
    previa: () => { const c = datos.canciones.find(x => x.destacada); return c ? 'La del momento: ' + c.titulo : 'Las que nos recuerdan al otro'; } },
  antes: { titulo: 'Antes y ahora', ico: 'compara', cuantos: () => null, pintar: () => pintarComparador(),
    previa: () => { const a = datos.antesAhora || {}; return a.antes && a.ahora ? 'Desliza para comparar' : a.antes ? 'Falta la foto de ahora' : a.ahora ? 'Falta la foto de antes' : 'Una foto de antes y una de ahora'; } },
  video: { titulo: 'Nuestro video', ico: 'video', cuantos: () => null, pintar: () => pintarVideo(), previa: () => datos.videoYoutube ? 'Un compilado de nosotros dos' : 'Todavía no hay uno' },
};
function pintarRecuerdos(){
  if(!aLaVista('recuerdos')) return;
  const fotos = ordenDeFotos().filter(f => f.src), tres = fotos.slice(0, 3);
  porId('recuerdosDentro').replaceChildren(pintarCantero(),
    el('section', { class: 'bloque' },
      tres.length ? el('a', { class: 'album-tapa' + (tres.length < 3 ? ' uno' : ''), href: '#recuerdos/fotos', 'aria-label': 'Ver las fotos' }, (tres.length < 3 ? tres.slice(0, 1) : tres).map(f => el('img', { src: f.src, alt: f.caption || 'Foto de Catalina y Diego', loading: 'lazy', decoding: 'async' }))) : null,
      el('ul', { class: 'indice', role: 'list' }, Object.keys(CAJONES).map(k => { const c = CAJONES[k], n = c.cuantos();
        return el('li', {}, el('a', { href: '#recuerdos/' + k }, dibujo(c.ico), el('b', {}, c.titulo), el('span', { class: 'prev' }, recorte(c.previa())), n ? el('span', { class: 'cuantos' }, String(n)) : null)); }))));
}
const pintarStats = () => { if(aLaVista('recuerdos')) pintarRecuerdos(); };
function pintarCajon(k){
  const c = CAJONES[k];
  porId('cajonTitulo').textContent = c.titulo;
  const b = porId('cajonMas');
  b.hidden = !c.agregar;
  if(c.agregar){ b.setAttribute('aria-label', c.mas); b.onclick = c.agregar; }
  c.pintar();
}
const cajon = () => porId('cajon');
const botonMenu = (que, abrir) => el('button', { type: 'button', class: 'redondo', 'aria-label': 'Opciones de ' + que, onclick: abrir }, dibujo('puntos'));
const quienFirma = r => (r && r.de) || quienSoy() || 'Diego';

/* ---------- fotos ---------- */
/* Las favoritas primero; el resto, en el orden en que se subieron. */
const ordenDeFotos = () => (datos.fotos || []).slice().sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0));
const fotoReal = f => datos.fotos.find(x => x === f) || datos.fotos.find(x => x.src === f.src);
function pintarFotos(){
  if(!aLaVista('recuerdos/fotos')) return;
  const fotos = ordenDeFotos().filter(f => f.src);
  if(!fotos.length) return cajon().replaceChildren(el('p', { class: 'vacio' }, el('b', {}, 'Todavía no hay fotos'), 'Se pueden subir varias de una vez.'), el('button', { type: 'button', class: 'boton', onclick: agregarFotos }, dibujo('camara'), 'Agregar fotos'));
  cajon().replaceChildren(el('div', { class: 'album' }, fotos.map((f, i) => el('button', { type: 'button', class: 'polaroid', 'aria-label': 'Ver ' + (f.caption || 'esta foto'), onclick: () => abrirFotos(f) },
    el('img', { src: f.src, alt: f.caption || 'Foto de Catalina y Diego', loading: i < 6 ? 'eager' : 'lazy', decoding: 'async' }), f.fav ? dibujo('corazon', 'lleno marca') : null, f.caption ? el('span', { class: 'pie' }, f.caption) : null))));
}
/* Acepta la foto o su lugar en `datos.fotos`. */
function abrirFotos(cual){
  const f0 = typeof cual === 'number' ? datos.fotos.filter(f => f && f.src)[cual] : cual;
  const fotos = ordenDeFotos().filter(f => f.src);
  abrirVisor(fotos, Math.max(0, fotos.findIndex(f => f.src === f0.src)), { acciones: (f, v) => [
    el('button', { type: 'button', class: 'redondo' + (f.fav ? ' querido' : ''), 'aria-pressed': String(!!f.fav), 'aria-label': f.fav ? 'Quitar de favoritas' : 'Marcar como favorita', onclick: () => {
      const r = fotoReal(f); if(!r) return; r.fav = !r.fav; f.fav = r.fav; guardar(); v.refrescar(); pintarFotos(); } }, dibujo('corazon', f.fav ? 'lleno' : '')),
    el('button', { type: 'button', class: 'redondo', 'aria-label': 'Escribir el pie de foto', onclick: async () => {
      const r = await pedirFormulario('Pie de foto', [{ nombre: 'c', etiqueta: 'Qué se ve o qué pasó ese día', valor: f.caption || '', maxlength: 120 }], { borrador: 'pie:' + f.src.slice(-40) });
      const x = fotoReal(f); if(!r || !x) return; x.caption = r.c; f.caption = r.c; guardar(); v.refrescar(); pintarFotos(); } }, dibujo('lapiz')),
    el('a', { class: 'redondo', href: f.src, download: 'nuestro-rincon.jpg', target: '_blank', rel: 'noopener', 'aria-label': 'Descargar esta foto' }, dibujo('descargar')),
    el('button', { type: 'button', class: 'redondo', 'aria-label': 'Borrar esta foto', onclick: async () => {
      if(!await confirmar('¿Borrar esta foto?', { detalle: 'Se borra para los dos.', peligro: true, textoOk: 'Borrar' })) return;
      const x = fotoReal(f); if(x){ datos.fotos.splice(datos.fotos.indexOf(x), 1); guardar(); } v.quitar(); pintarFotos(); avisar('Foto borrada'); } }, dibujo('borrar')),
  ] });
}
let subiendoFotos = false;
async function agregarFotos(){
  if(subiendoFotos) return avisar('Todavía se están subiendo las anteriores.');
  const archivos = await elegirArchivos({ varios: true });
  if(!archivos.length) return;
  subiendoFotos = true;
  let listas = 0, malas = 0;
  for(const a of archivos){
    avisar(archivos.length === 1 ? 'Subiendo la foto…' : 'Subiendo ' + (listas + malas + 1) + ' de ' + archivos.length + '…');
    try{ datos.fotos.push({ src: await guardarImagen(a, 1400, .84, 'fotos'), caption: '', fav: false }); listas++; guardar(); pintarFotos(); }
    catch(e){ malas++; }
  }
  subiendoFotos = false;
  avisar(!malas ? (listas === 1 ? 'Foto guardada' : listas + ' fotos guardadas') : !listas ? 'No se pudo abrir ninguna. Prueba con fotos JPG o PNG.' : listas + ' guardadas; ' + malas + ' no se pudieron abrir.');
}

/* ---------- nuestra historia ---------- */
const momentosEnOrden = () => (datos.timeline || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
function pintarTimeline(){
  if(!aLaVista('recuerdos/historia')) return;
  const m = momentosEnOrden();
  cajon().replaceChildren(m.length ? el('ul', { class: 'historia', role: 'list' }, m.map(h => el('li', {},
    el('div', { class: 'historia-cab' }, el('div', {}, el('time', { datetime: h.fecha }, fechaEntera(h.fecha)), el('h3', {}, h.titulo)), botonMenu(h.titulo, () => menuMomento(h))),
    h.desc ? el('p', {}, h.desc) : null,
    h.foto ? el('button', { type: 'button', 'aria-label': 'Ver la foto de ' + h.titulo, onclick: () => { const con = momentosEnOrden().filter(x => x.foto).map(x => ({ src: x.foto, caption: x.titulo })); abrirVisor(con, Math.max(0, con.findIndex(x => x.src === h.foto))); } }, el('img', { src: h.foto, alt: h.titulo, loading: 'lazy', decoding: 'async' })) : null)))
    : el('p', { class: 'vacio' }, el('b', {}, 'La historia está en blanco'), 'Primer beso, primera cita, ese viaje: con la fecha y una frase basta.'),
    el('button', { type: 'button', class: 'boton suave ancho', onclick: () => editarMomento(null) }, dibujo('mas_'), 'Agregar un momento'));
}
async function menuMomento(h){
  const firma = jsonCanonico(h);
  const a = await elegirAccion(h.titulo, [{ ico: 'lapiz', texto: 'Editar', valor: 'editar' }, { ico: 'camara', texto: h.foto ? 'Cambiar la foto' : 'Ponerle una foto', valor: 'foto' }, h.foto ? { ico: 'cerrar', texto: 'Quitar la foto', valor: 'sinfoto' } : null, { ico: 'borrar', texto: 'Borrar', peligro: true, valor: 'borrar' }]);
  const i = ubicar(datos.timeline, h, firma); if(!a || i === -1) return;
  const x = datos.timeline[i];
  if(a === 'editar') return editarMomento(x);
  if(a === 'borrar') return borrarDe('timeline', x, 'Momento borrado', pintarTimeline);
  if(a === 'sinfoto'){ x.foto = null; guardar(); return pintarTimeline(); }
  const src = await pedirFoto(1200, 'timeline'), j = ubicar(datos.timeline, x, firma);
  if(src && j !== -1){ datos.timeline[j].foto = src; guardar(); pintarTimeline(); avisar('Foto guardada'); }
}
async function editarMomento(h, fecha){
  const firma = h && jsonCanonico(h);
  const r = await pedirFormulario(h ? 'Editar el momento' : 'Un momento nuevo', [
    { nombre: 'titulo', etiqueta: '¿Qué pasó?', valor: h ? h.titulo : '', requerido: true, placeholder: 'Primer beso, primera cita…', maxlength: 90 },
    { nombre: 'fecha', etiqueta: '¿Qué día fue?', tipo: 'date', valor: h ? h.fecha : (fecha || fechaHoyClave()), requerido: true, patron: /^\d{4}-\d{2}-\d{2}$/, mensajePatron: 'Elige una fecha del calendario.' },
    { nombre: 'desc', etiqueta: 'Cuéntalo (opcional)', tipo: 'textarea', valor: h ? h.desc || '' : '' },
  ], { textoOk: h ? 'Guardar' : 'Agregar', borrador: h ? 'momento:' + h.fecha + h.titulo : 'momento' });
  if(!r) return;
  if(h){ const i = ubicar(datos.timeline, h, firma); if(i === -1) return avisar('Ese momento ya no está: lo borraron desde el otro teléfono.'); Object.assign(datos.timeline[i], r); }
  else { datos.timeline.push(Object.assign({}, r, { foto: null })); }
  guardar(); pintarTimeline(); pintarStats();
  if(!h) avisar('Momento guardado', { texto: 'Ponerle foto', hacer: async () => { const m = datos.timeline.find(x => x.titulo === r.titulo && x.fecha === r.fecha), src = m && await pedirFoto(1200, 'timeline'); if(src){ m.foto = src; guardar(); pintarTimeline(); avisar('Foto guardada'); } } });
}

/* ---------- las respuestas ---------- */
const verRespuestas = { filtro: 'con', busca: '', tope: 25, abiertas: new Set(), destapadas: new Set() };
function pintarRespuestas(){
  if(!aLaVista('recuerdos/respuestas')) return;
  if(escribiendoEn(cajon()) && document.activeElement.tagName === 'TEXTAREA') return;   // está contestando: se repinta al enviar
  normalizarPreguntaDia();
  const yo = quienSoy(), busca = porId('buscaRespuestas');
  if(!busca){
    cajon().replaceChildren(
      el('input', { type: 'search', class: 'campo', id: 'buscaRespuestas', placeholder: 'Buscar en las preguntas y respuestas', 'aria-label': 'Buscar', value: verRespuestas.busca, oninput: ev => { verRespuestas.busca = ev.target.value; verRespuestas.tope = 25; pintarListaRespuestas(); } }),
      el('div', { class: 'tira', style: 'margin-top:12px', id: 'filtroRespuestas' }), el('div', { id: 'listaRespuestas', style: 'margin-top:10px' }));
  }
  porId('filtroRespuestas').replaceChildren(...[['con', 'Respondidas'], yo ? ['falta', 'Me faltan'] : null, ['todas', 'Todas']].filter(Boolean).map(([k, t]) =>
    el('button', { type: 'button', class: 'chip', 'aria-pressed': String(verRespuestas.filtro === k), onclick: () => { verRespuestas.filtro = k; verRespuestas.tope = 25; pintarRespuestas(); } }, t)));
  pintarListaRespuestas();
}
const sinTildes = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function pintarListaRespuestas(){
  const yo = quienSoy(), otra = yo ? laOtraPersona(yo) : null, rs = datos.preguntaDia.respuestas, q = sinTildes(verRespuestas.busca.trim());
  const fechas = Object.keys(rs).filter(f => {
    const r = rs[f]; if(!esFecha(f) || !r || !r.pregunta) return false;
    const c = respuestaDe(r, 'Catalina'), d = respuestaDe(r, 'Diego');
    if(verRespuestas.filtro === 'con' && !c && !d) return false;
    if(verRespuestas.filtro === 'falta' && respuestaDe(r, yo)) return false;
    return !q || sinTildes(r.pregunta + ' ' + c + ' ' + d).includes(q);
  }).sort().reverse();
  const lista = porId('listaRespuestas');
  if(!fechas.length) return lista.replaceChildren(el('p', { class: 'vacio' }, el('b', {}, q ? 'Nada con «' + verRespuestas.busca.trim() + '»' : verRespuestas.filtro === 'falta' ? 'Estás al día' : 'Todavía no hay respuestas'), q ? 'Prueba con otra palabra.' : verRespuestas.filtro === 'falta' ? 'Respondiste todas las que han salido.' : 'La pregunta de hoy está en Hoy.'));
  lista.replaceChildren(...fechas.slice(0, verRespuestas.tope).map(f => {
    const r = rs[f], mia = yo ? respuestaDe(r, yo) : '', suya = otra ? respuestaDe(r, otra) : '', art = el('article', { class: 'respuesta-dia' });
    const pintar = () => {
      const dentro = [el('h3', {}, r.pregunta), el('time', { datetime: f }, conMayuscula(fechaConDia(f)) + ' de ' + f.slice(0, 4))], tapar = yo && !mia && suya && !verRespuestas.destapadas.has(f);
      const globos = tapar ? [el('div', { class: 'dicho tapado de-' + otra.toLowerCase() }, el('div', { class: 'quien' }, otra), el('p', {}, 'Ya respondió. Se destapa cuando respondas tú.'),
          el('button', { type: 'button', class: 'enlace', onclick: () => { verRespuestas.destapadas.add(f); pintar(); } }, dibujo('ojo'), 'Verla igual'))]
        : globosDeRespuesta(r, yo, pintarRespuestas, () => { verRespuestas.abiertas.add(f); pintar(); const t = art.querySelector('textarea'); if(t) t.focus(); });
      if(globos.length) dentro.push(el('div', { class: 'dichos' }, globos));
      if(yo && verRespuestas.abiertas.has(f)) dentro.push(cuadroRespuesta(r.pregunta, 'resp:' + f, mia, v => { verRespuestas.abiertas.delete(f); if(document.activeElement) document.activeElement.blur(); responder(f, r.pregunta, yo, v); pintarRespuestas(); avisar('Respuesta guardada'); }, () => { verRespuestas.abiertas.delete(f); textosSinEnviar.set('resp:' + f, ''); pintar(); }));
      else if(yo && !mia) dentro.push(el('button', { type: 'button', class: 'boton suave chico', style: 'margin-top:12px', onclick: () => { verRespuestas.abiertas.add(f); pintar(); const t = art.querySelector('textarea'); if(t) t.focus(); } }, 'Responder'));
      art.replaceChildren(...dentro);
    };
    pintar();
    return art;
  }), fechas.length > verRespuestas.tope ? el('button', { type: 'button', class: 'boton suave ancho', onclick: () => { verRespuestas.tope += 40; pintarListaRespuestas(); } }, 'Ver más antiguas') : '');
}

/* ---------- las notas ---------- */
function pintarTodasLasNotas(){
  if(!aLaVista('recuerdos/notas') || escribiendoEn(cajon())) return;
  const notas = (datos.notas || []).slice().reverse();
  const t = queCrezca(el('textarea', { class: 'campo', rows: '1', placeholder: quienSoy() ? 'Déjale una nota a ' + laOtraPersona() : 'Escribe una nota', 'aria-label': 'Nota nueva' }), 190);
  cajon().replaceChildren(el('form', { class: 'escribir', style: 'margin:0 0 22px', onsubmit: async ev => { await mandarNota(ev); t.blur(); pintarTodasLasNotas(); } }, t, el('button', { type: 'submit', class: 'boton', 'aria-label': 'Dejar la nota' }, dibujo('sigue'))),
    notas.length ? el('div', { class: 'dichos', style: 'margin-top:0' }, notas.map(n => globoNota(n, pintarTodasLasNotas, true))) : el('p', { class: 'vacio' }, el('b', {}, 'El buzón está vacío'), 'La primera nota puede ser cortita.'));
}

/* ---------- la música ---------- */
function reproductorDe(link){
  const l = String(link || '').trim();
  const y = idYoutube(l); if(y) return { tipo: 'youtube', donde: 'YouTube', src: 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&playsinline=1' };
  const s = l.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|playlist|album)\/([A-Za-z0-9]+)/); if(s) return { tipo: 'spotify', donde: 'Spotify', src: 'https://open.spotify.com/embed/' + s[1] + '/' + s[2] };
  try{ const u = new URL(l); if(u.hostname === 'music.apple.com' || u.hostname === 'embed.music.apple.com'){ u.protocol = 'https:'; u.hostname = 'embed.music.apple.com'; return { tipo: 'apple', donde: 'Apple Music', src: u.toString() }; } }catch(e){}
  return null;
}
const idYoutube = l => { const m = String(l || '').match(/(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/); return m ? m[1] : null; };
const enlaceSeguro = l => { try{ const u = new URL(l); return /^https?:$/.test(u.protocol) ? u.href : null; }catch(e){ return null; } };
function pintarCanciones(){
  if(!aLaVista('recuerdos/musica')) return;
  const lista = datos.canciones.slice().sort((a, b) => (b.destacada ? 1 : 0) - (a.destacada ? 1 : 0));
  cajon().replaceChildren(...(lista.length ? lista.map(c => {
    const rep = reproductorDe(c.link), url = !rep && enlaceSeguro(c.link), de = PERSONAS.includes(c.de) ? c.de : 'Diego';
    const art = el('article', { class: 'cancion de-' + de.toLowerCase() + (c.destacada ? ' momento papel' : '') },
      el('div', { class: 'cancion-cab' }, el('div', {}, el('h3', {}, c.titulo), c.artista ? el('p', { class: 'artista' }, c.artista) : null), botonMenu(c.titulo, () => menuCancion(c))),
      c.motivo ? el('p', { class: 'motivo' }, c.motivo) : null,
      el('p', { class: 'por' }, 'La eligió ' + de + (c.destacada ? ', y es la canción del momento' : '')));
    // El reproductor se crea recién al tocar: cargar los once al abrir era lo que más pesaba.
    if(rep) art.append(el('button', { type: 'button', class: 'boton suave chico tocar', onclick: ev => { const m = porId('audioFondo'); if(m && !m.paused) m.pause();
      ev.currentTarget.replaceWith(el('iframe', { src: rep.src, class: rep.tipo, title: c.titulo + ' en ' + rep.donde, allow: 'autoplay *; encrypted-media *; fullscreen *', allowfullscreen: true, loading: 'lazy' })); } }, dibujo('play', 'lleno'), 'Escuchar en ' + rep.donde));
    else if(url) art.append(el('a', { class: 'enlace', href: url, target: '_blank', rel: 'noopener' }, 'Abrir el enlace', dibujo('sigue')));
    return art;
  }) : [el('p', { class: 'vacio' }, el('b', {}, 'Todavía no hay canciones'), 'Sirve un enlace de Spotify, Apple Music o YouTube.')]),
  el('button', { type: 'button', class: 'boton suave ancho', style: 'margin-top:12px', onclick: () => editarCancion(null) }, dibujo('mas_'), 'Agregar una canción'));
}
async function menuCancion(c){
  const firma = jsonCanonico(c);
  const a = await elegirAccion(c.titulo, [c.destacada ? null : { ico: 'estrella', texto: 'Hacerla la canción del momento', valor: 'momento' }, { ico: 'lapiz', texto: 'Editar', valor: 'editar' }, { ico: 'borrar', texto: 'Quitar', peligro: true, valor: 'borrar' }]);
  const i = ubicar(datos.canciones, c, firma); if(!a || i === -1) return;
  const x = datos.canciones[i];
  if(a === 'editar') return editarCancion(x);
  if(a === 'borrar') return borrarDe('canciones', x, 'Canción quitada', pintarCanciones);
  datos.canciones.forEach(y => { y.destacada = y === x; }); guardar(); pintarCanciones(); window.scrollTo({ top: 0 });
}
async function editarCancion(c){
  const firma = c && jsonCanonico(c);
  const r = await pedirFormulario(c ? 'Editar la canción' : 'Una canción nueva', [
    { nombre: 'titulo', etiqueta: 'Canción', valor: c ? c.titulo : '', requerido: true }, { nombre: 'artista', etiqueta: 'Artista', valor: c ? c.artista : '' },
    { nombre: 'motivo', etiqueta: 'Por qué te recuerda al otro (opcional)', tipo: 'textarea', filas: 2, valor: c ? c.motivo : '' },
    { nombre: 'link', etiqueta: 'Enlace de Spotify, Apple Music o YouTube (opcional)', inputmode: 'url', placeholder: 'https://', valor: c ? c.link : '', validar: v => enlaceSeguro(v) ? '' : 'Pega el enlace completo, con https://' },
    c ? null : campoQuien('¿Quién la elige?'),
  ], { textoOk: c ? 'Guardar' : 'Agregar', borrador: c ? 'cancion:' + c.titulo : 'cancion' });
  if(!r) return;
  const i = c ? ubicar(datos.canciones, c, firma) : -1;
  if(i !== -1) Object.assign(datos.canciones[i], { titulo: r.titulo, artista: r.artista, motivo: r.motivo, link: r.link });
  else datos.canciones.push({ titulo: r.titulo, artista: r.artista, motivo: r.motivo, link: r.link, de: quienFirma(r), destacada: !datos.canciones.length });
  guardar(); pintarCanciones(); avisar(c ? 'Canción guardada' : 'Canción agregada');
}

/* ---------- el frasco ---------- */
const CATEGORIAS = ['Divertido', 'Romántico', 'Viaje', 'Sorpresa'];
const COLOR_PAPEL = { Divertido: '#e8c26a', 'Romántico': '#dd9dac', Viaje: '#93b4c6', Sorpresa: '#a9b98f' };
let bolsaRecuerdos = [], verTodosRecuerdos = false;
function frascoSVG(){
  const n = Math.min(26, datos.recuerdos.length); let papeles = '';
  for(let i = 0; i < n; i++){
    const h = semillaDe('papel' + i), fila = Math.floor(i / 5), x = 50 + (i % 5) * 25 + (h % 9) - 4 + (fila % 2) * 7, y = 196 - fila * 21 - (h >> 5) % 7;
    papeles += '<g transform="translate(' + x + ' ' + y + ') rotate(' + ((h >> 9) % 70 - 35) + ')"><rect x="-13" y="-7" width="26" height="14" rx="3" fill="' + (COLOR_PAPEL[datos.recuerdos[i].categoria] || '#e6dcc4') + '"/><path d="M-13 0h26" stroke="#fff" stroke-opacity=".5"/></g>';
  }
  return '<svg viewBox="0 0 200 230" aria-hidden="true"><ellipse cx="100" cy="219" rx="70" ry="7" fill="#37342d" opacity=".12"/>' +
    '<path d="M44 62c-15 9-19 22-19 40v84c0 19 11 29 29 29h92c18 0 29-10 29-29v-84c0-18-4-31-19-40z" fill="var(--blanco)" stroke="var(--dorado-claro)" stroke-width="3"/>' +
    '<clipPath id="vidrio"><path d="M44 64c-15 9-17 22-17 38v84c0 18 10 27 27 27h92c17 0 27-9 27-27v-84c0-16-2-29-17-38z"/></clipPath><g clip-path="url(#vidrio)">' + papeles + '</g>' +
    '<path d="M42 96c-3 6-4 12-4 20v48" stroke="#fff" stroke-opacity=".75" stroke-width="6" stroke-linecap="round" fill="none"/>' +
    '<rect x="42" y="30" width="116" height="32" rx="9" fill="#b9985a"/><path d="M42 47h116" stroke="#8f7239" stroke-width="2"/><rect x="50" y="24" width="100" height="10" rx="5" fill="#cbb078"/>' +
    '<path d="M62 62c12 11 64 11 76 0" stroke="#c98e9b" stroke-width="6" fill="none"/><path d="M100 68c-9-9-22-8-20 1s12 8 20 1c8 7 18 8 20-1s-11-10-20-1z" fill="#d6a0ad"/><circle cx="100" cy="70" r="4" fill="#b97383"/></svg>';
}
function pintarFrasco(){
  if(!aLaVista('recuerdos/frasco')) return;
  const n = datos.recuerdos.length;
  cajon().replaceChildren(el('div', { class: 'frasco' },
      el('button', { type: 'button', class: 'frasco-dibujo', id: 'frasco', 'aria-label': 'Sacar un recuerdo al azar', onclick: sacarRecuerdo }, deSVG(frascoSVG())),
      el('div', { id: 'papelito', style: 'width:100%', 'aria-live': 'polite' }),
      el('p', { style: 'color:var(--gris);margin:12px 0' }, n ? 'Hay ' + cuantos(n, 'recuerdo guardado', 'recuerdos guardados') + '.' : 'El frasco está vacío. Guarden el primer momento feliz.'),
      el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center' }, n ? el('button', { type: 'button', class: 'boton', onclick: sacarRecuerdo }, 'Sacar uno') : null, el('button', { type: 'button', class: 'boton' + (n ? ' suave' : ''), onclick: () => guardarRecuerdo(null) }, 'Guardar uno'))),
    n ? el('section', { class: 'bloque' }, el('button', { type: 'button', class: 'enlace', 'aria-expanded': String(verTodosRecuerdos), onclick: () => { verTodosRecuerdos = !verTodosRecuerdos; pintarFrasco(); } }, verTodosRecuerdos ? 'Esconder la lista' : 'Ver todos'),
      verTodosRecuerdos ? el('ul', { class: 'lista-larga', role: 'list' }, datos.recuerdos.slice().reverse().map(r => el('li', {}, el('div', {}, r.texto, el('small', {}, [r.categoria, 'de ' + r.de, fechaBonita(aISO(r.fecha))].filter(Boolean).join(', '))), botonMenu('este recuerdo', () => menuRecuerdo(r))))) : null) : null);
}
function sacarRecuerdo(){
  if(!datos.recuerdos.length) return guardarRecuerdo(null);
  // salen todos antes de repetir
  bolsaRecuerdos = bolsaRecuerdos.filter(r => datos.recuerdos.includes(r));
  if(!bolsaRecuerdos.length) bolsaRecuerdos = datos.recuerdos.map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const r = bolsaRecuerdos.pop(), f = porId('frasco');
  f.classList.remove('agita'); void f.offsetWidth; f.classList.add('agita'); jxVibrar(16);
  setTimeout(() => { const p = porId('papelito'); if(p) p.replaceChildren(el('div', { class: 'papelito papel' }, el('p', {}, r.texto), el('small', {}, 'Lo guardó ' + r.de + ' el ' + (fechaEntera(aISO(r.fecha)) || r.fecha)))); }, reducirMovimiento ? 0 : 380);
}
async function guardarRecuerdo(rec){
  const firma = rec && jsonCanonico(rec);
  const r = await pedirFormulario(rec ? 'Editar el recuerdo' : 'Un recuerdo para el frasco', [
    { nombre: 'texto', etiqueta: 'El momento feliz', tipo: 'textarea', requerido: true, placeholder: 'Ese día que…', valor: rec ? rec.texto : '' },
    { nombre: 'categoria', etiqueta: 'De qué tipo', tipo: 'select', opciones: CATEGORIAS, valor: rec ? rec.categoria : 'Romántico' }, rec ? null : campoQuien('¿Quién lo guarda?'),
  ], { textoOk: rec ? 'Guardar' : 'Echarlo al frasco', borrador: rec ? 'rec:' + firma.length : 'recuerdo' });
  if(!r) return;
  const i = rec ? ubicar(datos.recuerdos, rec, firma) : -1;
  if(i !== -1) Object.assign(datos.recuerdos[i], { texto: r.texto, categoria: r.categoria });
  else { datos.recuerdos.push({ texto: r.texto, categoria: r.categoria, de: quienFirma(r), fecha: deISO(fechaHoyClave()) }); }
  guardar(); pintarFrasco(); avisar(rec ? 'Recuerdo guardado' : 'Quedó en el frasco');
}
async function menuRecuerdo(r){
  const firma = jsonCanonico(r), a = await elegirAccion('Este recuerdo', [{ ico: 'lapiz', texto: 'Editar', valor: 'editar' }, { ico: 'borrar', texto: 'Borrar', peligro: true, valor: 'borrar' }]);
  const i = ubicar(datos.recuerdos, r, firma); if(!a || i === -1) return;
  a === 'editar' ? guardarRecuerdo(datos.recuerdos[i]) : borrarDe('recuerdos', datos.recuerdos[i], 'Recuerdo borrado', pintarFrasco);
}

/* ---------- las razones ---------- */
function pintarRazones(){
  if(!aLaVista('recuerdos/razones')) return;
  const hoy = razonDeHoy();
  cajon().replaceChildren(datos.razones.length ? el('ul', { class: 'lista-larga razones', role: 'list' }, datos.razones.map((r, i) => el('li', { class: hoy && hoy.n === i ? 'es-hoy' : '' }, el('div', {}, r, hoy && hoy.n === i ? el('small', { style: 'font-family:var(--sans);font-style:normal' }, 'La de hoy') : null),
      el('button', { type: 'button', class: 'redondo', 'aria-label': 'Opciones de la razón ' + (i + 1), onclick: async () => {
        const a = await elegirAccion('Esta razón', [{ ico: 'lapiz', texto: 'Editar', valor: 'editar' }, { ico: 'borrar', texto: 'Borrar', peligro: true, valor: 'borrar' }]), j = datos.razones[i] === r ? i : datos.razones.indexOf(r);
        if(!a || j === -1) return;
        a === 'editar' ? editarRazon(j) : borrarDe('razones', r, 'Razón borrada', pintarRazones); } }, dibujo('puntos'))))) : el('p', { class: 'vacio' }, el('b', {}, 'Falta la primera'), 'Parte con «Porque…».'),
    el('button', { type: 'button', class: 'boton suave ancho', style: 'margin-top:12px', onclick: () => editarRazon(-1) }, dibujo('mas_'), 'Agregar una razón'));
}
async function editarRazon(i){
  const vieja = i >= 0 ? datos.razones[i] : null;
  const r = await pedirFormulario(vieja ? 'Editar la razón' : 'Una razón más', [{ nombre: 'r', etiqueta: '¿Por qué amas a ' + (quienSoy() ? laOtraPersona() : 'la otra persona') + '?', tipo: 'textarea', filas: 2, valor: vieja || '', requerido: true, placeholder: 'Porque…' }], { textoOk: vieja ? 'Guardar' : 'Agregar', borrador: 'razon' + i });
  if(!r) return;
  const j = vieja == null ? -1 : datos.razones[i] === vieja ? i : datos.razones.indexOf(vieja);
  if(j !== -1) datos.razones[j] = r.r; else { datos.razones.push(r.r); }
  guardar(); pintarRazones(); avisar(vieja ? 'Razón guardada' : 'Ya son ' + datos.razones.length);
}

/* ---------- las cartas ---------- */
function sobreSVG(abierto, de){
  const c = de === 'Catalina' ? ['#ecd3d8', '#e0bcc4', '#9b4f62'] : ['#ead9b4', '#dcc692', '#7d6030'];
  return '<svg viewBox="0 0 74 56" aria-hidden="true">' + (abierto
    ? '<path d="M5 24 37 3l32 21v27a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="' + c[1] + '"/><rect x="13" y="9" width="48" height="34" rx="2" fill="#fffdf8"/><path d="M20 17h34M20 23h34M20 29h22" stroke="' + c[2] + '" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/><path d="M5 25l25 17a12 12 0 0 0 14 0l25-17v26a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="' + c[0] + '"/>'
    : '<rect x="5" y="8" width="64" height="44" rx="3" fill="' + c[0] + '"/><path d="M5 51l25-21M69 51L44 30" stroke="' + c[1] + '" stroke-width="2"/><path d="M5 11a3 3 0 0 1 3-3h58a3 3 0 0 1 3 3L41 33a7 7 0 0 1-8 0z" fill="' + c[1] + '"/><circle cx="37" cy="32" r="8.5" fill="' + c[2] + '"/><path d="M37 36c-5-3-5-7-2.5-7 1.3 0 2 .7 2.5 1.6.5-.9 1.2-1.6 2.5-1.6C42 29 42 33 37 36z" fill="#fff" fill-opacity=".85"/>') + '</svg>';
}
function pintarCartas(){
  if(!aLaVista('recuerdos/cartas')) return;
  const hoy = fechaHoyClave(), yo = quienSoy(), cartas = datos.cartas.slice().sort((a, b) => (cartaAbrible(b) - cartaAbrible(a)) || String(a.fecha).localeCompare(String(b.fecha)));
  cajon().replaceChildren(cartas.length ? el('div', {}, cartas.map(c => {
    const lista = cartaAbrible(c), leida = c.abierta && c.abierta[laOtraPersona(c.de)], f = lista ? 0 : diasEntre(hoy, c.fecha);
    const sub = !lista ? 'Se abre el ' + fechaEntera(c.fecha) + ', en ' + cuantos(f, 'día', 'días') : leida ? (c.de === yo ? laOtraPersona(c.de) + ' la abrió ' + haceCuanto(leida) : 'De ' + c.de) : c.de === yo ? laOtraPersona(c.de) + ' todavía no la abre' : 'De ' + c.de + '. Lista para abrir';
    return el('button', { type: 'button', class: 'sobre papel', onclick: () => tocarCarta(c) }, deSVG(sobreSVG(lista && !!leida, c.de)), el('div', { class: 'sobre-texto' }, el('b', {}, c.titulo), el('span', {}, sub)), dibujo(lista ? 'sigue' : 'candado'));
  })) : el('p', { class: 'vacio' }, el('b', {}, 'Todavía no hay cartas'), '«Para cuando estés triste», «Para dentro de un año»: se escriben hoy y se abren cuando llegue el día.'),
    el('button', { type: 'button', class: 'boton suave ancho', style: 'margin-top:8px', onclick: () => escribirCarta(null) }, dibujo('carta'), 'Escribir una carta'));
}
async function tocarCarta(c){
  const firma = jsonCanonico(c), yo = quienSoy(), mia = c.de === yo;
  if(cartaAbrible(c)){
    if(yo && !mia && !(c.abierta && c.abierta[yo])){ const i = ubicar(datos.cartas, c, firma); if(i !== -1){ c = datos.cartas[i]; c.abierta = Object.assign({}, c.abierta, { [yo]: new Date().toISOString() }); guardar(); } }
    const a = await abrirHoja((caja, cerrar) => { cabezaHoja(caja, cerrar, c.titulo); caja.append(el('div', { class: 'carta-abierta de-' + (c.de || 'Diego').toLowerCase() }, el('div', { class: 'cuerpo' }, c.mensaje), el('p', { class: 'firma' }, 'Con amor, ' + c.de)),
      el('div', { style: 'text-align:right' }, el('button', { type: 'button', class: 'redondo', 'aria-label': 'Opciones de la carta', onclick: () => cerrar('menu') }, dibujo('puntos')))); });
    pintarCartas();
    if(a !== 'menu') return;
  }else if(!mia) return avisar('Paciencia: se abre el ' + fechaEntera(c.fecha) + '.');
  const f2 = jsonCanonico(c), que = await elegirAccion(c.titulo, [mia ? { ico: 'lapiz', texto: 'Editar', valor: 'editar' } : null, { ico: 'borrar', texto: 'Borrar la carta', peligro: true, valor: 'borrar' }]);
  const i = ubicar(datos.cartas, c, f2); if(!que || i === -1) return;
  if(que === 'editar') return escribirCarta(datos.cartas[i]);
  borrarDe('cartas', datos.cartas[i], 'Carta borrada', pintarCartas);
}
async function escribirCarta(c){
  const firma = c && jsonCanonico(c);
  const r = await pedirFormulario(c ? 'Editar la carta' : 'Una carta', [
    { nombre: 'titulo', etiqueta: 'En el sobre', requerido: true, placeholder: 'Para cuando me extrañes', valor: c ? c.titulo : '', maxlength: 80 },
    { nombre: 'mensaje', etiqueta: 'La carta', tipo: 'textarea', filas: 7, requerido: true, valor: c ? c.mensaje : '' },
    { nombre: 'fecha', etiqueta: 'Se puede abrir desde el', tipo: 'date', requerido: true, patron: /^\d{4}-\d{2}-\d{2}$/, mensajePatron: 'Elige una fecha del calendario.', valor: c ? c.fecha : proximaAnual(INICIO_CLAVE) }, c ? null : campoQuien('¿Quién la escribe?'),
  ], { textoOk: c ? 'Guardar' : 'Cerrar el sobre', borrador: c ? 'carta:' + c.titulo : 'carta', subtitulo: c ? '' : 'Con la fecha de hoy queda lista para abrir cuando haga falta.' });
  if(!r) return;
  const i = c ? ubicar(datos.cartas, c, firma) : -1;
  if(i !== -1) Object.assign(datos.cartas[i], { titulo: r.titulo, mensaje: r.mensaje, fecha: r.fecha });
  else { datos.cartas.push({ titulo: r.titulo, mensaje: r.mensaje, fecha: r.fecha, de: quienFirma(r) }); }
  guardar(); pintarCartas(); pintarLoQueViene(); avisar(c ? 'Carta guardada' : 'Sobre cerrado');
}

/* ---------- antes y ahora ---------- */
async function subirComp(cual){ const src = await pedirFoto(1200, 'comparador'); if(!src) return; datos.antesAhora = Object.assign({}, datos.antesAhora, { [cual]: src }); guardar(); pintarComparador(); avisar('Foto guardada'); }
function pintarComparador(){
  if(!aLaVista('recuerdos/antes')) return;
  const { antes, ahora } = datos.antesAhora || {};
  if(!antes || !ahora) return cajon().replaceChildren(el('p', { class: 'entrada' }, 'Con las dos fotos se arma un comparador que se desliza.'),
    el('div', { class: 'dos-fotos' }, [['antes', antes], ['ahora', ahora]].map(([k, src]) => el('button', { type: 'button', onclick: () => subirComp(k), 'aria-label': (src ? 'Cambiar' : 'Subir') + ' la foto de ' + k }, src ? el('img', { src, alt: conMayuscula(k) }) : dibujo('camara'), el('span', {}, src ? conMayuscula(k) : 'Foto de ' + k)))));
  const caja = el('div', { class: 'comparador' });
  const mover = p => { p = Math.max(0, Math.min(100, p)); caja.style.setProperty('--corte', p + '%'); rango.value = p; };
  const rango = el('input', { type: 'range', min: '0', max: '100', value: '50', 'aria-label': 'Comparar antes y ahora', oninput: ev => mover(Number(ev.target.value)) });
  caja.append(rango, el('img', { src: antes, alt: 'Antes' }), el('img', { src: ahora, alt: 'Ahora', class: 'ahora' }), el('div', { class: 'linea' }, dibujo('flechas')), el('em', { style: 'left:14px' }, 'Antes'), el('em', { style: 'right:14px' }, 'Ahora'));
  const desde = ev => { const c = caja.getBoundingClientRect(); mover((ev.clientX - c.left) / c.width * 100); };
  caja.addEventListener('pointerdown', ev => { caja.setPointerCapture(ev.pointerId); desde(ev); });
  caja.addEventListener('pointermove', ev => { if(caja.hasPointerCapture(ev.pointerId)) desde(ev); });
  cajon().replaceChildren(caja, el('div', { style: 'display:flex;gap:10px;margin-top:16px' }, el('button', { type: 'button', class: 'boton suave chico', onclick: () => subirComp('antes') }, 'Otra de antes'), el('button', { type: 'button', class: 'boton suave chico', onclick: () => subirComp('ahora') }, 'Otra de ahora')));
}

/* ---------- el video ---------- */
function pintarVideo(){
  if(!aLaVista('recuerdos/video')) return;
  const id = idYoutube(datos.videoYoutube), hijos = [];
  if(id) hijos.push(el('iframe', { class: 'video-marco', src: 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1', title: 'Nuestro video', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: true, loading: 'lazy' }));
  else hijos.push(el('p', { class: 'vacio' }, el('b', {}, 'Aquí va nuestro compilado'), 'Súbanlo a YouTube como «no listado» y peguen el enlace: así solo lo ve quien lo tiene.'));
  hijos.push(el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-top:16px' }, el('button', { type: 'button', class: 'boton' + (id ? ' suave' : ''), onclick: ponerYoutube }, id ? 'Cambiar el video' : 'Pegar el enlace'),
    id ? el('button', { type: 'button', class: 'boton suave', onclick: async () => { if(await confirmar('¿Quitar el video?', { peligro: true, textoOk: 'Quitar' })){ datos.videoYoutube = null; guardar(); pintarVideo(); } } }, 'Quitarlo') : null,
    el('button', { type: 'button', class: 'boton suave', onclick: async () => { const [a] = await elegirArchivos({ tipo: 'video/*' }); if(!a) return; const v = el('video', { class: 'video-marco', src: URL.createObjectURL(a), controls: true, playsinline: true }); cajon().prepend(v); v.play().catch(() => {}); avisar('Se ve mientras esté abierta la página: pesa mucho para guardarlo.'); } }, 'Ver uno de este teléfono')));
  cajon().replaceChildren(...hijos);
}
async function ponerYoutube(){
  const r = await pedirFormulario('Nuestro video', [{ nombre: 'link', etiqueta: 'Enlace de YouTube', inputmode: 'url', requerido: true, placeholder: 'https://youtu.be/…', valor: datos.videoYoutube || '', validar: v => idYoutube(v) ? '' : 'Ese enlace no parece de YouTube. Cópialo desde el botón Compartir del video.' }], { textoOk: 'Usar este video' });
  if(r){ datos.videoYoutube = r.link; guardar(); pintarVideo(); }
}
