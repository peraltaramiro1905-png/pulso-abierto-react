// A. Favoritos: marcar/desmarcar, reflejo entre vistas y persistencia.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { obtenerCotizaciones } from '../services/coingecko';
import { CLAVE_PERSISTENCIA, useFavoritosStore } from '../store/favoritos';
import { CRIPTOS } from '../test/datos';

vi.mock('../services/coingecko', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/coingecko')>()),
  obtenerCotizaciones: vi.fn(),
}));
const servicioFalso = vi.mocked(obtenerCotizaciones);

function renderizarApp(url = '/?moneda=usd') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  servicioFalso.mockReset();
  // Devuelve solo las criptos pedidas (como haría la API real)
  servicioFalso.mockImplementation(async (_moneda, ids = []) => CRIPTOS.filter((c) => ids.includes(c.id)));
});

describe('Favoritos', () => {
  it('permite marcar y desmarcar una criptomoneda y la interfaz lo refleja', async () => {
    const usuario = userEvent.setup();
    renderizarApp();

    const boton = await screen.findByRole('button', { name: 'Agregar a favoritos Bitcoin' });
    expect(boton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Favoritos: 0')).toBeInTheDocument();

    // Marcar
    await usuario.click(boton);
    expect(boton).toHaveAttribute('aria-pressed', 'true');
    expect(boton).toHaveAccessibleName('Quitar de favoritos Bitcoin');
    expect(screen.getByText('Favoritos: 1')).toBeInTheDocument();
    const tarjeta = screen.getByRole('article', { name: /Bitcoin/ });
    expect(within(tarjeta).getByText('★ Favorita')).toBeInTheDocument();

    // Desmarcar
    await usuario.click(boton);
    expect(boton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Favoritos: 0')).toBeInTheDocument();
  });

  it('la selección hecha en el listado aparece en la página de detalle (y al revés)', async () => {
    const usuario = userEvent.setup();
    renderizarApp();

    await usuario.click(await screen.findByRole('button', { name: 'Agregar a favoritos Ethereum' }));
    await usuario.click(screen.getByRole('link', { name: 'Ver detalle de Ethereum' }));

    // En el detalle, el botón ya aparece marcado
    const botonDetalle = await screen.findByRole('button', { name: 'Quitar de favoritos Ethereum' });
    expect(botonDetalle).toHaveAttribute('aria-pressed', 'true');

    // Se desmarca en el detalle y se vuelve al listado
    await usuario.click(botonDetalle);
    await usuario.click(screen.getByRole('link', { name: 'Volver a la consulta' }));
    expect(await screen.findByRole('button', { name: 'Agregar a favoritos Ethereum' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('se guardan en localStorage solo los favoritos (sin carga ni errores)', async () => {
    const usuario = userEvent.setup();
    renderizarApp();

    await usuario.click(await screen.findByRole('button', { name: 'Agregar a favoritos Bitcoin' }));

    const guardado = JSON.parse(localStorage.getItem(CLAVE_PERSISTENCIA) ?? '{}');
    expect(guardado.state).toEqual({ favoritos: ['bitcoin'] });
  });

  it('al "recargar" recupera los favoritos guardados y descarta ids inválidos', async () => {
    localStorage.setItem(
      CLAVE_PERSISTENCIA,
      JSON.stringify({ state: { favoritos: ['solana', 'inventada'] }, version: 0 }),
    );
    await useFavoritosStore.persist.rehydrate(); // simula lo que pasa al recargar la página

    expect(useFavoritosStore.getState().favoritos).toEqual(['solana']);
  });
});
