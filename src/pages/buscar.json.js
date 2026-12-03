// Lista ligera para el buscador de la cabecera: se descarga solo al usarlo.
import { piensos } from '../lib/datos.js';
export function GET() {
  const lista = piensos().map(p => [p.nombre, p.slug]).sort((a, b) => a[0].localeCompare(b[0], 'es'));
  return new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } });
}
