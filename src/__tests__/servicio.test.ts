// D. Pruebas de la función de servicio (fetch simulado: no hay solicitudes reales).
import { describe, expect, it, vi } from 'vitest';
import { obtenerCotizaciones } from '../services/coingecko';
import { MERCADO_API } from '../test/datos';

/** Crea una respuesta HTTP falsa con la forma mínima que usa el servicio. */
function respuestaFalsa(cuerpo: unknown, ok = true, status = 200) {
  return { ok, status, json: () => Promise.resolve(cuerpo) } as Response;
}

describe('obtenerCotizaciones', () => {
  it('con una respuesta exitosa devuelve los datos adaptados al formato de la aplicación', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(
      // se agrega un registro no admitido para comprobar que se descarta
      respuestaFalsa([...MERCADO_API, { ...MERCADO_API[0], id: 'dogecoin', name: 'Dogecoin' }]),
    );
    vi.stubGlobal('fetch', fetchFalso);

    const resultado = await obtenerCotizaciones('usd', ['bitcoin', 'ethereum']);

    // La URL la arma el servicio (los componentes no la conocen)
    const url = String(fetchFalso.mock.calls[0][0]);
    expect(url).toContain('https://api.coingecko.com/api/v3/coins/markets');
    expect(url).toContain('vs_currency=usd');

    // Forma usada por la app: nombres en español y símbolo en mayúsculas
    expect(resultado).toHaveLength(2);
    expect(resultado[0]).toEqual({
      id: 'bitcoin',
      nombre: 'Bitcoin',
      simbolo: 'BTC',
      imagen: 'https://example.com/btc.png',
      precio: 90000,
      variacion24h: 1.5,
      capitalizacion: 1800000000000,
      maximo24h: 91000,
      minimo24h: 88000,
      actualizado: '2026-11-17T12:00:00.000Z',
    });
  });

  it('con una respuesta ok: false lanza un error con un mensaje comprensible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuestaFalsa({}, false, 500)));

    await expect(obtenerCotizaciones('usd')).rejects.toThrow('La API respondió con un error (código 500).');
  });

  it('con el código 429 avisa que hubo demasiadas consultas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuestaFalsa({}, false, 429)));

    await expect(obtenerCotizaciones('usd')).rejects.toThrow(/demasiadas consultas/);
  });

  it('si no hay conexión (fetch rechaza) informa el problema de conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(obtenerCotizaciones('usd')).rejects.toThrow(/No se pudo conectar/);
  });
});
