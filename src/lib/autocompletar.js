// Sugerencias al escribir, iguales en todos los móviles (la lista nativa <datalist> no sale en muchos navegadores
// de móvil ni dentro de apps) y con tolerancia a faltas típicas: «Origen» encuentra Orijen, «Kanain», Canain…

/** Texto normalizado para buscar: sin tildes, ge/gi = je/ji, v = b, k = c, sin signos. */
export const normalizarBusqueda = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/g(?=[ei])/g, 'j').replace(/v/g, 'b').replace(/k/g, 'c').replace(/[^a-z0-9]+/g, ' ').trim();

/** ¿El nombre contiene todas las palabras buscadas (en cualquier orden)? */
export const coincide = (nombre, busqueda) => {
  const n = normalizarBusqueda(nombre);
  return normalizarBusqueda(busqueda).split(' ').filter(Boolean).every(w => n.includes(w));
};

/**
 * Pone una lista de sugerencias debajo de un campo de texto.
 * obtener(): promesa o lista de { texto, dato }. alElegir(item): al tocar una sugerencia o pulsar Intro.
 */
export function autocompletar(input, obtener, alElegir, max = 8) {
  const lista = document.createElement('ul');
  lista.className = 'sugerencias';
  lista.setAttribute('role', 'listbox');
  lista.id = `${input.id || input.name}-sugerencias`;
  lista.hidden = true;
  input.setAttribute('aria-controls', lista.id);
  input.setAttribute('aria-autocomplete', 'list');
  input.insertAdjacentElement('afterend', lista);
  let items = [], activo = -1;
  const cerrar = () => { lista.hidden = true; activo = -1; };
  const elegir = it => { input.value = it.texto; cerrar(); alElegir(it); };
  async function pintar() {
    const q = input.value.trim();
    if (q.length < 2) return cerrar();
    const todos = await obtener();
    items = todos.filter(it => coincide(it.texto, q)).slice(0, max);
    lista.replaceChildren(...(items.length ? items.map((it, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.textContent = it.texto;
      li.addEventListener('pointerdown', e => { e.preventDefault(); elegir(items[i]); });
      return li;
    }) : [(() => {
      const li = document.createElement('li');
      li.className = 'sin';
      li.append('No sale ninguno con ese nombre. Prueba solo con la marca o ');
      const a = Object.assign(document.createElement('a'), { href: '/comparar/#tu-pienso', textContent: 'mete los datos de su etiqueta' });
      li.append(a, '.');
      return li;
    })()]));
    lista.hidden = false; activo = -1;
  }
  input.addEventListener('input', pintar);
  input.addEventListener('focus', pintar);
  input.addEventListener('blur', () => setTimeout(cerrar, 150));
  input.addEventListener('keydown', e => {
    if (lista.hidden || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activo = (activo + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      [...lista.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === activo)));
    } else if (e.key === 'Enter') { e.preventDefault(); elegir(items[Math.max(0, activo)]); }
    else if (e.key === 'Escape') cerrar();
  });
}
