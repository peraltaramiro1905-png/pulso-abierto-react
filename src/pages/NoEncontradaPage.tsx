// Página para direcciones que no coinciden con ninguna ruta.
import { Link, useLocation } from 'react-router';

export function NoEncontradaPage() {
  const { pathname } = useLocation();
  return (
    <>
      <title>Página no encontrada | Pulso Abierto</title>
      <section className="no-encontrada" aria-labelledby="titulo-404">
        <p className="codigo-404" aria-hidden="true">404</p>
        <h2 id="titulo-404">Página no encontrada</h2>
        <p>
          La dirección <code>{pathname}</code> no existe en Pulso Abierto.
        </p>
        <p>
          <Link to="/" className="boton boton-principal">
            Ir a la consulta de precios
          </Link>
        </p>
      </section>
    </>
  );
}
