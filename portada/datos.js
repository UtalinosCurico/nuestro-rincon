/* ============================================================
   DATOS Y SINCRONIZACIÓN DE LA PORTADA
   `datos` es todo el contenido de la página. Vive en localStorage (rápido y
   sirve sin señal) y en Neon a través de /api/estado (lo ven los dos).
   ============================================================ */
const INICIO = new Date(2025, 11, 28, 17, 50, 0); // 28 dic 2025, 17:50 (meses 0-11)
const CLAVE_GUARDADO = 'nuestroRinconCyD_v2';
const CLAVE_PENDIENTE = 'nuestroRincon_pendiente_v1';
const API_ESTADO = '/api/estado';
const API_BACKUPS = '/api/backups';
const API_UPLOAD = '/api/upload';
const API_ENTRAR = '/api/entrar';
const ES_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.local)$/.test(location.hostname);
const PERSONAS = ['Catalina', 'Diego'];

/* Contenido inicial: solo se ve en una base recién creada o sin señal. */
let datos = {
  frase: 'Te elijo hoy y por el resto de mi vida',
  fondoHero: null,
  videoYoutube: null,
  oscuro: false,
  pin: null, // 4 dígitos: símbolo de privacidad, no seguridad real

  fotos: [],
  antesAhora: { antes: null, ahora: null },
  timeline: [
    { fecha: '2025-12-28', titulo: 'Empezamos esta historia', desc: 'A las 17:50, ese domingo cambió todo.', foto: null },
  ],
  momentosEspeciales: [
    { fecha: '2025-12-28', titulo: 'Nuestro aniversario', desc: 'El día que empezó todo.', tipo: 'Aniversario' },
  ],
  razones: [
    'Porque tu risa arregla cualquier día',
    'Porque amas las flores tanto como yo te amo a ti',
  ],
  canciones: [
    { titulo: 'Te Quiero Tanto', artista: 'Kevin Kaarl', motivo: 'El tema de nuestra página', link: '', de: 'Diego', destacada: true },
  ],
  recuerdos: [
    { texto: 'El día que empezamos: 28 de diciembre, 17:50.', categoria: 'Romántico', de: 'Diego', fecha: '28/12/2025' },
  ],
  cartas: [],
  suenos: [
    { texto: 'Viajar juntos fuera de Chile', listo: false },
    { texto: 'Tener nuestro propio espacio lleno de flores', listo: false },
  ],
  metas: [
    { texto: 'Ver el atardecer en la playa', listo: false },
    { texto: 'Hacer un picnic entre flores', listo: false },
  ],
  proximoPlan: null, // { nombre: 'Viaje a la playa', fecha: '2026-09-15' }
  regalosCatalina: [{ texto: 'Flores (siempre flores)' }],
  regalosDiego: [{ texto: 'Algo para sus juegos' }],
  series: [],
  lugares: [{ texto: 'Un campo de flores en primavera', listo: false }],
  estados: { Catalina: '', Diego: '' },
  preguntaDia: { fecha: null, texto: null, usadas: [], respuestas: {} },
  notas: [],
  juegos: {
    monedas: 0,
    mascota: { nombre: 'Michi', xp: 0, equipado: { sombrero: null, accesorio: null, fondo: 'fondo:pradera' } },
    comprados: ['fondo:pradera'],
    diario: { ultimo: null, racha: 0 },
  },
};

/* ---------- quién usa este teléfono ----------
   La misma clave que leen los juegos. No se sincroniza: es de cada aparato. */
function quienSoy(){
  try{ const q = localStorage.getItem('rinconQuien'); return PERSONAS.includes(q) ? q : null; }catch(e){ return null; }
}
function fijarQuien(q){ try{ localStorage.setItem('rinconQuien', q); }catch(e){} }
const laOtraPersona = q => PERSONAS.find(p => p !== (q || quienSoy())) || PERSONAS[0];

/* ---------- fechas: el día es el de Chile ----------
   Al publicar, Vercel abre la portada en un navegador en UTC para sacarle una
   foto, y de noche allá ya es mañana (el 10-nov-2026 eso cambió la pregunta
   del día). Un teléfono de viaje haría lo mismo. */
const FECHA_CHILE = (() => {
  try{ return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }); }
  catch(e){ return null; }
})();
function fechaClaveDe(h){
  if(FECHA_CHILE){
    try{
      const p = {};
      for(const parte of FECHA_CHILE.formatToParts(h)) p[parte.type] = parte.value;
      if(p.year && p.month && p.day) return p.year + '-' + p.month + '-' + p.day;
    }catch(e){}
  }
  return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
}
const fechaHoyClave = () => fechaClaveDe(new Date());

