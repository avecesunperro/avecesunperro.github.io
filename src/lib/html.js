// Trozos de HTML que se usan igual al construir la web y en el navegador.
import { REFERENCIA_KCAL, num, eur, kgParaIgualar } from './calculos.js';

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

export const LEYENDA = `<div class="leyenda"><span><i style="background:var(--proteina)"></i>Proteína</span><span><i style="background:var(--grasa)"></i>Grasa</span><span><i style="background:var(--cho)"></i>Hidratos (CHO)</span><span>│ Líneas negras: referencia ${REFERENCIA_KCAL.proteina} / ${REFERENCIA_KCAL.grasa} / ${REFERENCIA_KCAL.cho}</span></div>`;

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
    const costeIgualar = p.eurKg == null ? null : kg * p.eurKg;
    return { ...p, kgIgualar: kg, costeIgualar, diferencia: costeIgualar == null || costeRef == null ? null : costeIgualar - costeRef };
  });
  const cab = cols.map(([clave, texto, n]) => {
    const marca = clave === orden ? (asc ? ' ▲' : ' ▼') : '';
    const aria = clave === orden ? ` aria-sort="${asc ? 'ascending' : 'descending'}"` : '';
    return `<th class="${n ? 'n' : ''}" scope="col"${aria}>${clave ? `<button type="button" data-orden="${clave}">${texto}${marca}</button>` : texto}</th>`;
  }).join('');
  const cuerpo = filas.map(p => {
    const celdas = [
      `<td class="col-pienso"><a href="/pienso/${esc(p.id)}"><strong>${esc(p.marca)}</strong> ${esc(p.producto)}</a>`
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
        `<td class="n">${num(p.kgIgualar, 1)} kg</td>`,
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
    return asc ? r : -r;
  });
}
