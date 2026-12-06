import { describe, it, expect } from 'vitest';
import { EJES, puntos, mediana, svgHexagono } from '../src/lib/hexagono.js';

const base = { nombre: 'Prueba', tipo: 'deportivo', proteina: 27, grasa: 18, humedadUsada: 10, kcal100: 400, indice: 8, calidad: { nota: 70, pctAnimal: 40 } };

describe('hexágono', () => {
  it('tiene seis ejes con valores entre 0 y 100', () => {
    const pts = puntos(base);
    expect(pts).toHaveLength(6);
    expect(EJES).toHaveLength(6);
    for (const x of pts) expect(x.punto).toBeGreaterThanOrEqual(0), expect(x.punto).toBeLessThanOrEqual(100);
    expect(pts[0].punto).toBe(70);
    expect(pts[5].punto).toBe(80);
  });
  it('sin lista de ingredientes, calidad y carne quedan sin dato', () => {
    const pts = puntos({ ...base, calidad: null, indice: null });
    expect(pts[0].punto).toBeNull();
    expect(pts[1].etiqueta).toBe('sin dato');
    expect(pts[5].punto).toBeNull();
  });
  it('la mediana usa solo los piensos del mismo tipo', () => {
    const m = mediana(base, [base, { ...base, tipo: 'cachorro', calidad: { nota: 0, pctAnimal: 0 } }]);
    expect(m[0]).toBe(70);
  });
  it('el SVG describe los seis valores para lectores de pantalla', () => {
    const svg = svgHexagono(puntos(base), { titulo: 'X' });
    expect(svg).toContain('role="img"');
    expect(svg).toContain('Calidad: 70 / 100');
    expect((svg.match(/class="hex-punto/g) || []).length).toBe(6);
  });
});
