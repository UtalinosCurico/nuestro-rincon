/* ============================================================
   MICHI — el gatito, dibujado en SVG (viewBox 200×210)
   Lo usan la casita, la portada, las Pesadillas y el Expediente, así
   que no depende de nadie: aquí viven sus pelajes, su ropa, sus
   sombreros y sus accesorios. Los ids son los que se guardan.
   La ropa se dibuja más ancha que el cuerpo y se recorta a su silueta.
   ============================================================ */

/* cuerpo, cabeza, rayas (oscuro), oreja y ojo. `cabezaExtra` y
   `cuerpoExtra` son manchas que se recortan a la cabeza y al cuerpo. */
const MICHI_PELAJES = {
  crema:   { cuerpo: '#efdcb4', cabeza: '#f7ebd0', oscuro: '#dfc592', oreja: '#f0c3c9', ojo: '#3d3a33' },
  naranja: { cuerpo: '#f2b16b', cabeza: '#f9cb93', oscuro: '#df8a3f', oreja: '#f6c4be', ojo: '#3d3a33' },
  gris:    { cuerpo: '#b8bcc6', cabeza: '#d2d5dd', oscuro: '#949aa8', oreja: '#efc3cd', ojo: '#2f3340' },
  blanco:  { cuerpo: '#ece8df', cabeza: '#ffffff', oscuro: '#d9d3c6', oreja: '#f3c3cf', ojo: '#3a5a8a' },
  negro:   { cuerpo: '#4b4747', cabeza: '#5f5a5a', oscuro: '#363232', oreja: '#c98e9b', ojo: '#e8c952', pupila: true, bigote: '#a39b9b' },
  rosa:    { cuerpo: '#f3bfd0', cabeza: '#fbdce6', oscuro: '#e39cb6', oreja: '#fff0f5', ojo: '#5a3a4a' },
  celeste: { cuerpo: '#b5d8f0', cabeza: '#d8ebf8', oscuro: '#8fbee0', oreja: '#f6d0de', ojo: '#2c4a6a' },
  lila:    { cuerpo: '#cdb9ec', cabeza: '#e3d8f6', oscuro: '#af97dc', oreja: '#f6d3e6', ojo: '#3f2f63' },
  dorado:  { cuerpo: '#e9c46a', cabeza: '#f6de9d', oscuro: '#cfa23f', oreja: '#f7cfb8', ojo: '#5a3d16' },
  calico:  { cuerpo: '#f3ece0', cabeza: '#fffaf2', oscuro: '#d98b46', oreja: '#f3c3c6', ojo: '#4a6a3c',
    cabezaExtra: '<path d="M30 40h58q8 26-6 42t-30 14q-22-6-22-56z" fill="#e79a55"/><path d="M118 36h54v52q-20 10-36-4t-18-48z" fill="#4e4642"/>',
    cuerpoExtra: '<ellipse cx="66" cy="164" rx="26" ry="20" fill="#e79a55"/><ellipse cx="138" cy="186" rx="24" ry="20" fill="#4e4642"/>', cola: '#e79a55' },
  siames:  { cuerpo: '#efe3d0', cabeza: '#f7efe2', oscuro: '#6e5647', oreja: '#8b6d5d', ojo: '#3f86c4', pupila: true, orejaFuera: '#6e5647', sinRayas: true,
    cabezaExtra: '<ellipse cx="100" cy="112" rx="38" ry="34" fill="#6e5647" opacity=".34"/><ellipse cx="100" cy="116" rx="25" ry="23" fill="#6e5647" opacity=".5"/>', patas: '#7d6453' },
  frac:    { cuerpo: '#45414a', cabeza: '#55505b', oscuro: '#332f38', oreja: '#d99aa8', ojo: '#6fae5c', pupila: true, bigote: '#d8d2dc', sinRayas: true,
    cabezaExtra: '<path d="M100 60q-9 26-20 44-14 20 0 40h40q14-20 0-40-11-18-20-44z" fill="#fbf8f4"/>',
    cuerpoExtra: '<ellipse cx="100" cy="174" rx="25" ry="38" fill="#fbf8f4"/>', patas: '#fbf8f4' },
  galaxia: { cuerpo: '#3b3a78', cabeza: '#54519a', oscuro: '#6f62bd', oreja: '#f0a6cf', ojo: '#ffe9a3', pupila: true, bigote: '#b9b3ea',
    cabezaExtra: '<g fill="#fff"><circle cx="58" cy="76" r="1.6"/><circle cx="82" cy="62" r="1.1"/><circle cx="136" cy="70" r="1.7"/><circle cx="148" cy="96" r="1.2"/><circle cx="52" cy="124" r="1.3"/><circle cx="118" cy="60" r="1"/><circle cx="132" cy="136" r="1.4"/><circle cx="74" cy="142" r="1"/></g><path d="M146 80l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#ffe9a3"/>',
    cuerpoExtra: '<g fill="#fff"><circle cx="70" cy="172" r="1.5"/><circle cx="92" cy="184" r="1.1"/><circle cx="126" cy="172" r="1.5"/><circle cx="112" cy="192" r="1.1"/><circle cx="140" cy="186" r="1.2"/></g>' },
};
const MICHI_ARCOIRIS = ['#f6a6b2', '#f9cf8f', '#f6ec9a', '#b5e3a6', '#a8d3f2', '#c9b3ef'];

