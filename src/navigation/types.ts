// ─── Stack de autenticación (sin sesión) ───────────────────
export type AuthStackParamList = {
  // Tras registrarse se vuelve al Login con el usuario creado para mostrar un aviso
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

// ─── Tabs de la app (con sesión) ───────────────────────────
export type AppTabParamList = {
  Home: undefined;
  Favorites: undefined;
  Profile: undefined;
  Settings: undefined;
};

// ─── Stack interno del Catálogo ────────────────────────────
export type HomeStackParamList = {
  HomeList: undefined;
  // El detalle solo recibe lo mínimo; el resto de los datos viene de la API
  HomeDetail: {
    id: string;
    name: string;
  };
  HomeCreate: undefined;
  HomeEdit: {
    id: string;
    name: string;
  };
};