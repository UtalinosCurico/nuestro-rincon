/* ============================================================
   PIEZAS COMUNES DE LA PORTADA
   Textos seguros, fechas, avisos, ventanas, visor de fotos e imágenes.
   ============================================================ */
const porId = id => document.getElementById(id);
const reducirMovimiento = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const escapar = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const jxEsc = escapar;   // la usa la consola de juegos

/* Crea un elemento: el('p', { class:'x', onclick:f }, 'texto', otroElemento).
   El texto siempre entra como texto, nunca como HTML. */
function el(etiqueta, props, ...hijos){
  const e = document.createElement(etiqueta);
  for(const k of Object.keys(props || {})){
    const v = props[k];
    if(v == null || v === false) continue;
    if(k === 'class') e.className = v;
    else if(k === 'html') e.innerHTML = v;
    else if(k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if(k in e && typeof v !== 'string' && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for(const h of hijos.flat()) if(h != null && h !== false) e.append(h);
  return e;
}
const dibujo = (nombre, clase) => { const t = document.createElement('template'); t.innerHTML = icono(nombre, clase); return t.content.firstChild; };
const deSVG = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

/* Los estados viejos quedaron guardados con entidades HTML («&#10084;»). */
function sinEntidades(s){
  if(!s || !/&[#a-z0-9]+;/i.test(s)) return String(s || '');
  const t = document.createElement('textarea'); t.innerHTML = s; return t.value;
}

/* ---------- fechas ---------- */
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS_SEMANA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const partes = iso => String(iso).split('-').map(Number);
const diaUTC = iso => { const [a, m, d] = partes(iso); return Math.round(Date.UTC(a, m - 1, d) / 86400000); };
const deDiaUTC = n => new Date(n * 86400000).toISOString().slice(0, 10);
const diasEntre = (a, b) => diaUTC(b) - diaUTC(a);
const esFecha = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && !isNaN(diaUTC(iso)) && deDiaUTC(diaUTC(iso)) === iso;
const conMayuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
function fechaBonita(iso){ if(!esFecha(iso)) return ''; const [a, m, d] = partes(iso); return d + ' ' + MESES[m - 1].slice(0, 3) + ' ' + a; }
function fechaEntera(iso){ if(!esFecha(iso)) return ''; const [a, m, d] = partes(iso); return d + ' de ' + MESES[m - 1] + ' de ' + a; }
function diaDeSemana(iso){ return DIAS_SEMANA[new Date(diaUTC(iso) * 86400000).getUTCDay()]; }
function fechaConDia(iso){ const [, m, d] = partes(iso); return diaDeSemana(iso) + ' ' + d + ' de ' + MESES[m - 1]; }
/* Las notas y recuerdos guardan DD/MM/AAAA */
function aISO(ddmmaaaa){ const m = String(ddmmaaaa || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : null; }
function deISO(iso){ const [a, m, d] = String(iso).split('-'); return d + '/' + m + '/' + a; }
const INICIO_CLAVE = '2025-12-28';
const DIA_ANIV = 28;
/* Cuántas veces se ha cumplido un mes desde el 28 de diciembre de 2025. */
function mesesJuntos(iso){
  const [a, m, d] = partes(iso || fechaHoyClave()), [a0, m0] = partes(INICIO_CLAVE);
  return Math.max(0, (a - a0) * 12 + (m - m0) - (d < DIA_ANIV ? 1 : 0));
}
/* El 28 en que se cumplen n meses. */
function fechaDelMes(n){ const [a0, m0] = partes(INICIO_CLAVE); const t = m0 - 1 + n; return (a0 + Math.floor(t / 12)) + '-' + String(t % 12 + 1).padStart(2, '0') + '-28'; }
function esAniversario(iso){ const h = iso || fechaHoyClave(); return h.slice(5) === INICIO_CLAVE.slice(5) && h > INICIO_CLAVE; }
/* La próxima vez que cae ese día y mes (hoy incluido). */
function proximaAnual(iso){
  const hoy = fechaHoyClave(), [, m, d] = partes(iso);
  for(let a = Number(hoy.slice(0, 4)); a < Number(hoy.slice(0, 4)) + 5; a++){
    const c = a + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    if(esFecha(c) && c >= hoy) return c;   // el 29 de febrero espera al bisiesto
  }
  return null;
}
function haceCuanto(t){
  const ms = typeof t === 'number' ? t : Date.parse(t);
  if(!ms) return '';
  const min = Math.floor((Date.now() - ms) / 60000);
  if(min < 1) return 'recién';
  if(min < 60) return 'hace ' + min + ' min';
  const h = Math.floor(min / 60);
  if(h < 24) return 'hace ' + h + ' h';
  const d = Math.floor(h / 24);
  return d === 1 ? 'ayer' : d < 30 ? 'hace ' + d + ' días' : 'hace ' + Math.floor(d / 30) + (Math.floor(d / 30) === 1 ? ' mes' : ' meses');
}
const cuantos = (n, uno, varios) => n.toLocaleString('es-CL') + ' ' + (n === 1 ? uno : varios);
/* Número fijo para un texto: con la fecha adentro, los dos teléfonos eligen
   lo mismo sin tener que ponerse de acuerdo. */
function semillaDe(texto){ let h = 2166136261; for(let i = 0; i < texto.length; i++){ h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }

/* ---------- avisos ---------- */
let avisoTimer = null;
function avisar(msj, accion){
  const a = porId('aviso');
  a.replaceChildren(el('span', {}, msj));
  if(accion) a.append(el('button', { type:'button', onclick: () => { a.classList.remove('visible'); accion.hacer(); } }, accion.texto));
  a.classList.add('visible');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => a.classList.remove('visible'), accion ? 6500 : 3000);
}
/* Borrar sin preguntar, pero con vuelta atrás. */
function borrarDe(clave, elemento, mensaje, repintar){
  const lista = datos[clave], i = lista.indexOf(elemento);
  if(i === -1) return;
  lista.splice(i, 1); guardar(); repintar();
  avisar(mensaje, { texto: 'Deshacer', hacer: () => { datos[clave].splice(Math.min(i, datos[clave].length), 0, elemento); guardar(); repintar(); } });
}

/* ---------- ventanas (sobre <dialog>: el foco, Escape y el botón atrás los
   maneja el navegador) ---------- */
function abrirHoja(construir, op = {}){
  return new Promise(resolver => {
    const caja = el('div', { class: 'hoja-caja' });
    const d = el('dialog', { class: 'hoja' + (op.clase ? ' ' + op.clase : '') }, caja);
    let cerrada = false;
    const cerrar = valor => {
      if(cerrada) return;
      cerrada = true;
      if(op.alCerrar) op.alCerrar(valor);
      d.classList.add('sale');
      const fin = () => { d.close(); d.remove(); if(!document.querySelector('dialog[open]')) document.body.classList.remove('quieto'); resolver(valor); };
      if(reducirMovimiento || document.hidden) fin(); else setTimeout(fin, 150);
    };
    d.addEventListener('cancel', e => { e.preventDefault(); cerrar(null); });
    let abajoAfuera = false;   // solo cierra si el toque empezó y terminó afuera
    d.addEventListener('pointerdown', e => { abajoAfuera = e.target === d; });
    d.addEventListener('click', e => { if(e.target === d && abajoAfuera) cerrar(null); });
    construir(caja, cerrar);
    document.body.append(d);
    document.body.classList.add('quieto');
    d.showModal();
    const foco = caja.querySelector('[autofocus]');
    if(foco) foco.focus(); else { caja.tabIndex = -1; caja.focus({ preventScroll: true }); }
  });
}
function cabezaHoja(caja, cerrar, titulo, sub){
  const id = 'hoja' + (++cabezaHoja.n);
  caja.append(el('div', { class: 'hoja-cab' }, el('h2', { id }, titulo),
    el('button', { type: 'button', class: 'redondo', 'aria-label': 'Cerrar', onclick: () => cerrar(null) }, dibujo('cerrar'))));
  if(sub) caja.append(el('p', { class: 'hoja-sub' }, sub));
  setTimeout(() => { const d = caja.closest('dialog'); if(d) d.setAttribute('aria-labelledby', id); }, 0);
}
cabezaHoja.n = 0;

/* El teclado del iPhone tapa lo que está pegado abajo: se le deja espacio. */
if(window.visualViewport){
  const medir = () => {
    const falta = Math.max(0, window.innerHeight - visualViewport.height - visualViewport.offsetTop);
    document.documentElement.style.setProperty('--teclado', (falta > 80 ? Math.round(falta) : 0) + 'px');
  };
  visualViewport.addEventListener('resize', medir);
}
/* Los cuadros de texto crecen con lo que se escribe. */
function queCrezca(t, tope = 340){
  const medir = () => { t.style.height = 'auto'; t.style.height = Math.min(tope, t.scrollHeight + 3) + 'px'; t.style.overflowY = t.scrollHeight > tope ? 'auto' : 'hidden'; };
  t.addEventListener('input', medir);
  requestAnimationFrame(medir);
  return t;
}

const borradorDe = clave => { try{ return JSON.parse(sessionStorage.getItem('borrador:' + clave) || 'null'); }catch(e){ return null; } };
const anotarBorrador = (clave, v) => { try{ v ? sessionStorage.setItem('borrador:' + clave, JSON.stringify(v)) : sessionStorage.removeItem('borrador:' + clave); }catch(e){} };

/* pedirFormulario(titulo, campos, opciones) → { nombre: valor } o null.
   Si se cierra con algo escrito, queda de borrador para la próxima. */
function pedirFormulario(titulo, campos, op = {}){
  campos = campos.filter(Boolean);
  const claveB = op.borrador || titulo;
  let guardado = false, leer = null;
  return abrirHoja((caja, cerrar) => {
    cabezaHoja(caja, cerrar, titulo, op.subtitulo);
    const previo = borradorDe(claveB);
    const form = el('form', { novalidate: true });
    const entradas = {};
    campos.forEach((c, n) => {
      const id = 'campo' + (++cabezaHoja.n);
      const inicial = previo && previo[c.nombre] != null ? previo[c.nombre] : (c.valor != null ? c.valor : '');
      let input, leerlo;
      if(c.tipo === 'select'){
        const elegido = inicial || c.opciones[0];
        input = el('div', { class: 'chips', role: 'radiogroup', 'aria-labelledby': id });
        c.opciones.forEach(o => input.append(el('button', { type: 'button', class: 'chip' + (PERSONAS.includes(o) ? ' de-' + o.toLowerCase() : ''), role: 'radio', 'aria-checked': String(o === elegido), 'data-v': o,
          onclick: ev => input.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-checked', String(b === ev.currentTarget))) }, o)));
        leerlo = () => { const b = input.querySelector('[aria-checked=true]'); return b ? b.dataset.v : ''; };
        form.append(el('span', { class: 'rotulo', id }, c.etiqueta), input);
      }else{
        input = c.tipo === 'textarea'
          ? el('textarea', { class: 'campo', id, rows: String(c.filas || 3) })
          : el('input', { class: 'campo', id, type: c.tipo || 'text', maxlength: c.maxlength, inputmode: c.inputmode, autocomplete: 'off', max: c.max, min: c.min });
        if(c.placeholder) input.placeholder = c.placeholder;
        input.value = inicial;
        if(n === 0 && c.tipo !== 'date') input.setAttribute('autofocus', '');
        if(c.tipo === 'textarea') queCrezca(input);
        leerlo = () => input.value.trim();
        form.append(el('label', { class: 'rotulo', for: id }, c.etiqueta), input);
      }
      entradas[c.nombre] = { c, input, leer: leerlo };
    });
    leer = () => Object.fromEntries(Object.entries(entradas).map(([k, e]) => [k, e.leer()]));
    const error = el('div', { class: 'error-campo', role: 'alert' });
    if(previo) form.append(el('p', { class: 'hoja-sub', style: 'margin:12px 0 0' }, 'Recuperé lo que habías dejado escrito.'));
    form.append(error, el('div', { class: 'acciones' },
      el('button', { type: 'button', class: 'boton suave', onclick: () => cerrar(null) }, op.textoCancelar || 'Cancelar'),
      el('button', { type: 'submit', class: 'boton' }, op.textoOk || 'Guardar')));
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      for(const { c, input, leer: l } of Object.values(entradas)){
        const v = l();
        const mal = c.requerido && !v ? (c.falta || 'Falta completar «' + c.etiqueta.replace(/ \(.*\)$/, '') + '».') : v && c.patron && !c.patron.test(v) ? c.mensajePatron : v && c.validar ? c.validar(v) : '';
        input.toggleAttribute('aria-invalid', false);
        if(mal){ error.textContent = mal; input.setAttribute('aria-invalid', 'true'); if(input.focus) input.focus(); return; }
      }
      guardado = true;
      cerrar(leer());
    });
    caja.append(form);
  }, { alCerrar: v => {
    if(guardado || !leer){ anotarBorrador(claveB, null); return; }
    const ahora = leer(), escrito = campos.some(c => c.tipo !== 'select' && ahora[c.nombre] && ahora[c.nombre] !== (c.valor || ''));
    anotarBorrador(claveB, escrito ? ahora : null);
  } });
}
/* Quién firma: si el teléfono ya sabe de quién es, no se pregunta. */
const campoQuien = etiqueta => quienSoy() ? null : { nombre: 'de', etiqueta, tipo: 'select', opciones: ['Catalina', 'Diego'] };

function confirmar(titulo, op = {}){
  return abrirHoja((caja, cerrar) => {
    cabezaHoja(caja, cerrar, titulo, op.detalle);
    caja.append(el('div', { class: 'acciones' },
      el('button', { type: 'button', class: 'boton suave', onclick: () => cerrar(false) }, op.textoCancelar || 'Cancelar'),
      el('button', { type: 'button', class: 'boton' + (op.peligro ? ' peligro' : ''), onclick: () => cerrar(true) }, op.textoOk || 'Sí')));
  }).then(v => !!v);
}
/* Menú de acciones: [{ ico, texto, sub, peligro, valor }] → valor o null */
function elegirAccion(titulo, acciones, sub){
  return abrirHoja((caja, cerrar) => {
    cabezaHoja(caja, cerrar, titulo, sub);
    caja.append(el('ul', { class: 'menu', role: 'list' }, acciones.filter(Boolean).map((a, i) => el('li', {},
      el('button', { type: 'button', class: a.peligro ? 'peligroso' : null, onclick: () => cerrar(a.valor !== undefined ? a.valor : i) },
        a.ico ? dibujo(a.ico) : null, el('span', {}, a.texto, a.sub ? el('small', {}, a.sub) : null))))));
  });
}

/* ---------- visor de fotos: se pasa con el dedo ---------- */
function abrirVisor(fotos, inicio, op = {}){
  const barra = el('span', {}), pie = el('p', {}), acciones = el('div', { class: 'visor-acciones' });
  const tira = el('div', { class: 'visor-fotos', tabindex: '0' });
  const d = el('dialog', { class: 'visor', 'aria-label': 'Fotos' },
    el('div', { class: 'visor-barra' }, barra, el('button', { type: 'button', class: 'redondo', 'aria-label': 'Cerrar', onclick: () => cerrar() }, dibujo('cerrar'))),
    tira, el('div', { class: 'visor-pie' }, pie, acciones));
  let i = -1;
  const cerrar = () => { d.close(); d.remove(); document.body.classList.remove('quieto'); };
  const mostrar = n => {
    n = Math.max(0, Math.min(fotos.length - 1, n));
    i = n;
    const f = fotos[i];
    barra.textContent = fotos.length > 1 ? (i + 1) + ' de ' + fotos.length : '';
    pie.textContent = f.caption || '';
    acciones.replaceChildren(...(op.acciones ? op.acciones(f, { cerrar, refrescar: () => mostrar(i), quitar: () => {
      fotos.splice(i, 1);
      if(!fotos.length) return cerrar();
      tira.children[i].remove(); mostrar(Math.min(i, fotos.length - 1));
    } }) : []).filter(Boolean));
  };
  fotos.forEach((f, n) => tira.append(el('figure', {}, el('img', { src: f.src, alt: f.caption || 'Foto de Catalina y Diego', loading: Math.abs(n - inicio) < 2 ? 'eager' : 'lazy', decoding: 'async' }))));
  tira.addEventListener('scroll', () => { const n = Math.round(tira.scrollLeft / (tira.clientWidth || 1)); if(n !== i) mostrar(n); }, { passive: true });
  const ir = n => { if(n < 0 || n >= fotos.length) return; tira.scrollTo({ left: n * tira.clientWidth, behavior: reducirMovimiento ? 'auto' : 'smooth' }); };
  d.addEventListener('keydown', e => { if(e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); } else if(e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); } });
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  document.body.append(d); document.body.classList.add('quieto'); d.showModal();
  tira.scrollLeft = inicio * tira.clientWidth;
  mostrar(inicio);
}

/* ---------- fotos: achicarlas y subirlas ---------- */
function elegirArchivos({ varios = false, tipo = 'image/*' } = {}){
  return new Promise(ok => {
    const input = el('input', { type: 'file', accept: tipo, multiple: varios, style: 'position:fixed;left:-99px;opacity:0' });
    input.addEventListener('change', () => { ok([...input.files]); input.remove(); });
    input.addEventListener('cancel', () => { ok([]); input.remove(); });
    document.body.append(input);
    input.click();
  });
}
async function comprimirImagen(archivo, maxLado, calidad){
  let fuente = null;
  const url = URL.createObjectURL(archivo);
  try{
    fuente = await new Promise((ok, mal) => { const img = new Image(); img.onload = () => ok(img); img.onerror = () => mal(new Error('foto')); img.src = url; });
    const an = fuente.naturalWidth, al = fuente.naturalHeight;
    if(!an || !al) throw new Error('foto');
    const e = Math.min(1, maxLado / Math.max(an, al));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(an * e)); c.height = Math.max(1, Math.round(al * e));
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);   // un PNG transparente no queda negro
    x.drawImage(fuente, 0, 0, c.width, c.height);
    const salida = c.toDataURL('image/jpeg', calidad);
    if(!salida.startsWith('data:image/jpeg')) throw new Error('foto');
    return salida;
  }finally{ URL.revokeObjectURL(url); }
}
let blobNoConfigurado = false;
async function subirImagenRemota(dataUrl, carpeta){
  if(location.protocol === 'file:' || blobNoConfigurado) return dataUrl;
  try{
    const r = await RinconNube.pedir(API_UPLOAD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl, carpeta }), espera: 45000 });
    if(r.status === 501){ blobNoConfigurado = true; return dataUrl; }
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.json()).url || dataUrl;
  }catch(e){
    console.warn('No se pudo subir la foto aparte: queda guardada con el resto.', e);
    return dataUrl;
  }
}
const guardarImagen = async (archivo, maxLado, calidad, carpeta) => subirImagenRemota(await comprimirImagen(archivo, maxLado, calidad), carpeta);

