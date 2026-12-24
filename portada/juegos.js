/* ============================================================
   JUEGOS — Michi, los desafíos de hoy y la repisa
   ============================================================ */
const leerLocal = clave => { try{ return JSON.parse(localStorage.getItem(clave) || 'null'); }catch(e){ return null; } };
const resumenDe = juego => leerLocal(juego + 'Resumen__' + (quienSoy() || 'invitado'));
const num = n => Number(n || 0).toLocaleString('es-CL');

/* ---------- las tapas ---------- */
/* El Michi de cada uno, con su pelaje y su ropa, metido en otro dibujo. */
function michiEn(x, y, ancho, volteado){
  const v = jxVestido(), svg = michiSVG({ pelaje: v.pelaje, ropa: v.ropa, sombrero: v.sombrero, accesorio: v.accesorio });
  const dentro = svg.replace('<svg ', '<svg x="' + (volteado ? -x - ancho : x) + '" y="' + y + '" width="' + ancho + '" height="' + ancho * 1.05 + '" ').replace(/ role="img" aria-label="Michi"/, '');
  return volteado ? '<g transform="scale(-1 1)">' + dentro + '</g>' : dentro;
}
const tapa = (dentro, fondo) => '<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="120" fill="' + fondo + '"/>' + dentro + '</svg>';
const florEn = (n, x, y, e) => '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')">' + florDelMes(n).svg + '</g>';
const TAPAS = {
  pesadillas: () => tapa(
    '<path d="M0 0h160v86H0z" fill="#312a57"/><g stroke="#3b3366" stroke-width="3"><path d="M14 0v86M42 0v86M70 0v86M98 0v86M126 0v86M154 0v86"/></g>' +
    '<rect x="92" y="12" width="52" height="50" rx="3" fill="#6d5f94"/><rect x="96" y="16" width="44" height="42" fill="#1b2350"/><circle cx="123" cy="32" r="10" fill="#f6e9bd"/><circle cx="119" cy="29" r="2" fill="#e3d3a0"/><circle cx="126" cy="36" r="1.6" fill="#e3d3a0"/><g fill="#fff"><circle cx="103" cy="24" r=".9"/><circle cx="108" cy="46" r=".8"/><circle cx="135" cy="50" r=".9"/></g><path d="M118 16v42M96 37h44" stroke="#6d5f94" stroke-width="3"/>' +
    '<path d="M0 86h160v34H0z" fill="#5a4470"/><path d="M0 86h160v4H0z" fill="#48365c"/><ellipse cx="92" cy="107" rx="62" ry="11" fill="#7a5f8f"/><ellipse cx="92" cy="107" rx="50" ry="8" fill="none" stroke="#a98bbb" stroke-width="1.6" stroke-dasharray="4 4"/>' +
    '<path d="M-4 104c-2-34 8-62 34-62s34 26 33 62z" fill="#171132"/><circle cx="10" cy="46" r="13" fill="#171132"/><circle cx="49" cy="46" r="13" fill="#171132"/><circle cx="10" cy="46" r="6" fill="#3a2c57"/><circle cx="49" cy="46" r="6" fill="#3a2c57"/><path d="M19 35l3-14 8 8 8-8 3 14z" fill="#e9b949"/><circle cx="22" cy="20" r="2" fill="#f7d678"/><circle cx="30" cy="28" r="2" fill="#f7d678"/><circle cx="38" cy="20" r="2" fill="#f7d678"/>' +
    '<path d="M15 60l12 5-12 5zM45 60l-12 5 12 5z" fill="#ffd65c"/><path d="M20 82q10 7 20 0l-3 8-4-4-3 5-3-5-4 4z" fill="#f4efe2"/>' +
    '<g fill="none" stroke="#e58aa2" stroke-width="1.6"><circle cx="82" cy="92" r="7" fill="#d4687f"/><path d="M76 90q6-4 12 2M77 96q5-6 11-7M80 86q6 4 5 12"/></g>' + michiEn(100, 58, 48, true), '#312a57'),
  expediente: () => tapa(
    '<g fill="#a87a49">' + Array.from({ length: 46 }, (_, i) => '<circle cx="' + (semillaDe('c' + i) % 160) + '" cy="' + (semillaDe('d' + i) % 120) + '" r="' + (.7 + i % 3 * .4) + '"/>').join('') + '</g><path d="M0 0h160v5H0zM0 0h5v120H0zM155 0h5v120h-5z" fill="#7a5430"/>' +
    [[18, 14, -5, '#c9a6a0', '#5b3a34'], [62, 10, 3, '#a9bccb', '#33424f'], [108, 17, -3, '#c8c2a0', '#6b5a2c']].map(([x, y, g, f, p], i) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ')"><rect width="34" height="41" rx="1.5" fill="#fffdf6"/><rect x="3" y="3" width="28" height="28" fill="' + f + '"/><path d="M7 31c0-7 4-10 10-10s10 3 10 10z" fill="' + p + '"/><circle cx="17" cy="15" r="6.5" fill="#e9c6a4"/><path d="M10 14c0-6 3-8 7-8s7 2 7 8c-3-2-3-4-7-4s-4 2-7 4z" fill="' + p + '"/>' + (i === 1 ? '<path d="M11 15h5v3h-4zM18 15h5l-1 3h-4zM16 16h2" fill="none" stroke="#33424f"/>' : '') + '<path d="M7 36h20" stroke="#b9b09a" stroke-width="1.5"/></g>').join('') +
    '<g transform="rotate(4 30 90)"><rect x="12" y="68" width="42" height="40" fill="#f7f1df"/><path d="M17 76h30M17 82h32M17 88h22" stroke="#9c937c" stroke-width="1.7"/><path d="M34 93c0 6 9 6 9 0s-9-6-9 0zm3 0c0 3 3 3 3 0" fill="none" stroke="#7d7462" stroke-width="1.3"/></g>' +
    '<path d="M35 16L79 13L125 19L33 70" fill="none" stroke="#c43b34" stroke-width="1.5"/><g fill="#c43b34"><circle cx="35" cy="16" r="3"/><circle cx="79" cy="13" r="3"/><circle cx="125" cy="19" r="3"/><circle cx="33" cy="70" r="3"/></g>' +
    '<g transform="translate(103 84)"><path d="M17 17l22 22" stroke="#4b331c" stroke-width="9" stroke-linecap="round"/><path d="M17 17l22 22" stroke="#7a5430" stroke-width="5" stroke-linecap="round"/><circle r="23" fill="#dcebee" fill-opacity=".82" stroke="#3c3c3e" stroke-width="5"/><g fill="none" stroke="#5a7480" stroke-width="1.7"><path d="M-11 6c-1-15 21-17 21-2M-7 9c-1-13 14-14 13 0M-3 11c0-9 6-9 5 1M10 9c1-1 1-3 1-5"/></g><path d="M-15-9a18 18 0 0 1 9-8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></g>', '#bd8d5a'),
  casino: () => { const n = 24, cas = i => i === 0 ? '#2f8f57' : i % 2 ? '#b3262b' : '#1c1a1d', p = (r, a) => (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1); let s = '';
    for(let i = 0; i < n; i++){ const a = Math.PI * 2 * i / n - Math.PI / n, b = a + Math.PI * 2 / n; s += '<path d="M' + p(50, a) + 'A50 50 0 0 1 ' + p(50, b) + 'L' + p(34, b) + 'A34 34 0 0 0 ' + p(34, a) + 'z" fill="' + cas(i) + '" stroke="#e2bd62" stroke-width=".8"/>'; }
    const ficha = (x, y, c) => '<ellipse cx="' + x + '" cy="' + (y + 5) + '" rx="17" ry="7" fill="#0b2a1c"/><path d="M' + (x - 17) + ' ' + y + 'v5a17 7 0 0 0 34 0v-5z" fill="' + c + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="7" fill="' + c + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="7" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 7"/><ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="4" fill="none" stroke="#fff" stroke-width="1"/>';
    return tapa('<path d="M0 92Q80 74 160 92v28H0z" fill="#0f4a30"/><g transform="translate(58 62) rotate(-14)"><circle r="61" fill="#4b2a14"/><circle r="57" fill="#7a4a22"/><circle r="51" fill="#e2bd62"/>' + s + '<circle r="34" fill="#5a3418"/><circle r="33" fill="none" stroke="#e2bd62" stroke-width="1.5"/><circle r="22" fill="#7a4a22"/><g stroke="#e2bd62" stroke-width="4" stroke-linecap="round"><path d="M-15 0h30M0-15v30"/></g><circle r="7" fill="#f2d589"/><circle cx="24" cy="-34" r="4" fill="#fffdf6"/></g>' +
      ficha(134, 104, '#b3262b') + ficha(132, 97, '#24406e') + ficha(135, 90, '#2f8f57') + '<g transform="rotate(12 128 44)"><rect x="112" y="18" width="33" height="47" rx="4" fill="#fffdf6"/><path d="M128 51c-11-7-11-16-5-16 3 0 4 2 5 4 1-2 2-4 5-4 6 0 6 9-5 16z" fill="#b3262b"/><path d="M118 30l3-8 3 8M119 27.5h4" stroke="#b3262b" stroke-width="1.6" fill="none"/></g>', '#17613f'); },
  metro: () => tapa(
    '<path d="M-5 40C30 30 40 62 76 62s44 34 90 22" fill="none" stroke="#b9d8dd" stroke-width="17"/><path d="M-5 40C30 30 40 62 76 62s44 34 90 22" fill="none" stroke="#d3e8ea" stroke-width="6"/><path d="M104 0l14 20 10-9 16 21 16-18V0z" fill="#ccd6b4"/>' +
    '<g fill="none" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M16 100h34l30-30h26l30-30" stroke="#d6453d"/><path d="M28 14v28l26 26v36" stroke="#e8ae2d"/><path d="M64 18h26l26 26v58h26" stroke="#3f7d58"/></g>' +
    '<g fill="#fffdf6" stroke="#37342d" stroke-width="3.2"><circle cx="16" cy="100" r="7"/><path d="M28 5l8.5 14h-17z" stroke-linejoin="round"/><rect x="47" y="97" width="14" height="14" rx="1.5"/><circle cx="64" cy="18" r="7"/><circle cx="136" cy="40" r="7"/><rect x="135" y="95" width="14" height="14" rx="1.5"/><circle cx="54" cy="96" r="0"/></g><circle cx="106" cy="70" r="8.5" fill="#fffdf6" stroke="#37342d" stroke-width="3.2"/><path d="M106 65l1.6 3.3 3.6.4-2.7 2.4.8 3.5-3.3-1.8-3.3 1.8.8-3.5-2.7-2.4 3.6-.4z" fill="#37342d"/>' +
    '<g transform="translate(78 72) rotate(-45)"><rect x="-15" y="-6.5" width="30" height="13" rx="4" fill="#a52d27"/><g fill="#fbe3dc"><rect x="-11" y="-3.5" width="5" height="4" rx="1"/><rect x="-3" y="-3.5" width="5" height="4" rx="1"/><rect x="5" y="-3.5" width="5" height="4" rx="1"/></g></g><g fill="#37342d"><circle cx="8" cy="86" r="2.4"/><circle cx="14" cy="86" r="2.4"/><rect x="18" y="83.5" width="5" height="5"/><circle cx="146" cy="28" r="2.4"/><path d="M151 25l3 5.5h-6z"/></g>', '#f2ead9'),
  observatorio: () => tapa(
    '<rect y="0" width="160" height="60" fill="#121a3d"/><path d="M20 0C60 30 70 70 160 92V46C110 40 90 10 74 0z" fill="#3b4580" opacity=".55"/><path d="M40 0c30 28 60 56 120 70V58C110 46 84 20 66 0z" fill="#8a8fc4" opacity=".3"/>' +
    '<g fill="#fff">' + Array.from({ length: 58 }, (_, i) => { const x = semillaDe('e' + i) % 160, y = semillaDe('f' + i) % 84; return '<circle cx="' + x + '" cy="' + y + '" r="' + (.4 + (i % 5) * .22).toFixed(1) + '" opacity="' + (.5 + (i % 4) * .16).toFixed(2) + '"/>'; }).join('') + '</g>' +
    '<path d="M0 92l24-16 20 11 26-20 30 21 24-13 36 20v25H0z" fill="#39304f"/><path d="M0 104q44-14 88-6t72-5v27H0z" fill="#6b4a4a"/><path d="M0 110q50-9 160-2v12H0z" fill="#523638"/>' +
    '<path d="M108 58L70-6h30l18 60z" fill="#dfe6ff" opacity=".2"/><path d="M86 84h50v20H86z" fill="#d9d7e2"/><path d="M86 84h50v5H86z" fill="#a8a6ba"/><path d="M85 84a26 26 0 0 1 52 0z" fill="#f4f3f8"/><path d="M85 84a26 26 0 0 1 10-20 34 34 0 0 0-4 20z" fill="#bdbbcf"/><path d="M103 60l8-2 8 26h-13z" fill="#2a2645"/><path d="M107 74l-8-22 7-2.5 8 22z" fill="#c4683f"/><rect x="106" y="94" width="10" height="10" fill="#6d5f94"/>' +
    '<g><rect x="30" y="98" width="4" height="9" rx="2" fill="#1d1830"/><circle cx="32" cy="95" r="3" fill="#1d1830"/><rect x="42" y="100" width="4" height="8" rx="2" fill="#1d1830"/><circle cx="44" cy="97" r="2.7" fill="#1d1830"/><circle cx="37" cy="104" r="2" fill="#ff6a4d"/><circle cx="37" cy="104" r="6" fill="#ff6a4d" opacity=".22"/><path d="M54 108l5-12 5 12M59 97v-3" stroke="#1d1830" stroke-width="1.7" fill="none"/><path d="M52 96l13-7" stroke="#1d1830" stroke-width="4" stroke-linecap="round"/></g>', '#1a2350'),
  clinica: () => tapa(
    '<path d="M0 84h160v36H0z" fill="#b7936c"/><path d="M0 84h160v4H0z" fill="#fffdf6"/><g stroke="#a98660" stroke-width="1"><path d="M0 98h160M0 110h160M36 88v10M92 88v10M140 88v10M62 98v12M118 98v12"/></g>' +
    '<rect x="14" y="12" width="40" height="44" rx="3" fill="#fffdf6"/><rect x="17" y="15" width="34" height="38" fill="#bfe0ea"/><path d="M17 44q10-11 18-3t16-4v16H17z" fill="#8fb98a"/><path d="M34 15v38M17 33h34" stroke="#fffdf6" stroke-width="2.5"/>' +
    '<g stroke="#c79a63" stroke-width="3" stroke-linecap="round"><path d="M112 14v70M148 14v70"/><path d="M112 22h36M112 32h36M112 42h36M112 52h36M112 62h36M112 72h36" stroke-width="2.6"/></g>' +
    '<g transform="translate(83 14)"><rect x="-13" width="26" height="36" rx="2" fill="#fffdf6"/><circle cy="7" r="3.5" fill="none" stroke="#4c8f86" stroke-width="1.7"/><path d="M0 11v13M-7 14q7-3 14 0M-5 32l5-8 5 8M-4 18h8M-3.5 21h7" fill="none" stroke="#4c8f86" stroke-width="1.7" stroke-linecap="round"/></g>' +
    '<path d="M22 80h74v6H22z" fill="#3f7f78"/><path d="M20 70h78a4 4 0 0 1 4 4v7H16v-7a4 4 0 0 1 4-4z" fill="#5aa79c"/><path d="M18 78l20-15a6 6 0 0 1 8 7" fill="#4c958b"/><rect x="66" y="64" width="26" height="8" rx="4" fill="#fffdf6"/><path d="M66 68h26" stroke="#d6cfbd"/><path d="M28 86v22M90 86v22" stroke="#e9e3d3" stroke-width="4" stroke-linecap="round"/><path d="M28 101h62" stroke="#e9e3d3" stroke-width="3"/>' +
    '<circle cx="129" cy="94" r="17" fill="#d9788b"/><path d="M116 84a17 17 0 0 1 12-6" stroke="#f3b9c4" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M112 95q17 7 34 0" stroke="#b95d70" stroke-width="1.5" fill="none"/>', '#dcebe5'),
  invernadero: () => tapa(
    '<circle cx="126" cy="24" r="12" fill="#fbe8a8"/><path d="M0 78q40-16 82-5t78-6v53H0z" fill="#a9c58c"/><path d="M22 100V48q58-54 116 0v52z" fill="#e9f5f1" fill-opacity=".85"/><g fill="none" stroke="#6f8f7c" stroke-width="3"><path d="M22 102V48q58-54 116 0v54M22 48h116"/><path d="M51 28v74M80 21v81M109 28v74M22 74h116" stroke-width="1.8"/></g><path d="M40 90L70 40M96 88l22-36" stroke="#fff" stroke-width="4" opacity=".6"/>' +
    '<g stroke="#5d7a4c" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M38 104V76M62 104V62M84 104V74M106 104V60M126 104V80"/></g><g fill="#6f9159"><path d="M62 90c-8-6-14-4-16-1 5 5 11 5 16 1zM84 94c8-6 14-4 16-1-5 5-11 5-16 1zM106 88c-8-6-13-3-15 0 5 5 10 4 15 0z"/></g>' +
    florEn(2, 38, 72, .5) + florEn(8, 62, 56, .62) + florEn(9, 84, 70, .56) + florEn(4, 106, 54, .64) + florEn(1, 126, 77, .5) + '<path d="M14 100h132v14H14z" fill="#9a6a43"/><path d="M14 100h132v4H14z" fill="#b98457"/><g stroke="#7d5434"><path d="M47 104v10M80 104v10M113 104v10"/></g>', '#cfe6ea'),
};

