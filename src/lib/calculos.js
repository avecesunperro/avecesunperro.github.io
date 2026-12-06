import { VET } from './saco.js';
import METODOS from '../../data/metodo.json';
// Cálculos de la web "A veces un perro piensa en su pienso".
// Módulo puro: sin acceso a disco ni al navegador, para usarlo en la
// construcción del sitio, en el comparador del navegador y en las pruebas.

export const HUMEDAD_ASUMIDA = 10; // % cuando la ficha no declara humedad
export const REFERENCIA_KCAL = { proteina: 24, grasa: 36, cho: 40 }; // % kcal de referencia del curso
export const FACTOR = { proteina: 3.5, grasa: 8.5, cho: 3.5 };

const NUMERICOS = ['formato_kg', 'envio', 'precio_eur', 'precio_pack_eur', 'pack_sacos', 'envio_eur',
  'proteina', 'grasa', 'humedad', 'cenizas', 'fibra', 'calcio', 'fosforo', 'em_declarada',
  'epa_pct', 'dha_pct', 'glucosamina_mg_kg', 'condroitina_mg_kg'];

/** Lee un CSV con comillas dobles (RFC 4180) y devuelve una lista de objetos. */
export function leerCSV(texto) {
  const filas = [];
  let fila = [], campo = '', comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo); campo = '';
      if (fila.some(v => v !== '')) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some(v => v !== '')) filas.push(fila);
  const [cabecera, ...resto] = filas;
  return resto.map(valores => Object.fromEntries(cabecera.map((k, i) => [k.trim(), (valores[i] ?? '').trim()])));
}

/** Convierte los campos numéricos; un campo vacío queda como null ("no declarado"). */
const ENTIDADES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ',
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
  ntilde: 'ñ', Ntilde: 'Ñ', uuml: 'ü', Uuml: 'Ü', agrave: 'à', egrave: 'è', ograve: 'ò', Agrave: 'À', ccedil: 'ç', Ccedil: 'Ç',
  ordm: 'º', ordf: 'ª', reg: '®', trade: '™', deg: '°' };
/** Quita entidades HTML que a veces vienen en los nombres copiados de tiendas ("L-&Uacute;nico" → "L-Único"). */
export function decodificar(t) {
  return String(t ?? '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTIDADES[e] ?? m;
  });
}

/** Convierte a texto apto para una URL: "Royal Canin Trail 4300" → "royal-canin-trail-4300". */
export function slugificar(t) {
  return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' y ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');
}

export function normalizar(fila) {
  const p = { ...fila };
  for (const k of ['marca', 'producto', 'tienda', 'omega3', 'condroprotectores', 'primeros_ingredientes']) if (k in p) p[k] = decodificar(p[k]).trim();
  for (const k of NUMERICOS) {
    if (k in p) p[k] = p[k] === '' || p[k] == null ? null : Number(String(p[k]).replace(',', '.'));
  }
  return p;
}

/** Precio efectivo por kg de un pedido de n sacos, con ofertas y envío si se conocen. */
export function precioPorKg(p, sacos = 1, ofertas = {}) {
  if (p.precio_eur == null || !p.formato_kg) return { eurKg: null, total: null, envioIncluido: false, descuento: 0 };
  const oferta = ofertas[p.marca];
  let total, kg;
  if (p.precio_pack_eur != null && p.pack_sacos && sacos === p.pack_sacos) {
    total = p.precio_pack_eur;
    kg = p.formato_kg * p.pack_sacos;
  } else {
    total = p.precio_eur * sacos;
    kg = p.formato_kg * sacos;
  }
  let descuento = 0;
  if (oferta?.descuentos?.length) {
    for (const d of oferta.descuentos) if (sacos >= d.desde) descuento = d.eur;
  }
  total -= descuento;
  const envio = p.envio_eur ?? oferta?.envio_eur ?? null;
  if (envio != null) total += envio;
  return { eurKg: total / kg, total, envioIncluido: envio != null, envio, descuento };
}

/**
 * Precio en cada tienda conocida, ordenado de más barato a más caro por kg.
 * La tienda principal sale de piensos.csv (con las ofertas por marca); el resto, de precios.csv.
 */
