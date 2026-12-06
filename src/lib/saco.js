// Ilustración de saco hecha por nosotros: marca en grande, modelo en pequeño y color según para qué se vende.
// No copia el diseño del envase (eso es de la marca); solo ayuda a reconocerlo de un vistazo.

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

// Color del saco según para qué se vende (no según la marca): así se distinguen de un vistazo sin copiar envases.
export const CATEGORIAS_SACO = {
  veterinario: { nombre: 'Veterinario', fondo: '#2f7f8f' },
  cachorro: { nombre: 'Cachorro', fondo: '#c0533a' },
  adulto: { nombre: 'Adulto', fondo: '#2b5f45' },
  deportivo: { nombre: 'Deportivo', fondo: '#1f3b73' },
  general: { nombre: 'General', fondo: '#6b5a45' },
};
export const VET = /\bvet\b|vet\.|veterin|renal|urinar|hepat|gastro|cardiac|pancrea|dietetic|\bdiet canine|allergenic|anallergenic|struvit|kidney|obesity|dermacomfort|sensitivity control|hypoallergenic|\bhpm\b/i;
export function categoriaSaco(p) {
  const n = `${p.nombre || ''} ${p.producto || ''}`;
  if (VET.test(n)) return 'veterinario';
  if (p.tipo === 'cachorro') return 'cachorro';
  if (p.tipo === 'deportivo') return 'deportivo';
  if (/adult|adulto/i.test(n)) return 'adulto';
  return 'general';
}

export function sacoSVG(p) {
  const cat = CATEGORIAS_SACO[categoriaSaco(p)];
  const fondo = cat.fondo;
  const marca = lineas(p.marca, 10, 2);
  const prod = lineas(p.productoCorto || p.producto || '', 18, 3);
  const kg = p.formato_kg ? `${String(p.formato_kg).replace('.', ',')} kg` : '';
  const tamM = Math.max(...marca.map(l => l.length)) > 8 ? 13 : 16;
  const yM = marca.length > 1 ? 56 : 64;
  return `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M14 22 Q12 90 10 146 Q10 154 18 154 L102 154 Q110 154 110 146 Q108 90 106 22 Z" fill="${fondo}" stroke="rgba(0,0,0,.25)"/>
  <path d="M14 10 L106 10 L106 22 L14 22 Z" fill="${fondo}" stroke="rgba(0,0,0,.25)"/>
  <path d="M14 10 ${Array.from({ length: 23 }, (_, i) => `L${14 + i * 4 + 2} ${i % 2 ? 10 : 6}`).join(' ')} L106 10" fill="${fondo}" stroke="rgba(0,0,0,.25)"/>
  <rect x="14" y="22" width="92" height="3" fill="rgba(0,0,0,.15)"/>
  <rect x="14" y="27" width="92" height="12" fill="rgba(255,255,255,.95)"/>
  <text x="60" y="36" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="8" letter-spacing=".8" fill="${fondo}">${x(cat.nombre.toUpperCase())}</text>
  ${marca.map((l, i) => `<text x="60" y="${yM + i * 15}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="${tamM}" fill="#ffffff">${x(l.toUpperCase())}</text>`).join('')}
  <rect x="22" y="82" width="76" height="40" rx="4" fill="rgba(255,255,255,.95)"/>
  ${prod.map((l, i) => `<text x="60" y="${104 + i * 10 - (prod.length - 1) * 5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="7.5" font-weight="600" fill="#1d2327">${x(l)}</text>`).join('')}
  ${kg ? `<text x="60" y="144" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="10" fill="#ffffff">${x(kg)}</text>` : ''}
</svg>`;
}
