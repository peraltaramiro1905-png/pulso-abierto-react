import type { CriptoId } from '../data/catalogo';

/** Forma en la que CoinGecko devuelve cada moneda en /coins/markets (solo los campos que usamos). */
export interface CoinGeckoMercado {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  price_change_percentage_24h: number | null;
  market_cap: number | null;
  high_24h: number | null;
  low_24h: number | null;
  last_updated: string | null;
}

/** Forma en la que la aplicación trabaja con cada criptomoneda (nombres en español, ya validados). */
export interface Criptomoneda {
  id: CriptoId;
  nombre: string;
  simbolo: string;
  imagen: string;
  precio: number | null;
  variacion24h: number | null;
  capitalizacion: number | null;
  maximo24h: number | null;
  minimo24h: number | null;
  actualizado: string | null;
}

/** Estados posibles de una consulta a la API (unión discriminada por "tipo"). */
export type EstadoCarga =
  | { tipo: 'inicial' }
  | { tipo: 'cargando' }
  | { tipo: 'exito'; datos: Criptomoneda[] }
  | { tipo: 'error'; mensaje: string };
  