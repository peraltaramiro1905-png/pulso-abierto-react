// Botón reutilizable para marcar o desmarcar un favorito.
// Se usa en el listado (TarjetaCripto) y en la página de detalle:
// como ambos leen el MISMO store, el cambio se ve en las dos vistas.
import type { CriptoId } from '../data/catalogo';
import { useAlternarFavorito, useEsFavorito } from '../store/favoritos';

interface BotonFavoritoProps {
  id: CriptoId;
  nombre: string;
}

export function BotonFavorito({ id, nombre }: BotonFavoritoProps) {
  const esFavorito = useEsFavorito(id);
  const alternarFavorito = useAlternarFavorito();

  const texto = esFavorito ? 'Quitar de favoritos' : 'Agregar a favoritos';

  return (
    <button
      type="button"
      className={esFavorito ? 'boton boton-favorito activo' : 'boton boton-favorito'}
      // aria-pressed comunica a los lectores de pantalla si está marcado
      aria-pressed={esFavorito}
      // Nombre accesible completo: incluye el texto visible + la criptomoneda
      // (así un lector de pantalla diferencia el botón de Bitcoin del de Ethereum).
      aria-label={`${texto} ${nombre}`}
      onClick={() => alternarFavorito(id)}
    >
      <span aria-hidden="true">{esFavorito ? '★ ' : '☆ '}</span>
      {texto}
    </button>
  );
}
