/* ============================================================
   MEZCLAR SIN PISARSE
   Cuando los dos guardan la misma sección a la vez, el servidor avisa y aquí
   se juntan las dos versiones a partir de la última que tenían en común:
   lo que agregó cada uno se queda, lo que borró uno se borra, y si los dos
   cambiaron lo mismo manda quien está guardando ahora.
   Sin DOM: se prueba en Node (scripts/pruebas/fusion.js).
   ============================================================ */

/* JSON con las claves ordenadas. Neon guarda JSONB, que las reordena, así que
   comparar JSON.stringify a secas daba «distinto» aunque fuera igual. */
function jsonCanonico(v){
  if(v === undefined) return undefined;
  if(v === null || typeof v !== 'object') return JSON.stringify(v);
  if(Array.isArray(v)) return '[' + v.map(x => (x === undefined || typeof x === 'function') ? 'null' : jsonCanonico(x)).join(',') + ']';
  const ks = Object.keys(v).filter(k => v[k] !== undefined && typeof v[k] !== 'function').sort();
  return '{' + ks.map(k => JSON.stringify(k) + ':' + jsonCanonico(v[k])).join(',') + '}';
}

const esObjetoPlano = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* Empareja una lista con su versión anterior. Devuelve, para cada elemento de
   `base`, dónde quedó en `lado` (o -1 si se borró), y cuáles son nuevos. */