/* ============================================================
   GUARDAR
   ============================================================ */
/* Ramas de los juegos con página propia. Cada juego sube la suya; la portada
   no las baja ni las sube NUNCA: pesan más que todo lo demás junto, y subir
   una copia vieja borraría lo que el juego guardó después. */
const CLAVES_DE_JUEGOS = ['invernadero', 'observatorio', 'michi', 'pesadillas', 'metro', 'expediente', 'casino'];
function sinRamasDeJuegos(obj){
  for(const k of CLAVES_DE_JUEGOS) if(obj && k in obj) delete obj[k];
  return obj;
}

let temporizadorGuardado = null;
let guardandoRemoto = false;
let ultimoGuardadoRemoto = null;
let ultimoEstadoNube = 'idle';     // idle | sync | ok | error | llave
let fechaRemotaConocida = null;    // updatedAt de la última lectura completa
let ultimaActividad = 0;           // para sondear más seguido cuando hay conversación

/* Por cada rama: cómo estaba en Neon la última vez que se supo (`baseDe`, en
   JSON canónico) y su versión según el servidor. Con eso se sube solo lo que
   cambió y, si el otro guardó antes, se mezcla en vez de pisar. */
let baseDe = Object.create(null);
let versionDe = Object.create(null);
let conVersiones = false;

/* CANDADO DE ARRANQUE — la regla más importante de todo el archivo.
   Mientras no sepamos qué hay en Neon, NADA sube. El 29-jun-2026 un aparato
   con localStorage vacío subió sus valores por defecto y borró la página. */
let cargaInicialLista = false;
let reintentoCargaInicial = 0;

function cargar(){
  try{
    const crudo = localStorage.getItem(CLAVE_GUARDADO);
    if(crudo){ const d = JSON.parse(crudo); if(d && typeof d === 'object') datos = Object.assign(datos, d); }
  }catch(e){}
  sinRamasDeJuegos(datos);
  for(const k of Object.keys(datos)) baseDe[k] = jsonCanonico(datos[k]);
  /* Lo que se escribió sin señal y no alcanzó a subir: se guarda junto con la
     versión de la que partió, para mezclarlo bien cuando vuelva la nube. */
  try{
    const p = JSON.parse(localStorage.getItem(CLAVE_PENDIENTE) || 'null');
    if(p && typeof p === 'object') for(const k of Object.keys(p)){
      if(CLAVES_DE_JUEGOS.includes(k) || !p[k] || !('mio' in p[k])) continue;
      datos[k] = p[k].mio; baseDe[k] = p[k].base === null ? undefined : p[k].base;
    }
  }catch(e){}
}

function ramasCambiadas(){
  const c = [];
  for(const k of Object.keys(datos)) if(!CLAVES_DE_JUEGOS.includes(k) && jsonCanonico(datos[k]) !== baseDe[k]) c.push(k);
  return c;
}
function guardarAqui(){
  try{ localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datos)); }catch(e){}
  try{
    const cs = ramasCambiadas();
    if(!cs.length) localStorage.removeItem(CLAVE_PENDIENTE);
    else localStorage.setItem(CLAVE_PENDIENTE, JSON.stringify(Object.fromEntries(cs.map(k => [k, { base: baseDe[k] === undefined ? null : baseDe[k], mio: datos[k] }]))));
  }catch(e){}
}
function guardar(){
  guardarAqui();
  ultimaActividad = Date.now();
  if(typeof pintarStats === 'function') pintarStats();
  programarGuardadoRemoto();
}

function programarGuardadoRemoto(espera = 700){
  if(location.protocol === 'file:') return;
  clearTimeout(temporizadorGuardado);
  if(!cargaInicialLista){   // subirá solo cuando termine la carga inicial
    if(ultimoEstadoNube !== 'llave') estadoNube('', 'Esperando la nube…');
    return;
  }
  temporizadorGuardado = setTimeout(guardarRemoto, espera);
}

