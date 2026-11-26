// Datos de ejemplo para las pruebas (NUNCA se consulta la API real de CoinGecko).
import type { CoinGeckoMercado, Criptomoneda } from '../types/cripto';

export const MERCADO_API: CoinGeckoMercado[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://example.com/btc.png',
    current_price: 90000,
    price_change_percentage_24h: 1.5,
    market_cap: 1800000000000,
    high_24h: 91000,
    low_24h: 88000,
    last_updated: '2026-11-17T12:00:00.000Z',
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://example.com/eth.png',
    current_price: 3000,
    price_change_percentage_24h: -2.1,
    market_cap: 360000000000,
    high_24h: 3100,
    low_24h: 2950,
    last_updated: '2026-11-17T12:00:00.000Z',
  },
];

export const CRIPTOS: Criptomoneda[] = [
  {
    id: 'bitcoin',
    nombre: 'Bitcoin',
    simbolo: 'BTC',
    imagen: '',
    precio: 90000,
    variacion24h: 1.5,
    capitalizacion: 1800000000000,
    maximo24h: 91000,
    minimo24h: 88000,
    actualizado: '2026-11-17T12:00:00.000Z',
  },
  {
    id: 'ethereum',
    nombre: 'Ethereum',
    simbolo: 'ETH',
    imagen: '',
    precio: 3000,
    variacion24h: -2.1,
    capitalizacion: 360000000000,
    maximo24h: 3100,
    minimo24h: 2950,
    actualizado: '2026-11-17T12:00:00.000Z',
  },
];
