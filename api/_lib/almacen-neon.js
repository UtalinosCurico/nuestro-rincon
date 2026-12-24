/* EL ALMACÉN SOBRE NEON
   Toda la página vive en una fila JSONB. Antes, guardar una nota bajaba el
   estado entero (~280 KB), lo mezclaba en JavaScript y lo volvía a subir: era
   lento y, si los dos guardaban a la vez, el segundo borraba lo del primero.
   Ahora la mezcla, la comparación de versiones y las copias las hace la base:
   viaja solo lo que cambió.

   `sql` es el cliente de @neondatabase/serverless (o uno equivalente en las
   pruebas): plantilla etiquetada + sql.transaction([...]). */
const { COLECCIONES, tocaContenido, motivoDeBloqueo } = require("./guardia");

const ID = "catalina-diego";
/* Ramas de los juegos con página propia: restaurar una copia de la página no
   las toca (si no, un respaldo viejo borraría vales y partidas). */
const RAMAS_JUEGOS = ["invernadero", "observatorio", "michi", "pesadillas", "metro", "expediente", "casino"];
const MINUTOS_ENTRE_COPIAS = 30;

/* Las listas viajan como JSON y se abren en la base: así no dependen de cómo
   convierta los arreglos cada cliente de Postgres. */
const lista = (a) => JSON.stringify(a);