async function guardarRemoto(){
  if(!cargaInicialLista) return;   // segundo cerrojo, por si alguien llama directo
  if(guardandoRemoto){ programarGuardadoRemoto(); return; }
  guardandoRemoto = true;
  ultimoEstadoNube = 'sync';
  let repetir = 0;
  try{
    for(let vuelta = 0; vuelta < 6; vuelta++){
      const claves = ramasCambiadas();
      if(!claves.length){ if(ultimoEstadoNube !== 'ok'){ ultimoEstadoNube = 'ok'; marcarNube(); } return; }
      const cambios = {}, firmas = {}, base = {};
      for(const k of claves){ cambios[k] = datos[k]; firmas[k] = jsonCanonico(datos[k]); base[k] = versionDe[k] || null; }
      marcarNube();
      const cuerpo = JSON.stringify(conVersiones ? { data: cambios, base } : { data: cambios });
      const r = await RinconNube.pedir(API_ESTADO, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo, espera: 30000,
        keepalive: cuerpo.length < 50000,   // si se va a un juego justo después de escribir, igual termina de subir
      });
      const j = await r.json().catch(() => ({}));
      if(r.status === 401){ ultimoEstadoNube = 'llave'; marcarNube(); return; }
      if(r.status === 409 && j.conflicto){
        // el otro guardó antes: se juntan las dos versiones y se sube de nuevo
        const antes = JSON.parse(JSON.stringify(datos));
        if(recibir(j.data || {}, j.versiones || {}, claves).length && typeof contarNovedades === 'function') contarNovedades(antes, datos, false);
        continue;
      }
      if(r.status === 409){
        // El servidor frenó un guardado que habría borrado el contenido.
        console.warn('Guardado rechazado por seguridad:', j.motivo || '');
        ultimoEstadoNube = 'error';
        estadoNube('error', 'Guardado bloqueado para no borrar contenido', true);
        for(const k of claves) datos[k] = baseDe[k] === undefined ? datos[k] : JSON.parse(baseDe[k]);
        fechaRemotaConocida = null;
        guardarAqui(); repintarTodo();
        setTimeout(() => cargarRemoto(), 50);
        return;
      }
      if(!r.ok) throw new Error('HTTP ' + r.status);
      for(const k of claves){ baseDe[k] = firmas[k]; if(j.versiones) versionDe[k] = j.versiones[k] || null; }
      // Otro aparato pudo guardar otras ramas justo antes: la próxima consulta
      // relee en vez de confiar en la fecha.
      fechaRemotaConocida = null;
      ultimoGuardadoRemoto = new Date();
      ultimoEstadoNube = 'ok';
      guardarAqui();
      estadoNube('ok', 'Guardado', true);
      return;
    }
    repetir = 1500;
  }catch(error){
    console.warn('No se pudo sincronizar. Queda guardado aquí y se reintenta.', error);
    ultimoEstadoNube = 'error';
    estadoNube('error', 'Sin conexión: quedó guardado en este teléfono', true);
    repetir = 8000;
  }finally{
    guardandoRemoto = false;
    if(repetir) programarGuardadoRemoto(repetir);
  }
}

/* Mete en `datos` lo que llegó de la nube. Si aquí había cambios sin subir en
   esa misma rama, los mezcla. Devuelve las ramas que cambiaron en pantalla. */
function recibir(data, versiones, pedidas){
  const cambiadas = [];
  sinRamasDeJuegos(data);
  for(const k of Object.keys(data)){
    const llega = jsonCanonico(data[k]), aqui = jsonCanonico(datos[k]);
    if(llega !== baseDe[k]){
      const base = baseDe[k] === undefined ? undefined : JSON.parse(baseDe[k]);
      const queda = aqui === baseDe[k] || datos[k] === undefined ? data[k] : fusionarRama(k, base, datos[k], data[k]);
      baseDe[k] = llega;
      if(jsonCanonico(queda) !== aqui){ datos[k] = queda; cambiadas.push(k); }
    }
  }
  if(versiones) for(const k of (pedidas || Object.keys(versiones))) versionDe[k] = versiones[k] || null;
  if(cambiadas.length) repintarClaves(cambiadas);
  guardarAqui();
  return cambiadas;
}

