/* ============================================================
   ARTE DEL CASINO — todos los dibujos, en SVG propio.
   Van una sola vez en la página como símbolos y cada pantalla los
   usa con `sim('cereza')`. Las reglas siguen hablando con sus
   emojis de siempre (son claves de los datos): SIMBOLO_DE traduce.
   ============================================================ */
const degradado = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const DEGRADADOS = degradado('gRojo', '#ff8f7d', '#dc3a35', '#94182a') + degradado('gVerde', '#a9e67a', '#4aa63f', '#1f6632') + degradado('gAzul', '#9be3ff', '#3a8ee6', '#1b4aa0') +
  degradado('gMorado', '#d9a8ff', '#8d4bd6', '#4b2391') + degradado('gOro', '#fff0ab', '#f0b93a', '#b0701a') + degradado('gNaranjo', '#ffcf87', '#f58a28', '#bd4c12') +
  degradado('gRosa', '#ffc6dd', '#ee6b9d', '#a82f66') + degradado('gPlata', '#ffffff', '#c9d2d8', '#7d8a94') + degradado('gNoche', '#5d6b78', '#2c363f', '#12181d') +
  degradado('gCrema', '#fffdf3', '#f3e6c4', '#cbb27c') + degradado('gLima', '#f3ffa0', '#f2d62f', '#c39410') + degradado('gTurq', '#b8fff0', '#2cc7ae', '#0d7a72');
