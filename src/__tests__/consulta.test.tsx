// B y C. Consulta de datos, error y recuperación (el servicio está simulado).
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConsultaPage } from '../pages/ConsultaPage';
import { obtenerCotizaciones } from '../services/coingecko';
import { CRIPTOS } from '../test/datos';

// Se reemplaza SOLO obtenerCotizaciones; el resto del módulo queda igual.
vi.mock('../services/coingecko', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/coingecko')>()),
  obtenerCotizaciones: vi.fn(),
}));
const servicioFalso = vi.mocked(obtenerCotizaciones);

function renderizarConsulta(url = '/?moneda=usd') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ConsultaPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  servicioFalso.mockReset();
});

describe('Consulta de precios', () => {
  it('muestra la carga y luego los resultados', async () => {
    servicioFalso.mockResolvedValue(CRIPTOS);
    renderizarConsulta();

    // Primero: estado de carga
    expect(screen.getByText('Cargando…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Consultando…' })).toBeDisabled();

    // Después: resultado
    expect(await screen.findByRole('heading', { name: /Bitcoin/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Ethereum/ })).toBeInTheDocument();
    expect(screen.getByText(/Se encontraron 2 criptomonedas/)).toBeInTheDocument();
  });

  it('muestra un mensaje cuando la búsqueda no tiene coincidencias', async () => {
    servicioFalso.mockResolvedValue(CRIPTOS);
    const usuario = userEvent.setup();
    renderizarConsulta();
    await screen.findByRole('heading', { name: /Bitcoin/ });

    await usuario.type(screen.getByLabelText('Buscar por nombre o símbolo'), 'zzz');
    await usuario.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Sin resultados')).toBeInTheDocument();
    expect(screen.getByText(/Ninguna criptomoneda coincide con «zzz»/)).toBeInTheDocument();
  });

  it('ante un error muestra un mensaje comprensible y permite reintentar', async () => {
    // 1.ª llamada falla, 2.ª llamada (reintento) funciona
    servicioFalso
      .mockRejectedValueOnce(new Error('La API respondió con un error (código 500).'))
      .mockResolvedValueOnce(CRIPTOS);
    const usuario = userEvent.setup();
    renderizarConsulta();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No se pudo completar la consulta');
    expect(alerta).toHaveTextContent('La API respondió con un error (código 500).');

    // La persona usa la acción de reintento
    await usuario.click(screen.getByRole('button', { name: 'Volver a intentar' }));

    expect(await screen.findByRole('heading', { name: /Bitcoin/ })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(servicioFalso).toHaveBeenCalledTimes(2);
  });
});
