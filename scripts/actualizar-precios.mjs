// Actualiza los precios de Kiwoko y Tiendanimal leyendo la ficha pública de cada producto.
// Uso: node scripts/actualizar-precios.mjs [--prueba N]
//
// Para cada pienso con código de tienda (en la URL de búsqueda guardada), abre
// https://<tienda>/<CÓDIGO>.html, que redirige a la ficha, y lee el precio publicado
// de cada formato y elige el que tiene los mismos kilos que el guardado.
// - Si el formato coincide con el guardado, actualiza precio y fecha, y guarda la URL buena de la ficha.
// - Si el formato no coincide o el producto ya no está, no toca el precio: lo apunta en el informe.
// Va despacio (una petición por segundo) y solo lee fichas de producto, que el robots.txt de las tiendas permite.
// Las demás tiendas (fabricantes, tiendas pequeñas) se revisan a mano.
// Retirados: si la ficha da 404 o 410, la tienda ya no lo vende y el pienso deja de publicarse
// (data/retirados.json). Si vuelve a aparecer, sale de la lista y se publica otra vez.
// Freno: si más del 30 % de las fichas fallan a la vez, se supone un bloqueo o una caída de la tienda
// y no se retira nada esa semana.
import fs from 'node:fs';

const TIENDAS = {
  Kiwoko: 'https://www.kiwoko.com',
  Tiendanimal: 'https://www.tiendanimal.es',
};
const PAUSA_MS = Number(process.env.PAUSA_MS ?? 1000);
const hoy = new Date().toISOString().slice(0, 10);
const prueba = process.argv.includes('--prueba') ? Number(process.argv[process.argv.indexOf('--prueba') + 1] || 10) : 0;

// --- CSV mínimo (comillas dobles, comas) que respeta el formato del archivo
function leer(texto) {
  const filas = []; let fila = [], campo = '', dentro = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (dentro) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') dentro = false;
      else campo += c;
    } else if (c === '"') dentro = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}
const celda = v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
const escribir = filas => filas.map(f => f.map(celda).join(',')).join('\n') + '\n';

const espera = ms => new Promise(r => setTimeout(r, ms));
const codigoDe = url => { try { return new URL(url).searchParams.get('q') || (url.match(/\/([A-Z0-9_]+?)(?:_M)?\.html/) || [])[1] || null; } catch { return null; } };

