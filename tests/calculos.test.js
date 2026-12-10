import { describe, it, expect } from 'vitest';
import { piensos, pienso, filas, todasLasFilas, retirados, ofertas } from '../src/lib/datos.js';
import { entra, ACTIVIDADES, calcular, kgParaIgualar, similares, racion, mezcla, perfilTrabajo, gramosDia, notaCalidad, sinAlergeno, ingredientes } from '../src/lib/calculos.js';

const r = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

describe('valores de control del brief', () => {
  it('In Motion Power: 400 kcal/100 g y 0,87 € por 1000 kcal (51,95 € el saco de 15 kg, precio de su web el 6-12-2026)', () => {
    const p = pienso('inmotion-power');
    expect(Math.round(p.kcal100)).toBe(400);
    expect(r(p.eur1000)).toBe(0.87);
  });
  it('KANAIN Elite Sport: 370 kcal/100 g y 0,52 € por 1000 kcal', () => {
    const p = pienso('kanain-elite-sport');
    expect(Math.round(p.kcal100)).toBe(370);
    expect(r(p.eur1000)).toBe(0.52);
  });
  it('Royal Canin Trail 4300: 384 kcal y 1,67 € con humedad asumida del 10 %', () => {
    const p = pienso('royal-canin-trail-4300');
    expect(p.humedadAsumida).toBe(true);
    expect(p.humedadUsada).toBe(10);
    expect(Math.round(p.kcal100)).toBe(384);
    expect(r(p.eur1000)).toBe(1.67);
  });
});

describe('datos', () => {
  it('lee los 1337 piensos con su id único y no publica los retirados', () => {
    expect(todasLasFilas).toHaveLength(1337);
    expect(new Set(todasLasFilas.map(f => f.id)).size).toBe(1337);
    expect(filas).toHaveLength(1337 - Object.keys(retirados).length);
    expect(filas.some(f => retirados[f.id])).toBe(false);
  });
  it('cada pienso tiene una URL legible y única', () => {
    const lista = piensos();
    expect(new Set(lista.map(p => p.slug)).size).toBe(lista.length);
    for (const p of lista) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(pienso('royal-canin-trail-4300').slug).toBe('royal-canin-sporting-life-trail-4300');
  });
  it('quita entidades HTML y la marca repetida del nombre', () => {
    const l = piensos().find(p => p.id === 'kw-unc20048');
    expect(l.nombre).toBe('L-Único Senior Light');
    const n = piensos().find(p => p.id === 'kw-dienat649');
    expect(n.nombre).toBe('Natura Diet Prebiotic Complex Pienso Natural Cordero para perros');
  });
  it('los piensos sin formato de saco no rompen los cálculos', () => {
    const p = pienso('lobo-azul-mini');
    expect(p.formato_kg).toBeNull();
    expect(p.kcalSaco).toBeNull();
    expect(p.eur1000).toBeNull();
    expect(kgParaIgualar(p, pienso('inmotion-power'))).toBeNull();
  });
  it('los porcentajes de energía suman 100 y los nutrientes no pasan de 100', () => {
    for (const p of piensos()) {
      expect(p.pct.proteina + p.pct.grasa + p.pct.cho).toBeCloseTo(100, 6);
      expect(p.cho).toBeGreaterThan(0);
    }
  });
  it('precio vacío = no encontrado, y va al final del orden', () => {
    const lista = piensos();
    expect(piensos().filter(p => p.eur1000 == null).length).toBe(61 + 2); // 61 sin precio (67 menos 6 retirados; 21 fichas de fabricante sin precio, 4 de ellas Tamcan Professional Breeders) + 2 en revisión (data/precios-en-revision.json)
    expect(lista.at(-1).eur1000).toBeNull();
    expect(lista[0].eur1000).toBeLessThanOrEqual(lista[1].eur1000);
  });
  it('avisa cuando la EM declarada se aparta más de un 10 %', () => {
    expect(pienso('acana-sport-agility').avisoEM).toBe(true);   // 4250 frente a ~3708
    expect(pienso('inmotion-power').avisoEM).toBe(false);       // 4300 frente a ~4003
  });
});

