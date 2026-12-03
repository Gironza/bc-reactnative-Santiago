// src/hooks/useProfile.ts
import { useQuery } from '@tanstack/react-query';
import { jwtDecode } from 'jwt-decode';

import { getProfile } from '../services/profileService';
import { getAccessToken } from '../services/tokenService';
import { useAuthStore } from '../stores/authStore';
import type { JwtPayload, MeResponse } from '../types';

export interface ProfileData {
  profile: MeResponse;
  /** Cuándo vence el access token actual (null si no se pudo leer) */
  tokenExpiresAt: Date | null;
}

async function fetchProfile(): Promise<ProfileData> {
  // Si el token expiró, el interceptor renueva y reintenta ANTES de que esto retorne
  const profile = await getProfile();

  // Se lee DESPUÉS de la llamada, para mostrar el token vigente (quizá recién renovado)
  const token = await getAccessToken();
  let tokenExpiresAt: Date | null = null;
  if (token) {
    try {
      const payload = jwtDecode<JwtPayload>(token);
      tokenExpiresAt = new Date(payload.exp * 1000); // exp viene en segundos
    } catch {
      tokenExpiresAt = null;
    }
  }

  return { profile, tokenExpiresAt };
}

export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);

  return useQuery({
    // El id en la key: si cambia el usuario, no se mezcla la caché
    queryKey: ['profile', userId],
    queryFn: fetchProfile,
    enabled: userId !== undefined,
  });
}