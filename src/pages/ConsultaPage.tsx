// Página de consulta y resultados: coordina el formulario, la consulta a la API
// (a través del hook) y los datos derivados que se muestran.
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { EstadoConsulta, type TipoEstado } from '../components/EstadoConsulta';
import { FormularioConsulta } from '../components/FormularioConsulta';
import { ListaResultados } from '../components/ListaResultados';
import { CRIPTO_IDS, NOMBRES_MONEDA } from '../data/catalogo';
import { useCotizaciones } from '../hooks/useCotizaciones';
import { esquemaMonedaUrl, type ConsultaValida } from '../schemas/consulta';
import { useFavoritosStore } from '../store/favoritos';

export function ConsultaPage() {
  // La consulta aplicada se guarda en la URL (?moneda=usd&q=bit): así se puede
  // volver desde el detalle, recargar o compartir el enlace sin perderla.
  const [parametros, setParametros] = useSearchParams();
  const monedaUrl = parametros.get('moneda');
  const monedaAplicada = monedaUrl === null ? null : esquemaMonedaUrl.parse(monedaUrl);
  const busquedaAplicada = (parametros.get('q') ?? '').trim();

  const [numeroConsulta, setNumeroConsulta] = useState(0);
  // Selector: esta página solo necesita la colección de favoritos para contar los visibles.
  const favoritos = useFavoritosStore((estado) => estado.favoritos);

  const { estado, reintentar } = useCotizaciones(monedaAplicada, CRIPTO_IDS, numeroConsulta);

  function manejarConsulta({ busqueda, moneda }: ConsultaValida) {
    setParametros(busqueda ? { moneda, q: busqueda } : { moneda });
    setNumeroConsulta((anterior) => anterior + 1); // fuerza una consulta nueva aunque los datos sean iguales
  }

  // ---- Datos derivados: se CALCULAN en cada renderizado, no se guardan en estados ----
  const todas = estado.tipo === 'exito' ? estado.datos : [];
  const texto = busquedaAplicada.toLowerCase();
  const visibles = todas.filter(
    (cripto) => cripto.nombre.toLowerCase().includes(texto) || cripto.simbolo.toLowerCase().includes(texto),
  );
  const cantidadResultados = visibles.length;
  const cantidadFavoritasVisibles = visibles.filter((cripto) => favoritos.includes(cripto.id)).length;

  let tipoEstado: TipoEstado;
  let mensaje: string;
  if (estado.tipo === 'inicial') {
    tipoEstado = 'inicial';
    mensaje = 'Elegí la moneda de cotización y presioná «Consultar» para ver los precios.';
  } else if (estado.tipo === 'cargando') {
    tipoEstado = 'cargando';
    mensaje = 'Consultando los precios en CoinGecko…';
  } else if (estado.tipo === 'error') {
    tipoEstado = 'error';
    mensaje = estado.mensaje;
  } else if (cantidadResultados === 0) {
    tipoEstado = 'vacio';
    mensaje = busquedaAplicada
      ? `Ninguna criptomoneda coincide con «${busquedaAplicada}». Probá con otro nombre o símbolo.`
      : 'La API no devolvió datos para las criptomonedas consultadas.';
  } else {
    tipoEstado = 'resultado';
    mensaje =
      `Se ${cantidadResultados === 1 ? 'encontró 1 criptomoneda' : `encontraron ${cantidadResultados} criptomonedas`}` +
      `. Precios en ${NOMBRES_MONEDA[monedaAplicada ?? 'usd']}.` +
      (cantidadFavoritasVisibles > 0 ? ` Favoritas en pantalla: ${cantidadFavoritasVisibles}.` : '');
  }

  return (
    <>
      <title>Consulta de precios | Pulso Abierto</title>
      <div className="consulta">
        <FormularioConsulta
          valoresIniciales={{ busqueda: busquedaAplicada, moneda: monedaAplicada ?? 'usd' }}
          onConsultar={manejarConsulta}
          consultando={estado.tipo === 'cargando'}
        />
        <div className="consulta-salida">
          <EstadoConsulta estado={tipoEstado} mensaje={mensaje} onReintentar={reintentar} />
          {tipoEstado === 'resultado' && monedaAplicada && (
            <ListaResultados criptos={visibles} moneda={monedaAplicada} />
          )}
        </div>
      </div>
    </>
  );
}