function emparejarLista(base, lado){
  const cb = base.map(jsonCanonico), cl = lado.map(jsonCanonico);
  const n = cb.length, m = cl.length, destino = new Array(n).fill(-1), usado = new Array(m).fill(false);
  // subsecuencia común más larga: los que no cambiaron, en orden
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--)
    L[i][j] = cb[i] === cl[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for(let i = 0, j = 0; i < n && j < m;){
    if(cb[i] === cl[j]){ destino[i] = j; usado[j] = true; i++; j++; }
    else if(L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  // lo que queda entre dos que no cambiaron: si se parecen, es una edición
  const parecido = (a, b) => {
    if(typeof a !== typeof b) return 0;
    if(!esObjetoPlano(a) || !esObjetoPlano(b)) return typeof a === 'string' ? .3 : 0;
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    let igual = 0, peso = 0;
    ks.forEach(k => {
      const p = typeof (a[k] ?? b[k]) === 'string' && String(a[k] ?? b[k]).length > 3 ? 3 : 1;
      peso += p; if(jsonCanonico(a[k]) === jsonCanonico(b[k])) igual += p;
    });
    return peso ? igual / peso : 0;
  };
  let i = 0;
  while(i < n){
    if(destino[i] !== -1){ i++; continue; }
    let fin = i; while(fin < n && destino[fin] === -1) fin++;
    const desde = i === 0 ? 0 : destino[i - 1] + 1, hasta = fin === n ? m : destino[fin];
    let j = desde;
    for(let a = i; a < fin && j < hasta; a++){
      let mejor = -1, mp = .25;
      const holgura = (hasta - j) - (fin - a);   // cuántos podrían ser agregados
      for(let k = j; k < hasta && k <= j + Math.max(0, holgura); k++){ const p = parecido(base[a], lado[k]); if(p > mp){ mp = p; mejor = k; } }
      if(mejor !== -1){ destino[a] = mejor; usado[mejor] = true; j = mejor + 1; }
    }
    i = fin;
  }
  return { destino, nuevos: lado.map((_, k) => k).filter(k => !usado[k]) };
}

function fusionarListas(base, mio, suyo){
  const A = emparejarLista(base, mio), B = emparejarLista(base, suyo);
  const salida = [], vistos = new Set();
  const poner = v => { salida.push(v); vistos.add(jsonCanonico(v)); };
  // los agregados se quedan detrás del elemento que tenían antes
  const anclas = (lado, par) => {
    const donde = new Map(); let ultimo = -1;
    const deBase = new Map(par.destino.map((d, i) => [d, i]));
    lado.forEach((v, k) => { if(deBase.has(k)) ultimo = deBase.get(k); else { if(!donde.has(ultimo)) donde.set(ultimo, []); donde.get(ultimo).push(v); } });
    return donde;
  };
  const nA = anclas(mio, A), nB = anclas(suyo, B);
  const agregar = ancla => {
    for(const v of nB.get(ancla) || []) poner(v);
    for(const v of nA.get(ancla) || []) if(!vistos.has(jsonCanonico(v)) || base.some(x => jsonCanonico(x) === jsonCanonico(v))) poner(v);
  };
  agregar(-1);
  base.forEach((orig, i) => {
    const a = A.destino[i], b = B.destino[i];
    if(a !== -1 && b !== -1) poner(fusionar(orig, mio[a], suyo[b]));
    else if(a !== -1 || b !== -1){
      // uno lo borró: se va, salvo que el otro lo haya editado
      const queda = a !== -1 ? mio[a] : suyo[b];
      if(jsonCanonico(queda) !== jsonCanonico(orig)) poner(queda);
    }
    agregar(i);
  });
  return salida;
}

function fusionar(base, mio, suyo){
  const cb = jsonCanonico(base), cm = jsonCanonico(mio), cs = jsonCanonico(suyo);
  if(cm === cs || cs === cb) return mio;
  if(cm === cb) return suyo;
  if(Array.isArray(mio) && Array.isArray(suyo)) return fusionarListas(Array.isArray(base) ? base : [], mio, suyo);
  if(esObjetoPlano(mio) && esObjetoPlano(suyo)){
    const b = esObjetoPlano(base) ? base : {}, r = {};
    for(const k of new Set([...Object.keys(suyo), ...Object.keys(mio)])){
      const enB = k in b, enM = k in mio, enS = k in suyo;
      if(enM && enS) r[k] = fusionar(b[k], mio[k], suyo[k]);
      else {
        const queda = enM ? mio[k] : suyo[k];
        if(!enB || jsonCanonico(queda) !== jsonCanonico(b[k])) r[k] = queda;   // nuevo, o editado por uno y borrado por el otro
      }
    }
    return r;
  }
  // creado por los dos a la vez: un campo que dejé vacío no tapa lo que escribió el otro
  if(base === undefined && (mio === '' || mio === null)) return suyo;
  return mio;
}

/* La pregunta del día tiene una regla propia: si cada teléfono alcanzó a
   elegir una distinta para el mismo día, vale la que se guardó primero. */
function fusionarPreguntaDia(base, mio, suyo){
  const r = fusionar(base, mio, suyo);
  if(!esObjetoPlano(r) || !esObjetoPlano(mio) || !esObjetoPlano(suyo)) return r;
  const fm = String(mio.fecha || ''), fs = String(suyo.fecha || '');
  const manda = fs >= fm ? suyo : mio;
  r.fecha = manda.fecha; r.texto = manda.texto;
  r.usadas = [...new Set([...(Array.isArray(suyo.usadas) ? suyo.usadas : []), ...(Array.isArray(mio.usadas) ? mio.usadas : [])])];
  const rs = esObjetoPlano(suyo.respuestas) ? suyo.respuestas : {};
  if(esObjetoPlano(r.respuestas)) for(const f of Object.keys(r.respuestas))
    if(rs[f] && rs[f].pregunta && esObjetoPlano(r.respuestas[f])) r.respuestas[f].pregunta = rs[f].pregunta;
  return r;
}
const fusionarRama = (clave, base, mio, suyo) =>
  JSON.parse(JSON.stringify((clave === 'preguntaDia' ? fusionarPreguntaDia : fusionar)(base, mio, suyo)));

if(typeof module !== 'undefined') module.exports = { jsonCanonico, fusionar, fusionarRama, emparejarLista };
