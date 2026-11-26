// Hook que COORDINA la información externa: decide cuándo consultar,
// guarda el resultado de la operación y ofrece una función para reintentar.
import { useEffect, useState } from 'react';
import { esCancelacion, obtenerCotizaciones } from '../services/coingecko';
import type { CriptoId, Moneda } from '../data/catalogo';
import type { EstadoCarga } from '../types/cripto';

/** Resultado de una consulta terminada, junto con la "clave" de la consulta que lo produjo. */
interface Respuesta {
  clave: string;
  estado: EstadoCarga; // solo 'exito' o 'error'
}

/**
 * Arma el texto que identifica una consulta. Se define en UN solo lugar porque el efecto
 * (que guarda la respuesta) y el cálculo del estado (que la compara) deben usar exactamente la misma clave.
 */
function crearClave(moneda: Moneda, idsClave: string, numeroConsulta: number, intento: number): string {
  return `${moneda}|${idsClave}|${numeroConsulta}|${intento}`;
}

/**
 * @param moneda moneda de cotización; si es null todavía no se consulta (estado inicial)
 * @param ids criptomonedas a consultar
 * @param numeroConsulta cambia cada vez que la persona envía el formulario, para forzar una nueva consulta
 */
export function useCotizaciones(moneda: Moneda | null, ids: readonly CriptoId[], numeroConsulta = 0) {
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const [intento, setIntento] = useState(0);

  // Texto que identifica la consulta actual. Si cambia algún dato, cambia la clave.
  const idsClave = ids.join(',');
  const clave = moneda === null ? null : crearClave(moneda, idsClave, numeroConsulta, intento);

  useEffect(() => {
    if (moneda === null) return; // sin moneda todavía no hay nada que consultar
    const claveConsulta = crearClave(moneda, idsClave, numeroConsulta, intento);

    // Estrategia contra resultados desactualizados (dos capas):
    // 1) AbortController: al empezar una consulta nueva (o desmontar el componente)
    //    se CANCELA la solicitud anterior, así no queda una petición "huérfana" en la red.
    // 2) Bandera "ignorar": aunque una respuesta vieja llegara igual, no se muestra.
    const controlador = new AbortController();
    let ignorar = false;

    obtenerCotizaciones(moneda, idsClave.split(',') as CriptoId[], controlador.signal)
      .then((datos) => {
        if (!ignorar) setRespuesta({ clave: claveConsulta, estado: { tipo: 'exito', datos } });
      })
      .catch((error: unknown) => {
        if (ignorar || esCancelacion(error)) return;
        // El servicio ya entrega mensajes comprensibles: el hook solo los muestra.
        const mensaje = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
        setRespuesta({ clave: claveConsulta, estado: { tipo: 'error', mensaje } });
      });

    return () => {
      // Función de limpieza: se ejecuta antes de la próxima consulta o al desmontar.
      ignorar = true;
      controlador.abort();
    };
  }, [moneda, idsClave, numeroConsulta, intento]);

  // Forma funcional: el nuevo valor depende del anterior.
  const reintentar = () => setIntento((anterior) => anterior + 1);

  // El estado que se muestra es un DATO DERIVADO:
  // - sin moneda → inicial
  // - la última respuesta corresponde a la consulta actual → esa respuesta (éxito o error)
  // - si no → todavía estamos esperando → cargando
  let estado: EstadoCarga;
  if (clave === null) estado = { tipo: 'inicial' };
  else if (respuesta?.clave === clave) estado = respuesta.estado;
  else estado = { tipo: 'cargando' };

  return { estado, reintentar };
}
