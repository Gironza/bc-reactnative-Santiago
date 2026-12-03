// src/services/authApi.ts
// Instancia Axios para las rutas PROTEGIDAS de dummyjson (ej. /auth/me).
// El catálogo sigue usando src/services/api.ts (MockAPI), que no lleva token.
import axios, { isAxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

import { AUTH_BASE_URL } from './authService';
import { getAccessToken } from './tokenService';

export const authApi = axios.create({
  baseURL: AUTH_BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Enchufe para el refresh ───────────────────────────────
// El store registra aquí su acción refreshTokens (paso 4).
// Debe devolver el nuevo accessToken, o null si no se pudo renovar
// (en ese caso el propio store ya hizo logout).
type RefreshHandler = () => Promise<string | null>;

let refreshHandler: RefreshHandler | null = null;

export function setRefreshHandler(handler: RefreshHandler): void {
  refreshHandler = handler;
}

// Si llegan varios 401 a la vez, todos esperan el MISMO refresh
// en lugar de pedir varios tokens nuevos en paralelo.
let refreshPromise: Promise<string | null> | null = null;

function runRefresh(): Promise<string | null> {
  if (!refreshHandler) return Promise.resolve(null);
  if (!refreshPromise) {
    refreshPromise = refreshHandler().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ─── REQUEST: inyectar el access token ─────────────────────
authApi.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── RESPONSE: 401 → refresh → reintentar una vez ──────────
// _retry marca la petición para no reintentarla en bucle.
type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

authApi.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableConfig;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      if (__DEV__) console.log('[Auth] 401 → renovando access token…');

      const newAccessToken = await runRefresh();
      if (!newAccessToken) {
        // No se pudo renovar: el store ya cerró sesión → se va al Login
        if (__DEV__) console.log('[Auth] No se pudo renovar el token, sesión cerrada');
        return Promise.reject(error);
      }

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      if (__DEV__) console.log('[Auth] Token renovado, reintentando', originalRequest.url);
      return authApi(originalRequest);
    }

    if (__DEV__) {
      console.error('[Auth API Error]', error.response?.status ?? 'sin respuesta', originalRequest.url);
    }
    return Promise.reject(error);
  },
);