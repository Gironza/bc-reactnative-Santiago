import { z } from 'zod';

// Login: dummyjson valida las credenciales; aquí solo lo básico
export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'El usuario es obligatorio')
    .max(50, 'Máx. 50 caracteres'),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria')
    .max(100, 'Contraseña demasiado larga'),
});

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Mínimo 3 caracteres')
      .max(30, 'Máx. 30 caracteres')
      .regex(/^[a-zA-Z0-9_.]+$/, 'Solo letras, números, punto y guion bajo'),
    // Primero limpia (trim + minúsculas) y DESPUÉS valida el formato de correo
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email('Ingresa un correo válido')),
    password: z
      .string()
      .min(6, 'Mínimo 6 caracteres')
      .max(100, 'Contraseña demasiado larga'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  // Validación entre campos: el error se pinta en confirmPassword
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

// Input = lo que maneja el formulario; Output = lo que entrega Zod ya validado
export type LoginFormInput = z.input<typeof loginSchema>;
export type LoginFormData = z.output<typeof loginSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormData = z.output<typeof registerSchema>;