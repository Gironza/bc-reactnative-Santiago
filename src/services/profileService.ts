// src/services/profileService.ts
// Rutas protegidas: van por authApi, que agrega el token y maneja el 401.
import type { MeResponse } from '../types';
import { authApi } from './authApi';

export async function getProfile(): Promise<MeResponse> {
  const { data } = await authApi.get<MeResponse>('/auth/me');
  return data;
}