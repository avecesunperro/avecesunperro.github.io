// Datos que debe completar el autor antes de publicar. Lo marcado como PENDIENTE se ve en la web.
export const SITIO = {
  marca: 'A veces un perro', // la marca paraguas (libros, futura web de la marca)
  web: 'A veces un perro piensa en su pienso', // el nombre de esta web
  webCorta: 'Piensa en su pienso',
  webMarca: 'https://avecesunperro.es', // web de la marca (repositorio a-veces-un-perro); dominio por comprar // para el final de los títulos de página
  lema: 'A veces un perro piensa en su pienso',
  descripcion: 'Comparador de piensos para perros activos y de trabajo: cuánto cuesta de verdad cada pienso por la energía que da.',
  email: 'avecesunperro@gmail.com',
  autor: 'A veces un perro', // seudónimo con el que se firma la web (sin nombre ni foto del autor)
};

// Modo sin ingresos: sin enlaces de afiliado, sin publicidad y sin formularios.
// Mientras esté en false, la web no tiene actividad económica y no publica datos del titular.
// Para monetizar: ponerlo en true, rellenar el aviso legal (titular, NIF, domicilio) y activar el afiliado de cada tienda en data/tiendas.json.
export const CON_INGRESOS = false;

// Ninguna marca de comida ni de suplementos paga. Ver /independencia.
// Anuncios contratados: SOLO material, juguetes o adiestramiento (src/lib/anuncios.js bloquea lo demás).
// Vacío = no sale ningún hueco. Ejemplo:
// { marca: 'Marca de mordedores', categoria: 'adiestramiento', texto: 'Mordedores de yute…', url: 'https://…', ubicacion: 'aprende', hasta: '2027-03-31' }
export const ANUNCIOS = [];

// Libros del autor (los enlaces los aporta el autor).
export const LIBROS = [
  {
    id: 'cachorro',
    titulo: 'PENDIENTE: título del libro del cachorro',
    gancho: 'Para que los primeros meses salgan bien: rutinas, aprendizaje y comprensión del cachorro.',
    descripcion: 'PENDIENTE: dos o tres frases sobre el libro del cachorro, escritas por el autor.',
    portada: '', // ruta a la portada en public/img/libros/, p. ej. '/img/libros/cachorro.jpg'
    url: '', // enlace de Amazon u otra tienda
  },
  {
    id: 'malinois',
    titulo: 'PENDIENTE: título del libro del Malinois',
    gancho: 'Entender a un pastor belga malinois: energía, trabajo y convivencia.',
    descripcion: 'PENDIENTE: dos o tres frases sobre el libro del Malinois, escritas por el autor.',
    portada: '',
    url: '',
  },
];

// Crédito de la sección "Aprende". Pendiente del permiso escrito del autor del curso.
export const CREDITO_CURSO = ''; // crédito del curso de la sección «Aprende» (vacío: no se muestra)

// Perfil de trabajo que la web asocia a cada deporte (criterio editable por el autor).
export const DEPORTES = {
  agility: { nombre: 'agility', perfiles: ['explosivo', 'mixto'], esfuerzo: 'recorridos cortos y muy intensos, de menos de un minuto, repetidos varias veces en una jornada' },
  caza: { nombre: 'caza', perfiles: ['resistencia', 'mixto'], esfuerzo: 'jornadas largas de rastreo y carrera a ritmo variable, a menudo de varias horas' },
  canicross: { nombre: 'canicross', perfiles: ['explosivo', 'mixto'], esfuerzo: 'carreras cortas, de 3 a 6 km, a ritmo muy alto' },
};

// Páginas "alternativas a" las grandes marcas: id del pienso de referencia en data/piensos.csv.
export const ALTERNATIVAS = {
  'alternativas-royal-canin-sporting': 'royal-canin-trail-4300',
  'alternativas-eukanuba-working': 'eukanuba-working-endurance',
  'alternativas-acana-sport': 'acana-sport-agility',
};

export const PERFILES = {
  resistencia: { nombre: 'Resistencia', regla: 'grasa ≥ 42 % de la energía', texto: 'Esfuerzos largos (caza de jornada completa, rastreo largo, mushing). El combustible principal es la grasa.' },
  explosivo: { nombre: 'Explosivo', regla: 'hidratos ≥ 30 % de la energía', texto: 'Esfuerzos cortos e intensos (agility, canicross, sprint). Los hidratos ayudan a reponer el glucógeno.' },
  mixto: { nombre: 'Mixto', regla: 'el resto', texto: 'Trabajo con arranques explosivos y aguante (mordida: IGP, ring, mondioring; detección).' },
};

import TIENDAS from '../data/tiendas.json';

/** Tienda a la que lleva un enlace (por dominio). */
export function tiendaDe(url) {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    return TIENDAS.tiendas.find(t => t.dominios.some(d => h === d || h.endsWith(`.${d}`))) || null;
  } catch { return null; }
}
/** ¿Este enlace es de afiliado? Solo tiendas multimarca con el afiliado activado, y solo con ingresos activados. */
export function esAfiliado(url) {
  const t = tiendaDe(url);
  return !!(CON_INGRESOS && t && t.multimarca && t.afiliado?.activo && t.afiliado.parametro && t.afiliado.valor);
}
/** Enlace de compra: añade el identificador de afiliado solo si la tienda lo permite (nunca a una marca). */
export function enlaceAfiliado(url) {
  if (!url) return '';
  if (!esAfiliado(url)) return url;
  const t = tiendaDe(url);
  const u = new URL(url);
  u.searchParams.set(t.afiliado.parametro, t.afiliado.valor);
  return u.toString();
}