export function preciosTiendas(p, sacos = 1, ofertas = {}, extras = []) {
  const lista = [];
  if (p.precio_eur != null && p.formato_kg) {
    lista.push({ tienda: p.tienda || 'Tienda', url: p.url_tienda || p.url_ficha, afiliado: !!p.url_tienda,
      formato_kg: p.formato_kg, precio_eur: p.precio_eur, fecha: p.fecha_precio, ...precioPorKg(p, sacos, ofertas) });
  }
  for (const fila of extras) {
    const x = normalizar(fila);
    if (x.id !== p.id || x.precio_eur == null || !x.formato_kg) continue;
    lista.push({ tienda: x.tienda, url: x.url, afiliado: x.afiliado === 'si', formato_kg: x.formato_kg, precio_eur: x.precio_eur,
      fecha: x.fecha, ...precioPorKg({ ...x, envio_eur: x.envio, marca: null }, sacos, {}) });
  }
  return lista.sort((a, b) => a.eurKg - b.eurKg);
}

export function quitarMarca(marca, producto) {
  const m = (marca || '').trim(), pr = (producto || '').trim();
  if (m && pr.toLowerCase().startsWith(m.toLowerCase() + ' ')) return pr.slice(m.length).trim();
  return pr;
}

/** Perfil de trabajo a partir del reparto de energía. */
export function perfilTrabajo(pctGrasa, pctCho) {
  if (pctGrasa >= 42) return 'resistencia';
  if (pctCho >= 30) return 'explosivo';
  return 'mixto';
}

/** Todos los valores calculados de un pienso. */
export function calcular(fila, { sacos = 1, ofertas = {}, precios = [] } = {}) {
  const p = normalizar(fila);
  const humedadAsumida = p.humedad == null;
  const humedad = humedadAsumida ? HUMEDAD_ASUMIDA : p.humedad;
  const cho = 100 - p.proteina - p.grasa - humedad - p.cenizas - p.fibra;
  const kcalP = p.proteina * FACTOR.proteina;
  const kcalG = p.grasa * FACTOR.grasa;
  const kcalC = cho * FACTOR.cho;
  const kcal100 = kcalP + kcalG + kcalC;
  const pct = {
    proteina: kcalP / kcal100 * 100,
    grasa: kcalG / kcal100 * 100,
    cho: kcalC / kcal100 * 100,
  };
  const tiendas = preciosTiendas(p, sacos, ofertas, precios)
    .map(t => ({ ...t, eur1000: t.eurKg / (kcal100 * 10) * 1000 }));
  const precio = tiendas[0] ?? { eurKg: null, total: null, envioIncluido: false, descuento: 0 };
  const eur1000 = precio.eurKg == null ? null : precio.eurKg / (kcal100 * 10) * 1000;
  const emCalculada = kcal100 * 10; // kcal/kg
  const emDiferencia = p.em_declarada ? (p.em_declarada - emCalculada) / emCalculada * 100 : null;
  const r = {
    ...p,
    // Muchas tiendas repiten la marca al principio del producto: se quita para no mostrarla dos veces.
    productoCorto: quitarMarca(p.marca, p.producto),
    nombre: `${p.marca} ${quitarMarca(p.marca, p.producto)}`,
    humedadUsada: humedad,
    humedadAsumida,
    cho,
    kcal: { proteina: kcalP, grasa: kcalG, cho: kcalC },
    kcal100,
    kcalSaco: p.formato_kg ? p.formato_kg * 10 * kcal100 : null,
    pct,
    perfil: perfilTrabajo(pct.grasa, pct.cho),
    eurKg: precio.eurKg,
    eurKgSaco: p.precio_eur != null && p.formato_kg ? p.precio_eur / p.formato_kg : null,
    precio,
    tiendas,
    eur1000,
    emDiferencia,
    avisoEM: emDiferencia != null && Math.abs(emDiferencia) > 10,
  };
  r.calidad = notaCalidad(r); // { nota 0-100, detalle } o null si no hay lista de ingredientes
  // Calidad por euro: puntos de calidad por cada euro que cuestan 1000 kcal.
  r.valor = r.calidad && r.eur1000 ? Math.round(r.calidad.nota / r.eur1000) : null;
  return r;
}

/**
 * Índice precio-energía (0-10): 10 × (€/1000 kcal más bajo de su mismo tipo ÷ €/1000 kcal de este pienso).
 * El más barato de su tipo saca 10; uno que cuesta el doble, 5. Sin precio: null.
 */
export function anadirIndice(lista) {
  const minimo = {};
  for (const p of lista) if (p.eur1000 != null) minimo[p.tipo] = Math.min(minimo[p.tipo] ?? Infinity, p.eur1000);
  for (const p of lista) p.indice = p.eur1000 == null ? null : 10 * minimo[p.tipo] / p.eur1000;
  return lista;
}

