// src/stores/authStore.ts
// Estado de autenticación. Los TOKENS nunca entran aquí: viven en SecureStore.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isAxiosError } from 'axios';

import * as authService from '../services/authService';
import { setRefreshHandler } from '../services/authApi';
import { clearTokens, getRefreshToken, saveTokens } from '../services/tokenService';
import type { AuthUser, LoginCredentials, RegisterData, RegisterResponse } from '../types';

interface AuthState {
  // ─── Estado ───
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  /** true cuando persist terminó de leer AsyncStorage */
  hasHydrated: boolean;

  // ─── Acciones ───
  login: (credentials: LoginCredentials) => Promise<void>;
  /** Registro de prueba: NO inicia sesión, solo confirma la creación */
  register: (data: RegisterData) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  /** Devuelve el nuevo accessToken, o null si falló (y cierra sesión) */
  refreshTokens: () => Promise<string | null>;
  clearError: () => void;
}

// Convierte el error de dummyjson en un mensaje para la UI
function getAuthErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return 'No hay conexión con el servidor.';
    if (error.response.status === 400 || error.response.status === 401) {
      return 'Usuario o contraseña incorrectos.';
    }
    return error.response.data?.message ?? `Error ${error.response.status}.`;
  }
  return 'Ocurrió un error inesperado.';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      hasHydrated: false,

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.login(credentials);
          await saveTokens({
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
          });
          set({
            user: {
              id: response.id,
              username: response.username,
              email: response.email,
              firstName: response.firstName,
              lastName: response.lastName,
              image: response.image,
            },
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ error: getAuthErrorMessage(error), isLoading: false });
          throw error; // para que el formulario sepa que falló
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.register(data);
          set({ isLoading: false });
          return response;
        } catch (error) {
          set({ error: getAuthErrorMessage(error), isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        await clearTokens();
        set({ user: null, isAuthenticated: false, error: null, isLoading: false });
      },

      refreshTokens: async () => {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          await get().logout();
          return null;
        }
        try {
          const tokens = await authService.refreshTokens(refreshToken);
          await saveTokens(tokens);
          return tokens.accessToken;
        } catch {
          // El refresh token también expiró o es inválido → sesión terminada
          await get().logout();
          return null;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'casa-musical-auth',
      storage: createJSONStorage(() => AsyncStorage),
      // Solo se persiste lo NO sensible. Los tokens están en SecureStore.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      // Al terminar de leer AsyncStorage: revisar coherencia y avisar que ya cargó
      onRehydrateStorage: () => (state) => {
        void (async () => {
          if (state?.isAuthenticated) {
            const refreshToken = await getRefreshToken();
            if (!refreshToken) {
              await useAuthStore.getState().logout();
            }
          }
          useAuthStore.setState({ hasHydrated: true });
        })();
      },
    },
  ),
);

// Conecta el interceptor 401 de authApi con la acción del store (ver paso 3)
setRefreshHandler(() => useAuthStore.getState().refreshTokens());