describe('ofertas y envíos', () => {
  const kanain = filas.find(f => f.id === 'kanain-elite-sport');
  const galacer = filas.find(f => f.id === 'galacer-alta-energia');
  it('KANAIN: 2 sacos restan 5 € y 4 sacos 10 €', () => {
    expect(calcular(kanain, { sacos: 2, ofertas }).precio.total).toBeCloseTo(34.9 * 2 - 5);
    expect(calcular(kanain, { sacos: 4, ofertas }).precio.total).toBeCloseTo(34.9 * 4 - 10);
  });
  it('Galacer suma 25 € de envío por pedido', () => {
    const p = calcular(galacer, { sacos: 1, ofertas });
    expect(p.precio.total).toBeCloseTo(17.5 + 25);
    expect(p.eurKg).toBeCloseTo(42.5 / 20);
    expect(calcular(galacer, { sacos: 3, ofertas }).eurKg).toBeCloseTo((17.5 * 3 + 25) / 60);
  });
});

describe('comparaciones', () => {
  it('perfil de trabajo', () => {
    expect(perfilTrabajo(45, 20)).toBe('resistencia');
    expect(perfilTrabajo(35, 32)).toBe('explosivo');
    expect(perfilTrabajo(38, 25)).toBe('mixto');
  });
  it('kilos para igualar la energía de un saco', () => {
    const rc = pienso('royal-canin-trail-4300');
    const power = pienso('inmotion-power');
    expect(kgParaIgualar(rc, power)).toBeCloseTo(15 * rc.kcal100 / power.kcal100);
  });
  it('similares: misma finalidad y ≤ 4 puntos', () => {
    const p = pienso('kanain-elite-sport');
    for (const o of similares(p, piensos())) {
      expect(o.tipo).toBe(p.tipo);
      expect(Math.abs(o.pct.grasa - p.pct.grasa)).toBeLessThanOrEqual(4);
      expect(Math.abs(o.pct.proteina - p.pct.proteina)).toBeLessThanOrEqual(4);
    }
  });
});

describe('calculadora', () => {
  it('RER y MER de un perro de 20 kg castrado en mantenimiento', () => {
    const x = racion({ peso: 20, castrado: true, actividad: 'mantenimiento' });
    expect(r(x.pesoMetabolico, 3)).toBe(9.457);
    expect(r(x.rer, 1)).toBe(662);
    expect(x.factor).toBe(1.4);
    expect(r(x.mer, 1)).toBe(926.8);
  });
  it('intacto en intenso usa 5; con BCS > 5 usa el peso ideal', () => {
    expect(racion({ peso: 20, castrado: false, actividad: 'intenso' }).factor).toBe(5);
    const x = racion({ peso: 25, bcs: 7, pesoIdeal: 20 });
    expect(x.pesoCalculo).toBe(20);
    expect(racion({ peso: 25, bcs: 5, pesoIdeal: 20 }).pesoCalculo).toBe(25);
  });
  it('gramos al día', () => {
    expect(gramosDia(1000, 400)).toBe(250);
  });
  it('mezcla de dos piensos', () => {
    const a = pienso('inmotion-power'), b = pienso('kanain-elite-sport');
    const m = mezcla(a, b, 50);
    expect(m.kcal100).toBeCloseTo((a.kcal100 + b.kcal100) / 2);
    expect(m.pct.proteina + m.pct.grasa + m.pct.cho).toBeCloseTo(100);
    expect(mezcla(a, b, 100).eur1000).toBeCloseTo(a.eur1000);
  });
});

describe('varias tiendas e índice', () => {
  it('elige la tienda más barata por kg', () => {
    const fila = filas.find(f => f.id === 'royal-canin-trail-4300');
    const extra = [{ id: 'royal-canin-trail-4300', tienda: 'Otra', url: 'https://x', afiliado: 'si', formato_kg: '15', precio_eur: '80', envio: '5', fecha: '2026-12-02' }];
    const p = calcular(fila, { ofertas, precios: extra });
    expect(p.tiendas).toHaveLength(2);
    expect(p.tiendas[0].tienda).toBe('Otra');
    expect(p.eurKg).toBeCloseTo(85 / 15);
  });
  it('índice precio-energía: 10 el más barato de cada tipo', () => {
    const lista = piensos();
    for (const tipo of ['deportivo', 'mantenimiento']) {
      const conPrecio = lista.filter(p => p.tipo === tipo && p.indice != null);
      expect(Math.max(...conPrecio.map(p => p.indice))).toBeCloseTo(10);
    }
    const p = pienso('royal-canin-trail-4300');
    const min = Math.min(...lista.filter(x => x.tipo === 'deportivo' && x.eur1000 != null).map(x => x.eur1000));
    expect(p.indice).toBeCloseTo(10 * min / p.eur1000);
  });
});