/** Kilos de un pienso necesarios para dar la misma energía que un saco de referencia. */
export function kgParaIgualar(ref, p) {
  return ref.kcalSaco ? ref.kcalSaco / (p.kcal100 * 10) : null;
}

/** Asigna a cada pienso una URL legible y única a partir de su nombre (mismo resultado en la web y en el navegador). */
export function asignarSlugs(lista) {
  const usados = new Map();
  for (const p of [...lista].sort((a, b) => a.id.localeCompare(b.id))) {
    let s = slugificar(p.nombre) || p.id;
    if (usados.has(s)) s = `${s}-${slugificar(p.id)}`;
    usados.set(s, p.id);
    p.slug = s;
  }
  return lista;
}

/** Distancia entre dos piensos en puntos de % de energía (grasa y proteína). */
export function distancia(a, b) {
  return Math.abs(a.pct.grasa - b.pct.grasa) + Math.abs(a.pct.proteina - b.pct.proteina);
}

/** Piensos con perfil parecido: misma finalidad y ≤ 4 puntos de diferencia en % kcal de grasa y proteína. */
export function similares(p, todos, margen = 4) {
  return todos
    .filter(o => o.id !== p.id && o.tipo === p.tipo
      && Math.abs(o.pct.grasa - p.pct.grasa) <= margen
      && Math.abs(o.pct.proteina - p.pct.proteina) <= margen)
    .sort(ordenarPorEur1000);
}

export function ordenarPorEur1000(a, b) {
  if (a.eur1000 == null) return b.eur1000 == null ? 0 : 1;
  if (b.eur1000 == null) return -1;
  return a.eur1000 - b.eur1000;
}

// ---------- Calculadora de ración ----------

export const ACTIVIDAD = {
  mantenimiento: { min: 1.4, max: 1.8, etiqueta: 'Mantenimiento' },
  moderado: { min: 2, max: 2, etiqueta: 'Moderado' },
  intenso: { min: 3, max: 5, etiqueta: 'Intenso' },
};

/** Factor por defecto: castrado al extremo bajo del rango, intacto al alto. */
export function factorPorDefecto(actividad, castrado) {
  const r = ACTIVIDAD[actividad];
  return castrado ? r.min : r.max;
}

export function racion({ peso, bcs = 5, pesoIdeal = null, actividad = 'mantenimiento', castrado = true, factor = null }) {
  const usaIdeal = bcs > 5 && pesoIdeal > 0;
  const pesoCalculo = usaIdeal ? pesoIdeal : peso;
  const r = ACTIVIDAD[actividad];
  let f = factor ?? factorPorDefecto(actividad, castrado);
  f = Math.min(r.max, Math.max(r.min, f));
  const pesoMetabolico = Math.pow(pesoCalculo, 0.75);
  const rer = 70 * pesoMetabolico;
  const mer = rer * f;
  return { pesoCalculo, usaIdeal, pesoMetabolico, rer, factor: f, mer };
}

export function gramosDia(mer, kcal100) {
  return mer / (kcal100 / 100);
}

/** Coste de alimentar con un pienso calculado (resultado de calcular()). */
export function coste(mer, p) {
  if (p.eur1000 == null) return null;
  const dia = mer / 1000 * p.eur1000;
  return { dia, mes: dia * 30.4, anio: dia * 365 };
}

/** Mezcla de dos piensos por peso: pctA % del pienso A y el resto del B. */
export function mezcla(a, b, pctA) {
  const wa = pctA / 100, wb = 1 - wa;
  const kcal = {
    proteina: a.kcal.proteina * wa + b.kcal.proteina * wb,
    grasa: a.kcal.grasa * wa + b.kcal.grasa * wb,
    cho: a.kcal.cho * wa + b.kcal.cho * wb,
  };
  const kcal100 = kcal.proteina + kcal.grasa + kcal.cho;
  const eurKg = a.eurKg != null && b.eurKg != null ? a.eurKg * wa + b.eurKg * wb : null;
  return {
    kcal100,
    kcal,
    pct: { proteina: kcal.proteina / kcal100 * 100, grasa: kcal.grasa / kcal100 * 100, cho: kcal.cho / kcal100 * 100 },
    energiaDeA: a.kcal100 * wa / kcal100 * 100,
    eurKg,
    eur1000: eurKg == null ? null : eurKg / (kcal100 * 10) * 1000,
  };
}