const CORAZON = 'M32 56C10 40 6 29 6 21 6 12 13 7 20 7c5 0 10 3 12 8 2-5 7-8 12-8 7 0 14 5 14 14 0 8-4 19-26 35z';
const HOJA = (x, y, g, e = 1) => `<path transform="translate(${x} ${y}) rotate(${g}) scale(${e})" d="M0 0C5-9 16-10 22-7 18 2 9 6 0 0z" fill="url(#gVerde)"/>`;
const BRILLO = (x, y, rx, ry, g) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${g} ${x} ${y})" fill="#fff" opacity=".55"/>`;
const SIMBOLOS = {
  cereza: `<path d="M20 38C22 24 30 14 42 8M45 40C47 26 46 16 42 8" fill="none" stroke="#5f7f2a" stroke-width="3.4" stroke-linecap="round"/>${HOJA(41, 9, 8, .9)}<circle cx="19" cy="45" r="13.5" fill="url(#gRojo)"/><circle cx="45" cy="47" r="13.5" fill="url(#gRojo)"/>${BRILLO(14, 39, 4.6, 2.8, -38)}${BRILLO(40, 41, 4.6, 2.8, -38)}`,
  limon: `<g transform="rotate(-28 32 32)"><path d="M5 32c2-3 4-3 6-6 4-9 12-13 21-13s17 4 21 13c2 3 4 3 6 6-2 3-4 3-6 6-4 9-12 13-21 13s-17-4-21-13c-2-3-4-3-6-6z" fill="url(#gLima)"/>${BRILLO(24, 21, 8, 3.4, -12)}<g fill="#c39410" opacity=".55"><circle cx="40" cy="40" r="1.2"/><circle cx="34" cy="43" r="1.2"/><circle cx="44" cy="35" r="1.2"/><circle cx="28" cy="40" r="1.2"/></g></g>`,
  naranja: `<circle cx="32" cy="36" r="22" fill="url(#gNaranjo)"/>${HOJA(32, 15, -8, 1)}<path d="M32 18v-5" stroke="#5f7f2a" stroke-width="3.4" stroke-linecap="round"/>${BRILLO(23, 26, 7, 4, -36)}<g fill="#a8420e" opacity=".4"><circle cx="40" cy="44" r="1.3"/><circle cx="34" cy="49" r="1.3"/><circle cx="45" cy="37" r="1.3"/><circle cx="27" cy="46" r="1.3"/><circle cx="37" cy="37" r="1.3"/></g>`,
  uva: `<path d="M32 14V6" stroke="#6b5130" stroke-width="3.6" stroke-linecap="round"/>${HOJA(33, 13, -4, 1)}${[[20, 22], [32, 21], [44, 22], [26, 32], [38, 32], [20, 40], [32, 42], [44, 40], [27, 51], [38, 51]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.6" fill="url(#gMorado)"/><circle cx="${x - 2.4}" cy="${y - 2.8}" r="1.9" fill="#fff" opacity=".6"/>`).join('')}`,
  campana: `<circle cx="32" cy="54" r="6" fill="#9b5d12"/><path d="M32 6c4 0 5 3 5 5 9 3 13 11 13 20 0 9 2 12 6 16v4H8v-4c4-4 6-7 6-16 0-9 4-17 13-20 0-2 1-5 5-5z" fill="url(#gOro)"/><path d="M9 44h46" stroke="#a5690f" stroke-width="2.4" opacity=".6"/><path d="M21 21c-3 5-3 12-4 17" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".65" fill="none"/>`,
  estrella: `<path d="M32 4l8.4 17.6 19.4 2.6-14.2 13.4 3.6 19.2L32 47.4l-17.2 9.4 3.6-19.2L4.2 24.2l19.4-2.6z" fill="url(#gOro)" stroke="#b0701a" stroke-width="2" stroke-linejoin="round"/><path d="M32 4v43.4L14.8 56.8l3.6-19.2L4.2 24.2l19.4-2.6z" fill="#fff" opacity=".22"/>`,
  diamante: `<path d="M16 10h32l12 15-28 32L4 25z" fill="url(#gAzul)"/><path d="M16 10l6 15H4zM48 10l-6 15h18z" fill="#d8f5ff" opacity=".75"/><path d="M22 25h20L32 57z" fill="#c8efff" opacity=".7"/><path d="M16 10h32l-6 15H22z" fill="#fff" opacity=".55"/><path d="M4 25h56" stroke="#1b4aa0" stroke-width="1.2" opacity=".45"/>`,
  corazon: `<path d="${CORAZON}" fill="url(#gRojo)"/><path d="M32 15v41C10 40 6 29 6 21 6 12 13 7 20 7c5 0 10 3 12 8z" fill="#fff" opacity=".16"/>${BRILLO(18, 17, 7, 4, -34)}`,
  zafiro: `<path d="M32 5l23 13.5v27L32 59 9 45.5v-27z" fill="url(#gAzul)"/><path d="M32 5l23 13.5L32 32 9 18.5z" fill="#e6fbff" opacity=".6"/><path d="M32 32v27L9 45.5v-27z" fill="#0f3c8f" opacity=".28"/><path d="M32 14l15 9v18l-15 9-15-9V23z" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>`,
  amatista: `<path d="M21 6h22l15 15v22L43 58H21L6 43V21z" fill="url(#gMorado)"/><path d="M21 6h22l15 15H6z" fill="#f4e2ff" opacity=".5"/><path d="M24 18h16l7 7v14l-7 7H24l-7-7V25z" fill="#d8b0ff" opacity=".5"/>${BRILLO(24, 23, 6, 2.6, -30)}`,
  caramelo: `<path d="M4 18l15 8v12L4 46c3-6 3-9 1-14 2-5 2-8-1-14zM60 18l-15 8v12l15 8c-3-6-3-9-1-14-2-5-2-8 1-14z" fill="url(#gRosa)"/><circle cx="32" cy="32" r="16" fill="url(#gRosa)"/><path d="M22 20c10 4 14 14 12 27M32 16c10 5 14 14 11 27" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>${BRILLO(24, 24, 5, 2.8, -36)}`,
  manzana: `<path d="M32 18c6-7 24-6 24 14 0 14-10 26-17 26-3 0-4-2-7-2s-4 2-7 2C18 58 8 46 8 32c0-20 18-21 24-14z" fill="url(#gRojo)"/><path d="M32 19c0-6 1-9 4-13" stroke="#6b4a23" stroke-width="3.6" fill="none" stroke-linecap="round"/>${HOJA(36, 12, 4, .9)}${BRILLO(20, 28, 7, 3.6, -62)}`,
  durazno: `<path d="M33 16c10-4 23 3 23 18 0 13-11 24-23 24S9 48 9 34c0-14 13-22 24-18z" fill="url(#gNaranjo)"/><path d="M33 16c10-4 23 3 23 18 0 13-11 24-23 24 9-8 11-30 0-42z" fill="#ee6b7d" opacity=".55"/><path d="M33 16c8 11 9 27 1 40" stroke="#b94a33" stroke-width="2" fill="none" opacity=".6"/>${HOJA(32, 15, -14, 1.05)}${BRILLO(20, 28, 6, 3.4, -50)}`,
  sandia: `<path d="M4 22a28 28 0 0 0 56 0z" fill="url(#gVerde)"/><path d="M8.5 22a23.5 23.5 0 0 0 47 0z" fill="#eafcd0"/><path d="M12 22a20 20 0 0 0 40 0z" fill="url(#gRojo)"/><g fill="#3a1418"><ellipse cx="24" cy="29" rx="1.7" ry="2.7"/><ellipse cx="32" cy="34" rx="1.7" ry="2.7"/><ellipse cx="40" cy="29" rx="1.7" ry="2.7"/></g><path d="M15 25h12" stroke="#fff" stroke-width="2.6" opacity=".45" stroke-linecap="round"/>`,
  platano: `<path d="M11 14c2 24 18 39 43 37 3 0 4-4 1-5C38 43 24 32 19 12c-1-4-8-3-8 2z" fill="url(#gLima)"/><path d="M11 14c0-5 7-6 8-2l1 4-8 2z" fill="#6f4d1c"/><path d="M54 51c3 0 4-4 1-5l-4 0-1 5z" fill="#6f4d1c"/><path d="M20 27c6 11 15 17 27 21" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>`,
  paleta: `<path d="M32 38v22" stroke="#fffdf3" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="24" r="20" fill="url(#gRosa)"/><path d="M32 24c2-4 8-2 8 3 0 7-10 9-15 3-5-7 0-18 10-18 12 0 17 12 12 21" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>${BRILLO(20, 14, 5, 2.8, -36)}`,
  orbe: `<circle cx="32" cy="32" r="27" fill="#ff5d7a"/><circle cx="32" cy="32" r="23.5" fill="#ffb23e"/><circle cx="32" cy="32" r="20" fill="#54cf78"/><circle cx="32" cy="32" r="16.5" fill="#3e8df0"/><circle cx="32" cy="32" r="13" fill="#2a1a52"/>${BRILLO(20, 15, 8, 3.4, -40)}`,
  gema: `<path d="M20 12h24l12 14-24 28L8 26z" fill="url(#gTurq)"/><path d="M20 12h24l-6 14H26z" fill="#fff" opacity=".6"/><path d="M8 26h18l6 28zM56 26H38l-6 28z" fill="#0a5f5a" opacity=".22"/><path d="M26 26h12l-6 28z" fill="#e2fff8" opacity=".55"/>`,
  mina: `<g stroke="#232b31" stroke-width="6" stroke-linecap="round"><path d="M32 6v52M6 32h52M13.6 13.6l36.8 36.8M50.4 13.6L13.6 50.4"/></g><circle cx="32" cy="32" r="19" fill="url(#gNoche)"/><circle cx="32" cy="32" r="6" fill="#ff5a4d"/><circle cx="32" cy="32" r="9.5" fill="none" stroke="#ff5a4d" stroke-width="1.6" opacity=".6"/>${BRILLO(24, 22, 5.5, 3, -40)}`,
  estallido: `<path d="M32 2l6 14 13-8-4 15 15 3-13 9 9 13-16-2 1 16-11-11-11 11 1-16-16 2 9-13L2 26l15-3-4-15 13 8z" fill="url(#gNaranjo)"/><path d="M32 16l4 9 9-3-4 9 8 5-10 2 1 10-8-7-8 7 1-10-10-2 8-5-4-9 9 3z" fill="#fff3bf"/>`,
  ficha: `<circle cx="32" cy="32" r="28" fill="currentColor"/><g fill="#fff8e6"><path d="M27 4.3h10l-1 9h-8zM27 59.7h10l-1-9h-8zM4.3 27v10l9-1v-8zM59.7 27v10l-9-1v-8zM9 16l6.5-7 6 7.2-5.4 5.4zM55 16l-6.5-7-6 7.2 5.4 5.4zM9 48l6.5 7 6-7.2-5.4-5.4zM55 48l-6.5 7-6-7.2 5.4-5.4z"/></g><circle cx="32" cy="32" r="18" fill="currentColor"/><circle cx="32" cy="32" r="18" fill="#000" opacity=".16"/><circle cx="32" cy="32" r="15.5" fill="none" stroke="#fff8e6" stroke-width="1.6" stroke-dasharray="3.2 3"/>`,
  moneda: `<circle cx="32" cy="34" r="27" fill="#8a5411"/><circle cx="32" cy="31" r="27" fill="url(#gOro)"/><circle cx="32" cy="31" r="21" fill="none" stroke="#a5690f" stroke-width="2.4" opacity=".7"/><path d="M32 17.5l4.2 8.7 9.5 1.3-7 6.6 1.8 9.5L32 39l-8.5 4.6 1.8-9.5-7-6.6 9.5-1.3z" fill="#a5690f" opacity=".75"/>`,
  disco: `<circle cx="32" cy="34" r="27" fill="#8a5411"/><circle cx="32" cy="31" r="27" fill="url(#gOro)"/><circle cx="32" cy="31" r="22" fill="none" stroke="#a5690f" stroke-width="2" opacity=".7"/>`,
  sol: `<circle cx="32" cy="32" r="12" fill="#a5690f"/><g stroke="#a5690f" stroke-width="4" stroke-linecap="round"><path d="M32 7v7M32 50v7M7 32h7M50 32h7M14.3 14.3l5 5M44.7 44.7l5 5M49.7 14.3l-5 5M19.3 44.7l-5 5"/></g>`,
  luna: `<path d="M42 9A25 25 0 1 0 55 42 21 21 0 0 1 42 9z" fill="#a5690f"/><path d="M47 18l1.8 4 4.2.5-3.1 3 .8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-3 4.2-.5z" fill="#a5690f"/>`,
  cohete: `<path d="M32 62c-6-6-8-11-6-17h12c2 6 0 11-6 17z" fill="url(#gNaranjo)"/><path d="M32 55c-3-3-4-6-3-10h6c1 4 0 7-3 10z" fill="#fff3bf"/><path d="M18 32L9 44v9l11-8zM46 32l9 12v9l-11-8z" fill="url(#gRojo)"/><path d="M32 2c11 9 15 20 15 30 0 6-1 10-3 14H20c-2-4-3-8-3-14C17 22 21 11 32 2z" fill="url(#gPlata)"/><path d="M32 2c6 5 10 11 12.5 17h-25C22 13 26 7 32 2z" fill="url(#gRojo)"/><circle cx="32" cy="29" r="6.5" fill="#1d3a5c"/><circle cx="32" cy="29" r="4.6" fill="url(#gAzul)"/><path d="M23 24c-1 6-1 12 0 18" stroke="#fff" stroke-width="2.6" opacity=".8" fill="none" stroke-linecap="round"/>`,
  puas: `<path d="M6 56l8-34 7 22 11-36 11 36 7-22 8 34z" fill="url(#gRojo)"/><path d="M4 52h56v8H4z" fill="#4a1220"/>`,
  dado: `<rect x="7" y="7" width="50" height="50" rx="12" fill="url(#gCrema)"/><g fill="#b3262b"><circle cx="20" cy="20" r="5"/><circle cx="44" cy="20" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="20" cy="44" r="5"/><circle cx="44" cy="44" r="5"/></g>`,
  caja: `<path d="M5 26h54v30a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#gOro)"/><path d="M8 10h48l3 16H5z" fill="#fff0ab"/><path d="M8 10h48l3 16H5z" fill="#b0701a" opacity=".35"/><path d="M5 26h54v5H5zM14 10l-2 16v33h7V26l1-16zM50 10l2 16v33h-7V26l-1-16z" fill="#7a4710" opacity=".55"/><rect x="26" y="22" width="12" height="15" rx="2.5" fill="#4b2a0a"/><circle cx="32" cy="28" r="2.3" fill="#ffe59a"/><path d="M31 29h2l1 5h-4z" fill="#ffe59a"/>`,
  trofeo: `<path d="M16 8h32v12c0 12-7 20-16 20S16 32 16 20z" fill="url(#gOro)"/><path d="M16 12H7c0 12 5 18 12 19M48 12h9c0 12-5 18-12 19" fill="none" stroke="#d99a2b" stroke-width="4"/><path d="M29 39h6v9h-6z" fill="#b0701a"/><path d="M20 48h24v8H20z" fill="url(#gOro)"/>${BRILLO(24, 18, 3, 7, 8)}`,
  regalo: `<rect x="8" y="26" width="48" height="32" rx="4" fill="url(#gRojo)"/><rect x="5" y="17" width="54" height="13" rx="4" fill="#e5514a"/><path d="M27 17h10v41H27z" fill="#ffe59a"/><path d="M32 17c-4-12-20-13-18-4 1 5 10 5 18 4zM32 17c4-12 20-13 18-4-1 5-10 5-18 4z" fill="none" stroke="#ffe59a" stroke-width="4.5"/>`,
  vale: `<path d="M5 16h54v11a6 6 0 0 0 0 10v11H5V37a6 6 0 0 0 0-10z" fill="url(#gOro)"/><path d="M41 18v28" stroke="#8a5411" stroke-width="2.4" stroke-dasharray="3.5 3.5"/><path d="M13 26h20M13 32h16M13 38h20" stroke="#8a5411" stroke-width="3" stroke-linecap="round"/>`,
  /* palos de la baraja (con su propia forma: el carácter ♥ sale como emoji en iPhone) */
  pica: '<path d="M32 4C22 18 8 25 8 38c0 9 6 14 13 14 4 0 7-2 9-5 0 6-2 9-6 13h16c-4-4-6-7-6-13 2 3 5 5 9 5 7 0 13-5 13-14C56 25 42 18 32 4z" fill="currentColor"/>',
  copa: `<path d="${CORAZON}" fill="currentColor"/>`,
  rombo: '<path d="M32 3l21 29-21 29-21-29z" fill="currentColor"/>',
  trebol: '<path d="M32 4a13 13 0 0 1 12 18 13 13 0 1 1-9 23c0 7 2 11 6 15H23c4-4 6-8 6-15a13 13 0 1 1-9-23A13 13 0 0 1 32 4z" fill="currentColor"/>',
  /* íconos de la interfaz, de línea */
  volver: '<path d="M39 14L21 32l18 18" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  info: '<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M32 30v14" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="20.5" r="3.7" fill="currentColor"/>',
  auto: '<path d="M52 27A21 21 0 0 0 14 22M12 37a21 21 0 0 0 38 5" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M12 10v13h13M52 54V41H39" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
  rayo: '<path d="M37 5L13 36h16l-3 23 25-33H34z" fill="currentColor"/>',
  casa: '<path d="M8 30L32 10l24 20M15 27v26h34V27" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 53V38h10v15" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>',
  cuentas: '<path d="M10 54V34M25 54V14M40 54V26M55 54V40" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>',
  sonido: '<path d="M10 25h10l15-12v38L20 39H10z" fill="currentColor"/><path d="M44 23c5 5 5 13 0 18M51 16c9 9 9 23 0 32" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  mudo: '<path d="M10 25h10l15-12v38L20 39H10z" fill="currentColor"/><path d="M44 25l14 14M58 25L44 39" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  persona: '<circle cx="32" cy="21" r="11" fill="none" stroke="currentColor" stroke-width="5"/><path d="M11 56c2-14 10-19 21-19s19 5 21 19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  candado: '<rect x="12" y="28" width="40" height="28" rx="6" fill="currentColor"/><path d="M20 28v-7a12 12 0 0 1 24 0v7" fill="none" stroke="currentColor" stroke-width="5.5"/>',
};
/* los emojis de las reglas y su dibujo */
const SIMBOLO_DE = { '🍒': 'cereza', '🍋': 'limon', '🍊': 'naranja', '🍇': 'uva', '🔔': 'campana', '⭐': 'estrella', '💎': 'diamante', '❤️': 'corazon', '💙': 'zafiro', '💜': 'amatista',
  '🍬': 'caramelo', '🍎': 'manzana', '🍑': 'durazno', '🍉': 'sandia', '🍌': 'platano', '🍭': 'paleta', '🌈': 'orbe', '🍀': 'trebol', '🎈': 'corazon', '♠': 'pica', '♥': 'copa', '♦': 'rombo', '♣': 'trebol' };
const sim = (id, cls = '') => `<svg class="sim ${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#s-${SIMBOLO_DE[id] || id}"/></svg>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEGRADADOS}${Object.entries(SIMBOLOS).map(([k, v]) => `<symbol id="s-${k}" viewBox="0 0 64 64">${v}</symbol>`).join('')}</defs></svg>`);
/* el mismo dibujo como imagen, para los lienzos */
const imagenes = {};
function imagenDe(id) {
  if (!imagenes[id]) { imagenes[id] = new Image(); imagenes[id].src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128"><defs>${DEGRADADOS}</defs>${SIMBOLOS[id]}</svg>`); }
  return imagenes[id];
}

