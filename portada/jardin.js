/* ============================================================
   EL JARDÍN
   Una flor por cada mes juntos: se abren los 28. Son las mismas en el jardín
   vivo de la portada y en el cantero de Recuerdos. El cielo es el de Curicó a
   esta hora: el sol sale y se pone cuando corresponde a la fecha, y de noche
   está la Luna con su fase.
   ============================================================ */
const petalos = (n, rx, ry, cy, color, giro = 0, extra = '') => {
  let s = '';
  for(let i = 0; i < n; i++) s += '<ellipse cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '" ' + extra + ' transform="rotate(' + (360 / n * i + giro).toFixed(1) + ')"/>';
  return s;
};
const ronda = (n, f) => { let s = ''; for(let i = 0; i < n; i++) s += f(i, Math.PI * 2 * i / n); return s; };
const punto = (x, y, r, c) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '"/>';
const giradas = (n, forma, giro = 0) => { let s = ''; for(let i = 0; i < n; i++) s += '<g transform="rotate(' + (360 / n * i + giro).toFixed(1) + ')">' + forma + '</g>'; return s; };

/* Cada flor va centrada en 0,0 y mide unos 24 de radio. */
const FLORES_MES = [
  { nombre: 'margarita', svg: petalos(13, 3.9, 10.5, -13, '#fffdf7', 0, 'stroke="#d9ccb0" stroke-width=".7"') + punto(0, 0, 7.4, '#e8b94f') + punto(0, .8, 4.4, '#cf9731') },
  { nombre: 'rosa', svg: ronda(5, (i, a) => punto(Math.sin(a) * 10.5, -Math.cos(a) * 10.5, 11.5, '#dc8fa0')) + ronda(5, (i, a) => punto(Math.sin(a + .6) * 6.5, -Math.cos(a + .6) * 6.5, 9, i % 2 ? '#cf7489' : '#d67f93')) +
      punto(0, 0, 8, '#bb5b72') + '<path d="M0 0c2-2.5 5-.5 4 2.5s-6 4-8 .5 1-8.5 5.5-8 7 5 5.5 9" fill="none" stroke="#8d3c52" stroke-width="1.5" stroke-linecap="round"/>' },
  { nombre: 'girasol', svg: giradas(16, '<path d="M0-8C4.5-13 4-19 0-24-4-19-4.5-13 0-8z" fill="#efb233"/>') + giradas(16, '<path d="M0-8C3.5-12 3-17 0-21-3-17-3.5-12 0-8z" fill="#f7cc58"/>', 11) + punto(0, 0, 10.5, '#5f4126') + ronda(11, (i, a) => punto(Math.sin(a) * 7, Math.cos(a) * 7, 1.3, '#96693a')) + ronda(6, (i, a) => punto(Math.sin(a) * 3.2, Math.cos(a) * 3.2, 1.2, '#96693a')) },
  { nombre: 'dalia', svg: petalos(14, 4.2, 9.5, -14, '#d8694f') + petalos(12, 4, 8, -10.5, '#e58468', 14) + petalos(9, 3.6, 6.4, -6.8, '#f0a68e', 6) + petalos(6, 2.8, 4.2, -3.4, '#f8c8b6', 20) + punto(0, 0, 2.6, '#d8694f') },
  { nombre: 'camelia', svg: petalos(6, 10, 10.5, -12, '#eda3b6') + petalos(6, 8.5, 9, -8, '#f4bccb', 30) + petalos(5, 6.5, 6.5, -4.5, '#fad6df', 12) + ronda(9, (i, a) => punto(Math.sin(a) * 3.4, Math.cos(a) * 3.4, 1.5, '#e8b440')) + punto(0, 0, 2.4, '#f0c75d') },
  { nombre: 'copihue', cuelga: true, svg: '<path d="M0-24c-3 0-5 2-4.5 4.5h9C5-22 3-24 0-24z" fill="#6e7f52"/><path d="M0-21c-9 3-12 16-12.5 28-.2 6-3 9-6 11 6 1.5 11-.5 13-3C-4 18-2 20 0 22c2-2 4-4 5.5-7 2 2.5 7 4.5 13 3-3-2-5.8-5-6-11C12-5 9-18 0-21z" fill="#c92c48"/><path d="M0-21C-5-9-6 5-5.5 15-4 18-2 20 0 22c2-2 4-4 5.5-7C6 5 5-9 0-21z" fill="#e0546c"/><path d="M0-19v36" stroke="#f3a0ae" stroke-width="1.2" opacity=".7"/><path d="M-2 21v5M2 21v5M0 22v6" stroke="#f0cf72" stroke-width="1.5" stroke-linecap="round"/>' },
  { nombre: 'aromo', svg: '<path d="M-16 14C-6 8 4-2 14-18M-4 5c-6-3-9-9-10-15M4-3c7 1 12 5 15 10" stroke="#7c8a57" stroke-width="1.6" fill="none"/>' + [[-14,-11],[-8,-17],[-17,-3],[-6,-7],[2,-13],[9,-21],[16,-16],[8,-8],[17,-5],[20,5],[11,4],[1,1],[-7,5],[-15,8],[-19,15],[4,11],[13,13]].map(([x, y], i) => punto(x, y, i % 3 ? 4.7 : 5.6, i % 2 ? '#f0c42f' : '#f8d650')).join('') + [[-8,-17],[9,-21],[-15,8],[11,4],[2,-13],[-6,-7]].map(([x, y]) => punto(x - 1.2, y - 1.4, 1.4, '#fff3b0')).join('') },
  { nombre: 'narciso', svg: giradas(6, '<path d="M0-3C7-8 7.5-18 0-24-7.5-18-7-8 0-3z" fill="#fbe99a" stroke="#e2c965" stroke-width=".7"/>') + ronda(9, (i, a) => punto(Math.sin(a) * 7, Math.cos(a) * 7, 3.6, '#efa033')) + punto(0, 0, 7.4, '#f4b04a') + punto(0, .6, 4.6, '#cf7a1e') + ronda(3, (i, a) => punto(Math.sin(a) * 1.8, Math.cos(a) * 1.8, 1.1, '#fbe99a')) },
  { nombre: 'tulipán', svg: '<path d="M-14-16C-19 4-13 19 0 20 13 19 19 4 14-16 10-13 8-9 7-5 5-11 3-16 0-21-3-16-5-11-7-5-8-9-10-13-14-16z" fill="#9a78c4"/><path d="M0-21C-8-10-10 8 0 20 10 8 8-10 0-21z" fill="#b99ade"/><path d="M0-17c-2 9-2 21 0 33" stroke="#d9c6f0" stroke-width="1.3" fill="none"/>' },
  { nombre: 'amapola', svg: '<ellipse cx="0" cy="-11" rx="14.5" ry="12" fill="#cf3f31"/><ellipse cx="0" cy="11" rx="14.5" ry="12" fill="#d94a39"/><ellipse cx="-11" cy="0" rx="12.5" ry="13.5" fill="#e7604b"/><ellipse cx="11" cy="0" rx="12.5" ry="13.5" fill="#ea6a54"/>' + ronda(12, (i, a) => '<path d="M0 0L' + (Math.sin(a) * 9.5).toFixed(1) + ' ' + (Math.cos(a) * 9.5).toFixed(1) + '" stroke="#2c2628" stroke-width="1"/>' + punto(Math.sin(a) * 9.5, Math.cos(a) * 9.5, 1.3, '#2c2628')) + punto(0, 0, 4.8, '#3a3335') + punto(0, 0, 2.4, '#8ea066') },
  { nombre: 'hortensia', svg: punto(0, 0, 19, '#7f97cf') + [[0,0],[-9,-9],[8,-10],[13,1],[8,11],[-4,13],[-13,5],[-15,-3],[-1,-16],[3,-6],[-6,3],[5,3],[15,-9],[-11,13],[15,9]].map(([x, y], i) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + i * 23 + ')">' + petalos(4, 2.7, 3.2, -3, ['#a9bdea', '#c3cff2', '#b5a9e4'][i % 3]) + punto(0, 0, 1.1, '#fff6d8') + '</g>').join('') },
  { nombre: 'lirio', svg: giradas(3, '<path d="M0-2C9-7 9-17 0-26-9-17-9-7 0-2z" fill="#fbe3e8" stroke="#e7a9b8" stroke-width=".6"/>', 60) + giradas(3, '<path d="M0-2C9.5-7 9.5-17 0-27-9.5-17-9.5-7 0-2z" fill="#fff4f5" stroke="#e7a9b8" stroke-width=".6"/>') +
      giradas(6, '<path d="M0-3V-20" stroke="#e58aa2" stroke-width="2" stroke-linecap="round" opacity=".75"/><circle cx="2.6" cy="-10" r=".8" fill="#c75a78"/><circle cx="-2.6" cy="-13" r=".8" fill="#c75a78"/>') + giradas(6, '<path d="M0 0Q2-6 1-11" stroke="#b9c48c" stroke-width="1.1" fill="none"/><ellipse cx="1" cy="-12" rx="1.3" ry="2.5" fill="#b5622f" transform="rotate(60 1 -12)"/>', 30) + punto(0, 0, 2.3, '#cfd8a4') },
];
const florDelMes = n => FLORES_MES[(n - 1) % FLORES_MES.length];