/* Elige una foto, la achica y la sube. Devuelve su dirección, o null. */
async function pedirFoto(maxLado, carpeta){
  const [archivo] = await elegirArchivos();
  if(!archivo) return null;
  avisar('Subiendo la foto…');
  try{ const src = await guardarImagen(archivo, maxLado, .84, carpeta); return src; }
  catch(e){ avisar('Esa foto no se pudo abrir. Prueba con otra, o con una captura de pantalla.'); return null; }
}

/* ---------- estado de la nube ---------- */
function textoNube(){
  if(ultimoEstadoNube === 'llave') return 'A este teléfono le falta la llave';
  if(ultimoEstadoNube === 'error') return 'Sin conexión: lo nuevo queda en este teléfono';
  if(ultimoEstadoNube === 'sync') return 'Guardando…';
  if(ultimoGuardadoRemoto) return 'Todo guardado, ' + haceCuanto(ultimoGuardadoRemoto.getTime());
  return cargaInicialLista ? 'Todo al día' : 'Conectando con la nube…';
}
function marcarNube(){
  document.documentElement.dataset.nube = ultimoEstadoNube;
  document.querySelectorAll('[data-texto-nube]').forEach(e => { e.textContent = textoNube(); });
}
let ultimoErrorNube = 0;
function estadoNube(tipo, texto){
  marcarNube();
  if(tipo === 'error' && texto && Date.now() - ultimoErrorNube > 60000){ ultimoErrorNube = Date.now(); avisar(texto); }
}