/* ---------- cartas ---------- */
const PALO_DE = { '♠': 'pica', '♥': 'copa', '♦': 'rombo', '♣': 'trebol' };
const DORSOS = {
  granate: { n: 'Granate', nivel: 1, css: 'repeating-linear-gradient(45deg,#8e2430 0 5px,#731a26 5px 10px)' },
  marino: { n: 'Marino', nivel: 2, css: 'repeating-linear-gradient(45deg,#1f4a78 0 5px,#183a60 5px 10px)' },
  parra: { n: 'Parra', nivel: 4, css: 'radial-gradient(circle at 25% 25%,#7d4bb0 0 3px,transparent 3.5px) 0 0/12px 12px,radial-gradient(circle at 75% 75%,#a677d6 0 3px,transparent 3.5px) 0 0/12px 12px,#3c1f63' },
  medianoche: { n: 'Medianoche', nivel: 6, css: 'radial-gradient(circle,#f3d98a 0 1.2px,transparent 1.7px) 0 0/11px 11px,radial-gradient(circle,#f3d98a 0 .8px,transparent 1.2px) 5px 6px/11px 11px,#141c3c' },
  brasa: { n: 'Brasa', nivel: 8, css: 'conic-gradient(from 45deg,#f0b93a 25%,#b8431f 0 50%,#f0b93a 0 75%,#b8431f 0) 0 0/16px 16px' },
  oro: { n: 'Oro viejo', nivel: 10, css: 'repeating-conic-gradient(#ffe9a6 0 12.5%,#c98f2a 0 25%) 0 0/18px 18px' },
};
const PAÑOS = {
  verde: { n: 'Verde de siempre', nivel: 1, a: '#1f6b4b', b: '#0c2c20' }, azul: { n: 'Azul noche', nivel: 3, a: '#24568f', b: '#0c1d38' }, burdeo: { n: 'Burdeo', nivel: 5, a: '#8a2b3b', b: '#320c16' },
  grafito: { n: 'Grafito', nivel: 7, a: '#4a5560', b: '#151a1f' }, uva: { n: 'Uva', nivel: 9, a: '#5d3a8c', b: '#1f1038' },
};
/* Una carta con sus dos caras. `tapada` se saca de la clase para que se dé vuelta. */
const cartaHTML = (c, tapada, extra = '') => `<div class="carta ${tapada ? 'tapada' : ''} ${extra}"><div class="hoja"><div class="frente ${c && (c.p === '♥' || c.p === '♦') ? 'roja' : ''}">${c ? `<span class="esq"><b>${c.r}</b>${sim(PALO_DE[c.p])}</span>${sim(PALO_DE[c.p], 'figura')}` : ''}</div><div class="dorso"></div></div></div>`;

