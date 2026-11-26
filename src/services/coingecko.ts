// Servicio de acceso a datos: es el ÚNICO archivo que conoce la dirección de la API
// y los detalles de la solicitud. Los componentes nunca llaman a fetch directamente.
//
// Criterio común de la capa de servicios:
//   1. se arma la URL acá (los componentes no la conocen);
//   2. se hace la solicitud con fetch;
//   3. se comprueba response.ok;
//   4. se procesa el JSON y se valida su forma;
//   5. se ADAPTA al formato de la aplicación (tipo Criptomoneda);
//   6. cualquier falla se convierte en un Error con un mensaje comprensible.
import { CRIPTO_IDS, esCriptoAdmitida, type CriptoId, type Moneda } from '../data/catalogo';
import type { CoinGeckoMercado, Criptomoneda } from '../types/cripto';

const URL_BASE = 'https://api.coingecko.com/api/v3';

/** Convierte un registro de la API al formato que usa la aplicación. */
export function adaptar(registro: CoinGeckoMercado & { id: CriptoId }): Criptomoneda {
  return {
    id: registro.id,
    nombre: registro.name,
    simbolo: registro.symbol.toUpperCase(),
    imagen: registro.image,
    precio: registro.current_price,
    variacion24h: registro.price_change_percentage_24h,
    capitalizacion: registro.market_cap,
    maximo24h: registro.high_24h,
    minimo24h: registro.low_24h,
    actualizado: registro.last_updated,
  };
}

/** Devuelve true si el error se produjo porque la solicitud fue cancelada a propósito. */
export function esCancelacion(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * Consulta las cotizaciones de las criptomonedas indicadas.
 * @param moneda moneda de cotización (usd, eur o ars)
 * @param ids criptomonedas a consultar (por defecto, las tres admitidas)
 * @param signal señal opcional de un AbortController para cancelar la solicitud
 */
export async function obtenerCotizaciones(
  moneda: Moneda,
  ids: readonly CriptoId[] = CRIPTO_IDS,
  signal?: AbortSignal,
): Promise<Criptomoneda[]> {
  const parametros = new URLSearchParams({ vs_currency: moneda, ids: ids.join(',') });

  let response: Response;
  try {
    response = await fetch(`${URL_BASE}/coins/markets?${parametros}`, { signal });
  } catch (error) {
    if (esCancelacion(error)) throw error; // la cancelación no es un error para la persona usuaria
    // fetch solo rechaza la promesa cuando no hay conexión (o la bloquea el navegador)
    throw new Error('No se pudo conectar con la API. Revisá tu conexión a internet.', { cause: error });
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('La API recibió demasiadas consultas seguidas. Esperá unos segundos y volvé a intentar.');
    }
    throw new Error(`La API respondió con un error (código ${response.status}).`);
  }

  const json: unknown = await response.json();
  if (!Array.isArray(json)) {
    throw new Error('La API devolvió una respuesta con un formato inesperado.');
  }

  // Solo conservamos los registros que la aplicación admite y los adaptamos.
  return (json as CoinGeckoMercado[])
    .filter((registro): registro is CoinGeckoMercado & { id: CriptoId } => esCriptoAdmitida(registro.id))
    .map(adaptar);
}
