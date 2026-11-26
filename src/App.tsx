// App coordina la estructura general: encabezado, contenido según la ruta y pie.
import { Link, Route, Routes } from 'react-router';
import { ConsultaPage } from './pages/ConsultaPage';
import { DetallePage } from './pages/DetallePage';
import { NoEncontradaPage } from './pages/NoEncontradaPage';
import { useCantidadFavoritos } from './store/favoritos';

export default function App() {
  // El encabezado solo necesita la CANTIDAD: se deriva de la colección con un selector.
  const cantidadFavoritos = useCantidadFavoritos();

  return (
    <>
      <a href="#contenido" className="saltar-contenido">
        Saltar al contenido principal
      </a>

      <header className="encabezado">
        <Link to="/" className="marca">
          <span aria-hidden="true">◉</span> Pulso Abierto
        </Link>
        <p className="lema">Precios de criptomonedas en tiempo real</p>
        <p className="contador-favoritos" aria-live="polite">
          <span aria-hidden="true">★ </span>Favoritos: {cantidadFavoritos}
        </p>
      </header>

      <main id="contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<ConsultaPage />} />
          <Route path="/criptomonedas/:id" element={<DetallePage />} />
          <Route path="*" element={<NoEncontradaPage />} />
        </Routes>
      </main>

      <footer className="pie">
        <p>
          Datos provistos por la API pública de{' '}
          <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">
            CoinGecko<span className="visualmente-oculto"> (se abre en una pestaña nueva)</span>
          </a>
          . Pulso Abierto — Programación Web, Actividad 3.
        </p>
      </footer>
    </>
  );
}
