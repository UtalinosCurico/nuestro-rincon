/* ============================================================
   PREMIOS DE VERDAD — fichas que se cambian por cosas reales.
   Un canje queda en la nube como vale (`datos.casino.canjes`): lo
   ven los dos teléfonos y lo marca cumplido quien lo debe.
   En la tienda las fichas se descuentan solo si el vale subió bien.
   En la ruleta de antojos el vale ganado se guarda primero en local
   (`C.pendientes`) y se sube en la próxima sincronización: así un
   premio nunca se pierde por falta de señal.
   ============================================================ */
function valeHTML(v, acciones) {
  const cumplido = v.estado === 'cumplido';
  return `<div class="vale ${cumplido ? 'cumplido' : ''}"><span class="emo">${esc(v.e)}</span><div class="v-txt"><b>${esc(v.n)}</b>
    <small>${v.num ? 'N° ' + String(v.num).padStart(4, '0') : 'Guardando…'} · ${new Date(v.t).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })} · lo cumple ${esc(v.para || '—')}</small></div>
    <span class="v-estado">${cumplido ? 'Cumplido' : 'Por cumplir'}</span>${acciones || ''}</div>`;
}
function vistaPremios() {
  const q = quien(), otro = otraDe(q), vales = todosLosVales().slice().reverse(), meta = metaPremio();
  const mios = vales.filter(v => v.de === q), debo = vales.filter(v => v.para === q && v.estado !== 'cumplido');
  const activos = CFG.premios.filter(p => p.activo).sort((a, b) => b.precio - a.precio);
  let h = '';
  if (debo.length) h += `<h2 class="primero">Te toca cumplir</h2>${debo.map(v => valeHTML(v, `<button class="mini-b" data-cumplir="${esc(v.id)}">Ya lo cumplí</button>`)).join('')}`;
  h += `<h2 class="${debo.length ? '' : 'primero'}">Premios de verdad</h2><p class="sub">Cambia fichas por cosas de verdad. ${otro ? esc(otro) + ' los cumple' : 'Tu pareja los cumple'} cuando le muestres el vale.${Nube.lista ? '' : ' <b>Sin conexión: para canjear hace falta internet.</b>'}</p>`;
  h += `<ul class="tienda">${activos.map(p => {
    const falta = p.precio - C.fichas, es = meta && meta.id === p.id && falta > 0;
    return `<li><span class="emo">${esc(p.e)}</span><div><b>${esc(p.n)}</b><small>${esc(p.d)}</small>${falta > 0 ? `<span class="barra"><i style="width:${Math.max(2, Math.min(100, C.fichas / p.precio * 100)).toFixed(1)}%"></i></span><small>Te faltan ${fmt(falta)}</small>` : ''}</div>
      <div class="lado-p"><strong>${fmt(p.precio)}</strong>${falta > 0 ? `<button class="mini-b claro ${es ? 'on' : ''}" data-meta="${esc(p.id)}" aria-pressed="${!!es}">${es ? 'Mi meta' : 'Fijar meta'}</button>` : `<button class="mini-b" data-canjear="${esc(p.id)}">Canjear</button>`}</div></li>`;
  }).join('')}</ul>
  <button class="cinta" data-j="antojos">${sim('regalo')}<div><b>Ruleta de antojos</b><small>${fmt(CFG.antojoPrecio)} fichas el giro: puede salir cualquiera de estos premios</small></div></button>`;
  h += `<h2>Tus vales</h2>${mios.length ? mios.map(v => valeHTML(v)).join('') : '<p class="sub">Todavía no canjeas nada.</p>'}`;
  return h;
}
function conectarPremios() {
  document.querySelectorAll('[data-meta]').forEach(b => b.onclick = () => { C.meta = b.dataset.meta; guardar(); Sonido.play('tap'); aviso('Es tu meta: la verás al entrar'); pintar(); });
  document.querySelectorAll('[data-canjear]').forEach(b => b.onclick = () => {
    const p = CFG.premios.find(x => x.id === b.dataset.canjear); if (!p) return;
    tarjeta(`<div class="emo">${esc(p.e)}</div><h3>¿Canjear ${esc(p.n.toLowerCase())}?</h3><p>Cuesta <b>${fmt(p.precio)} fichas</b>. Te quedarían ${fmt(C.fichas - p.precio)}.</p>
      <button class="grande" id="siCanje">Canjear</button><button class="grande claro" onclick="cerrar()">Todavía no</button>`);
    $('#siCanje').onclick = () => canjear(p);
  });
  document.querySelectorAll('[data-cumplir]').forEach(b => b.onclick = () => cumplirVale(b.dataset.cumplir));
}
async function canjear(p) {
  const q = quien();
  if (!q) return hojaQuien();
  if (C.fichas < p.precio) { cerrar(); aviso('No te alcanzan las fichas'); return; }
  const btn = $('#siCanje'); if (btn) { btn.disabled = true; btn.textContent = 'Canjeando…'; }
  const vale = { id: uid(), premio: p.id, e: p.e, n: p.n, precio: p.precio, de: q, para: otraDe(q), t: Date.now(), estado: 'pendiente', via: 'tienda' };
  let num = 0;
  try {
    await Nube.escribir(R => { R.seq = (R.seq || 0) + 1; num = R.seq; R.canjes.push(Object.assign({}, vale, { num })); });
  } catch (e) { cerrar(); aviso('No se pudo canjear: revisa la conexión'); return; }
  C.fichas -= p.precio; C.canjeado += p.precio; guardar();
  vale.num = num;
  Sonido.play('premio'); confeti(180); vibrar([30, 40, 80]);
  tarjeta(`<div class="ticket"><small>Vale N° ${String(num).padStart(4, '0')}</small><div class="emo">${esc(p.e)}</div><h3>${esc(p.n)}</h3><p>Muéstraselo a <b>${esc(vale.para || 'tu pareja')}</b>: ya le aparece en su teléfono.</p></div>
    <button class="grande" onclick="cerrar();pintar()">¡Listo!</button>`);
}
async function cumplirVale(id) {
  const q = quien();
  try {
    await Nube.escribir(R => { const v = R.canjes.find(x => x.id === id); if (v && v.estado !== 'cumplido') { v.estado = 'cumplido'; v.tc = Date.now(); v.cumplio = q; } });
  } catch (e) { aviso('No se pudo guardar: revisa la conexión'); return; }
  Sonido.play('gana'); aviso('Vale cumplido', 'gana'); guardar(); pintar();
}