/* ---------- los juegos y cómo va cada uno ---------- */
const JUEGOS_REPISA = [
  { id: 'casino', nombre: 'Casino del Rincón', url: 'juegos/casino/', desc: 'Dieciocho juegos y premios de verdad',
    estado(){ const r = resumenDe('casino'); return !r ? '' : r.deben ? 'Debes ' + cuantos(r.deben, 'vale', 'vales') : num(r.fichas) + ' fichas'; }, a_medias: () => false },
  { id: 'pesadillas', nombre: 'Pesadillas de Michi', url: 'juegos/pesadillas/', desc: 'Cinco pisos, un jefe en cada uno',
    estado(){ const r = resumenDe('pesadillas'); return !r ? '' : r.enCurso ? 'Partida a medias' : r.victorias ? cuantos(r.victorias, 'sueño ganado', 'sueños ganados') : r.partidas ? 'Llegaste al piso ' + (r.mejorPiso || 1) : ''; }, a_medias: () => !!(resumenDe('pesadillas') || {}).enCurso },
  { id: 'expediente', nombre: 'Expediente Curicó', url: 'juegos/expediente/', desc: 'Busca pistas y arresta al culpable',
    estado(){ const r = resumenDe('expediente'); return !r ? '' : r.actual ? 'Un caso abierto' : r.resueltos ? cuantos(Number(r.resueltos), 'caso resuelto', 'casos resueltos') : ''; }, a_medias: () => !!(resumenDe('expediente') || {}).actual },
  { id: 'invernadero', nombre: 'Invernadero', url: 'juegos/invernadero/', desc: 'Cruza flores con genética de verdad',
    estado(){ const n = invHerbario(); return n ? num(n) + ' especies descubiertas' : ''; }, a_medias: () => false },
  { id: 'observatorio', nombre: 'Observatorio', url: 'juegos/observatorio/', desc: 'Turistas, telescopios y el cielo del norte',
    estado(){ const r = resumenDe('observatorio'); return r ? cuantos(r.descubrimientos || 0, 'descubrimiento', 'descubrimientos') : ''; }, a_medias: () => false },
  { id: 'metro', nombre: 'Metro de Curicó', url: 'juegos/metro/', desc: 'El metro que Curicó no tiene',
    estado(){ const r = resumenDe('metro'); return !r ? '' : r.enCurso ? 'Partida a medias' : r.partidas ? 'Récord: ' + num(r.record) + ' pasajeros' : ''; }, a_medias: () => !!(resumenDe('metro') || {}).enCurso },
  { id: 'clinica', nombre: 'Clínica Kinésica', url: '#juegos/clinica', desc: 'Practica como en la simulación de la U',
    estado(){ const c = datos.juegos && datos.juegos.clinica; return c && c.altas ? cuantos(c.altas, 'alta', 'altas') + ', reputación ' + (c.reputacion || 0) : ''; }, a_medias: () => false },
];
/* El invernadero guarda por persona; sin resumen propio, se cuenta su herbario. */
function invHerbario(){ const d = leerLocal('invernaderoRincon_v1__' + (quienSoy() || 'invitado')); return d && d.herbario ? Object.keys(d.herbario).length : 0; }
const ultimoJuego = () => { try{ return localStorage.getItem('rinconUltimoJuego'); }catch(e){ return null; } };
const anotarJuego = id => { try{ localStorage.setItem('rinconUltimoJuego', id); }catch(e){} };

