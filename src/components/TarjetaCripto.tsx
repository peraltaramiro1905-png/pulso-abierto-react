// Componente reutilizable que representa UNA criptomoneda.
import { Link } from 'react-router';
import type { Moneda } from '../data/catalogo';
import { useEsFavorito } from '../store/favoritos';
import type { Criptomoneda } from '../types/cripto';
import { formatearPorcentaje, formatearPrecio } from '../utils/formato';
import { BotonFavorito } from './BotonFavorito';

interface TarjetaCriptoProps {
  cripto: Criptomoneda;
  moneda: Moneda;
}

export function TarjetaCripto({ cripto, moneda }: TarjetaCriptoProps) {
  // Selector: la tarjeta solo consulta si ELLA es favorita (no toda la lista).
  const esFavorito = useEsFavorito(cripto.id);
  const variacion = cripto.variacion24h;
  const tendencia = variacion === null ? 'neutra' : variacion >= 0 ? 'sube' : 'baja';

  return (
    <article className={esFavorito ? 'tarjeta tarjeta-destacada' : 'tarjeta'} aria-labelledby={`nombre-${cripto.id}`}>
      <header className="tarjeta-encabezado">
        {cripto.imagen && <img src={cripto.imagen} alt="" width={40} height={40} />}
        <h3 id={`nombre-${cripto.id}`}>
          {cripto.nombre} <span className="simbolo">{cripto.simbolo}</span>
        </h3>
        {/* Texto visible además del color: no dependemos solo del color */}
        {esFavorito && <span className="etiqueta">★ Favorita</span>}
      </header>

      <p className="precio">{formatearPrecio(cripto.precio, moneda)}</p>
      <p className={`variacion variacion-${tendencia}`}>
        <span aria-hidden="true">{tendencia === 'sube' ? '▲' : tendencia === 'baja' ? '▼' : '•'} </span>
        <span className="visualmente-oculto">Variación en 24 horas: </span>
        {formatearPorcentaje(variacion)} <span className="ayuda">(24 h)</span>
      </p>

      <div className="tarjeta-acciones">
        {/* Navegar → enlace */}
        <Link
          to={`/criptomonedas/${cripto.id}?moneda=${moneda}`}
          className="boton boton-enlace"
          aria-label={`Ver detalle de ${cripto.nombre}`}
        >
          Ver detalle
        </Link>
        {/* Cambiar el estado de la interfaz → botón */}
        <BotonFavorito id={cripto.id} nombre={cripto.nombre} />
      </div>
    </article>
  );
}