/* ---------- la ruleta de antojos ---------- */
let aGiro = 0, aPartes = [], aGirando = null;
const COLORES_ANTOJO = ['#d6463f', '#3b7dd8', '#2fa565', '#e0a02a', '#a55bd0', '#f0803c', '#2ea3a0', '#e0608f', '#7a6a8a'];
function antojosSVG(gajosA) {
  const c = 160, R = 146, t = []; let ang = 0;
  aPartes = [];
  gajosA.forEach((g, i) => {
    const d = g.p * 360; if (d <= 0) return;
    const a0 = (ang - 90) * Math.PI / 180, a1 = (ang + d - 90) * Math.PI / 180, p = a => [c + R * Math.cos(a), c + R * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
    const col = g.premio ? COLORES_ANTOJO[i % COLORES_ANTOJO.length] : '#2b2f38';
    t.push(d >= 359.9 ? `<circle cx="${c}" cy="${c}" r="${R}" fill="${col}"/>` : `<path d="M${c} ${c}L${p(a0)}A${R} ${R} 0 ${d > 180 ? 1 : 0} 1 ${p(a1)}Z" fill="${col}" stroke="#2a1a10" stroke-width="1.5"/>`);
    if (d > 7) t.push(`<text x="160" y="50" font-size="${g.premio ? 25 : 20}" text-anchor="middle" fill="#fff" font-weight="700" transform="rotate(${(ang + d / 2).toFixed(1)} 160 160)">${g.premio ? esc(g.premio.e) : 'Nada'}</text>`);
    aPartes.push({ i, desde: ang, hasta: ang + d }); ang += d;
  });
  return `<svg viewBox="0 0 320 320"><circle cx="160" cy="163" r="157" fill="#000" opacity=".35"/><circle cx="160" cy="160" r="157" fill="url(#gRosa)"/><g class="rueda-giro" id="giroA" style="transform:rotate(${aGiro}deg)">${t.join('')}</g><circle cx="160" cy="160" r="27" fill="url(#gOro)" stroke="#7a4710" stroke-width="3"/>${uso('regalo', 143, 142, 34)}</svg>`;
}
function resolverAntojo() {
  const a = aGirando; if (!a) return; aGirando = null;
  if (!a.g.premio) { pagar(0, a.precio, juegoDe('antojos')); return; }
  const p = a.g.premio, q = quien();
  C.pendientes.push({ id: uid(), premio: p.id, e: p.e, n: p.n, precio: p.precio, de: q, para: otraDe(q), t: Date.now(), estado: 'pendiente', via: 'ruleta' }); guardar();
}
JUEGOS.push({
  id: 'antojos', e: '🎡', n: 'Ruleta de antojos', grupo: 'premios', col: '#7a2c4a', sinApuesta: true, ocupado: () => !!aGirando, alSalir: resolverAntojo,
  info() { const g = gajosAntojos(CFG.premios), pg = g.filter(x => x.premio).reduce((a, x) => a + x.p, 0); return `<p>Si cae en un premio, te llevas el vale y ${esc(otraDe(quien()) || 'tu pareja')} lo cumple. Los gajos miden lo que pesa cada premio.</p>${tablaHTML(g.map(x => [x.premio ? `${esc(x.premio.e)} ${esc(x.premio.n)}` : 'Nada', fmtP(x.p)]))}<p>Ganas algo en ${fmtP(pg)} de los giros.</p>`; },
  escena: () => `<div class="rueda-caja"><div class="puntero"></div>${antojosSVG(gajosAntojos(CFG.premios))}</div><div class="nota-escena" id="nota">${C.fichas < CFG.antojoPrecio ? `Te faltan ${fmt(CFG.antojoPrecio - C.fichas)} fichas` : 'Los gajos miden lo que pesa cada premio'}</div>`,
  boton: () => `Girar<small>${fmt(CFG.antojoPrecio)}</small>`,
  conectar() { if (C.fichas < CFG.antojoPrecio) trabarBoton(true); },
  jugar() {
    if (aGirando) return; if (!quien()) return hojaQuien();
    const precio = CFG.antojoPrecio; if (!apostar(precio)) return aviso('No te alcanzan las fichas');
    const lista = gajosAntojos(CFG.premios), g = elegirPeso(lista, azar), k = lista.indexOf(g), parte = aPartes.find(x => x.i === k) || aPartes[0], dentro = parte.desde + (parte.hasta - parte.desde) * (0.15 + azar() * 0.7), T = ms(5200);
    aGirando = { g, precio }; trabarBoton(true); $('#nota').textContent = '';
    aGiro += 360 * 7 + ((360 - dentro - aGiro) % 360 + 360) % 360;
    const el = $('#giroA'); el.style.transitionDuration = T + 'ms'; el.style.transform = `rotate(${aGiro}deg)`;
    for (let i = 0; i < 30; i++) setTimeout(() => Sonido.play('tic'), T * (1 - Math.pow(1 - i / 30, .42)));
    setTimeout(() => {
      if (!aGirando) return; resolverAntojo(); pintarMandos();
      if (!g.premio) { $('#nota').textContent = 'Nada esta vez'; return; }
      const p = g.premio; Sonido.play('premio'); confeti(200, true); vibrar([30, 40, 80]);
      tarjeta(`<div class="ticket"><small>Ganaste un vale</small><div class="emo">${esc(p.e)}</div><h3>${esc(p.n)}</h3><p>Ya quedó en tus vales. ${esc(otraDe(quien()) || 'Tu pareja')} lo verá en su teléfono.</p></div><button class="grande" onclick="cerrar();irA('premios')">Ver mis vales</button><button class="grande claro" onclick="cerrar()">Seguir</button>`);
      sincronizar(true);
    }, T + 60);
  },
});