function crearAlmacenNeon(sql) {
  async function prepararTablas() {
    await sql.transaction([
      sql`CREATE TABLE IF NOT EXISTS rincon_estado (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
      sql`INSERT INTO rincon_estado (id, data) VALUES (${ID}, '{}'::jsonb) ON CONFLICT (id) DO NOTHING`,
      sql`CREATE TABLE IF NOT EXISTS rincon_backups (
        id BIGSERIAL PRIMARY KEY,
        estado_id TEXT NOT NULL,
        data JSONB NOT NULL,
        motivo TEXT NOT NULL DEFAULT 'automatico',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
      sql`CREATE TABLE IF NOT EXISTS rincon_intentos (
        huella TEXT PRIMARY KEY,
        fallos INTEGER NOT NULL DEFAULT 0,
        desde TIMESTAMPTZ NOT NULL DEFAULT now())`,
    ]);
  }

  /* Las tablas se crean solo si de verdad faltan. Antes se revisaban en cada
     arranque en frío: tres viajes a la base antes de responder nada. */
  async function conTablas(fn) {
    try {
      return await fn();
    } catch (error) {
      if (!error || error.code !== "42P01") throw error; // 42P01: no existe la tabla
      await prepararTablas();
      return fn();
    }
  }

  const copiaAutomatica = () => sql`
    INSERT INTO rincon_backups (estado_id, data, motivo)
    SELECT id, data, 'automatico' FROM rincon_estado
    WHERE id = ${ID} AND data <> '{}'::jsonb
      AND NOT EXISTS (
        SELECT 1 FROM rincon_backups
        WHERE estado_id = ${ID} AND motivo = 'automatico'
          AND created_at > now() - make_interval(mins => ${MINUTOS_ENTRE_COPIAS}::int))
    RETURNING id::text AS id`;

  /* Antes quedaban "las 80 últimas", manuales incluidas: con uso diario, una
     copia hecha antes de un cambio grande desaparecía en unos días. Ahora se
     guardan esas mismas 80 automáticas y, además, una por día durante 60 días,
     una por mes para siempre y las 80 manuales más nuevas aparte: nada de lo
     que antes se conservaba se borra. */
  const podarCopias = () => sql`
    DELETE FROM rincon_backups WHERE id IN (
      SELECT id FROM (
        SELECT id, created_at, motivo = 'automatico' AS auto,
          row_number() OVER (PARTITION BY motivo = 'automatico' ORDER BY created_at DESC, id DESC) AS n,
          row_number() OVER (PARTITION BY motivo = 'automatico', date_trunc('day', created_at) ORDER BY created_at DESC, id DESC) AS del_dia,
          row_number() OVER (PARTITION BY motivo = 'automatico', date_trunc('month', created_at) ORDER BY created_at DESC, id DESC) AS del_mes
        FROM rincon_backups WHERE estado_id = ${ID}
      ) c
      WHERE (auto AND n > 80 AND del_mes > 1 AND NOT (del_dia = 1 AND created_at > now() - interval '60 days'))
         OR (NOT auto AND n > 80))`;

  async function fecha() {
    const filas = await conTablas(() => sql`SELECT updated_at FROM rincon_estado WHERE id = ${ID}`);
    return filas[0] ? filas[0].updated_at : null;
  }

  /* `versiones` es la huella de cada rama tal como está guardada. Quien
     escribe la devuelve en `base` y así se sabe si alguien la cambió. */
  async function leer({ claves = [], sin = [] } = {}) {
    const filas = await conTablas(() => (claves.length
      ? sql`
        SELECT f.data, f.updated_at,
          (SELECT COALESCE(jsonb_object_agg(e.key, md5(e.value::text)), '{}'::jsonb) FROM jsonb_each(f.data) e) AS versiones
        FROM (
          SELECT updated_at, COALESCE((
            SELECT jsonb_object_agg(k, data -> k) FROM jsonb_array_elements_text(${lista(claves)}::jsonb) AS k WHERE data -> k IS NOT NULL
          ), '{}'::jsonb) AS data
          FROM rincon_estado WHERE id = ${ID}) f`
      : sql`
        SELECT f.data, f.updated_at,
          (SELECT COALESCE(jsonb_object_agg(e.key, md5(e.value::text)), '{}'::jsonb) FROM jsonb_each(f.data) e) AS versiones
        FROM (SELECT updated_at, data - ARRAY(SELECT jsonb_array_elements_text(${lista(sin)}::jsonb)) AS data FROM rincon_estado WHERE id = ${ID}) f`));
    const fila = filas[0] || {};
    return { data: fila.data || {}, versiones: fila.versiones || {}, updatedAt: fila.updated_at || null };
  }

  /* Solo los marcadores de los juegos (y lo que hizo cada uno en los desafíos
     de `dia`): lo que la portada muestra de cada uno sin tener que bajar los
     respaldos, que pesan cien veces más. */
  async function marcadores(dia = "") {
    const filas = await conTablas(() => sql`
      SELECT updated_at, (
        SELECT COALESCE(jsonb_object_agg(k, data -> k -> 'marcador'), '{}'::jsonb)
        FROM jsonb_array_elements_text(${lista(RAMAS_JUEGOS)}::jsonb) AS k WHERE jsonb_typeof(data -> k -> 'marcador') = 'object'
      ) AS marcadores, (
        SELECT COALESCE(jsonb_object_agg(k, data -> k -> 'diario' -> ${dia}::text), '{}'::jsonb)
        FROM jsonb_array_elements_text(${lista(RAMAS_JUEGOS)}::jsonb) AS k WHERE jsonb_typeof(data -> k -> 'diario' -> ${dia}::text) = 'object'
      ) AS diarios
      FROM rincon_estado WHERE id = ${ID}`);
    const fila = filas[0] || {};
    return { marcadores: fila.marcadores || {}, diarios: fila.diarios || {}, updatedAt: fila.updated_at || null };
  }

  async function contar() {
    const filas = await sql`
      SELECT
        COALESCE((
          SELECT jsonb_object_agg(k, jsonb_array_length(data -> k)) FROM jsonb_array_elements_text(${lista(COLECCIONES)}::jsonb) AS k
          WHERE jsonb_typeof(data -> k) = 'array'), '{}'::jsonb) AS largos,
        (SELECT count(*)::int FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(data -> 'fotos') = 'array' THEN data -> 'fotos' ELSE '[]'::jsonb END) f
          WHERE COALESCE(f ->> 'src', '') <> '') AS fotos,
        (SELECT count(*)::int FROM jsonb_array_elements(
          CASE WHEN jsonb_typeof(data -> 'timeline') = 'array' THEN data -> 'timeline' ELSE '[]'::jsonb END) t
          WHERE COALESCE(t ->> 'foto', '') <> '') AS fotos_timeline
      FROM rincon_estado WHERE id = ${ID}`;
    const f = filas[0] || {};
    return { largos: f.largos || {}, fotos: f.fotos || 0, fotosTimeline: f.fotos_timeline || 0 };
  }

  /* Devuelve { ok, updatedAt, versiones }, { bloqueo } o { conflicto, data, versiones }.
     `base` es opcional: los aparatos con una versión vieja de la página no la
     mandan y se comportan como antes (gana el último). */
  async function guardar(parche, { base = null, forzar = false } = {}) {
    return conTablas(async () => {
      if (!forzar && tocaContenido(parche)) {
        const bloqueo = motivoDeBloqueo(await contar(), parche);
        if (bloqueo) {
          await copiaAutomatica(); // lo que hay queda a salvo aunque se rechace
          return { bloqueo };
        }
      }
      const claves = Object.keys(parche);
      const [copia, filas] = await sql.transaction([
        copiaAutomatica(),
        sql`
          UPDATE rincon_estado
          SET data = data || ${JSON.stringify(parche)}::jsonb, updated_at = now()
          WHERE id = ${ID} AND NOT EXISTS (
            SELECT 1 FROM jsonb_each_text(${JSON.stringify(base || {})}::jsonb) b
            WHERE md5((data -> b.key)::text) IS DISTINCT FROM b.value)
          RETURNING updated_at, (
            SELECT jsonb_object_agg(k, md5((data -> k)::text)) FROM jsonb_array_elements_text(${lista(claves)}::jsonb) AS k) AS versiones`,
      ]);
      if (copia.length) await podarCopias();
      if (filas.length) return { ok: true, updatedAt: filas[0].updated_at, versiones: filas[0].versiones || {} };

      // No se tocó nada: alguien guardó antes. Se devuelve lo suyo para mezclar.
      const actual = await leer({ claves });
      return { conflicto: true, ...actual };
    });
  }

  async function respaldos() {
    const filas = await conTablas(() => sql`
      SELECT id::text AS id, motivo, created_at,
        CASE WHEN jsonb_typeof(data -> 'fotos') = 'array' THEN jsonb_array_length(data -> 'fotos') ELSE 0 END AS fotos,
        CASE WHEN jsonb_typeof(data -> 'notas') = 'array' THEN jsonb_array_length(data -> 'notas') ELSE 0 END AS notas,
        CASE WHEN jsonb_typeof(data -> 'timeline') = 'array' THEN jsonb_array_length(data -> 'timeline') ELSE 0 END AS momentos,
        count(*) OVER ()::int AS total
      FROM rincon_backups WHERE estado_id = ${ID}
      ORDER BY created_at DESC, id DESC LIMIT 60`);
    return {
      total: filas[0] ? filas[0].total : 0,
      backups: filas.map((f) => ({
        id: f.id, motivo: f.motivo, createdAt: f.created_at,
        fotos: Number(f.fotos || 0), notas: Number(f.notas || 0), momentos: Number(f.momentos || 0),
      })),
    };
  }

  async function respaldo(id) {
    const filas = await conTablas(() => sql`
      SELECT id::text AS id, motivo, created_at, data FROM rincon_backups
      WHERE estado_id = ${ID} AND id::text = ${String(id)}`);
    const f = filas[0];
    return f ? { id: f.id, motivo: f.motivo, createdAt: f.created_at, data: f.data } : null;
  }

  async function crearRespaldo(motivo) {
    const filas = await conTablas(() => sql`
      INSERT INTO rincon_backups (estado_id, data, motivo)
      SELECT id, data, ${motivo} FROM rincon_estado WHERE id = ${ID}
      RETURNING id::text AS id, created_at`);
    await podarCopias();
    return filas[0] ? { id: filas[0].id, createdAt: filas[0].created_at } : null;
  }

  /* `todo: false` (lo normal) deja las ramas de los juegos como están ahora. */
  async function restaurar(id, { todo = false } = {}) {
    const existe = await conTablas(() => sql`SELECT 1 AS si FROM rincon_backups WHERE estado_id = ${ID} AND id::text = ${String(id)}`);
    if (!existe.length) return null;
    const conservar = todo ? [] : RAMAS_JUEGOS;
    const [, filas] = await sql.transaction([
      sql`INSERT INTO rincon_backups (estado_id, data, motivo)
          SELECT id, data, 'antes de restaurar' FROM rincon_estado WHERE id = ${ID}`,
      sql`UPDATE rincon_estado e
          SET updated_at = now(), data = (b.data - ARRAY(SELECT jsonb_array_elements_text(${lista(conservar)}::jsonb))) || COALESCE((
            SELECT jsonb_object_agg(k, e.data -> k) FROM jsonb_array_elements_text(${lista(conservar)}::jsonb) AS k WHERE e.data -> k IS NOT NULL
          ), '{}'::jsonb)
          FROM rincon_backups b
          WHERE e.id = ${ID} AND b.estado_id = ${ID} AND b.id::text = ${String(id)}
          RETURNING e.updated_at`,
    ]);
    await podarCopias();
    return filas.length ? leer({ sin: RAMAS_JUEGOS }) : null;
  }

  /* Freno a quien prueba llaves: 8 fallos en 15 minutos y a esperar. */
  async function esperaDe(huella, tope) {
    const filas = await conTablas(() => sql`
      SELECT fallos, ceil(extract(epoch FROM (desde + interval '15 minutes' - now())))::int AS faltan
      FROM rincon_intentos WHERE huella = ${huella} AND desde > now() - interval '15 minutes'`);
    return filas[0] && filas[0].fallos >= tope ? Math.max(1, filas[0].faltan) : 0;
  }
  async function anotarFallo(huella) {
    await conTablas(() => sql`
      INSERT INTO rincon_intentos AS i (huella, fallos, desde) VALUES (${huella}, 1, now())
      ON CONFLICT (huella) DO UPDATE SET
        fallos = CASE WHEN i.desde > now() - interval '15 minutes' THEN i.fallos + 1 ELSE 1 END,
        desde = CASE WHEN i.desde > now() - interval '15 minutes' THEN i.desde ELSE now() END`);
  }
  async function olvidarFallos(huella) {
    await conTablas(() => sql`DELETE FROM rincon_intentos WHERE huella = ${huella} OR desde < now() - interval '1 day'`);
  }

  return {
    fecha, leer, marcadores, guardar, respaldos, respaldo, crearRespaldo, restaurar,
    esperaDe, anotarFallo, olvidarFallos,
  };
}

module.exports = { crearAlmacenNeon, RAMAS_JUEGOS, ID };
