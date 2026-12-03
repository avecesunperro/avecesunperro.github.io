// Pares de piensos con página propia "A vs B": misma finalidad, perfil parecido y precio en los dos.
// Para no crear miles de páginas casi iguales, cada pienso entra con sus 3 parecidos más cercanos.
import { similares, distancia } from './calculos.js';

export const POR_PIENSO = 3;
let cache = null, cacheLista = null;

export function pares(todos) {
  if (cache && cacheLista === todos.length) return cache;
  const conPrecio = todos.filter(p => p.eur1000 != null);
  const vistos = new Map();
  for (const p of conPrecio) {
    const cercanos = similares(p, conPrecio).sort((x, y) => distancia(p, x) - distancia(p, y)).slice(0, POR_PIENSO);
    for (const o of cercanos) {
      const [a, b] = [p, o].sort((x, y) => x.slug.localeCompare(y.slug));
      vistos.set(`${a.slug}-vs-${b.slug}`, [a, b]);
    }
  }
  cache = [...vistos.entries()].map(([slug, [a, b]]) => ({ slug, a, b }));
  cacheLista = todos.length;
  return cache;
}
