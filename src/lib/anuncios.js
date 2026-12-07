// Publicidad: solo material, juguetes o adiestramiento (lo que esta web no analiza).
// Nunca alimentación ni suplementos, nunca una marca que tengamos analizada y nunca junto a los piensos.
import MARCAS from '../../data/marcas.json';

export const CATEGORIAS_PERMITIDAS = ['material', 'juguetes', 'adiestramiento'];
export const UBICACIONES_PERMITIDAS = ['aprende', 'calculadora', 'comportamiento'];
const COMIDA = /pienso|comida|alimenta|barf|snack|premio|golosina|suplement|vitamina|omega|condroprot|nutri|dieta|food|feed/i;
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const ANALIZADAS = new Set(MARCAS.marcas.map(m => norm(m.nombre)));

/** ¿Se puede publicar este anuncio? Devuelve { ok, motivo }. */
export function anuncioPermitido(a) {
  if (!CATEGORIAS_PERMITIDAS.includes(a?.categoria)) return { ok: false, motivo: `categoría «${a?.categoria}» no permitida (solo ${CATEGORIAS_PERMITIDAS.join(', ')})` };
  if (!UBICACIONES_PERMITIDAS.includes(a.ubicacion)) return { ok: false, motivo: `ubicación «${a.ubicacion}» no permitida` };
  if (ANALIZADAS.has(norm(a.marca))) return { ok: false, motivo: `${a.marca} es una marca que analizamos` };
  if (COMIDA.test(`${a.marca} ${a.texto} ${a.url}`)) return { ok: false, motivo: 'habla de comida o suplementos' };
  return { ok: true, motivo: '' };
}
