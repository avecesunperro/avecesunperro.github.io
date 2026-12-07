import { describe, test, expect } from 'vitest';
import { readFileSync } from 'fs';
import { filas } from '../src/lib/datos.js';
import { calcular, notaCalidad, soloEtiqueta, CAMPOS_ETIQUETA, METODO } from '../src/lib/calculos.js';
import MARCAS from '../data/marcas.json';
import TIENDAS from '../data/tiendas.json';
import METODOS from '../data/metodo.json';

const COMERCIAL = /afiliad|comision|patrocin|destacad|partner|sponsor|anuncio|precio|tienda|regalad/i;

describe('la nota no depende de nada comercial', () => {
  test('la nota solo puede leer campos de la etiqueta', () => {
    for (const k of CAMPOS_ETIQUETA) expect(k).not.toMatch(COMERCIAL);
    const e = soloEtiqueta({ proteina: 30, precio_eur: 10, tienda: 'X', afiliado: true, regalado: 'si' });
    expect(Object.keys(e).sort()).toEqual([...CAMPOS_ETIQUETA].sort());
    expect(Object.isFrozen(e)).toBe(true);
  });

  test('cambiar precio, tienda, afiliado o regalado no mueve la nota de ningún pienso', () => {
    for (const f of filas.slice(0, 400)) {
      const a = calcular(f).calidad;
      const b = calcular({ ...f, precio_eur: '1', tienda: 'Otra', url_ficha: 'https://www.amazon.es/x', regalado: 'si', afiliado: 'si', comision: '50' }).calidad;
      expect(b?.nota).toBe(a?.nota);
      expect(b?.detalle).toEqual(a?.detalle);
    }
  });

  test('el código de la nota no menciona nada comercial', () => {
    const src = readFileSync(new URL('../src/lib/calculos.js', import.meta.url), 'utf8');
    const cuerpo = src.slice(src.indexOf('export function notaCalidad'), src.indexOf('// Alérgenos más frecuentes'));
    expect(cuerpo).not.toMatch(/afiliad|comision|patrocin|precio|tienda|regalad|eur/i);
  });
});

describe('modelo de datos', () => {
  test('las marcas no tienen ningún campo comercial', () => {
    for (const m of MARCAS.marcas) for (const k of Object.keys(m)) expect(k).not.toMatch(COMERCIAL);
  });
  test('solo las tiendas multimarca pueden tener afiliado', () => {
    for (const t of TIENDAS.tiendas) if (!t.multimarca) expect(t.afiliado).toBeNull();
  });
  test('cada pienso declara si fue regalado', () => {
    for (const f of filas) expect(['si', 'no']).toContain(f.regalado);
  });
  test('cada versión del método tiene fecha y motivo, y cada nota dice su versión', () => {
    for (const v of METODOS.versiones) { expect(v.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/); expect(v.motivo.length).toBeGreaterThan(20); }
    const f = filas.find(x => calcular(x).calidad);
    expect(calcular(f).calidad.metodo).toBe(METODOS.actual);
    expect(notaCalidad(calcular(f), METODO).metodo).toBe(METODO.version);
  });
});

import { anuncioPermitido } from '../src/lib/anuncios.js';
import { ANUNCIOS } from '../src/config.js';
describe('publicidad: solo material, juguetes o adiestramiento', () => {
  const ok = { marca: 'Mordedores Ejemplo', categoria: 'adiestramiento', texto: 'Mordedores de yute cosidos a mano.', url: 'https://ejemplo.es', ubicacion: 'aprende' };
  test('un anuncio de material en «Aprende» se acepta', () => expect(anuncioPermitido(ok).ok).toBe(true));
  test('nunca alimentación ni suplementos', () => {
    expect(anuncioPermitido({ ...ok, categoria: 'alimentacion' }).ok).toBe(false);
    expect(anuncioPermitido({ ...ok, categoria: 'suplementos' }).ok).toBe(false);
    expect(anuncioPermitido({ ...ok, texto: 'El mejor pienso natural' }).ok).toBe(false);
    expect(anuncioPermitido({ ...ok, texto: 'Condroprotector para articulaciones' }).ok).toBe(false);
  });
  test('nunca una marca que analizamos', () => expect(anuncioPermitido({ ...ok, marca: 'Acana' }).ok).toBe(false));
  test('nunca en el buscador, el comparador ni las fichas', () => {
    for (const u of ['buscador', 'comparador', 'pienso', 'portada']) expect(anuncioPermitido({ ...ok, ubicacion: u }).ok).toBe(false);
  });
  test('los anuncios configurados cumplen las reglas', () => { for (const a of ANUNCIOS) expect(anuncioPermitido(a)).toEqual({ ok: true, motivo: '' }); });
});