/* ---------- ropa: `cuerpo` se recorta a la silueta, `suelto` no, `atras` va detrás ---------- */
const mCorazon = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-2 6-10 2-10-4a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3C10 2 2 6 0 9z" fill="${c}"/>`;
const mEstrella = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L0 5.2l-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8z" fill="${c}"/>`;
const ROPA_SVG = {
  'ropa:sueter': { cuerpo: `<path d="M38 140h124v52H38z" fill="#7fb0c4"/>
    <g fill="none" stroke="#a9d0de" stroke-width="3" stroke-linejoin="round"><path d="M40 176l8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7"/></g>
    <g fill="none" stroke="#5b8aa6" stroke-width="2.2" opacity=".55"><path d="M40 184q60 7 120 0"/></g>
    <path d="M50 158q50 16 100 0v-20H50z" fill="#5b8aa6"/><path d="M38 189h124v10H38z" fill="#5b8aa6"/>` },
  'ropa:rayas': { cuerpo: `<path d="M38 140h124v56H38z" fill="#fbf8f0"/>
    <g stroke="#365a8a" stroke-width="5.4" fill="none"><path d="M40 168q60 8 120 0"/><path d="M40 180q60 8 120 0"/><path d="M40 192q60 8 120 0"/></g>
    <path d="M58 156q42 14 84 0" stroke="#d2616f" stroke-width="7" fill="none"/>` },
  'ropa:vestido': { cuerpo: `<path d="M38 140h124v62H38z" fill="#ee9fc0"/><path d="M48 158q52 14 104 0v-16H48z" fill="#d579a4"/>
    <path d="M44 172q56 12 112 0" stroke="#b85c8a" stroke-width="5" fill="none"/>
    <g fill="#fff" opacity=".9"><circle cx="70" cy="188" r="2.4"/><circle cx="86" cy="194" r="2.4"/><circle cx="100" cy="187" r="2.4"/><circle cx="116" cy="194" r="2.4"/><circle cx="131" cy="187" r="2.4"/></g>
    <path d="M44 200q8-8 16 0t16 0 16 0 16 0 16 0 16 0 16 0v12H44z" fill="#fbd9e7"/>` },
  'ropa:tutu': { cuerpo: `<path d="M38 140h124v40H38z" fill="#d579a4"/><path d="M60 160q40 14 80 0" stroke="#f3b7d1" stroke-width="3" fill="none"/>`,
    suelto: `<path d="M40 182q60-22 120 0-4 20-22 17-6-7-14 1-9 8-16-1-7 9-16 1-8-8-14-1-18 3-22-17z" transform="translate(-8 0)" fill="#f9cfe1"/>
      <path d="M46 180q54-18 108 0-6 14-20 11-8-6-15 1-9 7-19-1-10 8-19 1-7-7-15-1-14 3-20-11z" fill="#f3a9c9"/>
      <path d="M46 180q54-17 108 0" stroke="#c2608f" stroke-width="3.4" fill="none" stroke-linecap="round"/>` },
  'ropa:pijama': { cuerpo: `<path d="M38 140h124v60H38z" fill="#a9c2e8"/><path d="M52 157q48 15 96 0v-18H52z" fill="#8aa8d6"/>
    <path d="M100 162v40" stroke="#8aa8d6" stroke-width="2.4"/><g fill="#fff"><circle cx="100" cy="172" r="2.3"/><circle cx="100" cy="184" r="2.3"/><circle cx="100" cy="196" r="2.3"/></g>
    ${mEstrella(72, 178, .55, '#fff7cf')}${mEstrella(128, 186, .5, '#fff7cf')}${mEstrella(82, 195, .36, '#fff')}${mEstrella(121, 171, .36, '#fff')}` },
  'ropa:abrigo': { cuerpo: `<path d="M38 140h124v62H38z" fill="#94704b"/><path d="M100 160v44" stroke="#6f5134" stroke-width="2.6"/>
    <path d="M46 154q54 26 108 0v-16H46z" fill="#f6efe2"/><path d="M52 156q48 20 96 0" stroke="#e2d6c0" stroke-width="3" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/>
    <g fill="#4e3a27"><circle cx="90" cy="181" r="3"/><circle cx="90" cy="195" r="3"/><circle cx="110" cy="181" r="3"/><circle cx="110" cy="195" r="3"/></g>` },
  'ropa:capa': { atras: `<path d="M62 146q38-10 76 0l30 62q-20 6-34-1-16 8-34 1-18 7-34-1-14 7-34 1z" fill="#c0392b"/><path d="M76 150l-18 54M124 150l18 54M100 150v56" stroke="#992b20" stroke-width="2.4" opacity=".6"/>`,
    cuerpo: `<path d="M38 160h124v44H38z" fill="#3b6bb3"/><path d="M52 157q48 18 96 0v-18H52z" fill="#a32d22"/><circle cx="100" cy="183" r="13" fill="#f7d765" stroke="#e0a93b" stroke-width="2"/>${mEstrella(100, 183, .8, '#e0912b')}` },
  'ropa:esmoquin': { cuerpo: `<path d="M38 140h124v62H38z" fill="#2b2b36"/><path d="M80 146h40l-9 58H89z" fill="#fbf8f0"/>
    <path d="M80 148l20 24-22 14z" fill="#17171d"/><path d="M120 148l-20 24 22 14z" fill="#17171d"/><g fill="#2b2b36"><circle cx="100" cy="184" r="2"/><circle cx="100" cy="195" r="2"/></g>`,
    suelto: '<path d="M100 164l-15-7q-3 7 0 14zM100 164l15-7q3 7 0 14z" fill="#a4283a"/><circle cx="100" cy="164" r="4" fill="#7a1f2b"/>' },
  'ropa:corazones': { cuerpo: `<path d="M38 140h124v62H38z" fill="#c9a7e8"/><path d="M50 157q50 16 100 0v-18H50z" fill="#b38ad9"/>
    ${mCorazon(74, 178, .75, '#fff')}${mCorazon(126, 180, .75, '#fff')}${mCorazon(100, 188, .95, '#ff9cbf')}<path d="M38 197h124v8H38z" fill="#b38ad9"/>
    <path d="M91 160v11M109 160v11" stroke="#f4ecfb" stroke-width="2.4" stroke-linecap="round"/>` },
  'ropa:futbol': { cuerpo: `<path d="M38 140h124v62H38z" fill="#d6363b"/><path d="M54 156q46 15 92 0v-16H54z" fill="#fff"/><path d="M86 158l14 14 14-14" fill="#1f3c88"/>
    <text x="100" y="190" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="17" fill="#fff">10</text>` },
  'ropa:marinero': { cuerpo: `<path d="M38 140h124v62H38z" fill="#fdfbf5"/><path d="M44 146h112l-22 26-34 8-34-8z" fill="#2f5b94"/><path d="M52 150h96l-18 18-30 7-30-7z" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M38 192h124v4H38z" fill="#2f5b94"/>`, suelto: '<path d="M100 172l-13 14 5 3 8-9 8 9 5-3z" fill="#d6363b"/><circle cx="100" cy="172" r="4.6" fill="#b3262c"/>' },
  'ropa:jardinera': { cuerpo: `<path d="M38 140h124v62H38z" fill="#fff1c9"/><path d="M40 156q60 12 120 0" stroke="#f0c766" stroke-width="4" fill="none"/>
    <path d="M70 168h60v36H70z" fill="#4f7fb8"/><path d="M38 186h124v20H38z" fill="#4f7fb8"/><path d="M74 170l-8-26M126 170l8-26" stroke="#4f7fb8" stroke-width="9"/>
    <path d="M86 178h28v13q-14 7-28 0z" fill="#3e689c"/><path d="M94 178l6-12 6 12z" fill="#f08a3c"/><path d="M98 167l-3-7M100 166v-8M102 167l4-6" stroke="#5fa556" stroke-width="2.4" stroke-linecap="round"/><circle cx="75" cy="172" r="3.4" fill="#f6d36a"/><circle cx="125" cy="172" r="3.4" fill="#f6d36a"/>` },
  'ropa:poncho': { cuerpo: `<path d="M38 140h124v64H38z" fill="#8e2f3a"/><path d="M38 168h124v7H38zM38 182h124v4H38z" fill="#1f1d24"/><path d="M38 176h124v5H38z" fill="#e8c15a"/>
    <g fill="#f4ead2"><path d="M60 192l5-5 5 5-5 5zM80 192l5-5 5 5-5 5zM100 192l5-5 5 5-5 5zM120 192l5-5 5 5-5 5z" transform="translate(-5 0)"/></g><path d="M56 156q44 16 88 0" stroke="#1f1d24" stroke-width="6" fill="none"/>`,
    suelto: '<path d="M52 196l-3 9M60 201l-2 8M140 201l2 8M148 196l3 9" stroke="#8e2f3a" stroke-width="2.4" stroke-linecap="round"/>' },
  'ropa:navidad': { cuerpo: `<path d="M38 140h124v62H38z" fill="#b92f38"/><path d="M50 157q50 16 100 0v-18H50z" fill="#2f7d4f"/><path d="M38 196h124v8H38z" fill="#2f7d4f"/>
    <g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M44 172l6-5 6 5 6-5 6 5 6-5M126 172l6-5 6 5 6-5 6 5 6-5"/></g>
    <path d="M100 166l13 15h-6l8 11H85l8-11h-6z" fill="#2f7d4f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>${mEstrella(100, 166, .42, '#ffe07a')}<g fill="#ffe07a"><circle cx="96" cy="180" r="1.6"/><circle cx="105" cy="187" r="1.6"/><circle cx="94" cy="188" r="1.6"/></g>
    <g fill="#fff"><circle cx="66" cy="186" r="1.8"/><circle cx="134" cy="186" r="1.8"/><circle cx="76" cy="191" r="1.4"/><circle cx="124" cy="191" r="1.4"/></g>` },
};