// ---------- Formato ----------

export function num(x, dec = 1) {
  if (x == null || Number.isNaN(x)) return '—';
  return x.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
}
export const eur = (x, dec = 2) => (x == null ? 'Precio no encontrado' : `${num(x, dec)} €`);

// ---------- Calidad mínima y modos de búsqueda ----------

/** Comprueba la calidad mínima. Devuelve { pasa, incompleto, motivos }. */
export function calidadMinima(p, criterios) {
  const motivos = [];
  const incompleto = p.humedad == null || p.cenizas == null;
  if (p.humedad == null) motivos.push('no declara la humedad');
  if (p.cenizas == null) motivos.push('no declara las cenizas');
  const m = criterios.minimos[p.tipo === 'cachorro' ? 'cachorro' : 'adulto'];
  const ms = 100 - p.humedadUsada;
  const protMS = p.proteina / ms * 100, grasaMS = p.grasa / ms * 100;
  if (protMS < m.proteina_ms) motivos.push(`proteína ${num(protMS)} % en materia seca, por debajo del mínimo de ${num(m.proteina_ms)} % para ${m.etiqueta}`);
  if (grasaMS < m.grasa_ms) motivos.push(`grasa ${num(grasaMS)} % en materia seca, por debajo del mínimo de ${num(m.grasa_ms)} % para ${m.etiqueta}`);
  if (p.primeros_ingredientes && new RegExp(criterios.ingrediente_generico, 'i').test(p.primeros_ingredientes))
    motivos.push('el primer ingrediente no nombra la especie animal («carnes y derivados»)');
  const otros = motivos.filter(x => !x.startsWith('no declara'));
  return { pasa: motivos.length === 0, incompleto: incompleto && otros.length === 0, motivos, protMS, grasaMS };
}

// ---------- Búsqueda: qué hace tu perro y qué buscas ----------
// Las actividades de deporte se eligen por el reparto de energía del pienso (no por lo que pone el saco).
// Para deporte: adulto y sin dietas veterinarias (se dan por prescripción, no por actividad).
const adulto = p => p.tipo !== 'cachorro' && !VET.test(`${p.marca || ''} ${p.producto || ''} ${p.nombre || ''}`);
export const ACTIVIDADES = {
  casa: { nombre: 'Casa', ejemplos: 'adulto con paseos normales', regla: 'piensos de mantenimiento con menos de 400 kcal por 100 g',
    cumple: p => p.tipo === 'mantenimiento' && p.kcal100 < 400 },
  cachorro: { nombre: 'Cachorro', ejemplos: 'en crecimiento', regla: 'piensos para cachorro',
    cumple: p => p.tipo === 'cachorro' },
  resistencia: { nombre: 'Resistencia', ejemplos: 'caza, mushing, rastreo largo, trekking', regla: 'la grasa da el 42 % o más de la energía, 26 % de proteína o más y 380 kcal o más por 100 g',
    cumple: p => adulto(p) && p.pct.grasa >= 42 && p.proteina >= 26 && p.kcal100 >= 380 },
  explosivo: { nombre: 'Explosivo', ejemplos: 'agility, canicross, sprint', regla: 'los hidratos dan el 30 % o más de la energía, 26 % de proteína, 15 % de grasa y 370 kcal o más por 100 g',
    cumple: p => adulto(p) && p.pct.cho >= 30 && p.proteina >= 26 && p.grasa >= 15 && p.kcal100 >= 370 },
  mordida: { nombre: 'Mordida y mixto', ejemplos: 'IGP, ring, mondioring, detección: arranques explosivos con aguante', regla: 'la grasa da entre el 35 % y el 45 % de la energía, 28 % de proteína o más y 375 kcal o más por 100 g',
    cumple: p => adulto(p) && p.pct.grasa >= 35 && p.pct.grasa < 45 && p.proteina >= 28 && p.kcal100 >= 375 },
};
export const NOTA_CALIDAD_PRECIO = 75;
export const NOTA_ECONOMICO = 45;
export const INTENCIONES = {
  calidad: { nombre: 'Mejor calidad', texto: 'Primero el tramo de calidad más alto (excelente, muy buena, buena…) y, dentro del mismo tramo, el más barato arriba: a igual calidad, pagar más es pagar la marca.', orden: 'calidad.tramo' },
  'calidad-precio': { nombre: 'Calidad-precio', texto: `Más calidad por cada euro: puntos de calidad por euro que cuestan 1000 kcal, solo entre piensos con nota de ${NOTA_CALIDAD_PRECIO} o más.`, orden: 'valor', minNota: NOTA_CALIDAD_PRECIO },
  economico: { nombre: 'Lo más económico', texto: `Lo más barato por energía de lo que buscas, sin bajar de una calidad razonable (nota de ${NOTA_ECONOMICO} o más y los mínimos de FEDIAF). Mira la nota de cada uno antes de decidir.`, orden: 'eur1000', calidadMinima: true, minNota: NOTA_ECONOMICO },
};
// En «mejor calidad» la calidad no depende de la actividad: entra cualquier pienso de adulto (también los de deporte);
// la actividad solo cambia la ración. Para cachorro, solo piensos de cachorro.
export const entra = (actId, buscoId, p) => !actId || !ACTIVIDADES[actId] ? true
  : buscoId === 'calidad' && actId !== 'cachorro' ? adulto(p) : ACTIVIDADES[actId].cumple(p);

