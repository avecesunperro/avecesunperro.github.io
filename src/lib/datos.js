// Carga los datos de /data y devuelve los piensos ya calculados.
import csv from '../../data/piensos.csv?raw';
import csvPrecios from '../../data/precios.csv?raw';
import ofertas from '../../data/ofertas.json';
import { leerCSV, calcular, ordenarPorEur1000, anadirIndice } from './calculos.js';

export const filas = leerCSV(csv);
export const precios = leerCSV(csvPrecios);
export { ofertas };

export function piensos({ sacos = 1 } = {}) {
  return anadirIndice(filas.map(f => calcular(f, { sacos, ofertas, precios }))).sort(ordenarPorEur1000);
}

export function pienso(id) {
  return piensos().find(p => p.id === id);
}