async function cargarRemoto(opciones = {}){
  const inicial = !cargaInicialLista;
  if(location.protocol === 'file:'){ cargaInicialLista = true; return; }
  if(guardandoRemoto && !inicial) return;
  try{
    // Consulta barata: si nadie guardó desde la última lectura, no se baja nada.
    if(!inicial && fechaRemotaConocida && !opciones.completo){
      const r0 = await RinconNube.pedir(API_ESTADO + '?solo=fecha');
      if(r0.ok){
        const f = await r0.json().catch(() => null);
        if(f && f.updatedAt && f.updatedAt === fechaRemotaConocida){ if(ultimoEstadoNube === 'error' && !ramasCambiadas().length){ ultimoEstadoNube = 'ok'; marcarNube(); } return; }
      }
    }
    const r = await RinconNube.pedir(API_ESTADO + '?sin=' + CLAVES_DE_JUEGOS.join(','), { headers: { 'Accept': 'application/json' } });
    if(r.status === 401){ ultimoEstadoNube = 'llave'; marcarNube(); if(typeof pedirLlave === 'function') pedirLlave(); return; }
    if(!r.ok) throw new Error('HTTP ' + r.status);
    const remoto = await r.json();
    if(guardandoRemoto && !inicial) return;   // empezó a subir mientras bajaba: se relee después
    const data = (remoto && remoto.data && typeof remoto.data === 'object' && !Array.isArray(remoto.data)) ? remoto.data : {};
    const antes = JSON.parse(JSON.stringify(datos));
    conVersiones = !!(remoto && remoto.versiones);
    const cambiadas = recibir(data, remoto.versiones);
    if(remoto.updatedAt){
      fechaRemotaConocida = remoto.updatedAt;
      if(cambiadas.length || !ultimoGuardadoRemoto) ultimoGuardadoRemoto = new Date(remoto.updatedAt);
    }
    ultimoEstadoNube = 'ok'; marcarNube();
    if(inicial){ cargaInicialLista = true; if(typeof alAbrirNube === 'function') alAbrirNube(); }
    if(cambiadas.length){
      ultimaActividad = Date.now();
      if(typeof contarNovedades === 'function') contarNovedades(antes, datos, inicial);
    }
    if(ramasCambiadas().length) programarGuardadoRemoto(inicial ? 200 : 700);
  }catch(error){
    console.warn('No se pudo leer la nube. Se usa la copia de este teléfono.', error);
    ultimoEstadoNube = 'error'; marcarNube();
    if(inicial){
      // No abrimos el candado: preferimos no sincronizar antes que borrar.
      reintentoCargaInicial++;
      if(reintentoCargaInicial === 1) estadoNube('error', 'Sin conexión: se ve lo último guardado aquí', true);
      setTimeout(() => { if(!cargaInicialLista) cargarRemoto(); }, Math.min(30000, 1000 * Math.pow(2, reintentoCargaInicial)));
    }
  }
}

/* Qué repintar cuando cambia cada rama. Repintar todo recargaba los
   reproductores de música cada vez que el otro dejaba una nota. */
const PINTAR_POR_CLAVE = {
  frase: () => pintarHero(), fondoHero: () => aplicarFondo(), oscuro: () => aplicarTema(), pin: () => prepararBienvenida(),
  preguntaDia: () => { pintarPregunta(); pintarRespuestas(); }, estados: () => pintarEstados(), notas: () => pintarNotas(),
  razones: () => { pintarRazones(); pintarParaHoy(); }, fotos: () => { pintarFotos(); pintarParaHoy(); }, timeline: () => { pintarTimeline(); pintarParaHoy(); },
  antesAhora: () => pintarComparador(), videoYoutube: () => pintarVideo(), canciones: () => pintarCanciones(),
  recuerdos: () => pintarFrasco(), cartas: () => { pintarCartas(); pintarLoQueViene(); }, momentosEspeciales: () => pintarLoQueViene(), proximoPlan: () => pintarLoQueViene(), planes: () => pintarLoQueViene(),
  juegos: () => pintarJuegos(),
};
function repintarClaves(claves){
  for(const k of claves){
    try{
      if(PINTAR_POR_CLAVE[k]) PINTAR_POR_CLAVE[k]();
      else if(LISTAS[k]) pintarLista(k);
    }catch(e){ console.warn('No se pudo repintar', k, e); }
  }
  try{ pintarStats(); }catch(e){}
}
function repintarTodo(){ repintarClaves(Object.keys(PINTAR_POR_CLAVE).concat(Object.keys(LISTAS))); }

/* Encuentra de nuevo un elemento después de un formulario: mientras estaba
   abierto pudo llegar otra versión de la lista desde la nube. */
function ubicar(lista, elemento, firma){
  const i = lista.indexOf(elemento);
  return i !== -1 ? i : lista.findIndex(x => jsonCanonico(x) === firma);
}

/* Sondeo: cada minuto; cada 12 s si hubo movimiento hace poco (los dos adentro
   conversando) y nada con la pestaña escondida. */
function empezarSincronizacion(){
  cargarRemoto();
  let ultimo = Date.now();
  setInterval(() => {
    if(document.visibilityState !== 'visible' || !cargaInicialLista) return;
    const cada = Date.now() - ultimaActividad < 4 * 60000 ? 12000 : 60000;
    if(Date.now() - ultimo >= cada - 500){ ultimo = Date.now(); cargarRemoto(); }
  }, 6000);
  document.addEventListener('visibilitychange', () => {
    if(document.visibilityState === 'visible'){ ultimo = Date.now(); cargarRemoto(); }
    else if(cargaInicialLista && !guardandoRemoto && ramasCambiadas().length) guardarRemoto();   // no esperar los 700 ms si se va
  });
  window.addEventListener('online', () => { cargarRemoto(); });
}
