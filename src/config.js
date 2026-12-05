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
  amazonTag: '', // identificador de afiliado de Amazon, p. ej. "averecesunperro-21"
};

// Relaciones comerciales del autor con marcas. Vacío = ninguna declarada (confirmar antes de publicar).
// Modo sin ingresos: sin enlaces de afiliado, sin publicidad y sin formularios.
// Mientras esté en false, la web no tiene actividad económica y no publica datos del titular.
// Para monetizar: ponerlo en true, rellenar el aviso legal (titular, NIF, domicilio) y el amazonTag.
export const CON_INGRESOS = false;

export const RELACIONES_COMERCIALES = [];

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
export const CREDITO_CURSO = 'PENDIENTE: crédito del curso en que se basa esta sección (a falta de permiso escrito).';

// Perfil de trabajo que la web asocia a cada deporte (criterio editable por el autor).
export const DEPORTES = {
  agility: { nombre: 'agility', perfiles: ['explosivo', 'mixto'], esfuerzo: 'recorridos cortos y muy intensos, de menos de un minuto, repetidos varias veces en una jornada' },
  caza: { nombre: 'caza', perfiles: ['resistencia', 'mixto'], esfuerzo: 'jornadas largas de rastreo y carrera a ritmo variable, a menudo de varias horas' },
  canicross: { nombre: 'canicross', perfiles: ['mixto', 'resistencia'], esfuerzo: 'carreras de varios kilómetros a ritmo alto, con entrenos de fondo entre semana' },
};

// Páginas "alternativas a" las grandes marcas: id del pienso de referencia en data/piensos.csv.
export const ALTERNATIVAS = {
  'alternativas-royal-canin-sporting': 'royal-canin-trail-4300',
  'alternativas-eukanuba-working': 'eukanuba-working-endurance',
  'alternativas-acana-sport': 'acana-sport-agility',
};

export const PERFILES = {
  resistencia: { nombre: 'Resistencia', regla: 'grasa ≥ 42 % de la energía', texto: 'Esfuerzos largos (caza de jornada completa, rastreo largo, mushing). El combustible principal es la grasa.' },
  explosivo: { nombre: 'Explosivo', regla: 'hidratos ≥ 30 % de la energía', texto: 'Esfuerzos cortos e intensos (agility, mordida, sprint). Los hidratos ayudan a reponer el glucógeno.' },
  mixto: { nombre: 'Mixto', regla: 'el resto', texto: 'Trabajo intermitente o variado (detección, IGP, canicross).' },
};

/** Enlace de compra con el identificador de afiliado si es de Amazon. */
export function enlaceAfiliado(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    if (CON_INGRESOS && SITIO.amazonTag && /(^|\.)amazon\./.test(u.hostname)) u.searchParams.set('tag', SITIO.amazonTag);
    return u.toString();
  } catch { return url; }
}

// Anuncios contratados. Vacío = no se muestra ningún hueco de publicidad.
// ubicacion: 'portada' | 'aprende' | 'calculadora'. Nunca dentro del comparador ni de las fichas.
// Ejemplo: { marca: 'Marca BARF', texto: 'Menús BARF completos con envío refrigerado.', url: 'https://…', ubicacion: 'aprende', hasta: '2027-03-31' }
export const ANUNCIOS = [];
