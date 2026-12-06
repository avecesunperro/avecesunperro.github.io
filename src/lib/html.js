// Trozos de HTML que se usan igual al construir la web y en el navegador.
import { REFERENCIA_KCAL, num, eur, kgParaIgualar, ALERGENOS, sinAlergeno } from './calculos.js';
import { sacoSVG, categoriaSaco, CATEGORIAS_SACO } from './saco.js';

// En el navegador, prefijo de la subcarpeta (GitHub Pages); al construir la web va vacío y lo pone scripts/aplicar-base.mjs.
export const B = typeof document !== 'undefined' ? (document.documentElement.dataset.base || '') : '';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NOMBRE_PERFIL = { resistencia: 'Resistencia', explosivo: 'Explosivo', mixto: 'Mixto' };

export function etiquetaPerfil(perfil) {
  return `<span class="etiqueta ${perfil}">${NOMBRE_PERFIL[perfil]}</span>`;
}

/** Barra proteína / grasa / hidratos con las marcas de la referencia 24 / 36 / 40. */
export function barra(pct) {
  const r1 = REFERENCIA_KCAL.proteina, r2 = REFERENCIA_KCAL.proteina + REFERENCIA_KCAL.grasa;
  const t = `Proteína ${num(pct.proteina)} % · Grasa ${num(pct.grasa)} % · Hidratos ${num(pct.cho)} % de la energía`;
  return `<div class="barra" role="img" aria-label="${t}" title="${t}">`
    + `<span class="p" style="width:${pct.proteina}%"></span>`
    + `<span class="g" style="width:${pct.grasa}%"></span>`
    + `<span class="c" style="width:${pct.cho}%"></span>`
    + `<i class="ref" style="left:${r1}%"></i><i class="ref" style="left:${r2}%"></i></div>`;
}

/** Tres barras horizontales (proteína, grasa, hidratos), cada una con su línea de referencia. */
export function barrasReparto(pct) {
  const filas = [['p', 'Proteína', pct.proteina, REFERENCIA_KCAL.proteina], ['g', 'Grasa', pct.grasa, REFERENCIA_KCAL.grasa], ['c', 'Hidratos', pct.cho, REFERENCIA_KCAL.cho]];
  return `<div class="barras-reparto">${filas.map(([k, n, v, r]) => `<div class="br-fila ${k}"><span>${n}</span><span class="br-pista" role="img" aria-label="${n}: ${num(v)} % de la energía; referencia ${r} %"><i style="width:${Math.min(100, Math.max(0, v))}%"></i><b style="left:${r}%" title="Referencia ${r} %"></b></span><span>${num(v)} %</span></div>`).join('')}</div>`;
}

export const LEYENDA = `<div class="leyenda"><span><i style="background:var(--proteina)"></i>Proteína</span><span><i style="background:var(--grasa)"></i>Grasa</span><span><i style="background:var(--cho)"></i>Hidratos (CHO)</span><span>│ Líneas verticales: referencia ${REFERENCIA_KCAL.proteina} / ${REFERENCIA_KCAL.grasa} / ${REFERENCIA_KCAL.cho}</span></div>`;

const COLUMNAS = [
  ['nombre', 'Pienso', false],
  ['eur1000', '€ / 1000 kcal', true],
  ['eurKg', '€ / kg', true],
  [null, 'Reparto P / G / CHO', false],
  ['pct.proteina', '% kcal prot.', true],
  ['pct.grasa', '% kcal grasa', true],
  ['pct.cho', '% kcal CHO', true],
  ['kcal100', 'kcal / 100 g', true],
  ['perfil', 'Perfil', false],
  ['tipo', 'Tipo', false],
];
const COLUMNAS_REF = [
  ['kgIgualar', 'Kilos para la misma energía', true],
  ['costeIgualar', 'Coste de esa energía', true],
  ['diferencia', 'Diferencia', true],
];

