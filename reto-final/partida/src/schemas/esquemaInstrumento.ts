import { z } from 'zod';
import { CATEGORIAS } from '../config';

export const esquemaInstrumento = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  name: z.string().trim().min(2, 'Obligatorio'),
  price: z.string()
    .trim()
    .min(1, 'Ingresa el precio')
    .pipe(z.coerce.number<string>({ error: 'Debe ser un número' }).min(0, 'No puede ser negativo')),
  category: z.enum(CATEGORIAS, { error: 'Elige una opción' }),
});

/** Lo que escribe el formulario */
export type EntradaInstrumento = z.input<typeof esquemaInstrumento>;
/** Lo que sale validado */
export type SalidaInstrumento = z.output<typeof esquemaInstrumento>;
