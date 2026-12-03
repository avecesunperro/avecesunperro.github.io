// Semáforo de evidencia y cálculo «¿Llega a la dosis?».
// Módulo puro: se usa al construir la web, en el navegador y en las pruebas.
import ev from '../../data/evidencia.json';
import { num } from './calculos.js';

export const evidencia = ev;
export const RECLAMOS = Object.fromEntries(ev.reclamos.map(r => [r.slug, r]));

const NIEGA = /^(no declara|no declarado|sin dato)/i;
const OMEGA = /omega|epa|dha|aceite de (pescado|salm|sardina|anchoa|krill)|aceite de pesc/i;
const SIN_CEREALES = /grain[\s-]?free|sin cereal|sin grano|cereal[\s-]?free|libre de cereal/i;

/** Reclamos que declara un pienso según sus datos (no según su publicidad). */
export function reclamosDe(p) {
  const lista = [];
  if (p.condroprotectores && !NIEGA.test(p.condroprotectores)) lista.push('condroprotectores');
  if (p.omega3 && !NIEGA.test(p.omega3) && OMEGA.test(p.omega3)) lista.push('omega-3');
  if (SIN_CEREALES.test(`${p.producto} ${p.nombre || ''}`)) lista.push('sin-cereales');
  return lista;
}

/** «Lo que dice la bolsa» frente a «lo que lleva»: avisos en forma de hecho, nunca de juicio. */
export function avisosEtiqueta(p, medias = null) {
  const r = reclamosDe(p), avisos = [];
  const nombre = `${p.producto} ${p.nombre || ''}`;
  if (medias?.[p.tipo]) {
    const m = medias[p.tipo];
    if (/alto en prote|alta prote|high protein|rich in protein|rico en prote/i.test(nombre) && p.proteina < m.proteina)
      avisos.push(`Se anuncia alto en proteína, pero su proteína (${num(p.proteina)} %) está por debajo de la media de los piensos ${p.tipo === 'cachorro' ? 'de cachorro' : p.tipo + 's'} de nuestra base (${num(m.proteina)} %).`);
  }
  if (medias?.mantenimiento && p.tipo !== 'mantenimiento' && /activ|energ|sport|work|trabajo|rendimiento|performance|agility/i.test(nombre) && p.kcal100 != null && p.kcal100 <= medias.mantenimiento.kcal100)
    avisos.push(`Se anuncia para perros activos, pero su energía (${num(p.kcal100, 0)} kcal por 100 g) no supera la media de los piensos de mantenimiento (${num(medias.mantenimiento.kcal100, 0)} kcal).`);
  if (r.includes('omega-3') && p.epa_pct == null && p.dha_pct == null)
    avisos.push('Declara omega-3 o aceite de pescado, pero no da la cifra de EPA y DHA. Con la etiqueta no se puede saber cuánto recibe el perro.');
  if (r.includes('condroprotectores') && p.glucosamina_mg_kg == null && p.condroitina_mg_kg == null)
    avisos.push('Declara condroprotectores, pero no da la cantidad en mg por kg de pienso.');
  return avisos;
}

function comparar(mgKg, rango) {
  if (!rango) return null;
  if (mgKg < rango.min) return 'debajo';
  if (mgKg > rango.max) return 'encima';
  return 'dentro';
}

/**
 * Cuánto recibe el perro al día, en mg por kg de su peso.
 * gramos: gramos de pienso al día. peso: kg del perro.
 */
export function dosis(p, gramos, peso) {
  if (!(gramos > 0) || !(peso > 0)) return null;
  const ref = RECLAMOS['omega-3'].dosis;
  const pct = v => (v == null ? null : gramos * v / 100 * 1000 / peso); // % del pienso → mg por kg de perro
  const mgkg = v => (v == null ? null : gramos / 1000 * v / peso); // mg por kg de pienso → mg por kg de perro
  const epa = pct(p.epa_pct), dha = pct(p.dha_pct);
  return {
    gramos, peso,
    epa: epa == null ? null : { mgKg: epa, rango: ref.epa, estado: comparar(epa, ref.epa) },
    dha: dha == null ? null : { mgKg: dha, rango: ref.dha, estado: comparar(dha, ref.dha) },
    glucosamina: mgkg(p.glucosamina_mg_kg),
    condroitina: mgkg(p.condroitina_mg_kg),
  };
}

const ESTADO = {
  debajo: 'por debajo de lo usado en los estudios',
  dentro: 'dentro de lo usado en los estudios',
  encima: 'por encima de lo usado en los estudios',
};

/** HTML del bloque «¿Llega a la dosis?» (mismo resultado en la web y en el navegador). */
export function htmlDosis(p, d, B = '') {
  if (!d) return '<p class="pequeno">Indica el peso del perro para calcularlo.</p>';
  const r = reclamosDe(p);
  const filas = [];
  const fila = (nombre, x, unidad) => filas.push(`<tr><td>${nombre}</td><td class="n"><strong>${num(x.mgKg, 0)}</strong> ${unidad}</td><td class="n">${x.rango.min}–${x.rango.max}</td><td><span class="semaforo ${x.estado === 'debajo' ? 'ambar' : 'verde'}">${ESTADO[x.estado]}</span></td></tr>`);
  if (d.epa) fila('EPA', d.epa, 'mg/kg');
  if (d.dha) fila('DHA', d.dha, 'mg/kg');
  const omegaSinCifra = r.includes('omega-3') && !d.epa && !d.dha;
  let html = `<p class="pequeno">Perro de ${num(d.peso, 0)} kg que come ${num(d.gramos, 0)} g al día de este pienso.</p>`;
  if (filas.length) {
    html += `<div class="tabla-envoltura"><table><thead><tr><th>Omega-3</th><th class="n">Recibe al día</th><th class="n">Estudios de artrosis</th><th></th></tr></thead><tbody>${filas.join('')}</tbody></table></div>`;
    html += `<p class="pequeno">Dosis de los estudios en mg por kg de peso del perro y día (<a href="${B}/evidencia/omega-3">fuentes</a>).</p>`;
  } else if (omegaSinCifra) {
    html += `<p><strong>Omega-3: no se puede calcular.</strong> La marca no declara la cantidad de EPA y DHA.</p>`;
  } else {
    html += `<p>Omega-3: la etiqueta no declara EPA ni DHA.</p>`;
  }
  if (d.glucosamina != null || d.condroitina != null) {
    const partes = [];
    if (d.glucosamina != null) partes.push(`glucosamina <strong>${num(d.glucosamina, 0)} mg/kg</strong>`);
    if (d.condroitina != null) partes.push(`condroitina <strong>${num(d.condroitina, 0)} mg/kg</strong>`);
    html += `<p>Condroprotectores al día, por kg de peso del perro: ${partes.join(' · ')}. ${RECLAMOS.condroprotectores.dosisNota} (<a href="${B}/evidencia/condroprotectores">ver la evidencia</a>)</p>`;
  } else if (r.includes('condroprotectores')) {
    html += `<p><strong>Condroprotectores: no se puede calcular.</strong> La marca no declara la cantidad en mg por kg.</p>`;
  }
  return html;
}

/** Píldora de semáforo para un reclamo. */
export function pildora(slug, B = '') {
  const x = RECLAMOS[slug];
  return `<a class="semaforo ${x.color}" href="${B}/evidencia/${x.slug}" title="${x.semaforo}">${x.corto}</a>`;
}