export function valor(p, clave) {
  return clave.split('.').reduce((o, k) => o?.[k], p);
}

/** Tabla completa del comparador. ref = pienso de referencia para "Compara con…". */
export function tablaComparador(lista, { ref = null, orden = 'eur1000', asc = true } = {}) {
  const cols = ref ? [...COLUMNAS, ...COLUMNAS_REF] : COLUMNAS;
  const costeRef = ref?.precio.total != null && ref.eurKg != null ? ref.formato_kg * ref.eurKg : null;
  const filas = lista.map(p => {
    if (!ref) return p;
    const kg = kgParaIgualar(ref, p);
    const costeIgualar = p.eurKg == null || kg == null ? null : kg * p.eurKg;
    return { ...p, kgIgualar: kg, costeIgualar, diferencia: costeIgualar == null || costeRef == null ? null : costeIgualar - costeRef };
  });
  const cab = cols.map(([clave, texto, n]) => {
    const marca = clave === orden ? (asc ? ' ▲' : ' ▼') : '';
    const aria = clave === orden ? ` aria-sort="${asc ? 'ascending' : 'descending'}"` : '';
    return `<th class="${n ? 'n' : ''}" scope="col"${aria}>${clave ? `<button type="button" data-orden="${clave}">${texto}${marca}</button>` : texto}</th>`;
  }).join('');
  const cuerpo = filas.map(p => {
    const celdas = [
      `<td class="col-pienso"><a href="${B}/pienso/${esc(p.slug)}"><strong>${esc(p.marca)}</strong> ${esc(p.productoCorto)}</a>`
        + `<div class="pequeno">Omega-3: ${esc(p.omega3 || 'no declarado')} · Condroprotectores: ${esc(p.condroprotectores || 'no declara')}</div>`
        + `<div class="pequeno">${p.tienda ? esc(p.tienda) + ' · ' : ''}precio del ${esc(fecha(p.fecha_precio))}${p.humedadAsumida ? ' · humedad no declarada (se asume 10 %)' : ''}</div></td>`,
      `<td class="n"><strong>${p.eur1000 == null ? '<span class="pequeno">Precio no encontrado</span>' : eur(p.eur1000)}</strong></td>`,
      `<td class="n">${p.eurKg == null ? '—' : eur(p.eurKg)}${notaPrecio(p)}</td>`,
      `<td>${barra(p.pct)}</td>`,
      `<td class="n">${num(p.pct.proteina)} %</td>`,
      `<td class="n">${num(p.pct.grasa)} %</td>`,
      `<td class="n">${num(p.pct.cho)} %</td>`,
      `<td class="n">${num(p.kcal100, 0)}</td>`,
      `<td>${etiquetaPerfil(p.perfil)}</td>`,
      `<td>${esc(p.tipo)}</td>`,
    ];
    if (ref) {
      celdas.push(
        `<td class="n">${p.kgIgualar == null ? '—' : `${num(p.kgIgualar, 1)} kg`}</td>`,
        `<td class="n">${p.costeIgualar == null ? '—' : eur(p.costeIgualar)}</td>`,
        `<td class="n">${p.diferencia == null ? '—' : (p.id === ref.id ? 'referencia' : (p.diferencia > 0 ? '+' : '−') + eur(Math.abs(p.diferencia)))}</td>`,
      );
    }
    return `<tr${ref && p.id === ref.id ? ' class="destacado"' : ''}>${celdas.join('')}</tr>`;
  }).join('');
  return `<table><thead><tr>${cab}</tr></thead><tbody>${cuerpo || `<tr><td colspan="${cols.length}">Ningún pienso cumple estos filtros.</td></tr>`}</tbody></table>`;
}

function notaPrecio(p) {
  const partes = [];
  if (p.precio?.descuento) partes.push(`−${num(p.precio.descuento, 0)} € oferta`);
  if (p.precio?.envioIncluido && p.precio.envio > 0) partes.push(`+${num(p.precio.envio, 0)} € envío`);
  return partes.length ? `<div class="pequeno">${partes.join(', ')}</div>` : '';
}