/* ---------- lo que se sabe de la otra persona ---------- */
let marcas = { t: 0, marcadores: {}, diarios: {} }, pidiendoMarcas = false;
async function cargarMarcas(){
  if(pidiendoMarcas || Date.now() - marcas.t < 90000 || location.protocol === 'file:') return;
  pidiendoMarcas = true;
  try{
    const r = await RinconNube.pedir(API_ESTADO + '?solo=marcadores&dia=' + fechaHoyClave());
    if(r.ok){ const j = await r.json(); marcas = { t: Date.now(), marcadores: j.marcadores || {}, diarios: j.diarios || {} }; pintarJuegosHoy(); pintarJuegos(); }
  }catch(e){ /* sin señal: la repisa se ve igual, sin la comparación */ }
  finally{ pidiendoMarcas = false; }
}
const marcaDe = (juego, q) => (marcas.marcadores[juego] || {})[q] || null;

/* ---------- los desafíos de hoy: iguales para los dos ---------- */
function desafiosDeHoy(){
  const yo = quienSoy(), otra = yo && laOtraPersona(yo), hoy = fechaHoyClave();
  const local = (clave, f) => { const p = leerLocal(clave + yo); return (p && p.diario && p.diario[f]) || null; };
  const uno = (juego, clave, nombre, donde, url, ver) => { const mio = yo && (local(clave, hoy) || (marcas.diarios[juego] || {})[yo]) || null, suyo = otra && (marcas.diarios[juego] || {})[otra] || null; return { juego, nombre, donde, url, mio: mio && ver(mio), suyo: suyo && ver(suyo) }; };
  const c = (datos.juegos && datos.juegos.clinica && datos.juegos.clinica.diarioComp) || {}, cl = q => q && c[q] && c[q].fecha === hoy ? num(c[q].puntaje) + ' de 100' : null;
  return [
    uno('expediente', 'expedienteRincon_v1__', 'El caso del día', 'Expediente Curicó', 'juegos/expediente/#diario', x => (x.err ? cuantos(x.err, 'error', 'errores') : 'sin errores') + ', ' + (x.min || 1) + ' min'),
    uno('pesadillas', 'pesadillasRincon_v1__', 'El sueño del día', 'Pesadillas de Michi', 'juegos/pesadillas/#diario', x => num(x.puntos) + ' puntos'),
    uno('metro', 'metroRincon_v1__', 'La red del día', 'Metro de Curicó', 'juegos/metro/#diario', x => num(x.pasajeros) + ' pasajeros'),
    { juego: 'clinica', nombre: 'El paciente del día', donde: 'Clínica Kinésica', url: '#juegos/clinica', mio: cl(yo), suyo: cl(otra) },
  ];
}
function filaDesafio(d){
  const otra = quienSoy() ? laOtraPersona() : '';
  const txt = d.mio ? 'Tú: ' + d.mio + (d.suyo ? '. ' + otra + ': ' + d.suyo : '') : d.suyo ? otra + ' hizo ' + d.suyo + '. Te toca' : d.donde;
  return el('li', { class: d.mio ? 'listo' : '' }, el('a', { href: d.url, onclick: () => anotarJuego(d.juego) }, el('span', { class: 'punto' }, d.mio ? dibujo('check') : null), el('div', {}, el('b', {}, d.nombre, d.mio ? el('span', { class: 'solo-lector' }, ' (hecho)') : null), el('small', {}, txt)), dibujo('sigue')));
}