/* ---------- sombreros (dentro de la cabeza) y accesorios ----------
   `cabeza`: encima de la cara. `cuello`: entre el cuerpo y la cabeza.
   `atras`: detrás del cuerpo. */
const mFlor = (x, y, s, p, c) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="${p}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8.4" rx="6" ry="8" transform="rotate(${a})"/>`).join('')}</g><circle r="5.2" fill="${c}"/></g>`;
const ACCESORIOS_SVG = {
  'sombrero:flor': { cabeza: `<path d="M150 66q12-2 14 8-12 3-14-8z" fill="#7cb66a"/>${mFlor(140, 56, 1.45, '#ff9dbd', '#ffd55c')}` },
  'sombrero:mono': { cabeza: `<g transform="translate(138 52) rotate(20)"><path d="M-3 2l-9 17 8-3 5 6 2-16zM3 2l9 17-8-3-5 6-2-16z" fill="#d85a8c"/><path d="M0 0C-8-16-31-18-30-1c0 16 22 13 30 1z" fill="#f286b0"/><path d="M0 0C8-16 31-18 30-1 30 15 8 12 0 0z" fill="#f286b0"/><path d="M-6-1q-9-6-17-4M6-1q9-6 17-4" stroke="#c94a7d" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse rx="6.4" ry="7.4" fill="#d85a8c"/></g>` },
  'sombrero:gorro': { cabeza: `<path d="M58 64C56 20 144 20 142 64q-42-14-84 0z" fill="#3f7fc4"/><path d="M100 31v24M79 35q-6 11-6 24M121 35q6 11 6 24" stroke="#2f66a3" stroke-width="2" fill="none"/><path d="M88 58q48-14 88 6 5 9-8 8-40-12-76-3z" fill="#2f66a3"/><circle cx="100" cy="30" r="4.2" fill="#2f66a3"/>${mCorazon(100, 47, .62, '#fff')}` },
  'sombrero:pamela': { cabeza: `<ellipse cx="100" cy="60" rx="78" ry="17" fill="#e9c98a"/><ellipse cx="100" cy="57" rx="78" ry="16" fill="#f5dca6"/><path d="M62 56C60 14 140 14 138 56q-38 12-76 0z" fill="#f0d192"/><path d="M61 47q39 13 78 0l-1 10q-38 12-76 0z" fill="#e4799f"/><g stroke="#dcb873" stroke-width="1.6" fill="none" opacity=".8"><path d="M30 58q70 20 140 0M70 32q30 8 60 0"/></g>${mFlor(66, 52, .8, '#fff', '#ffd55c')}` },
  'sombrero:vaquero': { cabeza: `<path d="M20 52q14 8 32 0l96 0q18 8 32 0 -6 22-80 22T20 52z" fill="#9b6a3f"/><path d="M64 56C62 18 74 8 88 15q12 7 24 0c14-7 26 3 24 41q-36 10-72 0z" fill="#b57f4e"/><path d="M63 46q37 12 74 0v9q-37 12-74 0z" fill="#6b4526"/><path d="M100 48l3 3-3 4-3-4z" fill="#f4d35e"/><path d="M88 18q12 8 24 0" stroke="#8d5f37" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  'sombrero:birrete': { cabeza: `<path d="M64 48h72v17q-36-12-72 0z" fill="#23233a"/><path d="M100 18l66 24-66 22-66-22z" fill="#34344f"/><path d="M100 18l66 24-66 22" fill="#2b2b44"/><circle cx="100" cy="41" r="3" fill="#f0b43c"/><path d="M100 41q28 4 46 10v16" stroke="#f0b43c" stroke-width="2.6" fill="none"/><path d="M142 66h8l2 14h-12z" fill="#f0b43c"/>` },
  'sombrero:sombrero': { cabeza: `<g transform="rotate(9 100 50)"><ellipse cx="100" cy="54" rx="50" ry="9" fill="#23232d"/><path d="M68 52l-4-46q36-9 72 0l-4 46q-32 9-64 0z" fill="#34343f"/><path d="M67 40q33 9 66 0l-1 12q-32 9-64 0z" fill="#b3304a"/><path d="M74 12l3 24" stroke="#5a5a68" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>` },
  'sombrero:corona': { cabeza: `<path d="M66 60L58 20l20 17 22-27 22 27 20-17-8 40q-34-11-68 0z" fill="#f6c945" stroke="#d99a24" stroke-width="2.4" stroke-linejoin="round"/><path d="M66 59q34-11 68 0l2-9q-36-11-72 0z" fill="#e0a52c"/><g><circle cx="58" cy="20" r="4.4" fill="#ffe38a"/><circle cx="100" cy="10" r="5" fill="#ffe38a"/><circle cx="142" cy="20" r="4.4" fill="#ffe38a"/><circle cx="100" cy="37" r="5.4" fill="#e0527f"/><circle cx="79" cy="43" r="3.4" fill="#58b9dd"/><circle cx="121" cy="43" r="3.4" fill="#58b9dd"/></g>` },
  'sombrero:pascuero': { cabeza: `<path d="M58 60C58 22 92 6 122 14c26 6 40 24 42 44-12-14-24-18-34-16l8 20z" fill="#d23a40"/><path d="M122 14c26 6 40 24 42 44-12-14-24-18-34-16-4-8-6-18-8-28z" fill="#b42d35"/><path d="M54 58q46-20 92 0 7 6 0 13-46-19-92 0-7-7 0-13z" fill="#fff"/><circle cx="165" cy="62" r="10.5" fill="#fff"/><circle cx="162" cy="59" r="4" fill="#eef3f8"/>` },
  'sombrero:reno': { cabeza: `<g fill="none" stroke="#8b5e3c" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"><path d="M80 50Q72 30 60 10M71 31q-14 0-20-9M64 17q8 0 13-9"/><path d="M120 50q8-20 20-40M129 31q14 0 20-9M136 17q-8 0-13-9"/></g><path d="M56 62q44-22 88 0" stroke="#c8323a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="51" r="6.4" fill="#f6c945"/><path d="M96 52h8" stroke="#b67d17" stroke-width="1.8"/><circle cx="100" cy="112" r="8.6" fill="#e2434a"/><circle cx="97" cy="109" r="2.6" fill="#ff9da0"/>` },
  'sombrero:chef': { cabeza: `<path d="M64 60l2-16C44 42 44 14 68 16 74 0 98-2 104 8c12-10 32-4 32 10 22 2 18 26-2 28l2 14q-36-11-72 0z" fill="#fff" stroke="#e2e6ea" stroke-width="2"/><path d="M80 34v14M100 30v16M120 34v14" stroke="#dfe5ea" stroke-width="2.6" stroke-linecap="round"/><path d="M64 60q36-11 72 0l1 8q-37-11-74 0z" fill="#eef2f5"/>` },
  'sombrero:chupalla': { cabeza: `<ellipse cx="100" cy="58" rx="80" ry="12" fill="#d9b56b"/><ellipse cx="100" cy="55" rx="80" ry="11.4" fill="#efd294"/><path d="M66 54V26q34-11 68 0v28q-34 9-68 0z" fill="#e9c981"/><path d="M66 43q34 9 68 0v10q-34 9-68 0z" fill="#25222b"/><ellipse cx="100" cy="25" rx="34" ry="6.4" fill="#f6dfae"/>` },
  'sombrero:rana': { cabeza: `<path d="M38 98C32 40 72 34 100 34s68 6 62 64q-10-30-62-30t-62 30z" fill="#7cc15e"/><circle cx="66" cy="34" r="16" fill="#7cc15e"/><circle cx="134" cy="34" r="16" fill="#7cc15e"/><circle cx="66" cy="33" r="10" fill="#fff"/><circle cx="134" cy="33" r="10" fill="#fff"/><circle cx="68" cy="34" r="5" fill="#2d3a24"/><circle cx="132" cy="34" r="5" fill="#2d3a24"/><circle cx="70" cy="32" r="1.6" fill="#fff"/><circle cx="134" cy="32" r="1.6" fill="#fff"/><path d="M84 54q16 9 32 0" stroke="#4f8f3b" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="54" cy="58" r="4" fill="#f3a5a5" opacity=".8"/><circle cx="146" cy="58" r="4" fill="#f3a5a5" opacity=".8"/>` },
  'sombrero:audifonos': { cabeza: `<path d="M40 92C36 14 164 14 160 92" stroke="#4a4560" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M58 50C74 26 126 26 142 50" stroke="#7a72a0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><rect x="27" y="76" width="21" height="40" rx="10" fill="#ec7fa9"/><rect x="152" y="76" width="21" height="40" rx="10" fill="#ec7fa9"/><rect x="42" y="80" width="9" height="32" rx="4.5" fill="#3a3650"/><rect x="149" y="80" width="9" height="32" rx="4.5" fill="#3a3650"/>` },
  'accesorio:gafas': { cabeza: `<g fill="#fff" fill-opacity=".22" stroke="#5a4030" stroke-width="4.4"><circle cx="78" cy="99" r="18.5"/><circle cx="122" cy="99" r="18.5"/></g><path d="M96.5 97q3.5-4 7 0M59.5 96L42 90M140.5 96L158 90" stroke="#5a4030" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M68 91q4-6 10-6M112 91q4-6 10-6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>` },
  'accesorio:lentes': { cabeza: `<path d="M56 88h40q4 2 4 6-1 22-22 22T55 96zM144 88h-40q-4 2-4 6 1 22 22 22t23-20z" fill="#22222b"/><path d="M54 90L40 86M146 90l14-4M54 89q46-6 92 0" stroke="#22222b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M64 95l10 12M112 95l10 12" stroke="#7c86a8" stroke-width="4.4" stroke-linecap="round" opacity=".8"/>` },
  'accesorio:enamorado': { cabeza: `${mCorazon(78, 99, 2.05, '#e8477c')}${mCorazon(122, 99, 2.05, '#e8477c')}<path d="M96 92q4-4 8 0M58 91L42 87M142 91l16-4" stroke="#b92f60" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M66 90q3-5 8-5M110 90q3-5 8-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>` },
  'accesorio:cascabel': { cuello: `<path d="M56 142q44 40 88 0" stroke="#e2574c" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M60 143q40 34 80 0" stroke="#f38c80" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="100" cy="171" r="10" fill="#f6c945" stroke="#d99a24" stroke-width="2"/><path d="M92 171h16M100 173v6" stroke="#a87513" stroke-width="2.4" stroke-linecap="round"/><circle cx="96.5" cy="167" r="2.4" fill="#fff" opacity=".8"/>` },
  'accesorio:collar': { cuello: [[59, 147, '#ff9dbd'], [70, 156, '#ffd06b'], [84, 163, '#b79cf0'], [100, 166, '#ff9dbd'], [116, 163, '#8fd0f0'], [130, 156, '#ffd06b'], [141, 147, '#b79cf0']].map(([x, y, c]) => mFlor(x, y, .74, c, c === '#ffd06b' ? '#f08a3c' : '#fff0a8')).join('') },
  'accesorio:bufanda': { cuello: `<path d="M116 158l16 40 15-6-14-38z" fill="#c8323a"/><path d="M122 172l14-6M126 183l14-6" stroke="#f6efe2" stroke-width="4"/><path d="M54 142q46 44 92 0" stroke="#d8434a" stroke-width="18" fill="none" stroke-linecap="round"/><g stroke="#f6efe2" stroke-width="4.4" stroke-linecap="round"><path d="M70 150l-6 11M88 158l-3 12M108 159l3 12"/></g>` },
  'accesorio:medalla': { cuello: `<path d="M66 146l28 30h12l28-30-9-6-25 26-25-26z" fill="#3f6fc0"/><path d="M75 143l25 27 25-27" stroke="#fff" stroke-width="3" fill="none"/><circle cx="100" cy="184" r="13" fill="#f6c945" stroke="#d99a24" stroke-width="2.6"/><text x="100" y="190" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="15" fill="#a87513">1</text>` },
  'accesorio:corazon': { cuello: `<path d="M58 143q42 44 84 0" stroke="#e3b341" stroke-width="3.4" fill="none" stroke-dasharray="1 5.5" stroke-linecap="round"/>${mCorazon(100, 174, 1.15, '#ec4f82')}<path d="M93 169q1-4 5-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/>` },
  'accesorio:panuelo': { cuello: `<path d="M54 142q46 32 92 0l-40 46q-6 6-12 0z" fill="#3a78b8"/><path d="M54 142q46 34 92 0" stroke="#2b5c91" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#fff"><circle cx="84" cy="166" r="2.4"/><circle cx="100" cy="172" r="2.4"/><circle cx="116" cy="166" r="2.4"/><circle cx="92" cy="179" r="2.4"/><circle cx="108" cy="179" r="2.4"/></g>` },
  'accesorio:alas': { atras: `<g fill="#fff" stroke="#dbe6f2" stroke-width="2.4" stroke-linejoin="round"><path d="M62 170C40 172 14 160 8 128c12 8 18 6 22 4-8-8-10-16-8-26 10 14 20 14 26 14 10 10 18 26 14 50z"/><path d="M138 170c22 2 48-10 54-42-12 8-18 6-22 4 8-8 10-16 8-26-10 14-20 14-26 14-10 10-18 26-14 50z"/></g>` },
};

/* ---------- colores ---------- */
let michiUid = 0;
function mTono(hex, f) {   // f > 0 aclara, f < 0 oscurece
  const n = parseInt(hex.slice(1), 16), a = f < 0 ? 0 : 255, k = Math.abs(f);
  const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (a - v) * k));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function paletaDe(pelaje) {
  if (pelaje === 'arcoiris') return { cuerpo: '#f4d6c8', cabeza: '#fdf1dd', oscuro: '#f1b6c9', oreja: '#fde6ee', ojo: '#3d3a33', arcoiris: true };
  return MICHI_PELAJES[pelaje] || MICHI_PELAJES.crema;
}