export function kg(v) {
  return v == null ? 'formato no indicado' : `${num(v, Number.isInteger(v) ? 0 : 1)} kg`;
}

export function fecha(iso) {
  if (!iso) return 'fecha no indicada';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export function ordenar(lista, clave, asc = true) {
  return [...lista].sort((a, b) => {
    const x = valor(a, clave), y = valor(b, clave);
    if (x == null) return y == null ? 0 : 1;
    if (y == null) return -1;
    const r = typeof x === 'string' ? x.localeCompare(y, 'es') : x - y;
    // A igual calidad, primero el que menos cuesta su energía.
    if (r === 0 && (clave === 'calidad.nota' || clave === 'calidad.tramo')) return (a.eur1000 ?? Infinity) - (b.eur1000 ?? Infinity);
    return asc ? r : -r;
  });
}

// ---------- Estilo comparador (tarjetas, nota y comparación lado a lado) ----------

export const PERRO_TIPO = { peso: 25, factor: 2, texto: 'perro de 25 kg con actividad moderada' };
export const kcalPerroTipo = () => 70 * Math.pow(PERRO_TIPO.peso, 0.75) * PERRO_TIPO.factor;

/** Nota de calidad en círculo (0-100), sacada de los ingredientes y los analíticos. Sin ingredientes: «?». */
export function notaCalidadCirculo(p, grande = false) {
  const n = p.calidad?.nota;
  if (n == null) return `<div class="nota-circulo sin${grande ? ' grande' : ''}" title="Sin nota de calidad: no tenemos su lista de ingredientes" aria-label="Sin nota de calidad: no tenemos su lista de ingredientes"><span>?</span></div>`;
  const clase = n >= 75 ? 'alta' : n >= 50 ? 'media' : 'baja';
  return `<div class="nota-circulo ${clase}${grande ? ' grande' : ''}" style="--v:${n}" title="Calidad ${n} sobre 100 · ${p.calidad.tramoNombre}" aria-label="Calidad ${n} sobre 100, tramo ${p.calidad.tramoNombre}"><span>${n}</span></div>`;
}

/** Nota en círculo: índice precio-energía de 0 a 10. */
export function notaCirculo(indice, grande = false) {
  if (indice == null) return `<div class="nota-circulo sin${grande ? ' grande' : ''}" title="Sin precio: no se puede calcular el índice">–</div>`;
  const clase = indice >= 8 ? 'alta' : indice >= 5 ? 'media' : 'baja';
  return `<div class="nota-circulo ${clase}${grande ? ' grande' : ''}" style="--v:${indice * 10}" title="Índice precio-energía ${num(indice)} sobre 10" aria-label="Índice precio-energía ${num(indice)} sobre 10"><span>${num(indice)}</span></div>`;
}

/** Saco dibujado (marca, modelo y color según para qué se vende). Nunca la foto del envase: aquí no se elige por la vista. */
export function foto(p, grande = false) {
  const clase = `foto${grande ? ' grande' : ''}`;
  return `<figure class="${clase} saco" role="img" aria-label="Dibujo del saco de ${esc(p.nombre)}, pienso ${CATEGORIAS_SACO[categoriaSaco(p)].nombre.toLowerCase()}">${sacoSVG(p)}${grande ? '<figcaption>Dibujo nuestro, no es el envase: aquí no se elige por la vista</figcaption>' : ''}</figure>`;
}

export function tarjeta(p) {
  const masTiendas = p.tiendas.length > 1 ? ` <span class="pequeno">(+${p.tiendas.length - 1} tienda${p.tiendas.length > 2 ? 's' : ''})</span>` : '';
  const precio = p.precio.eurKg == null
    ? '<span class="pequeno">Precio no encontrado</span>'
    : `desde <strong>${eur(p.precio.total)}</strong> en ${esc(p.precio.tienda)}${masTiendas}`;
  return `<article class="tp" data-id="${esc(p.id)}">
  <a class="tp-foto" href="${B}/pienso/${esc(p.slug)}" tabindex="-1" aria-hidden="true">${foto(p)}</a>
  <div class="tp-cab">${notaCalidadCirculo(p)}
    <div><a class="tp-nombre" href="${B}/pienso/${esc(p.slug)}"><strong>${esc(p.marca)}</strong> ${esc(p.productoCorto)}</a>
    <div class="tp-etq">${etiquetaPerfil(p.perfil)} <span class="etiqueta">${esc(p.tipo)}</span> <span class="pequeno">${kg(p.formato_kg)}</span></div></div>
  </div>
  ${barra(p.pct)}
  <dl class="tp-datos">
    <div><dt>€ / 1000 kcal</dt><dd><strong>${p.eur1000 == null ? '—' : eur(p.eur1000)}</strong></dd></div>
    <div><dt>€ / kg</dt><dd>${p.eurKg == null ? '—' : eur(p.eurKg)}</dd></div>
    <div><dt>kcal / 100 g</dt><dd>${num(p.kcal100, 0)}</dd></div>
    <div><dt>Tramo de calidad</dt><dd>${p.calidad ? esc(p.calidad.tramoNombre) : '—'}</dd></div><div><dt>Calidad por euro</dt><dd>${p.valor == null ? '—' : `${p.valor} pts/€`}</dd></div>
  </dl>
  <div class="tp-precio">${precio}${notaPrecio(p)}</div>
  <div class="tp-acciones"><a class="boton" href="${B}/pienso/${esc(p.slug)}#precios">Ver precios</a>
    <label class="comparar-check"><input type="checkbox" data-comparar="${esc(p.id)}"> Al comparador</label></div>
</article>`;
}

/** Tabla de comparación lado a lado (2-3 piensos). Resalta solo lo objetivo: el menor coste y el mayor índice. */
/** Desglose de la nota de calidad, punto por punto. */
export function desgloseCalidad(p) {
  const c = p.calidad;
  if (!c) return '<p>No tenemos su lista de ingredientes, así que no se puede puntuar su calidad. Mira la etiqueta del saco o pídesela a la marca.</p>';
  const d = c.detalle;
  const grupo = (titulo, filas, sub, max) => `<li class="desglose-grupo"><span>${esc(titulo)}</span><strong>${sub} / ${max}</strong></li>`
    + filas.map(([t, v, m]) => m == null ? (v ? `<li class="resta"><span>${esc(t)}</span><strong>${v}</strong></li>` : '') : `<li><span>${esc(t)}</span><strong>${v} / ${m}</strong></li>`).join('');
  const claridad = [
    ['Lo primero de la lista es carne o pescado con nombre', d.primero, 25],
    [c.sinPct ? 'Ingrediente animal: no dice cuánto lleva (puntos por su sitio en la lista)' : `Cuánto ingrediente animal declara, en seco (${num(c.pctAnimal, 0)} %; 45 % o más, todo)`, d.carne, 25],
    ['Grasa con nombre o aceite de pescado', d.grasa, 10],
    ['«Subproductos» o «carnes y derivados» sin especie', d.subproductos],
    ['Maíz, trigo o «cereales» entre los dos primeros', d.cereal],
    ['Legumbres (guisantes, lentejas…) o proteína vegetal arriba en la lista', d.legumbres],
    ['Cuatro o más especies animales distintas', d.especies],
    ['La etiqueta no declara humedad, calcio o fósforo', d.sinDatos],
  ];
  const nutrientes = [
    ['Proteína sin contar el agua (máximo entre 28 % y 38 %)', d.proteina, 15],
    ['Grasa acorde con la proteína, calcio:fósforo y fibra', d.equilibrio ?? 0, 10],
    ['Poca parte mineral (cenizas)', d.cenizas, 10],
    ['Omega-3 declarado con cifra (EPA y DHA)', d.omega3 ?? 0, 5],
  ];
  const pt = c.partes || { claridad: 0, claridadMax: 60, nutrientes: 0, nutrientesMax: 40 };
  return `<ul class="desglose">${grupo('Claridad e ingredientes: qué lleva y si lo dice', claridad, pt.claridad, pt.claridadMax)}${grupo('Equilibrio de nutrientes: cómo está compensado', nutrientes, pt.nutrientes, pt.nutrientesMax)}</ul>
  <p class="pequeno">Suma ${Object.values(d).reduce((a, b) => a + b, 0)} de 100 posibles → <strong>${c.nota} / 100</strong>. Como mucho 95: ningún pienso es perfecto y la etiqueta no dice cuánto se digiere.</p>`;
}

/** Qué alérgenos frecuentes lleva (según su lista de ingredientes). */
export function llevaAlergenos(p) {
  const si = [], dudas = [];
  for (const [k, a] of Object.entries(ALERGENOS)) {
    const r = sinAlergeno(p, k);
    if (r === false) si.push(a.nombre); else if (r === null) dudas.push(a.nombre);
  }
  if (dudas.length === Object.keys(ALERGENOS).length) return '<span class="pequeno">No se puede saber: no publica ingredientes</span>';
  return `${si.length ? esc(si.join(', ')) : 'Ninguno de los frecuentes'}${dudas.length ? `<br><span class="pequeno">Sin poder descartar: ${esc(dudas.join(', '))} (ingrediente sin especie)</span>` : ''}`;
}

export function comparacion(lista) {
  const mismaFinalidad = new Set(lista.map(p => p.tipo)).size === 1;
  const kcal = kcalPerroTipo();
  const mes = p => (p.eur1000 == null ? null : kcal / 1000 * p.eur1000 * 30.4);
  const mejor = (fn, menor = true, siempre = false) => {
    if (!mismaFinalidad && !siempre) return null;
    const vals = lista.map(fn).filter(v => v != null);
    if (vals.length < 2) return null;
    return menor ? Math.min(...vals) : Math.max(...vals);
  };
  const fila = (titulo, fn, fmt, objetivo = null) => {
    // La calidad se puede comparar aunque sean de distinta finalidad; el precio y la energía, no.
    const m = objetivo ? mejor(fn, objetivo === 'menor', titulo === 'Nota de calidad') : null;
    return `<tr><th scope="row">${titulo}</th>${lista.map(p => {
      const v = fn(p);
      const gana = m != null && v != null && Math.abs(v - m) < 1e-9;
      return `<td class="${gana ? 'gana' : ''}">${fmt(v, p)}${gana ? ' <span class="gana-icono" aria-label="mejor">✓</span>' : ''}</td>`;
    }).join('')}</tr>`;
  };
  const sep = t => `<tr class="sep"><th colspan="${lista.length + 1}">${t}</th></tr>`;
  const nd = (v, suf = ' %') => (v == null ? 'No declarado' : `${num(v, Number.isInteger(v) ? 0 : 1)}${suf}`);
  const cab = `<tr><th></th>${lista.map(p => `<th scope="col">${notaCalidadCirculo(p)}<a href="${B}/pienso/${esc(p.slug)}"><strong>${esc(p.marca)}</strong><br>${esc(p.productoCorto)}</a></th>`).join('')}</tr>`;
  let resumen = '';
  if (mismaFinalidad && lista.every(p => p.eur1000 != null)) {
    const orden = [...lista].sort((a, b) => a.eur1000 - b.eur1000);
    const [a, b] = [orden[0], orden.at(-1)];
    const ahorro = (mes(b) - mes(a)) * 12;
    if (ahorro > 1) resumen = `<p class="veredicto">Para un ${PERRO_TIPO.texto}, alimentarlo con <strong>${esc(a.nombre)}</strong> cuesta <strong>${eur(ahorro, 0)} menos al año</strong> que con ${esc(b.nombre)}.</p>`;
  }
  const aviso = mismaFinalidad ? '' : '<p class="nota">Estos piensos tienen distinta finalidad (deportivo y mantenimiento): se marca la mejor nota de calidad, pero no cuál sale mejor en precio o energía.</p>';
  return `${aviso}${resumen}<div class="tabla-envoltura"><table class="comparacion"><thead>${cab}</thead><tbody>
    ${sep('Calidad')}
    ${fila('Nota de calidad', p => p.calidad?.nota, v => (v == null ? 'Sin ingredientes: no se puede puntuar' : `<strong>${v}</strong> / 100`), 'mayor')}
    ${fila('Calidad por euro', p => p.valor, v => (v == null ? '—' : `<strong>${v}</strong> pts/€`), 'mayor')}
    ${fila('Primeros ingredientes', p => p.primeros_ingredientes, v => (v ? `<span class="pequeno">${esc(String(v).slice(0, 220))}${String(v).length > 220 ? '…' : ''}</span>` : 'No publicados'))}
    ${fila('Lleva…', p => p, (v, p) => llevaAlergenos(p))}
    ${sep('Precio')}
    ${fila('Índice precio-energía', p => p.indice, v => (v == null ? '—' : `${num(v)} / 10`), 'mayor')}
    ${fila('€ por 1000 kcal', p => p.eur1000, v => (v == null ? 'Precio no encontrado' : `<strong>${eur(v)}</strong>`), 'menor')}
    ${fila(`Coste al mes (${PERRO_TIPO.texto})`, mes, v => (v == null ? '—' : eur(v)), 'menor')}
    ${fila('€ por kg', p => p.eurKg, v => (v == null ? '—' : eur(v)), 'menor')}
    ${fila('Mejor precio', p => p.precio.total, (v, p) => (v == null ? '—' : `${eur(p.precio.total)} · ${esc(p.precio.tienda)}`))}
    ${fila('Formato', p => p.formato_kg, v => kg(v))}
    ${sep('Energía')}
    ${fila('Reparto de la energía', p => p.pct, v => barra(v))}
    ${fila('Perfil de trabajo', p => p.perfil, v => etiquetaPerfil(v))}
    ${fila('kcal por 100 g (calculadas)', p => p.kcal100, v => num(v, 0))}
    ${fila('% energía de la proteína', p => p.pct.proteina, v => `${num(v)} %`)}
    ${fila('% energía de la grasa', p => p.pct.grasa, v => `${num(v)} %`)}
    ${fila('% energía de los hidratos', p => p.pct.cho, v => `${num(v)} %`)}
    ${fila('EM declarada', p => p.em_declarada, v => nd(v, ' kcal/kg'))}
    ${sep('Etiqueta')}
    ${fila('Tipo', p => p.tipo, v => esc(v))}
    ${fila('Proteína bruta', p => p.proteina, v => nd(v))}
    ${fila('Grasa bruta', p => p.grasa, v => nd(v))}
    ${fila('Humedad', p => p.humedad, v => (v == null ? 'No declarado (se asume 10 %)' : nd(v)))}
    ${fila('Cenizas', p => p.cenizas, v => nd(v))}
    ${fila('Fibra', p => p.fibra, v => nd(v))}
    ${fila('Calcio', p => p.calcio, v => nd(v))}
    ${fila('Fósforo', p => p.fosforo, v => nd(v))}
    ${fila('Omega-3', p => p.omega3, v => esc(v || 'No declarado'))}
    ${fila('Condroprotectores', p => p.condroprotectores, v => esc(v || 'No declarado'))}
    ${fila('Datos comprobados', p => p.fecha_precio, v => fecha(v))}
  </tbody></table></div>`;
}
