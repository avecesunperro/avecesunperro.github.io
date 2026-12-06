// Datos de la herramienta de la portada («¿Qué come tu perro?»). Se descargan al empezar a usarla.
// Por pienso: lo necesario para decir si cubre a su perro, cuánto cuesta de verdad y qué calidad se puede comprobar.
import { piensos, criteriosCalidad } from '../lib/datos.js';
import { calidadMinima, similares } from '../lib/calculos.js';
import { reclamosDe } from '../lib/evidencia.js';

export function GET() {
  const todos = piensos();
  const rango = {};
  for (const p of todos) if (p.eur1000 != null) (rango[p.tipo] ||= []).push(p.id);
  const r1 = x => Math.round(x * 10) / 10;
  const r3 = x => x == null ? null : Math.round(x * 1000) / 1000;
  const lista = todos.map(p => {
    const c = calidadMinima(p, criteriosCalidad);
    const alt = p.eur1000 == null ? [] : similares(p, todos).filter(o => o.eur1000 != null && o.eur1000 < p.eur1000 * 0.95 && calidadMinima(o, criteriosCalidad).pasa).slice(0, 2)
      .map(o => ({ n: o.nombre, s: o.slug, e: r3(o.eur1000) }));
    return {
      i: p.id, n: p.nombre, s: p.slug, q: p.calidad?.nota ?? null, t: p.tipo, kg: p.formato_kg, pt: p.precio?.total ?? null, ti: p.precio?.tienda ?? null,
      ekg: r3(p.eurKg), e: r3(p.eur1000), k: r1(p.kcal100),
      pr: r1(p.pct.proteina), gr: r1(p.pct.grasa), ch: r1(p.pct.cho), pf: p.perfil,
      pms: r1(c.protMS), gms: r1(c.grasaMS),
      cal: { pasa: c.pasa, inc: c.incompleto, m: c.motivos },
      ing: (p.primeros_ingredientes || '').slice(0, 160),
      rec: reclamosDe(p),
      pos: rango[p.tipo] ? rango[p.tipo].indexOf(p.id) + 1 : 0, de: rango[p.tipo]?.length ?? 0,
      alt,
    };
  }).sort((a, b) => a.n.localeCompare(b.n, 'es'));
  return new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } });
}