// ---------- Nota de calidad (0-100) ----------
// Se calcula solo con lo que publica la etiqueta: ingredientes y analíticos. Sin lista de ingredientes no hay nota.
const sinAcentos = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ESPECIE = /\b(pollo|pavo|pato|oca|codorniz|cordero|oveja|cabra|ternera|vacuno|buey|vaca|res|bisonte|cerdo|jabali|conejo|ciervo|venado|reno|caballo|canguro|salmon|arenque|caballa|sardina|anchoa|atun|bacalao|merluza|trucha|abadejo|eglefino|lenguado|platija|bacaladilla|krill|calamar|mejillon)\b/;
const ANIMAL_GENERICO = /\b(carnes?|aves?( de corral)?|pescados?|proteinas? (animal|de origen animal)|ingredientes animales|subproductos animales|productos de origen animal)\b/;
const FRESCO = /\b(fresc[oa]s?|crud[oa]s?|deshuesad[oa]s?|preparad[oa] en fresco)\b/;
const LEGUMBRE = /\b(guisantes?|lentejas?|garbanzos?|judias?|alubias?|habas?|altramuz|legumbres|leguminosas)\b/;
// El método (criterios, pesos y tramos) vive en data/metodo.json, con versión, fecha y motivo de cada cambio.
export const METODO = METODOS.versiones.find(v => v.version === METODOS.actual);
export const metodoVersion = v => METODOS.versiones.find(x => x.version === v) || null;
// Tramos de calidad: dentro del mismo tramo la diferencia de nota no justifica pagar más, así que manda el precio.
export const TRAMOS = METODO.tramos;
export const tramoDe = (nota, m = METODO) => m.tramos.find(t => nota >= t.min);
export const NOTA_TECHO = METODO.techo; // ningún pienso llega a 100: la etiqueta no lo dice todo

// Lo único que puede mirar la nota: lo que pone la etiqueta. Ni precio, ni tienda, ni afiliado, ni si fue regalado.
export const CAMPOS_ETIQUETA = ['primeros_ingredientes', 'proteina', 'grasa', 'humedad', 'humedadUsada', 'cenizas', 'fibra', 'calcio', 'fosforo', 'omega3', 'epa_pct', 'dha_pct'];
export const soloEtiqueta = p => Object.freeze(Object.fromEntries(CAMPOS_ETIQUETA.map(k => [k, p[k] ?? null])));
const CEREAL = /\b(maiz|trigo|gluten|cereales?|harina de (maiz|trigo))\b/; // el arroz o la avena no restan

