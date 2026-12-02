// Pares de piensos con página propia "A vs B": misma finalidad y perfil parecido.
import { similares } from './calculos.js';

export function pares(todos) {
  const vistos = new Map();
  for (const p of todos) {
    for (const o of similares(p, todos)) {
      const [a, b] = [p, o].sort((x, y) => x.id.localeCompare(y.id));
      vistos.set(`${a.id}-vs-${b.id}`, [a, b]);
    }
  }
  return [...vistos.entries()].map(([slug, [a, b]]) => ({ slug, a, b }));
}
