// Página de detalle: se reconstruye SOLO con la URL (/criptomonedas/:id?moneda=usd),
// por eso funciona al recargar o al entrar con un enlace directo.
import { Link, useParams, useSearchParams } from 'react-router';
import { BotonFavorito } from '../components/BotonFavorito';
import { EstadoConsulta } from '../components/EstadoConsulta';
import { CRIPTO_IDS, esCriptoAdmitida, NOMBRES_MONEDA } from '../data/catalogo';
import { useCotizaciones } from '../hooks/useCotizaciones';
import { esquemaMonedaUrl } from '../schemas/consulta';
import { formatearFecha, formatearPorcentaje, formatearPrecio } from '../utils/formato';

export function DetallePage() {
  const { id } = useParams(); // 1) se obtiene el identificador desde la URL
  const [parametros] = useSearchParams();
  const moneda = esquemaMonedaUrl.parse(parametros.get('moneda'));

  const admitida = esCriptoAdmitida(id); // 2) se comprueba que sea uno de los registros admitidos
  // Los hooks se llaman siempre (nunca dentro de un if); si el id no es válido, no se consulta.
  const { estado, reintentar } = useCotizaciones(admitida ? moneda : null, admitida ? [id] : []);

  const volver = (
    <p>
      <Link to={`/?moneda=${moneda}`} className="enlace-volver">
        <span aria-hidden="true">← </span>Volver a la consulta
      </Link>
    </p>
  );

  if (!admitida) {
    return (
      <>
        <title>Criptomoneda no encontrada | Pulso Abierto</title>
        <section className="detalle" aria-labelledby="titulo-detalle">
          {volver}
          <h2 id="titulo-detalle">Criptomoneda no encontrada</h2>
          <p role="alert">
            «{id}» no es una de las criptomonedas disponibles en Pulso Abierto. Podés consultar:
          </p>
          <ul className="lista-enlaces">
            {CRIPTO_IDS.map((otro) => (
              <li key={otro}>
                <Link to={`/criptomonedas/${otro}?moneda=${moneda}`}>{otro}</Link>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }

  const cripto = estado.tipo === 'exito' ? estado.datos.find((c) => c.id === id) : undefined;

  return (
    <>
      <title>{`${cripto?.nombre ?? id} | Pulso Abierto`}</title>
      <section className="detalle" aria-labelledby="titulo-detalle">
        {volver}
        <h2 id="titulo-detalle">Detalle de {cripto?.nombre ?? id}</h2>

        {estado.tipo === 'cargando' && (
          <EstadoConsulta estado="cargando" mensaje={`Consultando la información de ${id}…`} />
        )}
        {estado.tipo === 'error' && (
          <EstadoConsulta estado="error" mensaje={estado.mensaje} onReintentar={reintentar} />
        )}
        {estado.tipo === 'exito' && !cripto && (
          <EstadoConsulta estado="vacio" mensaje="La API no devolvió datos para esta criptomoneda." />
        )}

        {cripto && (
          <article className="tarjeta tarjeta-detalle">
            <header className="tarjeta-encabezado">
              {cripto.imagen && <img src={cripto.imagen} alt="" width={56} height={56} />}
              <p className="detalle-nombre">
                {cripto.nombre} <span className="simbolo">{cripto.simbolo}</span>
              </p>
            </header>
            {/* Mismo botón y mismo store que en el listado: la selección se comparte */}
            <div className="tarjeta-acciones">
              <BotonFavorito id={cripto.id} nombre={cripto.nombre} />
            </div>
            <dl className="datos">
              <div>
                <dt>Precio actual</dt>
                <dd className="precio">{formatearPrecio(cripto.precio, moneda)}</dd>
              </div>
              <div>
                <dt>Variación 24 h</dt>
                <dd>{formatearPorcentaje(cripto.variacion24h)}</dd>
              </div>
              <div>
                <dt>Máximo 24 h</dt>
                <dd>{formatearPrecio(cripto.maximo24h, moneda)}</dd>
              </div>
              <div>
                <dt>Mínimo 24 h</dt>
                <dd>{formatearPrecio(cripto.minimo24h, moneda)}</dd>
              </div>
              <div>
                <dt>Capitalización de mercado</dt>
                <dd>{formatearPrecio(cripto.capitalizacion, moneda)}</dd>
              </div>
              <div>
                <dt>Última actualización</dt>
                <dd>{formatearFecha(cripto.actualizado)}</dd>
              </div>
            </dl>
            <p className="ayuda">Valores expresados en {NOMBRES_MONEDA[moneda]}.</p>
          </article>
        )}
      </section>
    </>
  );
}
