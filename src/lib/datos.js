// Carga los datos de /data y devuelve los piensos ya calculados.
import csv from '../../data/piensos.csv?raw';
import csvPrecios from '../../data/precios.csv?raw';
import ofertas from '../../data/ofertas.json';
import csvImagenes from '../../data/imagenes.csv?raw';
import enRevision from '../../data/precios-en-revision.json';
import retirados from '../../data/retirados.json';
import { leerCSV, calcular, ordenarPorEur1000, anadirIndice, asignarSlugs } from './calculos.js';

// Los piensos que la tienda ya no vende (su ficha da 404/410 en la revisión semanal) no se publican.
// La lista la mantiene scripts/actualizar-precios.mjs: si el producto vuelve, sale solo de la lista.
export const todasLasFilas = leerCSV(csv);
export const filas = todasLasFilas.filter(f => !retirados[f.id]);
export { retirados };
export const precios = leerCSV(csvPrecios);
export { ofertas };

// Fotos: solo se muestran las que tienen permiso anotado (la foto de un envase es de su marca o de quien la hizo).
export const imagenes = Object.fromEntries(leerCSV(csvImagenes)
  .filter(f => f.id && f.archivo && f.permiso)
  .map(f => [f.id, { src: /^https?:/.test(f.archivo) ? f.archivo : `/img/piensos/${f.archivo}`, fuente: f.fuente, url: f.url_fuente || '' }]));

/** Prepara una lista de piensos calculados (también se usa en el navegador). */
export function preparar(filasDatos, { sacos = 1, ofertas: of = ofertas, precios: pr = precios } = {}) {
  return asignarSlugs(anadirIndice(filasDatos.map(f => enRevision[f.id] ? { ...f, precio_eur: '', precioEnRevision: enRevision[f.id] } : f).map(f => ({ ...calcular(f, { sacos, ofertas: of, precios: pr }), imagen: imagenes[f.id] || null })))).sort(ordenarPorEur1000);
}

const cache = new Map();
/** Lista calculada (en caché: se construyen cientos de páginas con los mismos datos). Devuelve una copia del array. */
export function piensos({ sacos = 1 } = {}) {
  if (!cache.has(sacos)) cache.set(sacos, preparar(filas, { sacos }));
  return cache.get(sacos).slice();
}

export function pienso(id) {
  return piensos().find(p => p.id === id);
}

export function porSlug(slug) {
  return piensos().find(p => p.slug === slug);
}

import criteriosCalidad from '../../data/calidad-minima.json';
export { criteriosCalidad };

/** Media de proteína y kcal por tipo de pienso (para los avisos de «lo que dice la bolsa»). */
export function medias() {
  const m = {};
  for (const p of piensos()) {
    const x = (m[p.tipo] ||= { n: 0, proteina: 0, kcal100: 0 });
    x.n++; x.proteina += p.proteina; x.kcal100 += p.kcal100;
  }
  for (const x of Object.values(m)) { x.proteina /= x.n; x.kcal100 /= x.n; }
  return m;
}
