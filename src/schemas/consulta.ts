// Esquema de validación del formulario de consulta con Zod.
import { z } from 'zod';
import { MONEDAS } from '../data/catalogo';

export const esquemaConsulta = z.object({
  // Regla 1: se eliminan los espacios de los extremos y, si se escribió algo,
  // debe tener al menos 2 caracteres. Vacío = mostrar todas.
  busqueda: z
    .string()
    .trim()
    .max(30, 'La búsqueda puede tener como máximo 30 caracteres.')
    .refine((texto) => texto.length === 0 || texto.length >= 2, {
      error: 'Escribí al menos 2 caracteres (sin contar espacios) o dejá el campo vacío para ver todas.',
    }),
  // Regla 2: la moneda debe ser una de las opciones admitidas.
  moneda: z.enum(MONEDAS, { error: 'Elegí una moneda de cotización de la lista.' }),
});

/** Tipo de los datos YA validados (se deduce del esquema, no se escribe a mano). */
export type ConsultaValida = z.infer<typeof esquemaConsulta>;

/** Lee la moneda de un texto (por ejemplo, ?moneda= en la URL); si no es válida usa USD. */
export const esquemaMonedaUrl = z.enum(MONEDAS).catch('usd');