// La ficha lista cada formato (con su código) con su precio y su precio por kilo: «64.99€ (5.42€ / kg)».
// Los kilos de cada formato salen de dividir uno entre otro; se elige el que coincide con el guardado.
async function consultar(tienda, codigo, kgGuardado) {
  const res = await fetch(`${TIENDAS[tienda]}/${codigo}.html`, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (comparador de piensos; revisión semanal de precios)' } });
  if (!res.ok) return { estado: 'no-disponible', http: res.status };
  const html = await res.text();
  const formatos = [...html.matchAll(/([0-9]+(?:\.[0-9]+)?)&euro;\s*<\/span>\s*<span class="isk-attribute-card__pum" id="pum-([A-Za-z0-9_-]+)"[^>]*>\s*\(([0-9.,]+)&euro; \/ kg\)/g)]
    .map(m => { const precio = Number(m[1]), porKg = Number(m[3].replace(',', '.')); return { codigo: m[2], precio, kg: porKg ? precio / porKg : null }; });
  if (!formatos.length) return { estado: 'sin-precio', url: res.url };
  // Primero el formato con el mismo código; si no, el que tiene los mismos kilos. Siempre se comprueban los kilos.
  const mismoKg = f => kgGuardado && f.kg && Math.abs(f.kg - kgGuardado) / kgGuardado < 0.04;
  const elegido = formatos.find(f => f.codigo === codigo && mismoKg(f)) || formatos.find(mismoKg);
  if (!elegido) return { estado: 'formato-distinto', url: res.url, formatos };
  return { estado: 'ok', precio: elegido.precio, url: res.url };
}

async function procesar(ruta, cols, origen) {
  const filas = leer(fs.readFileSync(ruta, 'utf8'));
  const cab = filas[0]; const ix = Object.fromEntries(cab.map((c, i) => [c, i]));
  const informe = [];
  let hechas = 0;
  for (const f of filas.slice(1)) {
    if (!f[ix.id]) continue;
    const tienda = f[ix.tienda];
    if (!TIENDAS[tienda]) continue;
    if (prueba && hechas >= prueba) break;
    const codigo = codigoDe(f[ix[cols.url]]);
    if (!codigo) { informe.push({ id: f[ix.id], estado: 'sin-codigo' }); continue; }
    hechas++;
    let r;
    const kgGuardado = Number(f[ix[cols.kg]]) || null;
    try { r = await consultar(tienda, codigo, kgGuardado); } catch (e) { r = { estado: 'error', detalle: String(e.message || e) }; }
    const antes = Number(f[ix[cols.precio]]) || null;
    if (r.estado === 'formato-distinto') {
      informe.push({ id: f[ix.id], estado: 'formato-distinto', kgGuardado, url: r.url, formatos: r.formatos });
    } else if (r.estado === 'ok') {
      f[ix[cols.precio]] = r.precio.toFixed(2);
      f[ix[cols.fecha]] = hoy;
      f[ix[cols.url]] = r.url;
      informe.push({ id: f[ix.id], estado: antes === r.precio ? 'igual' : 'cambia', antes, ahora: r.precio });
    } else informe.push({ id: f[ix.id], ...r });
    Object.assign(informe.at(-1), { origen, tienda });
    process.stdout.write(`\r${ruta}: ${hechas} consultados`);
    await espera(PAUSA_MS);
  }
  process.stdout.write('\n');
  fs.writeFileSync(ruta, escribir(filas.filter(f => f.length > 1 || f[0])));
  return informe;
}

const retirados = JSON.parse(fs.readFileSync('data/retirados.json', 'utf8'));
const informe = [
  ...await procesar('data/piensos.csv', { url: 'url_ficha', precio: 'precio_eur', kg: 'formato_kg', fecha: 'fecha_precio' }, 'piensos'),
  ...await procesar('data/precios.csv', { url: 'url', precio: 'precio_eur', kg: 'formato_kg', fecha: 'fecha' }, 'precios'),
];

const n = e => informe.filter(x => x.estado === e);
// --- Retirados: solo piensos de piensos.csv (los de precios.csv son precios extra de otro pienso)
const idsPiensos = new Set(informe.filter(x => x.origen === 'piensos').map(x => x.id));
const fuera = informe.filter(x => x.origen === 'piensos' && x.estado === 'no-disponible' && [404, 410].includes(x.http));
const frenado = !prueba && fuera.length > 0.3 * idsPiensos.size;
const nuevosRetirados = [], vuelven = [];
if (!prueba && !frenado) {
  for (const x of fuera) if (!retirados[x.id]) { retirados[x.id] = { desde: hoy, tienda: x.tienda }; nuevosRetirados.push(x.id); }
  for (const x of informe) if (x.origen === 'piensos' && ['igual', 'cambia', 'formato-distinto', 'sin-precio'].includes(x.estado) && retirados[x.id]) { delete retirados[x.id]; vuelven.push(x.id); }
  const ordenado = Object.fromEntries(Object.entries(retirados).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync('data/retirados.json', JSON.stringify(ordenado, null, 2) + '\n');
}
const cambia = n('cambia');
const eur = x => x.toFixed(2).replace('.', ',') + ' €';
const lineas = [
  `# Informe de precios · ${hoy}`, '',
  `Consultados ${informe.length} piensos de Kiwoko y Tiendanimal.`, '',
  `- Precio igual: ${n('igual').length}`,
  `- Precio cambiado: ${cambia.length} (suben ${cambia.filter(x => x.ahora > x.antes).length}, bajan ${cambia.filter(x => x.ahora < x.antes).length})`,
  `- Formato distinto en la tienda (no se toca, revisar): ${n('formato-distinto').length}`,
  `- Ya no está o no responde: ${n('no-disponible').length + n('error').length + n('sin-precio').length}`,
  `- Sin código de tienda: ${n('sin-codigo').length}`,
  frenado ? `- ⚠️ FRENO: fallaron ${fuera.length} fichas a la vez. Parece un bloqueo o una caída de la tienda: no se ha retirado nada.` : `- Retirados nuevos (dejan de publicarse): ${nuevosRetirados.length} · Vuelven a publicarse: ${vuelven.length} · Total sin publicar: ${Object.keys(retirados).length}`, '',
  '## Retirados nuevos (la tienda ya no los vende)', '',
  'Puede que sigan a la venta con otro código: si encuentras la ficha nueva, pon su URL en url_ficha y vuelve a publicarse.', '',
  ...nuevosRetirados.map(id => `- ${id}`), '',
  '## Vuelven a publicarse', '',
  ...vuelven.map(id => `- ${id}`), '',
  '## Cambios de precio', '',
  ...cambia.sort((a, b) => Math.abs(b.ahora - b.antes) - Math.abs(a.ahora - a.antes)).map(x => `- ${x.id}: ${x.antes != null ? eur(x.antes) : '—'} → ${eur(x.ahora)}`), '',
  '## Formato distinto (revisar a mano)', '',
  ...n('formato-distinto').map(x => `- ${x.id}: guardado ${x.kgGuardado} kg; en la tienda: ${x.formatos.map(f => `${f.kg ? (Math.round(f.kg * 10) / 10).toString().replace('.', ',') : '?'} kg a ${eur(f.precio)}`).join(', ')} · ${x.url}`), '',
  '## No disponibles', '',
  ...[...n('no-disponible'), ...n('error'), ...n('sin-precio')].map(x => `- ${x.id}: ${x.estado}${x.http ? ` (${x.http})` : ''}`), '',
];
fs.mkdirSync('informes', { recursive: true });
fs.writeFileSync(`informes/precios-${hoy}.md`, lineas.join('\n'));

if (!prueba && (cambia.length || nuevosRetirados.length || vuelven.length)) {
  const cambios = JSON.parse(fs.readFileSync('data/cambios.json', 'utf8'));
  cambios.push({ fecha: hoy, cambio: `Revisión semanal de precios en Kiwoko y Tiendanimal: ${cambia.length} precios actualizados` + (nuevosRetirados.length ? `; ${nuevosRetirados.length} piensos dejan de publicarse porque la tienda ya no los vende` : '') + (vuelven.length ? `; ${vuelven.length} vuelven a publicarse` : '') + '.' });
  fs.writeFileSync('data/cambios.json', JSON.stringify(cambios, null, 2) + '\n');
}
console.log(lineas.slice(0, 10).join('\n'));
