// Catálogo de valores que la aplicación admite.
// Se define una sola vez y se reutiliza en tipos, validación y rutas.

export const CRIPTO_IDS = ['bitcoin', 'ethereum', 'solana'] as const;
export type CriptoId = (typeof CRIPTO_IDS)[number];

export const MONEDAS = ['usd', 'eur', 'ars'] as const;
export type Moneda = (typeof MONEDAS)[number];

export const NOMBRES_MONEDA: Record<Moneda, string> = {
  usd: 'Dólar estadounidense (USD)',
  eur: 'Euro (EUR)',
  ars: 'Peso argentino (ARS)',
};

/** Comprueba si un texto (por ejemplo, el :id de la URL) es una criptomoneda admitida. */
export function esCriptoAdmitida(id: string | undefined): id is CriptoId {
  return CRIPTO_IDS.includes(id as CriptoId);
}