/* ---------- confeti ---------- */
function jxConfeti(cantidad, idLienzo){
  const cv = porId(idLienzo || 'jxConfeti');
  if(!cv || reducirMovimiento) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.classList.add('on');            // primero se muestra: escondido mide 0
  const W = cv.clientWidth, H = cv.clientHeight;
  if(!W || !H){ cv.classList.remove('on'); return; }
  cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colores = ['#d8c08f', '#b9985a', '#c98e9b', '#ecd3d8', '#f6f2e8', '#8a9a7b'];
  const ps = Array.from({ length: cantidad || 130 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .4, y: H * .42 + (Math.random() - .5) * 40, vx: (Math.random() - .5) * 9, vy: -6 - Math.random() * 8,
    g: .25 + Math.random() * .12, s: 5 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: colores[Math.floor(Math.random() * colores.length)], vida: 0 }));
  (function anim(){
    x.clearRect(0, 0, W, H);
    let vivos = 0;
    for(const p of ps){
      p.vida++; p.vx *= .99; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      const a = Math.max(0, 1 - p.vida / 120);
      if(a > 0 && p.y < H + 40){ vivos++; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = a; x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); }
    }
    if(vivos) requestAnimationFrame(anim); else { cv.classList.remove('on'); x.clearRect(0, 0, W, H); }
  })();
}
