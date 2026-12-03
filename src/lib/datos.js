// Carga los datos de /data y devuelve los piensos ya calculados.
import csv from '../../data/piensos.csv?raw';
import csvPrecios from '../../data/precios.csv?raw';
import ofertas from '../../data/ofertas.json';
import { leerCSV, calcular, ordenarPorEur1000, anadirIndice, asignarSlugs } from './calculos.js';

export const filas = leerCSV(csv);
export const precios = leerCSV(csvPrecios);
export { ofertas };

/** Prepara una lista de piensos calculados (también se usa en el navegador). */
export function preparar(filasDatos, { sacos = 1, ofertas: of = ofertas, precios: pr = precios } = {}) {
  return asignarSlugs(anadirIndice(filasDatos.map(f => calcular(f, { sacos, ofertas: of, precios: pr })))).sort(ordenarPorEur1000);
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
