// Store GLOBAL de favoritos con Zustand.
// Es global porque lo usan vistas distintas (listado, detalle y encabezado)
// y debe conservarse al navegar y al recargar la página.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { esCriptoAdmitida, type CriptoId } from '../data/catalogo';

interface FavoritosState {
  /** Colección de identificadores marcados como favoritos. */
  favoritos: CriptoId[];
  /** Agrega el id si no estaba; lo quita si ya estaba. */
  alternarFavorito: (id: CriptoId) => void;
}

/** Clave con la que se guarda en localStorage (se ve en DevTools → Application → Local storage). */
export const CLAVE_PERSISTENCIA = 'pulso-abierto-favoritos';

export const useFavoritosStore = create<FavoritosState>()(
  persist(
    (set) => ({
      favoritos: [],
      alternarFavorito: (id) =>
        // Actualización INMUTABLE: nunca se usa push/splice sobre el arreglo actual,
        // siempre se crea un arreglo nuevo (filter o spread).
        set((estado) => ({
          favoritos: estado.favoritos.includes(id)
            ? estado.favoritos.filter((otro) => otro !== id)
            : [...estado.favoritos, id],
        })),
    }),
    {
      name: CLAVE_PERSISTENCIA,
      storage: createJSONStorage(() => localStorage),
      // Solo se persisten los favoritos (las funciones no se guardan).
      partialize: (estado) => ({ favoritos: estado.favoritos }),
      // Al recuperar, se descartan valores inválidos (por ejemplo, si alguien editó
      // el localStorage a mano) para no romper la interfaz.
      merge: (persistido, actual) => {
        const guardados = (persistido as Partial<FavoritosState> | undefined)?.favoritos;
        const favoritos = Array.isArray(guardados) ? guardados.filter((id) => esCriptoAdmitida(id)) : [];
        return { ...actual, favoritos };
      },
    },
  ),
);

// ---- Selectores: cada componente pide SOLO lo que necesita ----

/** ¿Esta criptomoneda es favorita? (devuelve un booleano: el componente solo se
 * vuelve a renderizar si cambia ESE valor). */
export const useEsFavorito = (id: CriptoId) => useFavoritosStore((estado) => estado.favoritos.includes(id));

/** Cantidad de favoritos: es un DATO DERIVADO de la colección, no un estado aparte. */
export const useCantidadFavoritos = () => useFavoritosStore((estado) => estado.favoritos.length);

/** Acción para marcar o desmarcar (la referencia a la función no cambia nunca). */
export const useAlternarFavorito = () => useFavoritosStore((estado) => estado.alternarFavorito);
