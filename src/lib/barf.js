// Comparador BARF: mismo método que el pienso (€ por 1000 kcal), con la humedad declarada.
// Diferencia: si la marca no declara cenizas, no se puede separar el resto en hidratos,
// así que los hidratos se toman como 0 (estimación prudente: kcal mínimas).
import csv from '../../data/barf.csv?raw';
import sinDatos from '../../data/barf-sin-datos.json';
import { leerCSV, FACTOR, perfilTrabajo } from './calculos.js';

const n = v => (v === '' || v == null ? null : Number(v));

export function calcularBarf(f) {
  const P = n(f.proteina), G = n(f.grasa), H = n(f.humedad), C = n(f.cenizas), F = n(f.fibra) ?? 0;
  const formato = n(f.formato_kg), precio = n(f.precio_eur);
  const suma = (P ?? 0) + (G ?? 0) + (H ?? 0) + (C ?? 0) + F;
  const valido = P != null && G != null && H != null && suma <= 100;
  const choCalculable = valido && C != null;
  const cho = choCalculable ? Math.max(0, 100 - P - G - H - C - F) : 0;
  const kcal = valido ? { proteina: P * FACTOR.proteina, grasa: G * FACTOR.grasa, cho: cho * FACTOR.cho } : null;
  const kcal100 = kcal ? kcal.proteina + kcal.grasa + kcal.cho : null;
  const pct = kcal ? Object.fromEntries(Object.entries(kcal).map(([k, v]) => [k, v / kcal100 * 100])) : null;
  const eurKg = formato && precio ? precio / formato : null;
  const eur1000 = eurKg && kcal100 ? eurKg / (kcal100 * 10) * 1000 : null;
  const materiaSeca = valido ? { proteina: P / (100 - H) * 100, grasa: G / (100 - H) * 100 } : null;
  return {
    ...f, nombre: `${f.marca} ${f.producto}`, valido, choCalculable, cho, kcal100, pct,
    perfil: pct ? perfilTrabajo(pct.grasa, pct.cho) : null, eurKg, eur1000, materiaSeca,
  };
}

export const barf = () => leerCSV(csv).map(calcularBarf)
  .sort((a, b) => (a.eur1000 ?? Infinity) - (b.eur1000 ?? Infinity) || a.nombre.localeCompare(b.nombre, 'es'));
export { sinDatos };
