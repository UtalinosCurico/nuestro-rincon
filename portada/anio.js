/* ============================================================
   NUESTRO AÑO — historias a pantalla completa con lo que guardaron
   ============================================================ */
const ANIO_FONDOS = ['#46523f', '#26305a', '#6f3f4d', '#5e4a22', '#33524f', '#4a3558', '#6b4030', '#2f4a5c'];
let anioSlides = [], anioIdx = 0, anioTimer = null, anioVuelve = null;

/* Lunas llenas de verdad entre dos momentos. */
function lunasLlenas(desde, hasta){
  let n = 0, antes = null;
  for(let t = desde; t <= hasta; t += 6 * 3600000){ const f = faseLunar(new Date(t)); if(antes !== null && antes < .5 && f >= .5) n++; antes = f; }
  return n;
}
function armarAnio(){
  const hoy = fechaHoyClave(), ms = Date.now() - INICIO, dias = Math.floor(ms / 86400000), n = mesesJuntos(hoy), aniv = esAniversario(hoy), anios = Number(hoy.slice(0, 4)) - 2025;
  const lista = k => Array.isArray(datos[k]) ? datos[k] : [], S = [];
  const g = t => el('div', { class: 'anio-grande' }, t), m = t => el('div', { class: 'anio-medio' }, t), p = (...t) => el('p', { class: 'anio-texto' }, ...t);

  S.push(aniv ? [g(cuantos(anios, 'año', 'años')), m('Feliz aniversario'), p('Hoy se cumplen, desde aquel domingo 28 de diciembre a las 17:50.')]
    : [m('Nuestro año, hasta hoy'), g(num(dias)), m('días juntos'), p('Desde aquel domingo 28 de diciembre de 2025, a las 17:50.')]);

  const ver = Math.min(12, n);
  if(ver) S.push([m(ver === 12 ? 'Doce meses, doce flores' : cuantos(ver, 'flor', 'flores') + ', una por mes'),
    el('div', { class: 'anio-flores' }, Array.from({ length: ver }, (_, i) => { const k = n - ver + i + 1, f = deSVG(svgPlantaMes(k, 'abierta')); f.querySelector('.cabeza').style.animation = 'brota 1s cubic-bezier(.22,.8,.3,1) ' + (.25 + i * .22) + 's both'; return f; })),
    p('La de este mes es ' + articuloFlor(florDelMes(n).nombre) + '.')]);

  S.push([m('En ese tiempo hubo'), el('div', { class: 'anio-tabla' }, el('b', {}, num(Math.floor(ms / 3600000))), 'horas', el('b', {}, num(lunasLlenas(INICIO.getTime(), Date.now()))), 'lunas llenas', el('b', {}, num(Math.floor((dias + 1) / 7))), 'domingos', el('b', {}, num(dias)), 'amaneceres')]);

  const fotos = ordenDeFotos().filter(f => f.src);
  if(fotos.length > 1){ const e = fotos.map(f => [semillaDe(f.src + hoy) - (f.fav ? 2e9 : 0), f]).sort((a, b) => a[0] - b[0]).slice(0, fotos.length > 3 ? 4 : 2);
    S.push([el('div', { class: 'anio-collage' }, e.map(x => el('img', { src: x[1].src, alt: x[1].caption || 'Foto de Catalina y Diego', decoding: 'async' }))), m(cuantos(fotos.length, 'foto guardada', 'fotos guardadas'))]); }

  const tl = momentosEnOrden();
  if(tl.length > 1){ const conFoto = tl.filter(x => x.foto).pop();
    S.push([m(cuantos(tl.length, 'momento', 'momentos') + ' en nuestra historia'), conFoto ? el('img', { src: conFoto.foto, alt: conFoto.titulo, style: 'width:min(64vw,270px);aspect-ratio:4/5;object-fit:cover;border:7px solid #fffdf8;border-radius:3px;transform:rotate(-1.5deg);box-shadow:0 14px 34px rgba(0,0,0,.35)' }) : null, p('Empezó con «' + tl[0].titulo + '» y lo último es «' + tl[tl.length - 1].titulo + '».')]); }

  const porMes = {}; cosasConFecha().forEach(c => { const k = c.iso.slice(0, 7); porMes[k] = (porMes[k] || 0) + 1; });
  const lleno = Object.keys(porMes).sort((a, b) => porMes[b] - porMes[a])[0];
  if(lleno && porMes[lleno] > 3) S.push([m('El mes con más recuerdos fue'), g(MESES[Number(lleno.slice(5)) - 1]), p(cuantos(porMes[lleno], 'cosa guardada', 'cosas guardadas') + ' en ' + lleno.slice(0, 4) + '.')]);

  const canciones = lista('canciones'), tema = canciones.find(c => c.destacada) || canciones[0];
  if(tema) S.push([dibujoGrande('musica'), m(tema.titulo), p(tema.artista || ''), tema.motivo ? el('p', { class: 'anio-cita' }, tema.motivo) : null, p('La canción del momento, entre ' + cuantos(canciones.length, 'que nos recuerda', 'que nos recuerdan') + ' al otro.')]);

  const razones = lista('razones'), palabras = [[lista('notas').length, 'notas en el buzón'], [razones.length, 'razones'], [lista('recuerdos').length, 'recuerdos en el frasco'], [lista('cartas').length, 'cartas']].filter(x => x[0] > 1);
  if(palabras.length) S.push([m('Lo que nos escribimos'), el('div', { class: 'anio-tabla' }, palabras.flatMap(x => [el('b', {}, num(x[0])), x[1]])), razones.length ? el('p', { class: 'anio-cita' }, razones[semillaDe(hoy + 'r') % razones.length]) : null]);

  const rs = (datos.preguntaDia && datos.preguntaDia.respuestas) || {}, resp = respondidas(), ambos = resp.filter(f => respuestaDe(rs[f], 'Catalina') && respuestaDe(rs[f], 'Diego'));
  if(ambos.length){ const f = ambos[semillaDe(hoy) % ambos.length], r = rs[f];
    S.push([m(r.pregunta), el('p', { class: 'anio-cita' }, 'Catalina: ' + recorte(r.Catalina, 150)), el('p', { class: 'anio-cita' }, 'Diego: ' + recorte(r.Diego, 150)), p(fechaBonita(f) + (ambos.length > 1 ? '. Han respondido ' + ambos.length + ' juntos.' : ''))]); }

  const metas = lista('metas').concat(lista('suenos'), lista('lugares')), hechas = metas.filter(x => x && x.listo);
  if(hechas.length) S.push([m(cuantos(hechas.length, 'cosa que dijimos y cumplimos', 'cosas que dijimos y cumplimos')), el('ul', { class: 'anio-lista' }, hechas.slice(0, 5).map(x => el('li', {}, x.texto)))]);

  const jugo = PERSONAS.map(q => { const mi = marcaDe('michi', q), ca = marcaDe('casino', q), inv = marcaDe('invernadero', q), t = [mi && mi.nivel > 1 ? 'crió a ' + (mi.nombre || 'Michi') + ' hasta el nivel ' + mi.nivel : '', ca && ca.jugadas ? 'jugó ' + num(ca.jugadas) + ' veces en el casino' : '', inv && inv.herbario ? 'descubrió ' + num(inv.herbario) + ' flores' : ''].filter(Boolean); return t.length ? q + ' ' + t.slice(0, 2).join(' y ') + '.' : ''; }).filter(Boolean);
  if(jugo.length){ const gato = el('div', { style: 'width:150px;position:relative', html: jxPetHTML() }); S.push([gato, m('Y jugamos harto'), ...jugo.map(t => p(t))]); }

  const viene = loQueViene().filter(x => !(aniv && x.iso === hoy)).slice(0, 3), pend = lista('suenos').filter(x => !x.listo).slice(0, 3);
  S.push([m('Y lo que viene'), el('ul', { class: 'anio-lista' }, viene.map(x => el('li', {}, x.titulo + ', ' + (x.iso === hoy ? 'hoy' : 'en ' + cuantos(diasEntre(hoy, x.iso), 'día', 'días')))).concat(pend.map(x => el('li', {}, x.texto)))),
    datos.frase ? el('p', { class: 'anio-cita', style: 'margin-top:10px' }, datos.frase) : null, el('button', { type: 'button', class: 'anio-boton', onclick: cerrarAnio }, 'Volver a nuestro rincón')]);
  return S.map(x => x.filter(Boolean));
}
const dibujoGrande = n => { const d = dibujo(n); d.style.cssText = 'width:54px;height:54px'; return d; };
function pintarAnioSlide(){
  const cont = porId('anioSlide'), anio = porId('anio');
  anio.style.background = ANIO_FONDOS[anioIdx % ANIO_FONDOS.length];
  cont.replaceChildren(...anioSlides[anioIdx]);
  cont.classList.remove('entra'); void cont.offsetWidth; cont.classList.add('entra');
  const largo = cont.textContent.length, dura = Math.min(12, Math.max(6.5, 3.5 + largo / 28));   // más texto, más tiempo
  porId('anioBarras').style.setProperty('--dura', dura + 's');
  porId('anioBarras').replaceChildren(...anioSlides.map((_, i) => el('i', { class: i < anioIdx ? 'vista' : i === anioIdx ? 'actual' : '' }, el('b', {}))));
  clearTimeout(anioTimer);
  const ultima = anioIdx === anioSlides.length - 1;
  if(!ultima && !reducirMovimiento){ anioTimer = setTimeout(() => moverAnio(1), dura * 1000); pintarAnioSlide.fin = Date.now() + dura * 1000; }
  if(esAniversario() && (anioIdx === 0 || ultima)) jxConfeti(150, 'confeti');
}
function moverAnio(d){ const n = anioIdx + d; if(n < 0) return; if(n >= anioSlides.length) return cerrarAnio(); anioIdx = n; pintarAnioSlide(); }
function abrirAnio(){
  anioSlides = armarAnio(); anioIdx = 0; anioVuelve = document.activeElement;
  const a = porId('anio'); a.classList.add('visible'); a.setAttribute('aria-hidden', 'false'); document.body.classList.add('quieto');
  pintarAnioSlide(); porId('anioCerrar').focus({ preventScroll: true });
}
function cerrarAnio(){
  clearTimeout(anioTimer);
  const a = porId('anio'); a.classList.remove('visible', 'pausado'); a.setAttribute('aria-hidden', 'true'); document.body.classList.remove('quieto');
  if(anioVuelve && anioVuelve.focus) anioVuelve.focus({ preventScroll: true });
}
function prepararAnio(){
  const a = porId('anio'); let apoyo = 0, resta = 0;
  // mantener apretado detiene; un toque corto avanza o retrocede
  const parar = () => { if(!a.classList.contains('visible')) return; apoyo = Date.now(); clearTimeout(anioTimer); resta = Math.max(400, (pintarAnioSlide.fin || 0) - Date.now()); a.classList.add('pausado'); };
  const seguir = lado => { a.classList.remove('pausado'); if(Date.now() - apoyo < 260) return moverAnio(lado); if(anioIdx < anioSlides.length - 1 && !reducirMovimiento){ anioTimer = setTimeout(() => moverAnio(1), resta); pintarAnioSlide.fin = Date.now() + resta; } };
  [['anioAtras', -1], ['anioSigue', 1]].forEach(([id, d]) => { const b = porId(id); b.addEventListener('pointerdown', parar); b.addEventListener('pointerup', () => seguir(d)); b.addEventListener('pointercancel', () => seguir(d)); b.addEventListener('contextmenu', e => e.preventDefault()); });
  porId('anioCerrar').addEventListener('click', cerrarAnio);
  document.addEventListener('keydown', e => { if(!a.classList.contains('visible')) return; if(e.key === 'ArrowRight') moverAnio(1); else if(e.key === 'ArrowLeft') moverAnio(-1); else if(e.key === 'Escape') cerrarAnio(); });
}
