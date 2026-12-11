import type { CATEGORIAS } from './config';

export type Categoria = (typeof CATEGORIAS)[number];

/** Entidad principal de Casa Musical */
export interface Instrumento {
  id: number;
  nombre: string;
  name: string;
  price: number;
  category: Categoria;
}

export type NuevoInstrumento = Omit<Instrumento, 'id'>;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface Usuario {
  id: number;
  username: string;
  nombre: string;
}

export interface RespuestaLogin extends AuthTokens {
  usuario: Usuario;
}

/** Lo que devuelve GET /reto/estado: el marcador del juego */
export interface EstadoReto {
  dominio: string;
  xp: number;
  maxXp: number;
  nivel: string;
  siguiente: { nivel: string; xp: number } | null;
  misiones: { n: number; titulo: string; emoji: string; ok: boolean; pistas: number }[];
  insignias: { emoji: string; nombre: string }[];
  jefe: { activo: boolean; superado: boolean; minutos: number | null };
}