/* Planta completa en un lienzo de 100×130, parada en 50,130. */
function svgPlantaMes(n, estado){
  const f = florDelMes(n), alto = [40, 46, 34, 44, 38, 42, 40, 36, 44, 38, 42, 34][(n - 1) % 12];
  const lado = n % 2 ? 1 : -1;
  const tallo = '<path d="M50 131C' + (50 + lado * 5) + ' 105 ' + (50 - lado * 4) + ' 80 50 ' + (alto + 8) + '" fill="none" stroke="#6f8057" stroke-width="3" stroke-linecap="round"/>' +
    '<g transform="translate(50 0) scale(' + lado + ' 1)"><path d="M0 108c5-11 15-14 22-13-1 8-10 14-22 13z" fill="#84966a"/><path d="M0 94c-4-9-11-12-18-11 1 7 8 12 18 11z" fill="#74875b"/></g>';
  if(estado === 'capullo'){
    const color = (f.svg.match(/fill="(#[0-9a-f]{6})"/) || [])[1] || '#d8a2af';
    return '<svg viewBox="0 0 100 130" aria-hidden="true"><g class="planta"><path d="M50 131C54 114 47 98 50 82" fill="none" stroke="#7d8d64" stroke-width="2.8" stroke-linecap="round"/><path d="M50 112c5-9 12-11 18-10-1 7-8 11-18 10z" fill="#8c9d72"/>' +
      '<path d="M50 56c7 6 8 17 0 26-8-9-7-20 0-26z" fill="' + color + '"/><path d="M50 84c-8-3-9-11-7-17 2 5 5 8 7 9 2-1 5-4 7-9 2 6 1 14-7 17z" fill="#7d8d64"/></g></svg>';
  }
  const cuello = f.cuelga ? '<path d="M50 ' + (alto + 8) + 'C50 ' + (alto - 14) + ' 50 ' + (alto - 24) + ' 50 ' + (alto - 24) + '" stroke="#6f8057" stroke-width="2.6" fill="none"/>' : '';
  return '<svg viewBox="0 0 100 130" aria-hidden="true"><g class="planta">' + tallo + cuello + '<g class="cabeza" style="transform-origin:50px ' + alto + 'px"><g transform="translate(50 ' + alto + ')">' + f.svg + '</g></g></g></svg>';
}

