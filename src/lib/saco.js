// Ilustración de saco hecha por nosotros: colores de la marca, nombre, producto y kilos.
// No copia el diseño del envase (eso es de la marca); solo ayuda a reconocerlo de un vistazo.

// Color principal aproximado de cada marca (editable). Las que no están reciben uno fijo según su nombre.
export const COLORES_MARCA = {
  'Royal Canin': ['#c8102e', '#ffffff'], 'Pro Plan': ['#1f1f22', '#e9e4da'], 'Purina ONE': ['#ffffff', '#c8102e'],
  'Dog Chow': ['#d52b1e', '#ffd34e'], 'Friskies': ['#e31b23', '#ffffff'], "Hill's": ['#ffffff', '#0b5aa6'],
  'Eukanuba': ['#13294b', '#ffffff'], 'Advance': ['#ffffff', '#0a4f9c'], 'Ultima': ['#ffffff', '#1d6b3a'],
  'Acana': ['#26323a', '#f2efe8'], 'Orijen': ['#2a2420', '#f2efe8'], 'Brekkies': ['#ffcc00', '#c8102e'],
  'Happy Dog': ['#0f3f73', '#ffffff'], 'Josera': ['#0f6e3d', '#ffffff'], 'Farmina': ['#1d1d1b', '#d7b56d'],
  "Lily's Kitchen": ['#f4efe6', '#7a1f2b'], 'Edgard & Cooper': ['#f6e7c8', '#1d1d1b'], 'Taste of the Wild': ['#2b2b2b', '#e0b15a'],
};
const PALETA = ['#2b5f45', '#8a3b2e', '#1f4e79', '#6b4f2a', '#4a3b6b', '#2f6f6f', '#7a5a1e', '#5b2333', '#33475b', '#5a6b2f'];
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const PERFIL = { explosivo: '#3b6fb6', resistencia: '#d08a2e', mixto: '#8a958d' };

function claro(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}
function lineas(texto, max, n) {
  const out = []; let l = '';
  for (const w of String(texto).split(/\s+/)) {
    if ((l + ' ' + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + ' ' + w).trim();
  }
  if (l) out.push(l);
  if (out.length > n) { out.length = n; out[n - 1] = out[n - 1].replace(/.{0,2}$/, '…'); }
  return out;
}
const x = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function sacoSVG(p) {
  const [fondo, acento] = COLORES_MARCA[p.marca] || [PALETA[hash(p.marca) % PALETA.length], '#ffffff'];
  const tinta = claro(fondo) ? '#1d2327' : '#ffffff';
  const marca = lineas(p.marca, 11, 2);
  const prod = lineas(p.productoCorto || p.producto || '', 15, 3);
  const kg = p.formato_kg ? `${String(p.formato_kg).replace('.', ',')} kg` : '';
  const colorMarca = claro(fondo) ? (acento === '#ffffff' ? '#1d2327' : acento) : (claro(acento) ? acento : '#ffffff');
  const yM = 58 - (marca.length - 1) * 8;
  return `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M14 22 Q12 90 10 146 Q10 154 18 154 L102 154 Q110 154 110 146 Q108 90 106 22 Z" fill="${fondo}" stroke="rgba(0,0,0,.18)"/>
  <path d="M14 10 L106 10 L106 22 L14 22 Z" fill="${fondo}" stroke="rgba(0,0,0,.18)"/>
  <path d="M14 10 ${Array.from({ length: 23 }, (_, i) => `L${14 + i * 4 + 2} ${i % 2 ? 10 : 6}`).join(' ')} L106 10" fill="${fondo}" stroke="rgba(0,0,0,.18)"/>
  <rect x="14" y="22" width="92" height="3" fill="rgba(0,0,0,.12)"/>
  <path d="M22 30 L28 150" stroke="rgba(255,255,255,.18)" stroke-width="5" stroke-linecap="round"/>
  ${marca.map((l, i) => `<text x="60" y="${yM + i * 15}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${l.length > 9 ? 11.5 : 14}" fill="${colorMarca}">${x(l.toUpperCase())}</text>`).join('')}
  <rect x="22" y="76" width="76" height="44" rx="5" fill="${claro(fondo) ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.92)'}"/>
  ${prod.map((l, i) => `<text x="60" y="${91 + i * 11 - (prod.length - 1) * 4}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8.5" font-weight="600" fill="#1d2327">${x(l)}</text>`).join('')}
  <rect x="10" y="132" width="100" height="7" fill="${PERFIL[p.perfil] || '#8a958d'}"/>
  ${kg ? `<text x="60" y="151" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="10" fill="${tinta}">${x(kg)}</text>` : ''}
</svg>`;
}
