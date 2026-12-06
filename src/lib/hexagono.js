// Hexágono de un pienso: seis ejes en un hexágono regular, de 0 (centro) a 100 (vértice).
// Para cambiar qué se mide, edita EJES: cada eje lee un dato del pienso ya calculado (calcular() en calculos.js)
// y lo pasa a la escala 0-100 con `escala`. La forma gris de fondo es la mediana de los piensos del mismo tipo.
import { num } from './calculos.js';

const tramo = (v, min, max) => (v == null || Number.isNaN(v) ? null : Math.max(0, Math.min(100, (v - min) / (max - min) * 100)));
const ms = p => 100 - (p.humedadUsada ?? 10);

/** Orden fijo de los ejes (en el sentido de las agujas del reloj, empezando arriba). No lo cambies entre páginas. */
export const EJES = [
  { id: 'calidad', nombre: 'Calidad', valor: p => p.calidad?.nota ?? null, escala: v => tramo(v, 0, 100), texto: v => `${v} / 100` },
  { id: 'carne', nombre: 'Carne declarada', valor: p => (p.calidad ? p.calidad.pctAnimal : null), escala: v => tramo(v, 0, 80), texto: v => `${num(v, 0)} %` },
  { id: 'proteina', nombre: 'Proteína', valor: p => p.proteina / ms(p) * 100, escala: v => tramo(v, 18, 40), texto: v => `${num(v, 1)} % MS` },
  { id: 'grasa', nombre: 'Grasa', valor: p => p.grasa / ms(p) * 100, escala: v => tramo(v, 5, 25), texto: v => `${num(v, 1)} % MS` },
  { id: 'energia', nombre: 'Energía', valor: p => p.kcal100, escala: v => tramo(v, 320, 460), texto: v => `${num(v, 0)} kcal` },
  { id: 'precio', nombre: 'Precio-energía', valor: p => (p.indice == null ? null : p.indice * 10), escala: v => tramo(v, 0, 100), texto: v => `${num(v / 10, 1)} / 10` },
];

/** Puntos 0-100 de un pienso, eje a eje. */
export function puntos(p) {
  return EJES.map(e => {
    const v = e.valor(p);
    return { ...e, bruto: v, punto: e.escala(v), etiqueta: v == null ? 'sin dato' : e.texto(v) };
  });
}

/** Mediana de cada eje entre los piensos del mismo tipo (la referencia gris). */
export function mediana(p, todos) {
  const mismos = todos.filter(o => o.tipo === p.tipo);
  return EJES.map(e => {
    const v = mismos.map(o => e.escala(e.valor(o))).filter(x => x != null).sort((a, b) => a - b);
    return v.length ? v[Math.floor(v.length / 2)] : 0;
  });
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * SVG del hexágono. `ref` = puntos de la forma de referencia (o null).
 * Las clases (hex-*) las colorea cada estilo en estilos.css.
 */
export function svgHexagono(pts, { ref = null, titulo = '', tam = 320, etiquetas = true } = {}) {
  const px = etiquetas ? 118 : 8, py = etiquetas ? 52 : 8, r = tam / 2, cx = r + px, cy = r + py, W = tam + px * 2, H = tam + py * 2;
  const ang = i => -Math.PI / 2 + i * Math.PI / 3;
  const xy = (i, v) => [cx + Math.cos(ang(i)) * r * v / 100, cy + Math.sin(ang(i)) * r * v / 100];
  const poli = vals => vals.map((v, i) => xy(i, v).map(n => n.toFixed(1)).join(',')).join(' ');
  const anillos = [25, 50, 75, 100].map(v => `<polygon class="hex-anillo${v === 100 ? ' hex-borde' : ''}" points="${poli(Array(6).fill(v))}"/>`).join('');
  const radios = pts.map((_, i) => { const [x, y] = xy(i, 100); return `<line class="hex-radio" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const forma = `<polygon class="hex-forma" points="${poli(pts.map(x => x.punto ?? 0))}"/>`;
  const media = ref ? `<polygon class="hex-media" points="${poli(ref)}"/>` : '';
  const nodos = pts.map((x, i) => { const [px, py] = xy(i, x.punto ?? 0); return `<circle class="hex-punto${x.punto == null ? ' hex-sin' : ''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4"/>`; }).join('');
  const textos = etiquetas ? pts.map((x, i) => {
    const [lx, ly] = xy(i, 112);
    const cos = Math.cos(ang(i));
    const anchor = Math.abs(cos) < .1 ? 'middle' : cos > 0 ? 'start' : 'end';
    const dy = i === 0 ? -20 : i === 3 ? 6 : -6;
    return `<text class="hex-etq" x="${lx.toFixed(1)}" y="${(ly + dy).toFixed(1)}" text-anchor="${anchor}">${esc(x.nombre)}</text>`
      + `<text class="hex-valor" x="${lx.toFixed(1)}" y="${(ly + dy + 17).toFixed(1)}" text-anchor="${anchor}">${esc(x.etiqueta)}</text>`;
  }).join('') : '';
  const desc = pts.map(x => `${x.nombre}: ${x.etiqueta}`).join('; ');
  return `<svg class="hex-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo ? `${titulo}. ` : '')}${esc(desc)}">`
    + `<g class="hex-fondo">${anillos}${radios}</g>${media}${forma}${nodos}${textos}</svg>`;
}

/** Bloque completo: hexágono + leyenda + tabla de valores (la misma información en texto). */
export function hexagonoPienso(p, todos, { titulo = 'Perfil del pienso', compacto = false } = {}) {
  const pts = puntos(p);
  const ref = mediana(p, todos);
  const filas = pts.map((x, i) => `<tr><th scope="row">${esc(x.nombre)}</th><td class="n">${esc(x.etiqueta)}</td><td class="n hex-pt">${x.punto == null ? '—' : Math.round(x.punto)}</td><td class="n hex-pt">${Math.round(ref[i])}</td></tr>`).join('');
  return `<figure class="hex${compacto ? ' hex-compacto' : ''}">`
    + `<div class="hex-dibujo">${svgHexagono(pts, { ref, titulo: `${titulo}: ${p.nombre}` })}</div>`
    + `<figcaption class="hex-pie">`
    + `<p class="hex-leyenda"><span><i class="hex-l-forma"></i>${esc(p.nombre)}</span><span><i class="hex-l-media"></i>Mediana de los piensos de tipo ${esc(p.tipo)}</span></p>`
    + (compacto ? '' : `<table class="hex-tabla"><thead><tr><th scope="col">Eje</th><th scope="col" class="n">Dato</th><th scope="col" class="n">Punto</th><th scope="col" class="n">Mediana</th></tr></thead><tbody>${filas}</tbody></table>`
      + `<p class="pequeno">Cada eje va de 0 (centro) a 100 (vértice). Proteína de 18 a 40 % y grasa de 5 a 25 % en materia seca; energía de 320 a 460 kcal/100 g; carne declarada de 0 a 80 %; precio-energía: 10 = el más barato de su tipo. Sin lista de ingredientes no hay calidad ni carne.</p>`)
    + `</figcaption></figure>`;
}
