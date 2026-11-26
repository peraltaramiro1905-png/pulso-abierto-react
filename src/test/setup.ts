// Se ejecuta antes de cada archivo de pruebas.
import '@testing-library/jest-dom/vitest'; // agrega comprobaciones como toBeInTheDocument()
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useFavoritosStore } from '../store/favoritos';

afterEach(() => {
  cleanup(); // desmonta lo renderizado
  localStorage.clear(); // borra lo persistido
  useFavoritosStore.setState({ favoritos: [] }); // cada prueba empieza sin favoritos
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