/** Separa la lista de ingredientes por comas de primer nivel (respeta paréntesis). */
export function ingredientes(texto) {
  const out = []; let nivel = 0, actual = '';
  for (const c of String(texto || '')) {
    if (c === '(' || c === '[') nivel++;
    if (c === ')' || c === ']') nivel = Math.max(0, nivel - 1);
    if ((c === ',' || c === ';') && nivel === 0) { if (actual.trim()) out.push(actual.trim()); actual = ''; } else actual += c;
  }
  if (actual.trim()) out.push(actual.trim());
  // Paréntesis mal cerrados en la etiqueta: se vuelve a cortar contando los paréntesis de verdad.
  if (nivel > 0 && out.length < 3) {
    const t = String(texto).replace(/\(\(/g, '(');
    if (t !== String(texto)) return ingredientes(t);
  }
  return out;
}

/** ¿El texto parece de verdad una lista de ingredientes (y no una descripción comercial)? */
export function tieneIngredientes(p) {
  const items = ingredientes(sinAcentos(p.primeros_ingredientes));
  return items.length >= 3 && items[0].length < 400 && !/^(de |para |el |la |este |esta |composicion para)/.test(items[0]);
}

/** Función pura: entra la etiqueta del pienso y la versión del método; sale la nota con su desglose. */
export function notaCalidad(entrada, m = METODO) {
  const p = soloEtiqueta(entrada);
  if (!tieneIngredientes(p)) return null;
  const C = m.criterios;
  const texto = sinAcentos(p.primeros_ingredientes);
  const items = ingredientes(texto);
  const primero = items[0] || '';
  const detalle = {};
  // 1. Primer ingrediente: carne o pescado con nombre (hasta 25)
  detalle.primero = ESPECIE.test(primero) ? C.primero.valores.conNombre : /carnes? y derivados|subproductos/.test(primero) ? C.primero.valores.derivados : ANIMAL_GENERICO.test(primero) ? C.primero.valores.generico : 0;
  // Carne fresca en cabeza pesa con su agua (~70 %): si lo que va detrás ya no es animal, en seco quizá no sería lo primero.
  const esAnimal = it => ESPECIE.test(it) || ANIMAL_GENERICO.test(it);
  if (detalle.primero === C.primero.valores.conNombre && FRESCO.test(primero) && items[1] && !esAnimal(items[1])) detalle.primero = C.primero.valores.frescoSeguidoDeVegetal;
  // 2. Cuánto ingrediente animal declara (hasta 25: 45 % o más, en seco, se lleva todo). Cuentan vísceras y huevo.
  let pctAnimal = 0;
  for (const it of items) {
    if (!(ESPECIE.test(it) || ANIMAL_GENERICO.test(it) || /^(huevos?|menudillos|visceras)\b/.test(it)) || /^(grasa|aceite|manteca|hidrolizado de higado|higado hidrolizado|caldo|aroma|salsa|digest)/.test(it)) continue;
    const m = it.match(/(\d+(?:[.,]\d+)?)\s*%/);
    // La carne fresca o cruda se pesa con su agua: en seco es más o menos un 30 % de lo que declara.
    if (m) pctAnimal += parseFloat(m[1].replace(',', '.')) * (FRESCO.test(it) && !/deshidratad|harina/.test(it) ? C.carne.factorFresco : 1);
  }
  const global = texto.match(/(\d{2})\s*%\s*(?:de\s+)?(?:carnes?|proteinas? animal|ingredientes animales)|(?:carnes?|ingredientes animales|proteinas? animal\w*)[^,%]{0,25}?\(?\s*(\d{2})\s*%/);
  if (global) pctAnimal = Math.max(pctAnimal, parseFloat(global[1] || global[2]));
  pctAnimal = Math.min(pctAnimal, 100);
  detalle.carne = Math.round(Math.min(C.carne.max, pctAnimal / C.carne.pctParaMaximo * C.carne.max));
  // Si no dice cuánta carne lleva, algo se le da por dónde aparece en la lista (no saberlo no es lo mismo que no llevar).
  const sinPct = pctAnimal === 0 && items.slice(0, 2).some(esAnimal);
  if (sinPct) detalle.carne = esAnimal(primero) ? C.carne.sinPctPrimero : C.carne.sinPctSegundo;
  // 3. Carne o pescado fresco (5)
  // 4. Grasa con nombre o aceite de pescado (hasta 10)
  const pescado = /aceite de (pescado|salmon|arenque|sardina|anchoa|krill|bacalao|higado de bacalao|abadejo|merluza|caballa|atun|pescado blanco|menhaden|lacha)|krill/.test(texto);
  const grasaNombre = /(grasa|aceite|manteca) de (pollo|pavo|pato|cerdo|cordero|vacuno|ternera|ave|ganso|oca)/.test(texto);
  const G = C.grasa.valores;
  detalle.grasa = pescado && grasaNombre ? G.ambas : pescado ? G.pescado : grasaNombre ? G.conNombre : /grasas? animal|aceites y grasas/.test(texto) ? G.generica : 0;
  // 5. Proteína en materia seca (hasta 15): cuenta que esté en una franja sana, no que haya cuanta más mejor.
  //    Máximo entre 28 % y 38 % en seco (unos 26-35 % en la etiqueta); por debajo baja rápido y por encima, poco a poco.
  const ms = 100 - (p.humedadUsada ?? p.humedad ?? HUMEDAD_ASUMIDA);
  const P = C.proteina;
  const protMS = p.proteina / ms * 100;
  // Proteína en % de la energía (método 2.1): mismos factores que el resto de la web, hidratos por diferencia.
  const choE = Math.max(0, 100 - p.proteina - p.grasa - (100 - ms) - (p.cenizas ?? 0) - (p.fibra ?? 0));
  const protE = p.proteina * FACTOR.proteina / (p.proteina * FACTOR.proteina + p.grasa * FACTOR.grasa + choE * FACTOR.cho) * 100;
  const protX = P.base === 'energia' ? protE : protMS;
  detalle.proteina = Math.round(Math.max(0, Math.min(P.max, protX < P.plenaDesde ? (protX - P.desde) / (P.plenaDesde - P.desde) * P.max : protX <= P.plenaHasta ? P.max : P.max - (protX - P.plenaHasta) * P.restaPorPuntoEncima)));
  // 6. Parte mineral (cenizas) en materia seca (hasta 10); sin dato, 0
  const cenMS = p.cenizas == null ? null : p.cenizas / ms * 100;
  detalle.cenizas = cenMS == null ? 0 : (C.cenizas.tramos.find(([hasta]) => cenMS <= hasta) || [0, 0])[1];
  // 7. Equilibrio de nutrientes (hasta 10): grasa acorde con la proteína, calcio:fósforo y fibra.
  const gp = p.grasa / p.proteina;
  const caP = p.calcio != null && p.fosforo ? p.calcio / p.fosforo : null;
  const E = C.equilibrio, en = (x, [a, b, pts]) => (x >= a && x <= b ? pts : null);
  detalle.equilibrio = (en(gp, E.grasaProteina.ideal) ?? en(gp, E.grasaProteina.aceptable) ?? 0)
    + (caP == null ? 0 : en(caP, E.calcioFosforo.ideal) ?? en(caP, E.calcioFosforo.aceptable) ?? 0)
    + (p.fibra == null ? 0 : en(p.fibra, E.fibra.ideal) ?? (p.fibra <= E.fibra.aceptableHasta[0] ? E.fibra.aceptableHasta[1] : 0));
  // 8. Omega-3 declarado (hasta 5): EPA y DHA con cifra, 5; solo «omega-3 X %», 3; sin cifra, 0.
  const epaDha = Number(p.epa_pct) > 0 || Number(p.dha_pct) > 0 || /\b(epa|dha)\b[^,]{0,12}\d/i.test(String(p.omega3 || ''));
  detalle.omega3 = epaDha ? C.omega3.valores.epaDha : /\d/.test(String(p.omega3 || '')) ? C.omega3.valores.soloOmega3 : 0;
  // Fibra fermentable con nombre (alimenta la microbiota) y celulosa arriba (solo volumen): solo si el método las usa.
  if (C.fibraFermentable) detalle.fibraFermentable = /pulpa de remolacha|psyllium|psilio|inulina|fructo-?oligosacaridos|\bfos\b|pectina|achicoria|manano-?oligosacaridos|\bmos\b|goma guar|almidon resistente|pulpa de manzana|galacto-?oligosacaridos/.test(texto) ? C.fibraFermentable.max : 0;
  if (C.celulosa) detalle.celulosa = items.slice(0, 8).some(it => /celulosa/.test(it)) ? C.celulosa.resta : 0;
  // Restas: subproductos o «derivados» sin nombre, y cereal muy arriba en la lista
  detalle.subproductos = /subproductos|carnes? y derivados|derivados de origen/.test(texto) ? C.subproductos.resta : 0;
  detalle.cereal = items.slice(0, 2).some(it => CEREAL.test(it) && !ESPECIE.test(it)) ? C.cereal.resta : 0;
  // Legumbres muy arriba (guisantes, lentejas, garbanzos…) y proteína vegetal añadida: suben la proteína de la etiqueta sin ser carne
  const legumbres = items.slice(0, 6).filter(it => LEGUMBRE.test(it) && !esAnimal(it)).length;
  detalle.legumbres = Math.max(C.legumbres.maxLegumbres, legumbres * C.legumbres.porLegumbre) + (/(proteina|concentrado de proteinas?|aislado de proteinas?) (de )?(guisantes?|vegetal(es)?|patata|soja|maiz|arroz)|gluten de maiz/.test(texto) ? C.legumbres.proteinaVegetal : 0);
  // Muchas especies distintas: difícil para un perro con intolerancias o para una dieta de eliminación
  const especies = new Set((texto.match(new RegExp(ESPECIE.source, 'g')) || []).map(e => ({ gallina: 'pollo', vaca: 'vacuno', ternera: 'vacuno', buey: 'vacuno', res: 'vacuno', oveja: 'cordero' }[e] || e)));
  detalle.especies = especies.size >= C.especies.desde ? C.especies.resta : 0;
  // Lo que no se puede comprobar porque la etiqueta no lo da
  detalle.sinDatos = (p.humedad == null ? C.sinDatos.sinHumedad : 0) + (p.calcio == null || p.fosforo == null ? C.sinDatos.sinCalcioFosforo : 0);
  const suma = Object.values(detalle).reduce((a, b) => a + b, 0);
  // Escala de 0 a 95: los últimos 5 puntos quedan siempre fuera porque la etiqueta no demuestra
  // la digestibilidad ni el origen de la materia prima. Ningún pienso es perfecto.
  // Dos partes: claridad e ingredientes (qué lleva y si lo dice) y equilibrio de nutrientes (cómo están compensados).
  const parte = nombre => Object.entries(detalle).filter(([k]) => C[k]?.parte === nombre).reduce((a, [, v]) => a + v, 0);
  const maxParte = nombre => Object.values(C).filter(c => c.parte === nombre && c.max).reduce((a, c) => a + c.max, 0);
  const nota = Math.max(0, Math.min(m.techo, Math.round(suma / m.sumaMaxima * m.techo)));
  const t = tramoDe(nota, m);
  return { nota, tramo: t.n, tramoNombre: t.nombre, metodo: m.version, detalle, pctAnimal, especies: especies.size, sinPct,
    partes: { claridad: Math.max(0, parte('claridad')), claridadMax: maxParte('claridad'), nutrientes: parte('nutrientes'), nutrientesMax: maxParte('nutrientes') } };
}

// Alérgenos más frecuentes en perros. Se busca en la lista de ingredientes que publica la tienda o la marca.
export const ALERGENOS = {
  pollo: { nombre: 'pollo', re: /\b(pollo|gallina|aves?( de corral)?)\b/ },
  ternera: { nombre: 'ternera o vacuno', re: /\b(ternera|vacuno|buey|vaca|res|bovin[oa])\b/ },
  cerdo: { nombre: 'cerdo', re: /\b(cerdo|porcin[oa]|jamon|iberico)\b/ },
  cordero: { nombre: 'cordero', re: /\b(cordero|oveja|ovin[oa])\b/ },
  pescado: { nombre: 'pescado', re: /\b(pescados?|salmon|arenque|caballa|sardina|anchoa|atun|bacalao|merluza|trucha|abadejo|krill|marin[oa]s?)\b/ },
  huevo: { nombre: 'huevo', re: /\bhuevos?\b/ },
  lacteos: { nombre: 'lácteos', re: /\b(leche|lacte[oa]s?|suero|queso|yogur)\b/ },
  trigo: { nombre: 'trigo o gluten', re: /\b(trigo|gluten)\b/ },
  maiz: { nombre: 'maíz', re: /\bmaiz\b/ },
  soja: { nombre: 'soja', re: /\bsoja\b/ },
};
// Ingredientes que pueden esconder cualquier especie: si aparecen, no podemos asegurar que «no lleva».
const NO_CONCRETA = /\b(carnes?( y derivados)?|subproductos|proteinas? animal(es)?|grasas? animal(es)?|productos de origen animal|ingredientes animales)\b/;

/** ¿Podemos asegurar que no lleva este alérgeno? true = no lo lleva; false = lo lleva; null = no se puede saber. */
export function sinAlergeno(p, clave) {
  if (!tieneIngredientes(p)) return null;
  const texto = sinAcentos(p.primeros_ingredientes);
  if (ALERGENOS[clave].re.test(texto)) return false;
  // Un ingrediente genérico («carnes», «grasa animal») puede ser cualquier especie, salvo que detalle cuáles incluye.
  if (['pollo', 'ternera', 'cerdo', 'cordero'].includes(clave) && ingredientes(texto).some(it => NO_CONCRETA.test(it) && !/incluye|\(\s*(de )?(pollo|pavo|pato|cordero|salmon|cerdo|ternera|vacuno)/.test(it))) return null;
  return true;
}
