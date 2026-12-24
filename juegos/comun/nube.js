/* ============================================================
   LA NUBE, UNA SOLA VEZ PARA TODOS
   La usan la portada y los juegos. Cada juego escribe su rama (`datos.michi`,
   `datos.casino`…), que comparten los dos: cada persona cambia solo lo suyo,
   pero la rama se sube entera.

   Antes se releía justo antes de subir. Achicaba el riesgo, no lo quitaba: si
   los dos guardaban en el mismo segundo, el segundo borraba lo del primero.
   Ahora cada lectura trae la versión de la rama y cada subida la devuelve: si
   alguien guardó entremedio, el servidor no toca nada (409) y aquí se vuelve
   a leer, se aplica el cambio encima de lo nuevo y se sube otra vez.
   ============================================================ */
var RinconNube = (() => {
  const API = '/api/estado';
  const ESPERA_MAX = 15000;       // en el metro, mejor fallar que quedar colgado
  const INTENTOS = 5;
  const versiones = Object.create(null);
  let avisada = false;

  /* fetch con tope de tiempo. Un 401 significa que este teléfono todavía no
     tiene la llave: se avisa una vez y el juego sigue guardando aquí. */
  async function pedir(url, op = {}) {
    const corte = typeof AbortController === 'function' ? new AbortController() : null;
    const t = corte && setTimeout(() => corte.abort(), op.espera || ESPERA_MAX);
    try {
      const r = await fetch(url, Object.assign({ cache: 'no-store' }, op, corte ? { signal: corte.signal } : {}));
      if (r.status === 401) avisarLlave();
      return r;
    } finally { if (t) clearTimeout(t); }
  }

  function avisarLlave() {
    if (avisada) return;
    avisada = true;
    try { window.dispatchEvent(new CustomEvent('rincon:llave')); } catch (e) { /* nada */ }
    if (document.getElementById('bienvenida')) return;   // la portada la pide a su manera
    const d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;margin:0 auto;max-width:420px;' +
      'display:flex;gap:10px;align-items:center;background:#2b2922;color:#f3eee4;border-radius:16px;padding:12px 14px;font:400 15px/1.35 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    d.innerHTML = '<span style="flex:1">Lo nuevo se guarda en este teléfono. Para subirlo falta la llave del rincón.</span>' +
      '<a href="/#llave" style="color:#2b2922;background:#dcbf86;border-radius:999px;padding:10px 14px;text-decoration:none;font-weight:600;white-space:nowrap">Ponerla</a>' +
      '<button aria-label="Cerrar" style="border:0;background:none;color:inherit;font-size:18px;min-width:32px;min-height:40px;cursor:pointer">✕</button>';
    d.querySelector('button').onclick = () => d.remove();
    (document.body || document.documentElement).appendChild(d);
  }

  /* Lee una rama y anota su versión. Devuelve lo guardado, o undefined si no hay. */
  async function leer(rama) {
    const r = await pedir(API + '?claves=' + rama);
    if (!r.ok) throw new Error('GET ' + r.status);
    const j = await r.json();
    versiones[rama] = j && j.versiones ? (j.versiones[rama] || null) : undefined;
    return j && j.data ? j.data[rama] : undefined;
  }

  /* `preparar` relee la rama, le aplica el cambio y la devuelve. Puede correr
     más de una vez, siempre sobre lo recién leído. */
  async function escribir(rama, preparar) {
    for (let i = 0; i < INTENTOS; i++) {
      const valor = await preparar();
      const cuerpo = { data: { [rama]: valor } };
      if (versiones[rama] !== undefined) cuerpo.base = { [rama]: versiones[rama] };
      const r = await pedir(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
      const j = await r.json().catch(() => null);
      if (r.ok) { versiones[rama] = j && j.versiones ? j.versiones[rama] : undefined; return true; }
      if (r.status !== 409 || !j || !j.conflicto) throw new Error('POST ' + r.status);
      await new Promise(s => setTimeout(s, 60 + Math.random() * 240 * (i + 1)));
    }
    throw new Error('La rama ' + rama + ' cambió ' + INTENTOS + ' veces seguidas');
  }

  /* ---------- quién juega ----------
     Se lee una vez al abrir el juego y no cambia sola. Antes cada guardado
     volvía a mirar `rinconQuien`: si se cambiaba de persona en la portada con
     el juego abierto en otra pestaña (o dormido en la memoria del teléfono), lo
     de uno quedaba guardado a nombre del otro. Ahora se sigue guardando con
     quien lo abrió, y al volver a mirarlo se recarga con la persona nueva. */
  const leerQuien = () => { try { return localStorage.getItem('rinconQuien') || null; } catch (e) { return null; } };
  let persona;
  const quien = () => (persona === undefined ? (persona = leerQuien()) : persona);
  function fijarQuien(p) { persona = p; try { localStorage.setItem('rinconQuien', p); } catch (e) { /* modo privado */ } }
  function revisarQuien() {
    if (persona === undefined || document.hidden) return;   // la portada no pasa por aquí
    const p = leerQuien();
    if (p && p !== persona) location.reload();
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', revisarQuien);
    window.addEventListener('pageshow', e => { if (e.persisted) revisarQuien(); });
  }

  return { API, pedir, leer, escribir, quien, fijarQuien };
})();