/* ---------- Michi ---------- */
function comoEstaMichi(r){
  if(!r) return 'Te está esperando en su casita';
  const horas = (Date.now() - (r.t || 0)) / 3600000;
  if(r.enfermo) return 'Está enfermito: necesita su jarabe';
  if(r.durmiendo && horas < 5) return 'Está durmiendo';
  if(horas > 10 || r.animo < 30) return 'Tiene hambre y ganas de jugar';
  if(horas > 5 || r.animo < 55) return 'Está bien, pero quiere verte';
  return 'Está feliz';
}
function escenaMichi(){
  const r = michiResumenLocal(), pend = Math.round(michiPendiente().monedas || 0);
  const e = el('a', { class: 'michi-escena', href: 'juegos/michi/', onclick: () => anotarJuego('michi') }, el('div', { class: 'gato', html: jxPetHTML() }),
    el('div', { class: 'texto' }, el('b', {}, (r || michiVestido() || {}).nombre || 'Michi'), el('span', {}, comoEstaMichi(r)), r ? el('span', { style: 'color:#6b675d' }, 'Nivel ' + r.nivel + (pend ? ', ' + num(pend) + ' monedas por cobrar' : '')) : null, el('span', { class: 'ir' }, 'Ir a verlo')));
  e.style.background = jxFondoCss('fondo:' + ({ 0: 'noche', 1: 'pradera', 2: 'atardecer' })[momentoDelDia()]);
  return e;
}
const momentoDelDia = () => { const a = solEn(new Date()).alt; return a < -4 ? 0 : a < 9 ? 2 : 1; };

