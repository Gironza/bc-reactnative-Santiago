// src/services/authService.ts
// Llamadas a dummyjson que NO llevan token (login, registro, refresh).
// Usan axios directo, no una instancia con interceptores:
//  - login/registro: todavía no hay token
//  - refresh: si pasara por el interceptor 401 podría entrar en un loop infinito
import axios from 'axios';

import type {
  AuthTokens,
  LoginCredentials,
  LoginResponse,
  RegisterData,
  RegisterResponse,
} from '../types';

export const AUTH_BASE_URL = 'https://dummyjson.com';

// Duración del access token en minutos (dummyjson lo permite configurar)
const TOKEN_EXPIRES_MINS = 30;

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await axios.post<LoginResponse>(`${AUTH_BASE_URL}/auth/login`, {
    username: credentials.username,
    password: credentials.password,
    expiresInMins: TOKEN_EXPIRES_MINS,
  });
  return data;
}

// Registro de prueba: dummyjson simula la creación pero NO guarda el usuario,
// así que después hay que iniciar sesión con un usuario de prueba (emilys).
export async function register(payload: RegisterData): Promise<RegisterResponse> {
  const { data } = await axios.post<RegisterResponse>(`${AUTH_BASE_URL}/users/add`, {
    username: payload.username,
    email: payload.email,
    password: payload.password,
  });
  return data;
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const { data } = await axios.post<AuthTokens>(`${AUTH_BASE_URL}/auth/refresh`, {
    refreshToken,
    expiresInMins: TOKEN_EXPIRES_MINS,
  });
  return data;
}