/* o: { pelaje, ropa, sombrero, accesorio, ojos, boca, sucio (0..1), enfermo } */
function michiSVG(o = {}) {
  const P = paletaDe(o.pelaje || 'crema'), u = 'm' + (++michiUid);
  const r = ROPA_SVG[o.ropa] || {}, som = ACCESORIOS_SVG[o.sombrero] || {}, acc = ACCESORIOS_SVG[o.accesorio] || {};
  const linea = mTono(P.oscuro, -.22), ojo = P.ojo, bigote = P.bigote || mTono(P.oscuro, -.08), boca_ = P.bigote ? '#2a2626' : '#a5744a';
  const relleno = P.arcoiris ? `url(#arco-${u})` : null;
  const cuerpo = relleno || `url(#gc-${u})`, cabeza = relleno || `url(#gh-${u})`;

  /* un ojo abierto: brillo doble y, si es claro, pupila de gato */
  const ojoAbierto = (x, ry = 13, rx = 10, dy = 0) => `<ellipse cx="${x}" cy="${98 + dy}" rx="${rx}" ry="${ry}" fill="${ojo}"/>` +
    (P.pupila ? `<ellipse cx="${x}" cy="${98 + dy}" rx="${rx * .42}" ry="${ry * .8}" fill="#1d1a20"/>` : `<ellipse cx="${x}" cy="${98 + dy + ry * .45}" rx="${rx * .62}" ry="${ry * .38}" fill="#fff" opacity=".16"/>`) +
    `<circle cx="${x + 3.4}" cy="${93 + dy}" r="3.7" fill="#fff"/><circle cx="${x - 3.6}" cy="${103 + dy}" r="1.7" fill="#fff" opacity=".85"/>`;
  const arco = (d, g = 4.6) => `<g stroke="${P.pupila ? '#1d1a20' : ojo}" stroke-width="${g}" fill="none" stroke-linecap="round">${d}</g>`;
  const ojos = {
    normal: () => `<g class="m-mira"><g class="m-ojos">${ojoAbierto(78)}${ojoAbierto(122)}</g></g>`,
    feliz: () => arco('<path d="M68 101q10-15 20 0"/><path d="M112 101q10-15 20 0"/>'),
    cerrados: () => arco('<path d="M68 97q10 9 20 0"/><path d="M112 97q10 9 20 0"/>', 4),
    cansados: () => `<g class="m-mira">${ojoAbierto(78, 10, 9.5, 3)}${ojoAbierto(122, 10, 9.5, 3)}</g><path d="M67 100a11 12 0 0 1 22 0zM111 100a11 12 0 0 1 22 0z" fill="${P.cabeza}"/>` + arco('<path d="M67 100q11-4 22 0"/><path d="M111 100q11-4 22 0"/>', 3.2),
    tristes: () => `<g class="m-mira"><g class="m-ojos">${ojoAbierto(78, 12, 9.5, 2)}${ojoAbierto(122, 12, 9.5, 2)}</g></g>` + arco('<path d="M65 86q8-7 19-6"/><path d="M135 86q-8-7-19-6"/>', 2.8),
    sorpresa: () => `<g class="m-mira">${ojoAbierto(78, 14, 13)}${ojoAbierto(122, 14, 13)}</g>`,
    guino: () => `<g class="m-mira"><g class="m-ojos">${ojoAbierto(78)}</g></g>` + arco('<path d="M112 101q10-13 20 0"/>'),
  }[o.ojos || 'normal'] || (() => '');
  const labios = `<path d="M100 115.5v2.5q-3 8-13 4.5M100 118q3 8 13 4.5" stroke="${boca_}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const boca = {
    sonrisa: labios,
    lengua: `<path d="M94 121q6 13 12 0-3 1.5-6-2.5-3 4-6 2.5z" fill="#ef7f9b"/>` + labios,
    abierta: `<path d="M87 117q13-5 26 0 1 19-13 19t-13-19z" fill="#6e2f3c"/><path d="M91 130q9-7 18 0-3 5.5-9 5.5t-9-5.5z" fill="#ef7f9b"/>`,
    masca: `<path d="M88 121q6 6 12 1 6 5 12-1" stroke="${boca_}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    triste: `<path d="M89 126q11-9 22 0" stroke="${boca_}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="100" cy="124" rx="6.5" ry="7.5" fill="#6e2f3c"/>`,
  }[o.boca || 'sonrisa'];
  const sucio = Math.max(0, Math.min(1, o.sucio || 0));
  const mugre = lista => sucio > .05 ? `<g fill="#7d5c3e" opacity="${(.22 + sucio * .5).toFixed(2)}">${lista}</g>` : '';
  const pata = P.patas || (P.arcoiris ? '#fdf1dd' : mTono(P.cabeza, .1));
  const fuera = P.orejaFuera || (P.arcoiris ? '#f9cf8f' : P.cuerpo);

  return `<svg viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Michi">
    <defs>
      <clipPath id="c-${u}"><ellipse cx="100" cy="170" rx="52" ry="38"/></clipPath><clipPath id="h-${u}"><ellipse cx="100" cy="100" rx="62" ry="54"/></clipPath>
      <linearGradient id="gc-${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.cabeza}"/><stop offset="1" stop-color="${P.cuerpo}"/></linearGradient>
      <radialGradient id="gh-${u}" cx=".4" cy=".28" r=".85"><stop offset="0" stop-color="${mTono(P.cabeza, .4)}"/><stop offset=".5" stop-color="${P.cabeza}"/><stop offset="1" stop-color="${P.cuerpo}"/></radialGradient>
      <radialGradient id="gm-${u}"><stop offset="0" stop-color="${o.enfermo ? '#a9d48a' : '#ff9db0'}" stop-opacity=".75"/><stop offset="1" stop-color="${o.enfermo ? '#a9d48a' : '#ff9db0'}" stop-opacity="0"/></radialGradient>
      ${P.arcoiris ? `<linearGradient id="arco-${u}" x1="0" y1="0" x2="1" y2="1">${MICHI_ARCOIRIS.map((c, i) => `<stop offset="${(i / 5).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>` : ''}
    </defs>
    <g class="m-cola"><path d="M146 188c34 2 48-22 40-52-3-12-14-16-21-10" stroke="${linea}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M146 188c34 2 48-22 40-52-3-12-14-16-21-10" stroke="${P.cola || (P.arcoiris ? '#c9b3ef' : P.orejaFuera || P.cuerpo)}" stroke-width="17" fill="none" stroke-linecap="round"/>${P.sinRayas ? '' : `<path d="M180 118l-6 13M192 146l-16 2M181 174l-13-9" stroke="${P.oscuro}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`}</g>
    ${r.atras || ''}${acc.atras || ''}
    <g class="m-cuerpo">
      <ellipse cx="100" cy="170" rx="52" ry="38" fill="${cuerpo}" stroke="${linea}" stroke-width="2"/>
      <g clip-path="url(#c-${u})">${P.cuerpoExtra || `<ellipse cx="100" cy="182" rx="30" ry="29" fill="${P.arcoiris ? '#fff' : mTono(P.cabeza, .35)}" opacity=".6"/>`}${r.cuerpo || ''}${mugre('<ellipse cx="76" cy="172" rx="10" ry="6"/><ellipse cx="128" cy="184" rx="8" ry="5"/><ellipse cx="104" cy="196" rx="7" ry="4"/>')}
        <path d="M42 136h116v12q-58 30-116 0z" fill="#3a2418" opacity=".16"/></g>
      ${r.suelto || ''}
      <g fill="${pata}" stroke="${linea}" stroke-width="1.8"><ellipse cx="78" cy="199" rx="15.5" ry="9.5"/><ellipse cx="122" cy="199" rx="15.5" ry="9.5"/></g>
      <path d="M73.5 202v4M82.5 202v4M117.5 202v4M126.5 202v4" stroke="${linea}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
    </g>
    ${acc.cuello || ''}
    <g class="m-cabeza">
      <g class="m-oreja-i"><path d="M53 80L48 34q1-5 6-2l38 28z" fill="${fuera}" stroke="${linea}" stroke-width="3" stroke-linejoin="round"/><path d="M60 66L56 44l22 15z" fill="${P.oreja}" stroke="${P.oreja}" stroke-width="3" stroke-linejoin="round"/></g>
      <g class="m-oreja-d"><path d="M147 80l5-46q-1-5-6-2l-38 28z" fill="${fuera}" stroke="${linea}" stroke-width="3" stroke-linejoin="round"/><path d="M140 66l4-22-22 15z" fill="${P.oreja}" stroke="${P.oreja}" stroke-width="3" stroke-linejoin="round"/></g>
      <ellipse cx="100" cy="100" rx="62" ry="54" fill="${cabeza}" stroke="${linea}" stroke-width="2"/>
      <g clip-path="url(#h-${u})">${P.cabezaExtra || ''}${P.sinRayas ? '' : `<g fill="${P.oscuro}"><path d="M100 44q-7 14 0 27 7-13 0-27z"/><path d="M77 49q-4 14 4 23 4-14-4-23z"/><path d="M123 49q4 14-4 23-4-14 4-23z"/></g>`}
        <ellipse cx="100" cy="119" rx="24" ry="16" fill="#fff" opacity="${P.pupila && !P.sinRayas ? '.14' : '.42'}"/>${mugre('<ellipse cx="60" cy="84" rx="8" ry="5"/><ellipse cx="142" cy="74" rx="6" ry="4"/><ellipse cx="124" cy="136" rx="7" ry="4"/>')}</g>
      <circle cx="61" cy="115" r="14" fill="url(#gm-${u})"/><circle cx="139" cy="115" r="14" fill="url(#gm-${u})"/>
      ${ojos()}
      <path d="M94.5 109.5q5.5-2.5 11 0-1.5 5.5-5.5 6-4-.5-5.5-6z" fill="${P.sinRayas && P.orejaFuera ? '#4a3930' : '#d9778a'}"/>
      ${boca}
      <path d="M56 104q-12-4-23-3M56 111q-12 0-22 4M144 104q12-4 23-3M144 111q12 0 22 4" stroke="${bigote}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${o.enfermo ? '<path d="M152 70q-7 11 0 16 7-5 0-16z" fill="#8fcdf0"/><path d="M66 58q34-12 68 0l-2 12q-32-10-64 0z" fill="#dcecf6" stroke="#b7d3e4" stroke-width="1.6"/>' : ''}
      ${acc.cabeza || ''}${o.enfermo ? '' : som.cabeza || ''}
    </g>
  </svg>`;
}
/* Con sombrero y accesorios incluidos: todo es un solo dibujo. */
const michiHTML = o => michiSVG(o);

/* Imagen de Michi para los lienzos (minijuegos, Pesadillas). */
function michiImagen(o = {}) {
  return new Promise(ok => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(michiSVG(o).replace('<svg ', '<svg width="400" height="420" '));
  });
}