/* ---------- el cielo de Curicó ---------- */
const CURICO = { lat: -34.985, lon: -71.239 };
function solEn(fecha){
  const rad = Math.PI / 180;
  const dias = (fecha.getTime() - Date.UTC(fecha.getUTCFullYear(), 0, 0)) / 86400000;
  const b = 2 * Math.PI * (dias - 81) / 365;
  const decl = 23.44 * Math.sin(b) * rad;
  const ecT = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);       // minutos
  const hUTC = fecha.getUTCHours() + fecha.getUTCMinutes() / 60 + fecha.getUTCSeconds() / 3600;
  const angulo = ((hUTC + CURICO.lon / 15 + ecT / 60 - 12) * 15) * rad;                // 0 = mediodía
  const la = CURICO.lat * rad;
  return { alt: Math.asin(Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(angulo)) / rad, tarde: Math.sin(angulo) > 0 };
}
/* 0 = nueva, 0,5 = llena */
const faseLunar = fecha => { const f = ((fecha.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return f < 0 ? f + 1 : f; };
const CIELOS = [   // altura del sol → arriba, medio, abajo
  [-16, '#141a2a', '#222b38', '#313b35'], [-8, '#292b47', '#504862', '#66585b'], [-1, '#484665', '#80596a', '#a06f58'],
  [7, '#516378', '#776d6d', '#8a7358'], [20, '#486676', '#557370', '#56664b'], [62, '#41647a', '#4f7376', '#54674b'],
];
const mezclaHex = (a, b, t) => { const c = i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * t); }; return 'rgb(' + c(1) + ',' + c(3) + ',' + c(5) + ')'; };
function coloresCielo(alt){
  let i = CIELOS.findIndex(c => alt < c[0]);
  if(i === 0) return CIELOS[0].slice(1).map(c => mezclaHex(c, c, 0));
  if(i === -1) return CIELOS[CIELOS.length - 1].slice(1).map(c => mezclaHex(c, c, 0));
  const a = CIELOS[i - 1], b = CIELOS[i], t = (alt - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map(k => mezclaHex(a[k], b[k], t));
}

/* ---------- el jardín vivo ---------- */
const imagenesFlor = new Map();
function imagenDeFlor(n){
  const k = (n - 1) % FLORES_MES.length;
  if(!imagenesFlor.has(k)){
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="-30 -30 60 60">' + FLORES_MES[k].svg + '</svg>');
    imagenesFlor.set(k, img);
  }
  return imagenesFlor.get(k);
}
function crearJardin(canvas, op = {}){
  if(!canvas) return null;
  const x = canvas.getContext('2d'), TAU = Math.PI * 2;
  let W = 0, H = 0, hierbas = [], chicas = [], meses = [], bichos = [], volando = [], estrellas = [], cerros = [];
  let ahora = null, ahoraT = 0;
  const s = op.escala || 1;

  function poblar(){
    // con semilla fija: el jardín es el mismo cada vez que se abre
    let h = 20251228; const azar = (a, b) => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; return a + ((h >>> 0) / 4294967296) * (b - a); };
    const n = Math.max(0, op.meses ? op.meses() : 0), visibles = Math.min(12, n);
    hierbas = Array.from({ length: Math.round(Math.min(W, 1100) / 7) }, () => ({ x: azar(0, W), h: azar(24, 88) * s, fase: azar(0, TAU), capa: azar(0, 1) < .5 ? 0 : 1, curva: azar(-15, 15) }));
    const nc = Math.round(Math.min(W, 1100) / 40);
    chicas = Array.from({ length: nc }, (_, i) => ({ x: (i + azar(.1, .9)) / nc * W, tallo: azar(26, 74) * s, r: azar(4, 7.5) * s, tono: ['#fbf8f0', '#ecd3d8', '#e9d6a6', '#d8a4b1'][Math.floor(azar(0, 4))], n: azar(0, 1) < .5 ? 5 : 8, fase: azar(0, TAU), vel: azar(.5, .9) }));
    const ancho = Math.min(W, 760), x0 = (W - ancho) / 2;
    meses = Array.from({ length: visibles }, (_, i) => {
      const lugar = visibles > 1 ? i / (visibles - 1) : .5;
      return { mes: n - visibles + i + 1, x: x0 + ancho * (.06 + .88 * lugar) + azar(-5, 5), tallo: (84 + ((i * 47) % 58) + (i % 2) * 20) * s, r: azar(17, 20.5) * s * Math.min(1.25, Math.max(1, W / 480)), fase: azar(0, TAU), vel: azar(.45, .75) };
    }).sort((a, b) => b.tallo - a.tallo);
    bichos = Array.from({ length: 12 }, () => ({ x: azar(0, W), y: azar(H * .45, H * .96), v: azar(8, 20), fase: azar(0, TAU) }));
    volando = Array.from({ length: 9 }, () => ({ x: azar(0, W), y: azar(0, H), v: azar(12, 24), der: azar(18, 46), giro: azar(0, TAU), vg: azar(.4, 1.1), r: azar(3.5, 6.5), rosa: azar(0, 1) < .5 }));
    estrellas = Array.from({ length: 70 }, () => ({ x: azar(0, W), y: azar(0, H * .62), r: azar(.5, 1.4), fase: azar(0, TAU) }));
    const filo = (base, alto, paso) => { const p = []; let v = 0; for(let q = -paso; q <= W + paso; q += paso){ v = v * .55 + azar(-1, 1) * .8; p.push([q, base - alto * (.5 + v * .5)]); } return p; };
    cerros = [filo(H - 128 * s, 74 * s, 34), filo(H - 74 * s, 40 * s, 58)];
  }
  function redim(){
    const c = canvas.getBoundingClientRect(), dpr = Math.min(1.75, window.devicePixelRatio || 1);
    if(!c.width || !c.height) return false;
    W = c.width; H = c.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    poblar(); ahora = null;
    return true;
  }
  function luna(fase, cx, cy, r){
    x.save(); x.translate(cx, cy);
    const g = x.createRadialGradient(0, 0, r, 0, 0, r * 4); g.addColorStop(0, 'rgba(244,236,212,.22)'); g.addColorStop(1, 'rgba(244,236,212,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 4, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
    // en el hemisferio sur la creciente se ilumina por la izquierda
    const crece = fase < .5, k = Math.cos(fase * TAU);
    x.scale(crece ? -1 : 1, 1);
    x.fillStyle = '#f6efda'; x.beginPath(); x.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, crece ? true : true);
    x.ellipse(0, 0, Math.abs(k) * r, r, 0, -Math.PI / 2, Math.PI / 2, k > 0 ? true : false); x.fill();
    x.restore();
  }
  function planta(px, tallo, balanceo, verde, grosor){
    x.strokeStyle = verde; x.lineWidth = grosor; x.beginPath(); x.moveTo(px, H + 4);
    x.quadraticCurveTo(px + balanceo * .3, H + 4 - tallo * .55, px + balanceo, H + 4 - tallo); x.stroke();
  }
  function dibujar(t){
    if(!W) return;
    x.clearRect(0, 0, W, H);
    if(!ahora || t - ahoraT > 30){ const d = op.fecha ? op.fecha() : new Date(); const sol = solEn(d); ahora = { alt: sol.alt, tarde: sol.tarde, fase: faseLunar(d), c: coloresCielo(sol.alt) }; ahoraT = t; }
    const noche = Math.max(0, Math.min(1, (-4 - ahora.alt) / 8)), luz = 1 - noche * .42;
    if(!op.sinCielo || !op.sinCielo()){
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, ahora.c[0]); g.addColorStop(.58, ahora.c[1]); g.addColorStop(1, ahora.c[2]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if(noche > .05){
        for(const e of estrellas){ const a = noche * (.35 + .45 * Math.sin(t * .8 + e.fase)); if(a > .03){ x.fillStyle = 'rgba(255,250,235,' + a.toFixed(2) + ')'; x.beginPath(); x.arc(e.x, e.y, e.r, 0, TAU); x.fill(); } }
        x.globalAlpha = noche; luna(ahora.fase, W * .84, Math.max(86, H * .15), 15); x.globalAlpha = 1;
      }else{
        const sx = W * (ahora.tarde ? .22 : .78), sy = H * (.74 - Math.min(60, Math.max(0, ahora.alt)) / 60 * .66);
        const gl = x.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .5); gl.addColorStop(0, 'rgba(250,226,170,.3)'); gl.addColorStop(1, 'rgba(250,226,170,0)');
        x.fillStyle = gl; x.fillRect(0, 0, W, H);
      }
      // la cordillera y los cerros
      cerros.forEach((c, i) => {
        x.beginPath(); x.moveTo(0, H); c.forEach(([a, b]) => x.lineTo(a, b)); x.lineTo(W, H); x.closePath();
        x.fillStyle = i ? 'rgba(52,64,46,' + (.5 + noche * .2) + ')' : 'rgba(' + (noche > .5 ? '38,46,58' : '96,108,112') + ',.42)'; x.fill();
      });
    }
    const suelo = x.createLinearGradient(0, H - 90, 0, H);
    suelo.addColorStop(0, 'rgba(38,46,30,0)'); suelo.addColorStop(1, 'rgba(38,46,30,.6)');
    x.fillStyle = suelo; x.fillRect(0, H - 90, W, 90);
    for(const capa of [0, 1]){
      for(const h of hierbas) if(h.capa === capa){ const b = Math.sin(t * .8 + h.fase) * h.h * .09; x.strokeStyle = capa ? 'rgba(112,128,88,.9)' : 'rgba(76,90,62,.85)'; x.lineWidth = capa ? 1.6 : 1.2; x.beginPath(); x.moveTo(h.x, H + 2); x.quadraticCurveTo(h.x + h.curva * .4, H - h.h * .6, h.x + h.curva + b, H - h.h); x.stroke(); }
      if(!capa) for(const f of chicas){
        const b = Math.sin(t * f.vel + f.fase) * f.tallo * .09; planta(f.x, f.tallo, b, '#5d6c4a', 1.3);
        x.save(); x.translate(f.x + b, H + 4 - f.tallo); x.rotate(b * .02); x.fillStyle = f.tono; x.globalAlpha = .55 + .4 * luz;
        for(let i = 0; i < f.n; i++){ x.beginPath(); x.ellipse(0, -f.r * .62, f.r * (f.n > 5 ? .32 : .46), f.r * .66, 0, 0, TAU); x.fill(); x.rotate(TAU / f.n); }
        x.fillStyle = '#d3a950'; x.beginPath(); x.arc(0, 0, f.r * .34, 0, TAU); x.fill(); x.restore();
      }
      if(!capa) for(const f of meses){
        const b = Math.sin(t * f.vel + f.fase) * f.tallo * .07, img = imagenDeFlor(f.mes), cy = H + 4 - f.tallo;
        planta(f.x, f.tallo, b, noche > .5 ? '#566647' : '#6b7c54', 2.4);
        x.save(); x.fillStyle = noche > .5 ? '#5b6c4a' : '#768a5d'; x.translate(f.x + b * .2, H - f.tallo * .4); x.rotate(-.75 + b * .01); x.beginPath(); x.ellipse(f.r * .72, 0, f.r * .72, f.r * .25, 0, 0, TAU); x.fill(); x.rotate(-1.75); x.beginPath(); x.ellipse(f.r * .6, 0, f.r * .6, f.r * .2, 0, 0, TAU); x.fill(); x.restore();
        if(img.complete && img.naturalWidth){ x.save(); x.translate(f.x + b, cy); x.rotate(b * .012); if(luz < 1 && 'filter' in x === false) x.globalAlpha = .82; x.drawImage(img, -f.r * 1.25, -f.r * 1.25, f.r * 2.5, f.r * 2.5); x.restore(); }
      }
    }
    if(noche > .1 || ahora.alt < 8) for(const l of bichos){
      const lx = l.x + Math.sin(t * .25 + l.fase) * l.v * 2.2, ly = l.y + Math.sin(t * .4 + l.fase * 2) * l.v, a = Math.max(0, .6 * (.5 + .5 * Math.sin(t * 1.3 + l.fase * 3)));
      if(a < .05) continue;
      x.fillStyle = 'rgba(244,226,178,' + (a * .28).toFixed(3) + ')'; x.beginPath(); x.arc(lx, ly, 5.5, 0, TAU); x.fill();
      x.fillStyle = 'rgba(253,243,214,' + Math.min(1, a * 1.6).toFixed(3) + ')'; x.beginPath(); x.arc(lx, ly, 1.5, 0, TAU); x.fill();
    }
    else for(const p of volando){
      const ciclo = H + 40, yy = ((p.y + t * p.v) % ciclo + ciclo) % ciclo - 20;
      x.save(); x.translate(p.x + Math.sin(t * .5 + p.giro) * p.der, yy); x.rotate(p.giro + t * p.vg); x.fillStyle = p.rosa ? 'rgba(240,214,220,.75)' : 'rgba(249,244,232,.75)'; x.beginPath(); x.ellipse(0, 0, p.r * .55, p.r, 0, 0, TAU); x.fill(); x.restore();
    }
  }
  return { dibujar, redim, get listo(){ return W > 0; } };
}