/* ---------- fichas de póker ---------- */
const COLOR_FICHA = m => (m >= 10000 ? '#c98f2a' : m >= 5000 ? '#e0668f' : m >= 1000 ? '#8b4bd0' : m >= 500 ? '#1c1c22' : m >= 100 ? '#1f7a4c' : m >= 50 ? '#c4313a' : '#2c6fc4');
const corto = m => (m >= 1e6 ? (m / 1e6).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' M' : m >= 10000 ? Math.floor(m / 1000) + 'K' : m >= 1000 ? (m / 1000).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + 'K' : String(Math.floor(m)));
const fichaHTML = (m, cls = '') => `<span class="ficha ${cls}" style="color:${COLOR_FICHA(m)}">${sim('ficha')}<b>${corto(m)}</b></span>`;

/* ============================================================
   LIENZO — un canvas que ocupa su caja y se dibuja solo mientras
   hace falta: si `pintar` devuelve false, se duerme.
   Ninguna jugada depende de él: los pagos salen por reloj, así una
   pestaña escondida (que no dibuja) no deja nada en el aire.
   ============================================================ */
function lienzo(caja, pintar) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.className = 'lienzo'; caja.prepend(cv);
  const L = { cv, g, w: 0, h: 0, vivo: false };
  const medir = () => { const r = caja.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); L.w = r.width; L.h = r.height; cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); g.setTransform(k, 0, 0, k, 0, 0); };
  let antes = 0;
  const paso = t => {
    if (!cv.isConnected) { L.vivo = false; ojo.disconnect(); return; }
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    g.clearRect(0, 0, L.w, L.h);
    if (pintar(g, L.w, L.h, dt, t) === false) { L.vivo = false; return; }
    requestAnimationFrame(paso);
  };
  L.despertar = () => { if (L.vivo) return; L.vivo = true; antes = performance.now(); requestAnimationFrame(paso); };
  const ojo = new ResizeObserver(() => { medir(); L.despertar(); });
  ojo.observe(caja); medir(); L.despertar();
  return L;
}
/* chispas para los lienzos */
const chispas = (lista, x, y, n, cols, v = 220) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = v * (0.25 + Math.random() * 0.75); lista.push({ x, y, vx: Math.cos(a) * r, vy: Math.sin(a) * r, t: 0, T: 0.5 + Math.random() * 0.7, c: cols[i % cols.length], r: 1.5 + Math.random() * 2.8 }); } };
function dibujarChispas(g, lista, dt, gravedad = 260) {
  for (let i = lista.length - 1; i >= 0; i--) { const p = lista[i]; p.t += dt; if (p.t > p.T) { lista.splice(i, 1); continue; } p.vy += gravedad * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - p.t / p.T; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}

/* ============================================================
   PORTADAS — la tapa de cada juego en el vestíbulo (120×156)
   ============================================================ */
const uso = (id, x, y, w, giro = 0, extra = '') => `<use href="#s-${id}" x="${x}" y="${y}" width="${w}" height="${w}"${giro ? ` transform="rotate(${giro} ${x + w / 2} ${y + w / 2})"` : ''} ${extra}/>`;
function naipe(x, y, giro, r, palo, w = 40) {
  const rojo = palo === 'copa' || palo === 'rombo';
  return `<g transform="translate(${x} ${y}) rotate(${giro})" color="${rojo ? '#c4313a' : '#1c1c22'}"><rect x="1.5" y="2.5" width="${w}" height="${w * 1.42}" rx="5" fill="#000" opacity=".3"/><rect width="${w}" height="${w * 1.42}" rx="5" fill="#fffaf0"/><text x="${w * .22}" y="${w * .36}" font-size="${w * .36}" font-weight="700" text-anchor="middle" fill="currentColor">${r}</text>${uso(palo, w * .28, w * .55, w * .52)}</g>`;
}
function gajos(cx, cy, R, r, n, cols, borde = '#e2bd62') {
  const p = (q, a) => `${(cx + q * Math.sin(a)).toFixed(1)} ${(cy - q * Math.cos(a)).toFixed(1)}`; let s = '';
  for (let i = 0; i < n; i++) { const a = 6.2832 * i / n, b = 6.2832 * (i + 1) / n; s += `<path d="M${p(R, a)}A${R} ${R} 0 0 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 0 0 ${p(r, a)}z" fill="${cols(i)}" stroke="${borde}" stroke-width=".9"/>`; }
  return s;
}
const FONDO_TAPA = { cascada: ['#7b3fa8', '#2a1250'], cohete: ['#274a86', '#0a1024'], minas: ['#2f7f86', '#0d2a33'], plinko: ['#8b3f86', '#26103a'], ruleta: ['#2c8a5c', '#0c3022'], veintiuno: ['#24784f', '#0a2c1d'], limbo: ['#d9782e', '#4a1630'],
  hilo: ['#5a55c4', '#1a1748'], baccarat: ['#a8323f', '#330b17'], poker: ['#2f62a8', '#0c1c3d'], traga: ['#c23a55', '#3d0d24'], keno: ['#2a8aa0', '#0c2938'], rueda: ['#d9a22e', '#6b2a18'], dados: ['#b83a3a', '#330e18'], torres: ['#4a4f9e', '#140f33'],
  doble: ['#3f8f6b', '#10302a'], cajas: ['#a86a2c', '#331a0c'], raspe: ['#2fa07a', '#0c342c'], antojos: ['#e07a94', '#5a1c3a'] };
const PORTADAS = {
  cascada: () => `<g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".28"><path d="M22 4v26M60 0v18M98 6v30M40 18v14M80 12v18"/></g>${uso('uva', 4, 30, 42, -10)}${uso('platano', 72, 22, 44, 14)}${uso('paleta', 40, 12, 38, 12)}${uso('sandia', 26, 56, 70, -8)}${uso('manzana', 2, 84, 40, -14)}${uso('durazno', 78, 84, 40, 12)}`,
  cohete: () => `<g fill="#fff"><circle cx="16" cy="22" r="1.5"/><circle cx="42" cy="12" r="1"/><circle cx="30" cy="52" r="1.2"/><circle cx="104" cy="70" r="1.4"/><circle cx="60" cy="34" r="1"/><circle cx="12" cy="76" r="1"/></g><path d="M-4 122C40 118 66 92 80 48" fill="none" stroke="#ffc95e" stroke-width="5" stroke-linecap="round"/>${uso('cohete', 56, 6, 56, 26)}`,
  minas: () => { let s = ''; for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const x = 10 + c * 35, y = 16 + f * 35, ab = f === 1 && c === 1 || f === 0 && c === 2; s += `<rect x="${x}" y="${y + 3}" width="31" height="31" rx="7" fill="#07181d"/><rect x="${x}" y="${y}" width="31" height="31" rx="7" fill="${ab ? '#0d3a42' : '#4fa3aa'}"/>${ab ? '' : `<rect x="${x + 3}" y="${y + 3}" width="25" height="9" rx="4.5" fill="#fff" opacity=".2"/>`}`; } return s + uso('gema', 43, 49, 35) + uso('mina', 79, 15, 33, 12) + uso('gema', 6, 82, 0); },
  plinko: () => { let s = '<g fill="#ffe9f6">'; for (let f = 0; f < 6; f++) for (let c = 0; c <= f + 1; c++) s += `<circle cx="${(60 + (c - (f + 1) / 2) * 16).toFixed(1)}" cy="${20 + f * 15}" r="2.6"/>`; s += '</g>'; const cs = ['#ff5d5d', '#ff9a45', '#ffd257', '#ff9a45', '#ff5d5d']; cs.forEach((c, i) => { s += `<rect x="${8 + i * 21.2}" y="106" width="19" height="13" rx="4" fill="${c}"/>`; }); return s + '<path d="M60 8q-10 10-8 18t-8 14" fill="none" stroke="#fff" stroke-width="2" opacity=".35" stroke-dasharray="2 4" stroke-linecap="round"/><circle cx="43" cy="47" r="8.5" fill="#ff5a6e"/><circle cx="40" cy="44" r="2.8" fill="#fff" opacity=".7"/>'; },
  ruleta: () => `<circle cx="66" cy="78" r="66" fill="#4b2a14"/><circle cx="66" cy="78" r="61" fill="#e2bd62"/>${gajos(66, 78, 59, 40, 24, i => (i === 0 ? '#2f9f5f' : i % 2 ? '#c4313a' : '#1c1a1f'))}<circle cx="66" cy="78" r="40" fill="#6b4022"/><circle cx="66" cy="78" r="28" fill="#8a5a30"/><g stroke="#e2bd62" stroke-width="5" stroke-linecap="round"><path d="M46 78h40M66 58v40"/></g><circle cx="66" cy="78" r="8" fill="#ffe59a"/><circle cx="96" cy="37" r="6" fill="#fff"/>`,
  veintiuno: () => `<path d="M-6 40Q60-6 126 40" fill="none" stroke="#fff" stroke-width="1.5" opacity=".25"/>${naipe(16, 34, -10, 'A', 'pica', 50)}${naipe(56, 28, 11, 'K', 'copa', 50)}<g color="#c4313a">${uso('ficha', 78, 88, 32)}</g><g color="#2c6fc4">${uso('ficha', 10, 94, 28)}</g>`,
  limbo: () => `<g fill="none" stroke="#fff" opacity=".22"><circle cx="60" cy="60" r="50" stroke-width="2"/><circle cx="60" cy="60" r="34" stroke-width="2"/><circle cx="60" cy="60" r="18" stroke-width="2"/></g><path d="M60 118V38" stroke="#fff3bf" stroke-width="11" stroke-linecap="round"/><path d="M60 14l25 32H35z" fill="#fff3bf" stroke="#fff3bf" stroke-width="7" stroke-linejoin="round"/><path d="M22 78h16M82 78h16M26 96h12M82 96h12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
  hilo: () => `${naipe(12, 44, -7, '7', 'rombo', 46)}${naipe(58, 40, 6, 'Q', 'pica', 46)}<path d="M36 34V14M27 22l9-9 9 9" fill="none" stroke="#8ff0b4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M86 11v20M77 23l9 9 9-9" fill="none" stroke="#ff9d92" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  baccarat: () => `${naipe(4, 22, -9, '4', 'trebol', 40)}${naipe(28, 18, -2, '5', 'rombo', 40)}${naipe(50, 62, 4, 'K', 'pica', 40)}${naipe(74, 64, 11, '8', 'copa', 40)}<path d="M4 108L116 14" stroke="#ffd9a0" stroke-width="1.5" opacity=".5"/>`,
  poker: () => [['10', -28, 4, 50], ['J', -14, 18, 36], ['Q', 0, 38, 30], ['K', 14, 60, 32], ['A', 28, 80, 42]].map(([r, g, x, y]) => naipe(x, y, g, r, 'copa', 38)).join(''),
  traga: () => `<rect x="8" y="22" width="104" height="84" rx="14" fill="#f0b93a"/><rect x="8" y="22" width="104" height="10" rx="5" fill="#fff0ab"/>${[0, 1, 2].map(i => `<rect x="${15 + i * 31}" y="34" width="28" height="60" rx="6" fill="#fffaf0"/><rect x="${15 + i * 31}" y="34" width="28" height="12" rx="6" fill="#000" opacity=".12"/>${uso('campana', 17.5 + i * 31, 52, 23)}`).join('')}<path d="M12 64h96" stroke="#d43a46" stroke-width="2.5" opacity=".7"/><g fill="#fff6cf">${Array.from({ length: 9 }, (_, i) => `<circle cx="${14 + i * 11.5}" cy="100" r="2"/>`).join('')}</g><path d="M112 58h5V30" stroke="#d9d3c4" stroke-width="4" fill="none"/><circle cx="117" cy="27" r="5" fill="#ff5a5a"/>`,
  keno: () => [[34, 34, 22, '#ff6b6b', 7], [84, 28, 17, '#ffd257', 23], [62, 70, 26, '#fff', 14], [22, 84, 16, '#7ee0a8', 31], [100, 78, 19, '#8fc7ff', 8]].map(([x, y, r, c, n]) => `<circle cx="${x + 2}" cy="${y + 4}" r="${r}" fill="#000" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="#fff"/><text x="${x}" y="${y + r * .27}" font-size="${r * .78}" font-weight="700" text-anchor="middle" fill="#17242e">${n}</text><ellipse cx="${x - r * .38}" cy="${y - r * .58}" rx="${r * .26}" ry="${r * .14}" fill="#fff" opacity=".7" transform="rotate(-34 ${x - r * .38} ${y - r * .58})"/>`).join(''),
  rueda: () => `<circle cx="60" cy="66" r="54" fill="#7a4710"/>${gajos(60, 66, 50, 0, 10, i => ['#d6463f', '#fff3d6', '#3b7dd8', '#fff3d6', '#2fa565', '#fff3d6', '#8d4bd6', '#fff3d6', '#f58a28', '#fff3d6'][i], '#7a4710')}<g fill="#fff0ab">${Array.from({ length: 10 }, (_, i) => `<circle cx="${(60 + 52 * Math.sin(i * .6283)).toFixed(1)}" cy="${(66 - 52 * Math.cos(i * .6283)).toFixed(1)}" r="2.2"/>`).join('')}</g><circle cx="60" cy="66" r="11" fill="#f0b93a" stroke="#7a4710" stroke-width="3"/><path d="M60 26L50 6h20z" fill="#fff" stroke="#7a4710" stroke-width="2"/>`,
  dados: () => `${uso('dado', 8, 26, 62, -16)}${uso('dado', 54, 58, 56, 18)}<path d="M12 18q10-10 24-10M112 48q-2-16-14-22" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`,
  torres: () => { let s = '<path d="M26 124V38h68v86z" fill="#25224f"/>'; for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) s += `<rect x="${32 + c * 20}" y="${46 + f * 19}" width="16" height="14" rx="3" fill="${f === 3 && c === 1 || f === 2 && c === 0 || f === 1 && c === 2 ? '#ffd257' : '#4a478c'}"/>`; return s + '<path d="M20 40h80l-8-10H28z" fill="#6a66bd"/>' + uso('gema', 44, 0, 32) + '<g fill="#fff"><circle cx="14" cy="20" r="1.5"/><circle cx="106" cy="14" r="1.2"/><circle cx="102" cy="60" r="1.2"/><circle cx="12" cy="66" r="1.4"/></g>'; },
  doble: () => `<ellipse cx="60" cy="112" rx="34" ry="7" fill="#000" opacity=".3"/><path d="M22 92q-8-34 8-62M98 92q8-34-8-62" fill="none" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>${uso('moneda', 22, 22, 76, 14)}`,
  cajas: () => `<path d="M60 60L4 0h112z" fill="#ffe59a" opacity=".22"/><path d="M60 60L30 0h60z" fill="#fff6d0" opacity=".3"/>${uso('diamante', 40, 8, 40, -8)}${uso('caja', 14, 34, 92)}`,
  raspe: () => `<g transform="rotate(-7 60 64)"><rect x="16" y="14" width="88" height="98" rx="8" fill="#fffaf0"/><rect x="16" y="14" width="88" height="20" rx="8" fill="#f0b93a"/>${[0, 1, 2, 3, 4, 5].map(i => { const x = 24 + i % 3 * 25, y = 42 + Math.floor(i / 3) * 32; return `<rect x="${x}" y="${y}" width="22" height="26" rx="4" fill="${i < 3 ? '#e6f7ef' : '#b9c0c7'}"/>${i < 3 ? uso('estrella', x + 2, y + 4, 18) : ''}`; }).join('')}</g>${uso('moneda', 76, 78, 40, 20)}`,
  antojos: () => `<circle cx="60" cy="66" r="52" fill="#fff"/>${gajos(60, 66, 48, 0, 8, i => ['#ffd257', '#ff8fae', '#8fd9c4', '#ffb27a', '#b9a4f0', '#ffd257', '#ff8fae', '#8fd9c4'][i], '#fff')}${uso('regalo', 38, 42, 44)}<path d="M60 24L51 5h18z" fill="#c4313a"/>`,
};
const portada = id => { const [a, b] = FONDO_TAPA[id] || FONDO_TAPA.ruleta; return `<svg viewBox="0 0 120 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="f-${id}" x2=".3" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="120" height="156" fill="url(#f-${id})"/>${PORTADAS[id] ? PORTADAS[id]() : ''}</svg>`; };
