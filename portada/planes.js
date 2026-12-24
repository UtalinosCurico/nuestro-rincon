/* ============================================================
   PLANES — lo que viene y las listas de los dos
   ============================================================ */

/* ---------- lo que viene ---------- */
/* Todo lo que tiene fecha por delante, en una sola lista. `proximoPlan` es el
   plan único de antes; los nuevos van en `planes`. */
function loQueViene(){
  const hoy = fechaHoyClave(), n = mesesJuntos(hoy), v = [];
  const toca = hoy.slice(8) === '28' && n > 0 ? n : n + 1, dia = toca === n ? hoy : fechaDelMes(toca);
  const aniv = dia.slice(5) === INICIO_CLAVE.slice(5) && toca >= 12;
  v.push({ iso: dia, titulo: aniv ? 'Nuestro ' + ordinalAnio(toca / 12 - 1) + ' año' : toca + (toca === 1 ? ' mes juntos' : ' meses juntos'), sub: 'Se abre ' + articuloFlor(florDelMes(toca).nombre).replace(/^una? /, m => m === 'un ' ? 'el ' : 'la ') + ' del jardín', fijo: true });
  (datos.momentosEspeciales || []).forEach(m => {
    if(!esFecha(m.fecha)) return;
    const iso = proximaAnual(m.fecha); if(!iso || (aniv && iso === dia && m.fecha === INICIO_CLAVE)) return;
    const anios = Number(iso.slice(0, 4)) - Number(m.fecha.slice(0, 4));
    v.push({ iso, titulo: m.titulo, sub: m.desc || (m.tipo && m.tipo !== 'Otro' ? m.tipo : ''), anios, especial: m });
  });
  planesConFecha().forEach(p => v.push({ iso: p.fecha, titulo: p.nombre, sub: 'Un plan de los dos', plan: p }));
  (datos.cartas || []).forEach(c => { if(!cartaAbrible(c)) v.push({ iso: c.fecha, titulo: 'Se abre «' + c.titulo + '»', sub: 'Carta de ' + c.de, ir: '#recuerdos/cartas' }); });
  return v.filter(x => x.iso >= hoy).sort((a, b) => a.iso.localeCompare(b.iso));
}
const planesConFecha = () => [datos.proximoPlan].concat(Array.isArray(datos.planes) ? datos.planes : []).filter(p => p && p.nombre && esFecha(p.fecha));
const planesPasados = () => planesConFecha().filter(p => p.fecha < fechaHoyClave());
function filaViene(e, conMenu){
  const f = diasEntre(fechaHoyClave(), e.iso);
  return el('li', {}, el('div', { class: 'faltan' + (f < 2 ? ' hoy' : '') }, f === 0 ? el('b', {}, 'Hoy') : f === 1 ? el('b', {}, 'Mañana') : [el('b', {}, f.toLocaleString('es-CL')), el('small', {}, 'días')]),
    el('div', { class: 'que' }, el('b', {}, e.titulo), el('span', {}, [conMayuscula(fechaConDia(e.iso)), e.sub ? recorte(e.sub, 60) : ''].filter(Boolean).join('. '))),
    conMenu && !e.fijo ? (e.ir ? el('a', { class: 'redondo', href: e.ir, 'aria-label': 'Ver las cartas' }, dibujo('sigue')) : botonMenu(e.titulo, () => menuFecha(e))) : null);
}
function pintarLoQueViene(){
  if(aLaVista('hoy')) porId('vieneHoy').replaceChildren(...loQueViene().slice(0, 2).map(e => filaViene(e)));
  if(!aLaVista('planes')) return;
  porId('viene').replaceChildren(...loQueViene().map(e => filaViene(e, true)));
  const pas = planesPasados()[0], caja = porId('planPasado');
  caja.hidden = !pas;
  if(pas) caja.replaceChildren(el('h3', { style: 'font-size:1.18rem' }, pas.nombre), el('p', { style: 'color:var(--gris);margin:4px 0 14px' }, 'Era el ' + fechaEntera(pas.fecha) + '. ¿Lo hicieron?'),
    el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, el('button', { type: 'button', class: 'boton chico', onclick: () => cerrarPlan(pas, true) }, 'Guardarlo en la historia'), el('button', { type: 'button', class: 'boton suave chico', onclick: () => editarPlan(pas) }, 'Cambiar la fecha'), el('button', { type: 'button', class: 'boton suave chico', onclick: () => cerrarPlan(pas) }, 'Quitarlo')));
}
function quitarPlan(p){
  if(datos.proximoPlan && jsonCanonico(datos.proximoPlan) === jsonCanonico(p)) datos.proximoPlan = null;
  else { const i = ubicar(datos.planes || [], p, jsonCanonico(p)); if(i !== -1) datos.planes.splice(i, 1); }
}
function cerrarPlan(p, aLaHistoria){
  quitarPlan(p);
  if(aLaHistoria) datos.timeline.push({ fecha: p.fecha, titulo: p.nombre, desc: '', foto: null });
  guardar(); pintarLoQueViene();
  avisar(aLaHistoria ? 'Quedó en la historia' : 'Plan quitado', aLaHistoria ? { texto: 'Ver', hacer: () => { location.hash = '#recuerdos/historia'; } }
    : { texto: 'Deshacer', hacer: () => { datos.planes = (datos.planes || []).concat(p); guardar(); pintarLoQueViene(); } });
}
async function menuFecha(e){
  const a = await elegirAccion(e.titulo, [{ ico: 'lapiz', texto: 'Editar', valor: 'editar' }, { ico: 'borrar', texto: 'Borrar', peligro: true, valor: 'borrar' }], e.anios > 0 ? 'Se cumplen ' + cuantos(e.anios, 'año', 'años') + '.' : '');
  if(!a) return;
  if(e.plan) return a === 'editar' ? editarPlan(e.plan) : cerrarPlan(e.plan);
  const i = ubicar(datos.momentosEspeciales, e.especial, jsonCanonico(e.especial)); if(i === -1) return;
  a === 'editar' ? editarFecha(datos.momentosEspeciales[i]) : borrarDe('momentosEspeciales', datos.momentosEspeciales[i], 'Fecha borrada', pintarLoQueViene);
}
async function agregarFecha(){
  const a = await elegirAccion('¿Qué viene?', [{ ico: 'planes', texto: 'Un plan', sub: 'Algo que harán una vez, con su fecha', valor: 'plan' }, { ico: 'estrella', texto: 'Una fecha de todos los años', sub: 'Cumpleaños, aniversarios', valor: 'fecha' }]);
  if(a === 'plan') editarPlan(null); else if(a === 'fecha') editarFecha(null);
}
async function editarPlan(p){
  const r = await pedirFormulario(p ? 'Editar el plan' : 'Un plan', [{ nombre: 'nombre', etiqueta: '¿Qué van a hacer?', requerido: true, valor: p ? p.nombre : '', placeholder: 'Un día en la playa', maxlength: 90 },
    { nombre: 'fecha', etiqueta: '¿Cuándo?', tipo: 'date', requerido: true, valor: p && p.fecha >= fechaHoyClave() ? p.fecha : '', min: fechaHoyClave(), patron: /^\d{4}-\d{2}-\d{2}$/, mensajePatron: 'Elige una fecha del calendario.', validar: v => v < fechaHoyClave() ? 'Esa fecha ya pasó. Elige una de hoy en adelante.' : '' }], { textoOk: p ? 'Guardar' : 'Agregar', borrador: p ? 'plan:' + p.nombre : 'plan' });
  if(!r) return;
  if(p) quitarPlan(p);
  datos.planes = (Array.isArray(datos.planes) ? datos.planes : []).concat({ nombre: r.nombre, fecha: r.fecha });
  guardar(); pintarLoQueViene(); avisar(p ? 'Plan guardado' : 'Plan agregado');
}
async function editarFecha(m){
  const firma = m && jsonCanonico(m);
  const r = await pedirFormulario(m ? 'Editar la fecha' : 'Una fecha de todos los años', [{ nombre: 'titulo', etiqueta: '¿Qué se celebra?', requerido: true, valor: m ? m.titulo : '', placeholder: 'El cumpleaños de…', maxlength: 90 },
    { nombre: 'fecha', etiqueta: 'La primera vez fue el', tipo: 'date', requerido: true, valor: m ? m.fecha : '', patron: /^\d{4}-\d{2}-\d{2}$/, mensajePatron: 'Elige una fecha del calendario.' },
    { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', opciones: ['Aniversario', 'Cumpleaños', 'Viaje', 'Sorpresa', 'Otro'], valor: m ? m.tipo : 'Cumpleaños' }, { nombre: 'desc', etiqueta: 'Un detalle (opcional)', valor: m ? m.desc : '' }], { textoOk: m ? 'Guardar' : 'Agregar', borrador: m ? 'fecha:' + m.titulo : 'fecha' });
  if(!r) return;
  const i = m ? ubicar(datos.momentosEspeciales, m, firma) : -1;
  if(i !== -1) Object.assign(datos.momentosEspeciales[i], r); else { datos.momentosEspeciales = datos.momentosEspeciales || []; datos.momentosEspeciales.push(r); }
  guardar(); pintarLoQueViene(); avisar('Fecha guardada');
}

/* ---------- las listas ---------- */
const LISTAS = {
  suenos: { titulo: 'Sueños', ico: 'sueno', check: true, pide: 'Un sueño grande', vacio: ['Sin sueños anotados', 'Los grandes también se escriben: un viaje, una casa, un perro.'], hecho: 'cumplido' },
  metas: { titulo: 'Metas', ico: 'meta', check: true, pide: 'Una meta cercana', vacio: ['Sin metas por ahora', 'Algo que puedan cumplir este mes.'], hecho: 'cumplida' },
  series: { titulo: 'Series y películas', ico: 'serie', check: true, pide: 'Algo para ver juntos', vacio: ['Nada por ver', 'Anoten la próxima antes de que se les olvide.'], hecho: 'vista' },
  lugares: { titulo: 'Lugares', ico: 'lugar', check: true, pide: 'Un lugar para conocer', vacio: ['Sin lugares anotados', '¿Dónde les gustaría ir?'], hecho: 'visitado' },
  regalosCatalina: { titulo: 'Le gusta a Catalina', ico: 'regalo', pide: 'Algo que le gustaría', vacio: ['Sin ideas todavía', 'Pistas para cuando llegue el momento de regalar.'] },
  regalosDiego: { titulo: 'Le gusta a Diego', ico: 'regalo', pide: 'Algo que le gustaría', vacio: ['Sin ideas todavía', 'Pistas para cuando llegue el momento de regalar.'] },
};
let listaAbierta = (() => { try{ const k = localStorage.getItem('rinconLista'); return k && LISTAS[k] ? k : 'metas'; }catch(e){ return 'metas'; } })();
function pintarPlanes(){
  if(!aLaVista('planes')) return;
  pintarLoQueViene();
  porId('pestanas').replaceChildren(...Object.keys(LISTAS).map(k => { const faltan = (datos[k] || []).filter(x => !x.listo).length;
    return el('button', { type: 'button', class: 'chip', role: 'tab', id: 'tab-' + k, 'aria-selected': String(k === listaAbierta), 'aria-controls': 'listaPlanes', onclick: ev => { listaAbierta = k; try{ localStorage.setItem('rinconLista', k); }catch(e){} pintarPlanes(); porId('tab-' + k).scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducirMovimiento ? 'auto' : 'smooth' }); } },
      LISTAS[k].titulo, faltan ? el('span', { style: 'opacity:.75' }, String(faltan)) : null); }));
  pintarLista(listaAbierta);
}
function pintarLista(k){
  if(!aLaVista('planes') || k !== listaAbierta) return;
  const cfg = LISTAS[k], caja = porId('listaPlanes'), campo = caja.querySelector('.agregar input');
  const previo = campo && caja.dataset.k === k ? campo.value : '', enfocado = campo && document.activeElement === campo;
  caja.dataset.k = k; caja.setAttribute('aria-labelledby', 'tab-' + k);
  const cosas = datos[k] || [], pend = cosas.filter(x => !x.listo), hechas = cosas.filter(x => x.listo);
  const fila = x => { const id = 'item' + (++pintarLista.n);
    return el('li', { class: x.listo ? 'hecho' : '' }, cfg.check ? el('label', { for: id }, el('input', { type: 'checkbox', id, checked: !!x.listo, onchange: ev => marcarItem(k, x, ev.target.checked) }), el('span', {}, x.texto)) : el('span', { class: 'texto' }, x.texto), botonMenu(x.texto, () => menuItem(k, x))); };
  const entrada = el('input', { class: 'campo', placeholder: cfg.pide, 'aria-label': cfg.pide, maxlength: '140', enterkeyhint: 'done' });
  entrada.value = previo;
  caja.replaceChildren(el('form', { class: 'agregar', onsubmit: ev => { ev.preventDefault(); const t = entrada.value.trim(); if(!t) return entrada.focus(); entrada.value = ''; datos[k] = datos[k] || []; datos[k].push(cfg.check ? { texto: t, listo: false } : { texto: t }); guardar(); pintarPlanes(); caja.querySelector('.agregar input').focus(); } }, entrada, el('button', { type: 'submit', class: 'boton', 'aria-label': 'Agregar' }, dibujo('mas_'))),
    pend.length ? el('ul', { class: 'plan-lista', role: 'list' }, pend.map(fila)) : el('p', { class: 'vacio' }, el('b', {}, hechas.length ? 'Todo listo por aquí' : cfg.vacio[0]), hechas.length ? 'Ya pueden anotar lo que sigue.' : cfg.vacio[1]),
    ...(hechas.length ? [el('details', { class: 'cumplidos', open: pintarLista.abiertos[k], ontoggle: ev => { pintarLista.abiertos[k] = ev.target.open; } }, el('summary', {}, dibujo('baja'), cuantos(hechas.length, cfg.hecho, cfg.hecho + 's')), el('ul', { class: 'plan-lista', role: 'list' }, hechas.map(fila)))] : []));
  if(enfocado) caja.querySelector('.agregar input').focus();
}
pintarLista.n = 0; pintarLista.abiertos = {};
function marcarItem(k, x, listo){
  const i = ubicar(datos[k], x, jsonCanonico(x)); if(i === -1) return pintarLista(k);
  const y = datos[k][i];
  y.listo = listo;
  if(listo) y.cuando = fechaHoyClave(); else delete y.cuando;
  guardar(); jxVibrar(14);
  setTimeout(pintarPlanes, reducirMovimiento ? 0 : 320);   // que se alcance a ver el visto
  if(!listo) return;
  if(k === 'suenos' || k === 'metas') jxConfeti(90, 'confeti');
  if(k === 'suenos' || k === 'lugares' || k === 'metas') avisar(k === 'suenos' ? '¡Un sueño cumplido!' : k === 'metas' ? '¡Meta cumplida!' : '¡Un lugar menos en la lista!', { texto: 'Guardarlo en la historia', hacer: () => { datos.timeline.push({ fecha: fechaHoyClave(), titulo: y.texto, desc: '', foto: null }); guardar(); avisar('Quedó en la historia'); } });
}
async function menuItem(k, x){
  const firma = jsonCanonico(x), a = await elegirAccion(recorte(x.texto, 60), [{ ico: 'lapiz', texto: 'Editar', valor: 'editar' }, LISTAS[k].check && !x.listo && k !== 'series' ? { ico: 'planes', texto: 'Ponerle fecha', sub: 'Pasa a «Lo que viene»', valor: 'fecha' } : null, { ico: 'borrar', texto: 'Borrar', peligro: true, valor: 'borrar' }], x.listo && x.cuando ? 'Listo el ' + fechaEntera(x.cuando) + '.' : '');
  const i = ubicar(datos[k], x, firma); if(!a || i === -1) return;
  const y = datos[k][i];
  if(a === 'borrar') return borrarDe(k, y, 'Borrado de la lista', pintarPlanes);
  if(a === 'fecha'){
    const r = await pedirFormulario('¿Cuándo?', [{ nombre: 'fecha', etiqueta: y.texto, tipo: 'date', requerido: true, min: fechaHoyClave(), validar: v => v < fechaHoyClave() ? 'Esa fecha ya pasó. Elige una de hoy en adelante.' : '' }]);
    if(r){ datos.planes = (datos.planes || []).concat({ nombre: y.texto, fecha: r.fecha }); guardar(); pintarLoQueViene(); avisar('Quedó en «Lo que viene»'); }
    return;
  }
  const r = await pedirFormulario('Editar', [{ nombre: 't', etiqueta: LISTAS[k].titulo, valor: y.texto, requerido: true, maxlength: 140 }], { borrador: 'item:' + y.texto });
  const j = ubicar(datos[k], y, firma);
  if(r && j !== -1){ datos[k][j].texto = r.t; guardar(); pintarPlanes(); }
}
