import type { Moneda } from '../data/catalogo';

export function formatearPrecio(valor: number | null, moneda: Moneda): string {
  if (valor === null) return 'Sin dato';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: moneda.toUpperCase(),
    maximumFractionDigits: valor < 1 ? 6 : 2,
  }).format(valor);
}

export function formatearPorcentaje(valor: number | null): string {
  if (valor === null) return 'Sin dato';
  const signo = valor > 0 ? '+' : '';
  return `${signo}${valor.toFixed(2).replace('.', ',')} %`;
}

export function formatearFecha(iso: string | null): string {
  if (iso === null) return 'Sin dato';
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(iso));
}