/* Un solo reloj para todos los jardines, a unos 30 cuadros por segundo y solo
   mientras se ven. */
const Jardines = {
  lista: [], reloj: 0, ultimo: 0,
  poner(canvas, op){ const j = { canvas, visible: op.visible || (() => true), jardin: crearJardin(canvas, op) }; if(j.jardin){ this.lista.push(j); if(j.visible()) j.jardin.redim(); this.andar(); } return j; },
  sacar(j){ this.lista = this.lista.filter(x => x !== j); },
  repoblar(){ this.lista.forEach(j => { if(j.visible()) j.jardin.redim(); }); this.unaVez(); },
  unaVez(){ this.lista.forEach(j => { if(j.visible()){ if(!j.jardin.listo) j.jardin.redim(); j.jardin.dibujar(performance.now() / 1000); } }); },
  andar(){
    if(this.reloj) return;
    if(reducirMovimiento){ this.unaVez(); imagenesFlor.forEach(i => i.addEventListener('load', () => this.unaVez(), { once: true })); return; }
    const paso = ms => {
      if(document.hidden || !this.lista.some(j => j.visible())){ this.reloj = 0; return; }   // se retoma con andar()
      this.reloj = requestAnimationFrame(paso);
      if(ms - this.ultimo < 32) return;
      this.ultimo = ms; this.unaVez();
    };
    this.reloj = requestAnimationFrame(paso);
  },
};
document.addEventListener('visibilitychange', () => { if(!document.hidden) Jardines.andar(); });
(() => { let t = null; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => Jardines.repoblar(), 200); }); })();
