export type InstrumentCategory = 'cuerda' | 'viento' | 'percusión' | 'teclado';

// Modelo del recurso /instruments de la API (MockAPI)
export interface Instrument {
  id: string;
  name: string;
  description: string;
  brand: string;
  price: number;
  category: InstrumentCategory;
  inStock: boolean;
}

// Lo que se envía en el POST: el id lo asigna el servidor
export type CreateInstrumentPayload = Omit<Instrument, 'id'>;

// Para el PUT: el id va en la URL y los campos editables en el cuerpo
export interface UpdateInstrumentVariables {
  id: string;
  data: CreateInstrumentPayload;
}

// De dónde vienen los datos de la lista: red o caché local (offline)
export type DataSource = 'network' | 'cache';

export interface InstrumentsWithSource {
  items: Instrument[];
  source: DataSource;
}

// ─── Autenticación (semana 8) ─────────────────────────────

/** Tokens que entrega dummyjson al hacer login o refresh */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/** Usuario autenticado que se guarda en el store */
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

/** Respuesta de POST /auth/login: tokens + datos del usuario */
export interface LoginResponse extends AuthTokens, AuthUser {}

/** Respuesta de GET /auth/me: el perfil trae más datos */
export interface MeResponse extends AuthUser {
  age: number;
  phone: string;
}

/** Respuesta de POST /users/add (registro de prueba, no devuelve tokens) */
export interface RegisterResponse {
  id: number;
  username: string;
  email: string;
}

/** Payload decodificado del JWT */
export interface JwtPayload {
  id: number;
  username: string;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}