import { barf, calcularBarf } from '../src/lib/barf.js';
describe('BARF', () => {
  it('calcula con humedad declarada (Wild Balance pollo)', () => {
    const b = barf().find(x => x.id === 'wb-pollo');
    // CHO = 100-13.7-6-73.2-2.7-0.5 = 3.9 ; kcal = 47.95+51+13.65 = 112.6
    expect(b.kcal100).toBeCloseTo(112.6, 1);
    expect(b.eur1000).toBeCloseTo(18.99 / 2.5 / 1126 * 1000, 3);
  });
  it('sin cenizas: hidratos 0 y kcal mínimas', () => {
    const b = calcularBarf({ proteina: '16', grasa: '10', humedad: '70', cenizas: '', fibra: '', formato_kg: '1', precio_eur: '8' });
    expect(b.choCalculable).toBe(false);
    expect(b.kcal100).toBeCloseTo(16 * 3.5 + 10 * 8.5, 5);
  });
  it('descarta analíticas que suman más de 100 %', () => {
    const b = calcularBarf({ proteina: '32.09', grasa: '17.31', humedad: '68', cenizas: '', formato_kg: '0.5', precio_eur: '3.95' });
    expect(b.valido).toBe(false);
    expect(b.eur1000).toBe(null);
  });
  it('todas las filas del CSV son válidas', () => {
    expect(barf().every(b => b.valido)).toBe(true);
  });
});

import { reclamosDe, dosis, avisosEtiqueta, evidencia } from '../src/lib/evidencia.js';

describe('semáforo de la evidencia y «¿Llega a la dosis?»', () => {
  it('ejemplo del estudio: 20 kg, 300 g/día, 0,3 % de EPA → 45 mg/kg, por debajo de 48–100', () => {
    const d = dosis({ epa_pct: 0.3, dha_pct: null }, 300, 20);
    expect(d.epa.mgKg).toBeCloseTo(45);
    expect(d.epa.estado).toBe('debajo');
    expect(d.dha).toBeNull();
  });
  it('glucosamina en mg/kg de pienso → mg por kg de perro', () => {
    const d = dosis({ glucosamina_mg_kg: 1000, condroitina_mg_kg: null }, 400, 20);
    expect(d.glucosamina).toBeCloseTo(20);
    expect(d.condroitina).toBeNull();
  });
  it('lee EPA y DHA de la etiqueta solo cuando dan cifra', () => {
    const acana = pienso('acana-sport-agility');
    expect(acana.epa_pct).toBe(0.3);
    expect(acana.dha_pct).toBe(0.4);
    expect(acana.glucosamina_mg_kg).toBe(1400);
    const rc = pienso('royal-canin-trail-4300');
    expect(rc.epa_pct).toBeNull();
    expect(reclamosDe(rc)).toEqual(expect.arrayContaining(['omega-3', 'condroprotectores']));
    expect(avisosEtiqueta(rc).length).toBe(2);
  });
  it('«no declara» no cuenta como reclamo', () => {
    expect(reclamosDe(pienso('galacer-galgo-caza'))).not.toContain('condroprotectores');
  });
  it('detecta «sin cereales» por el nombre', () => {
    expect(reclamosDe(pienso('kanain-grain-free'))).toContain('sin-cereales');
  });
  it('ningún texto de evidencia promete prevenir o curar', () => {
    const t = JSON.stringify(evidencia.reclamos).toLowerCase();
    expect(t).not.toMatch(/\bpreviene\b|\bcura\b|\bcuran\b/);
  });
});

import { calidadMinima } from '../src/lib/calculos.js';
import criterios from '../data/calidad-minima.json';
describe('calidad mínima', () => {
  it('In Motion Power pasa (humedad y cenizas declaradas, proteína y grasa altas)', () => {
    const c = calidadMinima(pienso('inmotion-power'), criterios);
    expect(c.pasa).toBe(true);
  });
  it('sin humedad declarada sale como datos incompletos, no como suspenso', () => {
    const c = calidadMinima(pienso('royal-canin-trail-4300'), criterios);
    expect(c.pasa).toBe(false);
    expect(c.incompleto).toBe(true);
  });
  it('proteína en materia seca = proteína ÷ (100 − humedad) × 100', () => {
    const c = calidadMinima({ tipo: 'mantenimiento', proteina: 16.2, grasa: 9, humedad: 10, humedadUsada: 10, cenizas: 7 }, criterios);
    expect(c.protMS).toBeCloseTo(18);
    expect(c.pasa).toBe(true);
  });
});

