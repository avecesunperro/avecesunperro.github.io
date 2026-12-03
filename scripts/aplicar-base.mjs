// Ajusta la web generada en dist/ para servirla bajo una subcarpeta (p. ej. GitHub Pages:
// https://usuario.github.io/App-All-dogs/). Sin BASE_PATH no hace nada.
// Uso: BASE_PATH=/App-All-dogs SITE_URL=https://usuario.github.io node scripts/aplicar-base.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
if (!BASE) { console.log('Sin BASE_PATH: no se cambia nada.'); process.exit(0); }

let html = 0, xml = 0;
function recorrer(dir) {
  for (const n of readdirSync(dir)) {
    const ruta = join(dir, n);
    if (statSync(ruta).isDirectory()) { recorrer(ruta); continue; }
    if (n.endsWith('.html')) {
      const t = readFileSync(ruta, 'utf8');
      // Enlaces que empiezan por "/" (no "//"): se les antepone la subcarpeta.
      const nuevo = t.replace(/\b(href|src|action)="\/(?!\/)/g, `$1="${BASE}/`);
      if (nuevo !== t) { writeFileSync(ruta, nuevo); html++; }
    } else if (n.endsWith('.xml') && SITE) {
      const t = readFileSync(ruta, 'utf8');
      const nuevo = t.split(`${SITE}/`).join(`${SITE}${BASE}/`).split(`${SITE}${BASE}${BASE}/`).join(`${SITE}${BASE}/`);
      if (nuevo !== t) { writeFileSync(ruta, nuevo); xml++; }
    }
  }
}
recorrer('dist');
console.log(`Subcarpeta ${BASE}: ${html} páginas y ${xml} mapas del sitio ajustados.`);