function pintarJuegosHoy(){
  if(!aLaVista('hoy')) return;
  const pend = desafiosDeHoy().filter(d => d.suyo && !d.mio);
  porId('juegosHoy').replaceChildren(escenaMichi(), pend.length ? el('ul', { class: 'desafios', role: 'list', style: 'margin-top:8px' }, pend.map(filaDesafio)) : '');
}
function tarjetaJuego(j, seguir){
  const e = j.estado();
  return el('a', { class: 'juego' + (seguir ? ' seguir' : ''), href: j.url, onclick: () => anotarJuego(j.id) }, el('span', { class: 'tapa', html: TAPAS[j.id]() }), el('div', {}, el('b', {}, j.nombre), el('span', {}, j.desc), e ? el('span', { class: 'mio' }, e) : null));
}
function pintarJuegos(){
  if(!aLaVista('juegos')) return;
  // primero el que quedó a medias o el último que se abrió; el resto, en su orden
  const ultimo = ultimoJuego(), lista = JUEGOS_REPISA.slice();
  const i = Math.max(lista.findIndex(j => j.id === ultimo && j.a_medias()), -1) !== -1 ? lista.findIndex(j => j.id === ultimo) : lista.findIndex(j => j.a_medias()) !== -1 ? lista.findIndex(j => j.a_medias()) : lista.findIndex(j => j.id === ultimo);
  const primero = lista.splice(i === -1 ? 0 : i, 1)[0];
  porId('juegosDentro').replaceChildren(escenaMichi(),
    el('section', { class: 'bloque' }, el('h2', {}, 'Los desafíos de hoy'), el('p', { class: 'entrada', style: 'margin-bottom:4px' }, 'Son iguales en los dos teléfonos. Uno por día.'), el('ul', { class: 'desafios', role: 'list' }, desafiosDeHoy().map(filaDesafio))),
    el('section', { class: 'bloque' }, el('h2', {}, 'La repisa'), el('div', { class: 'estante' }, tarjetaJuego(primero, true), lista.map(j => tarjetaJuego(j)))),
    tablaDePicados() || '');
}
/* Quién va ganando en qué. Solo aparece si los dos tienen algo. */
function tablaDePicados(){
  const yo = quienSoy(); if(!yo) return null;
  const otra = laOtraPersona(yo);
  const filas = [['michi', 'La casita de Michi', 'nivel', m => m.nivel], ['casino', 'Casino', 'jugada más grande', m => m.mayor], ['invernadero', 'Invernadero', 'especies', m => m.herbario], ['observatorio', 'Observatorio', 'descubrimientos', m => m.descubrimientos], ['expediente', 'Expediente Curicó', 'casos resueltos', m => m.resueltos], ['pesadillas', 'Pesadillas', 'mejor puntaje', m => m.mejorPuntaje], ['metro', 'Metro', 'pasajeros', m => m.record]]
    .map(([k, n, que, f]) => { const a = marcaDe(k, yo), b = marcaDe(k, otra); return { n, que, a: a ? Number(f(a)) || 0 : 0, b: b ? Number(f(b)) || 0 : 0 }; }).filter(x => x.a || x.b);
  if(!filas.length) return null;
  const gana = filas.filter(x => x.a > x.b).length, pierde = filas.filter(x => x.b > x.a).length;
  return el('section', { class: 'bloque' }, el('h2', {}, 'Quién va ganando'), el('p', { class: 'entrada', style: 'margin-bottom:14px' }, gana > pierde ? 'Vas arriba en ' + gana + ' de ' + filas.length + '.' : pierde > gana ? otra + ' va arriba en ' + pierde + ' de ' + filas.length + '.' : 'Van empatados.'),
    el('table', { class: 'picados' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, el('span', { class: 'solo-lector' }, 'Juego')), el('th', { scope: 'col' }, 'Tú'), el('th', { scope: 'col' }, otra))),
      el('tbody', {}, filas.map(x => el('tr', {}, el('th', { scope: 'row' }, x.n, el('small', {}, x.que)), el('td', { class: x.a > x.b ? 'gana' : '' }, x.a ? num(x.a) : 'nada aún'), el('td', { class: x.b > x.a ? 'gana' : '' }, x.b ? num(x.b) : 'nada aún'))))));
}