describe('nota de calidad y alérgenos', () => {
  const base = { proteina: 30, grasa: 18, humedad: 10, cenizas: 6.5, fibra: 2.5, tipo: 'mantenimiento', precio_eur: 50, formato_kg: 15 };
  it('carne con nombre en cabeza puntúa alto; cereal y subproductos, bajo', () => {
    const buena = calcular({ ...base, primeros_ingredientes: 'pollo deshidratado (40%), arroz, grasa de pollo, aceite de salmón, guisantes' });
    const mala = calcular({ ...base, proteina: 21, primeros_ingredientes: 'maíz, carnes y derivados (4% pollo), trigo, aceites y grasas, azúcares' });
    expect(buena.calidad.nota).toBeGreaterThanOrEqual(70);
    expect(mala.calidad.nota).toBeLessThan(30);
  });
  it('ningún pienso llega a 100', () => {
    expect(Math.max(...piensos().filter(p => p.calidad).map(p => p.calidad.nota))).toBeLessThan(95);
  });
  it('sin lista de ingredientes no hay nota', () => {
    expect(calcular({ ...base, primeros_ingredientes: 'pienso para cachorros. Calidad precio' }).calidad).toBeNull();
  });
  it('respeta paréntesis al separar ingredientes', () => {
    expect(ingredientes('carne (pollo, pavo), arroz, grasa')).toEqual(['carne (pollo, pavo)', 'arroz', 'grasa']);
  });
  it('«sin pollo»: sí, no o no se puede saber', () => {
    expect(sinAlergeno(calcular({ ...base, primeros_ingredientes: 'cordero (30%), arroz, grasa de cordero, aceite de salmón' }), 'pollo')).toBe(true);
    expect(sinAlergeno(calcular({ ...base, primeros_ingredientes: 'proteínas de ave deshidratadas, maíz, arroz, grasa' }), 'pollo')).toBe(false);
    expect(sinAlergeno(calcular({ ...base, primeros_ingredientes: 'cordero, arroz, grasa animal, pulpa de remolacha' }), 'pollo')).toBeNull();
  });
  it('In Motion Power y Growth, arriba de su tipo', () => {
    expect(pienso('inmotion-power').calidad.nota).toBeGreaterThanOrEqual(75);
    expect(pienso('inmotion-growth').calidad.nota).toBeGreaterThanOrEqual(75);
  });
  it('proteína por energía: poca resta, en la franja sana suma todo y pasarse mucho no suma más', () => {
    const ing = 'pollo deshidratado (40%), arroz, grasa de pollo, aceite de salmón, zanahoria';
    const poca = calcular({ ...base, proteina: 20, grasa: 12, calcio: 1.3, fosforo: 1, fibra: 3, primeros_ingredientes: ing });
    const equilibrado = calcular({ ...base, proteina: 36, grasa: 18, calcio: 1.3, fosforo: 1, fibra: 3, primeros_ingredientes: ing });
    const sobrado = calcular({ ...base, proteina: 58, grasa: 18, calcio: 1.3, fosforo: 1, fibra: 3, primeros_ingredientes: ing });
    expect(equilibrado.calidad.detalle.proteina).toBe(15);
    expect(poca.calidad.detalle.proteina).toBeLessThan(10);
    expect(equilibrado.calidad.nota).toBeGreaterThan(poca.calidad.nota);
    expect(equilibrado.calidad.nota).toBeGreaterThan(sobrado.calidad.nota);
    const conEpa = calcular({ ...base, proteina: 30, grasa: 18, epa_pct: 0.3, dha_pct: 0.4, primeros_ingredientes: ing });
    const sinCifra = calcular({ ...base, proteina: 30, grasa: 18, primeros_ingredientes: ing });
    expect(conEpa.calidad.nota).toBeGreaterThan(sinCifra.calidad.nota);
  });
  it('en mejor calidad entran los de deporte; en cachorro, solo de cachorro', () => {
    const dep = pienso('inmotion-power');
    expect(entra('casa', 'calidad', dep)).toBe(true);
    expect(entra('casa', 'calidad-precio', dep)).toBe(ACTIVIDADES.casa.cumple(dep));
    expect(entra('cachorro', 'calidad', dep)).toBe(false);
  });
});

import { coincide } from '../src/lib/autocompletar.js';
describe('búsqueda tolerante a faltas', () => {
  it('encuentra con faltas típicas y sin tildes', () => {
    expect(coincide('Orijen Original', 'origen')).toBe(true);
    expect(coincide('KANAIN Premium Healthy Food Salmón Noruego', 'canain salmon')).toBe(true);
    expect(coincide('Acana Prairie Poultry', 'orijen')).toBe(false);
  });
});
