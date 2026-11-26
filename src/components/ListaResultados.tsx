// Representa la colección de resultados. Recibe la lista YA filtrada.
// Ya no recibe los favoritos por props: cada tarjeta los lee del store.
import type { Moneda } from '../data/catalogo';
import type { Criptomoneda } from '../types/cripto';
import { TarjetaCripto } from './TarjetaCripto';

interface ListaResultadosProps {
  criptos: Criptomoneda[];
  moneda: Moneda;
}

export function ListaResultados({ criptos, moneda }: ListaResultadosProps) {
  return (
    <section className="resultados" aria-labelledby="titulo-resultados">
      <h2 id="titulo-resultados">Resultados</h2>
      <ul className="lista-tarjetas">
        {criptos.map((cripto) => (
          // Clave estable: el id de la criptomoneda (nunca el índice del arreglo)
          <li key={cripto.id}>
            <TarjetaCripto cripto={cripto} moneda={moneda} />
          </li>
        ))}
      </ul>
    </section>
  );
}
