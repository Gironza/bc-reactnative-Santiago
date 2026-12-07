<<<<<<< HEAD
# 🎸 Casa Musical — Semana 08

App móvil hecha con **React Native + Expo + TypeScript** que muestra el catálogo de una tienda de instrumentos musicales. En esta semana se agrega **autenticación completa con JWT**: login y registro con formularios validados, tokens guardados de forma cifrada en **SecureStore**, un **store de Zustand** para la sesión, **navegación condicional** entre la zona pública y la app, y un **interceptor de Axios** que renueva el token automáticamente cuando expira.

> Rama: `week-8` · Bootcamp de React Native · Semana 08: Autenticación Completa
=======
# 🎸 Casa Musical — Semana 06

App móvil hecha con **React Native + Expo + TypeScript** que muestra el catálogo de una tienda de instrumentos musicales. En esta semana se agregan **formularios de creación y edición** con **React Hook Form** y **Zod**: validación tipada con mensajes en español, errores inline bajo cada campo, formulario de edición cargado desde la API y un componente `FormField` reutilizable.

> Rama: `week-6` · Bootcamp de React Native · Semana 06: Formularios con React Hook Form + Zod
>>>>>>> origin/week-6

---

## 🧩 Dominio

**Tienda de instrumentos musicales.** El usuario es un **cliente de Casa Musical**: inicia sesión para ver el catálogo, marcar favoritos y consultar su perfil de cliente.

Cada elemento del catálogo es un instrumento con estos campos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | `string` | Identificador único (lo asigna el servidor) |
| `name` | `string` | Nombre del instrumento |
| `description` | `string` | Descripción corta del instrumento |
| `brand` | `string` | Marca |
| `price` | `number` | Precio en COP |
| `category` | `'cuerda' \| 'viento' \| 'percusión' \| 'teclado'` | Categoría |
| `inStock` | `boolean` | Disponibilidad |

| Pantalla | Adaptación al dominio |
|----------|-----------------------|
| **Catálogo** (Home) | Lista de instrumentos de la tienda con TanStack Query (MockAPI) |
| **Perfil** | Datos del cliente (`/auth/me`), **nivel de cliente** ("Músico Plata") y **cantidad de instrumentos favoritos** |

---

## 🔐 Autenticación

### Flujo general

```
Login (usuario + contraseña)
└── POST https://dummyjson.com/auth/login
    └── { accessToken, refreshToken, id, username, email, ... }
        ├── tokens → SecureStore (cifrados)
        └── user + isAuthenticated → authStore (persistido en AsyncStorage)
            └── RootNavigator cambia a las tabs de la app

Petición protegida (GET /auth/me) con Authorization: Bearer <accessToken>
└── si responde 401 → POST /auth/refresh con el refreshToken
    ├── OK    → guarda los tokens nuevos y reintenta la petición
    └── falla → logout → vuelve al Login
```

### API de autenticación (dummyjson)

| Método | Endpoint | Uso en la app |
|--------|----------|---------------|
| `POST` | `/auth/login` | Login → tokens + datos del usuario (`authService.login`) |
| `POST` | `/auth/refresh` | Renueva el access token (`authService.refreshTokens`) |
| `GET` | `/auth/me` | Perfil del usuario autenticado, ruta protegida (`profileService.getProfile`) |
| `POST` | `/users/add` | Registro de prueba (`authService.register`) |

**Credenciales de prueba:** `emilys` / `emilyspass`

> **Sobre el registro:** dummyjson **simula** la creación del usuario pero no lo guarda. Por eso, tras registrarse, la app vuelve al Login con el aviso "Cuenta creada (demo)" y se entra con el usuario de prueba.

### Qué se guarda dónde

| Dato | Dónde | Por qué |
|------|-------|---------|
| `accessToken` y `refreshToken` | **SecureStore** (`tokenService`) | Son sensibles: se cifran con el Keystore (Android) o el Keychain (iOS) |
| `user` e `isAuthenticated` | **Zustand + persist** (AsyncStorage, con `partialize`) | No son secretos; permiten no pedir login cada vez que se abre la app |
| `isLoading`, `error`, `hasHydrated` | Solo memoria (Zustand) | Estado de UI, no tiene sentido persistirlo |

Los tokens **nunca** se guardan en AsyncStorage ni en MMKV.

### `useAuthStore` (`src/stores/authStore.ts`)

| Acción | Qué hace |
|--------|----------|
| `login(credentials)` | Llama a `/auth/login`, guarda los tokens en SecureStore y marca la sesión como activa |
| `register(data)` | Llama a `/users/add` y devuelve el usuario creado (no inicia sesión) |
| `logout()` | Borra los tokens de SecureStore y limpia el estado |
| `refreshTokens()` | Lee el refresh token, pide uno nuevo y lo guarda; si falla, hace `logout()`. Devuelve el nuevo access token o `null` |
| `clearError()` | Limpia el mensaje de error |

- **`partialize`:** solo se persisten `user` e `isAuthenticated`.
- **`hasHydrated`:** persist lee AsyncStorage de forma asíncrona; mientras termina, la app muestra un spinner en vez del Login, para que no "parpadee" la pantalla de login a un usuario que ya tiene sesión.
- **Revisión al arrancar:** si AsyncStorage dice que hay sesión pero en SecureStore ya no hay refresh token, se cierra sesión para no quedar en un estado inconsistente.

### Interceptor 401 (`src/services/authApi.ts`)

- **Instancia separada:** `authApi` habla con dummyjson; el catálogo sigue usando `api.ts` (MockAPI), que no lleva token.
- **Request:** agrega `Authorization: Bearer <accessToken>` leyendo el token de SecureStore.
- **Response:** ante un `401`, pide un token nuevo y **reintenta la petición una sola vez** (marca `_retry` para no entrar en bucle).
- **Un solo refresh a la vez:** si llegan varios 401 juntos, todos esperan la misma renovación.
- **Sin imports circulares:** `authApi` no importa el store; expone `setRefreshHandler()` y el store registra ahí su acción `refreshTokens`.
- **El refresh no pasa por `authApi`:** `authService` usa `axios` directo para login, registro y refresh, así un 401 en el refresh no dispara otro refresh.

---

## 📝 Formularios (React Hook Form + Zod)

Login y Registro reutilizan el componente `FormField` de la semana 6 y se validan con `zodResolver` (`src/schemas/authSchema.ts`), con mensajes en español bajo cada campo.

| Formulario | Campos | Reglas |
|------------|--------|--------|
| **Login** | `username`, `password` | Obligatorios (las credenciales las valida el servidor) |
| **Registro** | `username`, `email`, `password`, `confirmPassword` | Usuario de 3–30 caracteres (letras, números, `.` y `_`), correo válido (se limpia con `trim` y minúsculas antes de validar), contraseña de mínimo 6 y confirmación igual a la contraseña (`refine`) |

- El botón muestra un spinner y los campos se bloquean mientras se envía (`isSubmitting`).
- Si el login falla, aparece "Usuario o contraseña incorrectos." y los campos se conservan.
- Crear y Editar instrumento siguen igual que en la semana 6.

---

## 💾 Persistencia local

*(Sin cambios respecto a la semana 7.)*

| Almacén | Qué guarda |
|---------|------------|
| **MMKV** | Preferencias: orden del catálogo, modo compacto e ítems por página |
| **AsyncStorage** | Caché offline del catálogo, favoritos y la sesión (`user`, `isAuthenticated`) |
| **SecureStore** | Tokens de autenticación y PIN de caja |

---

## 🌐 API del catálogo

El catálogo vive en un recurso `instruments` creado en **[MockAPI](https://mockapi.io/)**.

| Método | Endpoint | Uso en la app |
|--------|----------|---------------|
| `GET` | `/instruments` | Lista del catálogo y de favoritos (`useInstruments`) |
| `GET` | `/instruments/:id` | Detalle y carga del formulario de edición (`useInstrument`) |
| `POST` | `/instruments` | Crear un instrumento (`useCreateInstrument`) |
| `PUT` | `/instruments/:id` | Editar un instrumento (`useUpdateInstrument`) |

### Configuración

Copia `.env.example` como `.env.local` y pega la URL base de tu proyecto en MockAPI:

```bash
EXPO_PUBLIC_API_URL=https://<id-del-proyecto>.mockapi.io
```

`.env.local` está en `.gitignore`: la URL no se sube al repositorio. La API de autenticación (dummyjson) no necesita configuración.

---

<<<<<<< HEAD
## 🔌 Estado del servidor vs estado de UI vs persistencia

| Tipo de dato | Dónde vive |
|--------------|------------|
| Instrumentos (datos de la API) | **TanStack Query** + copia en **AsyncStorage** (caché offline) |
| Perfil del usuario (`/auth/me`) | **TanStack Query** (`useProfile`, key `['profile', userId]`) |
| Sesión (`user`, `isAuthenticated`) | **Zustand** (`authStore`, persistido con AsyncStorage) |
| Tokens | **SecureStore** |
| Ids de favoritos | **Zustand** (`favoritesStore`, persistido con AsyncStorage) |
| Preferencias del usuario | **MMKV** (`usePreferences`) |
| Valores y errores de los formularios | **React Hook Form** |

Al cerrar sesión se borra la caché del perfil (`removeQueries({ queryKey: ['profile'] })`) para que el siguiente usuario no vea datos del anterior.
=======
## 📝 Formularios (React Hook Form + Zod)

Crear y editar un instrumento comparten los mismos campos (`InstrumentFormFields`), el mismo schema y el componente `FormField`.

### Validaciones (`src/schemas/instrumentSchema.ts`)

| Campo | Regla |
|-------|-------|
| `name` | Obligatorio, máx. 80 caracteres (se recorta con `trim`) |
| `brand` | Obligatoria, máx. 40 caracteres |
| `price` | Número entero mayor a 0 (`z.coerce.number()`, el `TextInput` entrega texto) |
| `category` | `cuerda`, `viento`, `percusión` o `teclado` |
| `inStock` | Booleano (Switch) |
| `description` | Opcional, máx. 500 caracteres |

### Cómo está armado

- **`FormField`:** encapsula `Controller` + `TextInput` + mensaje de error. Se reutiliza en todos los campos de texto de Crear y Editar.
- **`InstrumentFormFields`:** agrupa los seis campos (incluye los chips de categoría y el Switch de stock, conectados con `Controller`). Lo usan `CreateScreen` y `EditScreen`.
- **`zodResolver`:** conecta el schema con `useForm`; los errores llegan a `formState.errors` con el mensaje definido en Zod.
- **Tipos sin `any`:** con `z.coerce` el valor de entrada (`price` como texto) y el de salida (`price` como número) son tipos distintos. Por eso se usa `useForm<InstrumentFormInput, unknown, InstrumentFormData>` y `FormField` tipa `control` con los tres genéricos de `Control`.
- **Edición:** el formulario se rellena con `reset()` dentro de un `useEffect`. Se ignora `placeholderData` (la copia provisional de la caché de la lista) y se usa `keepDirtyValues` para que un refetch no pise lo que el usuario ya escribió.
- **Guardar sin cambios:** el botón queda deshabilitado mientras el formulario no esté modificado (`isDirty`).

---

## 🔌 Red y caché (Axios + TanStack Query)

```
src/
├── services/
│   ├── api.ts                  ← Instancia de Axios (baseURL desde .env, timeout, interceptor)
│   └── instrumentsService.ts   ← Funciones puras: fetchInstruments, fetchInstrumentById, createInstrument, updateInstrument
└── hooks/
    └── useInstruments.ts       ← useInstruments · useInstrument · useCreateInstrument · useUpdateInstrument
```

- **Capas separadas:** el servicio habla con la API, el hook envuelve `useQuery`/`useMutation` y las pantallas solo renderizan.
- **`queryKey` centralizada:** `INSTRUMENTS_QUERY_KEY = ['instruments']`, y el detalle usa `['instruments', id]`, de modo que invalidar la lista también refresca los detalles.
- **`QueryClientProvider` en la raíz:** está en `App.tsx`, por fuera del `NavigationContainer`, con `staleTime` de 2 minutos y 1 reintento.
- **Mutaciones con invalidación:** `useCreateInstrument` y `useUpdateInstrument` invalidan `['instruments']` en `onSuccess`, por lo que el catálogo y el detalle se actualizan solos.
- **Errores legibles:** `getErrorMessage` traduce los errores de Axios (sin conexión, timeout, 404, 5xx) a mensajes para el usuario.

### Estado del servidor vs estado de UI

| Tipo de estado | Dónde vive |
|----------------|------------|
| Instrumentos (datos de la API) | **TanStack Query** |
| Ids de favoritos (preferencia del usuario) | **Zustand** (`favoritesStore`, persistido con AsyncStorage) |
| Valores y errores de los formularios | **React Hook Form** |

Zustand guarda solo los **ids**; los datos del instrumento se resuelven desde la caché de la query. No se copia ningún dato de la API dentro del store.
>>>>>>> origin/week-6

---

## 🧭 Arquitectura de navegación

```
<<<<<<< HEAD
NavigationContainer (App.tsx)
└── RootNavigator
    ├── hasHydrated = false      → spinner (cargando sesión)
    ├── isAuthenticated = false  → AuthNavigator (Stack)
    │   ├── Login     → LoginScreen
    │   └── Register  → RegisterScreen
    └── isAuthenticated = true   → AppNavigator (Tabs)  ← botón de logout en el header
        ├── Catálogo → HomeStack (Stack)
        │   ├── HomeList    → HomeScreen
        │   ├── HomeDetail  → DetailScreen ({ id, name })
        │   ├── HomeCreate  → CreateScreen
        │   └── HomeEdit    → EditScreen ({ id, name })
        ├── Favoritos → FavoritesScreen  ← badge con el conteo
        ├── Perfil    → ProfileScreen
        └── Ajustes   → SettingsScreen
=======
NavigationContainer
└── Tab Navigator (RootNavigator)   ← badge con el conteo de favoritos
    ├── Catálogo → HomeStack (Stack Navigator)
    │   ├── HomeList    → HomeScreen (header, búsqueda y lista)
    │   ├── HomeDetail  → DetailScreen ({ id, name })
    │   ├── HomeCreate  → CreateScreen (formulario)
    │   └── HomeEdit    → EditScreen ({ id, name })
    └── Favoritos → FavoritesScreen
>>>>>>> origin/week-6
```

No hay `navigate` después del login ni del logout: al cambiar `isAuthenticated` en el store, `RootNavigator` muestra el navegador correspondiente. Tras registrarse se usa `popTo('Login', { registeredUsername })` (React Navigation 7) para volver al Login con el aviso.

---

## 📱 Pantallas

<table>
  <tr>
    <td align="center">
<<<<<<< HEAD
      <img src="assets/week-8-login.jpg" width="200" alt="Pantalla de inicio de sesión" />
      <br /><sub><b>Login</b></sub>
    </td>
    <td align="center">
      <img src="assets/week-8-registro.jpg" width="200" alt="Pantalla de registro con validaciones" />
      <br /><sub><b>Registro</b></sub>
    </td>
    <td align="center">
      <img src="assets/week-8-perfil.jpg" width="200" alt="Pantalla de perfil del cliente" />
      <br /><sub><b>Perfil</b></sub>
=======
      <img src="assets/week-6-detalle.jpg" width="200" alt="Detalle con botón Editar" />
      <br /><sub><b>Detalle</b></sub>
    </td>
    <td align="center">
      <img src="assets/week-6-create-errores.jpg" width="200" alt="Crear con errores de validación" />
      <br /><sub><b>Crear con errores</b></sub>
    </td>
    <td align="center">
      <img src="assets/week-6-edit.jpg" width="200" alt="Editar un instrumento" />
      <br /><sub><b>Editar</b></sub>
>>>>>>> origin/week-6
    </td>
  </tr>
</table>

<<<<<<< HEAD
- **Login (`LoginScreen`):** usuario y contraseña con validación inline, error del servidor bajo el formulario, pista con el usuario de prueba, enlace a "Crear cuenta" y aviso verde cuando se viene del registro.
- **Registro (`RegisterScreen`):** usuario, correo, contraseña y confirmación con validación inline; al terminar vuelve al Login.
- **Perfil (`ProfileScreen`):** foto, nombre completo, usuario, correo, teléfono y edad desde `/auth/me`; nivel de cliente y cantidad de favoritos; hora de vencimiento del access token (decodificado con `jwt-decode`); pull-to-refresh, estados de carga y error con **Reintentar**, y botón **Cerrar sesión**.
- **Catálogo, Detalle, Crear, Editar, Favoritos y Ajustes:** igual que en la semana 7.
=======
- **Catálogo (`HomeScreen`):** header fijo con botón **+**, búsqueda y lista cargada con `useQuery`. Muestra spinner en la primera carga, un error con botón **Reintentar**, un estado vacío (con y sin búsqueda) y **pull-to-refresh** con `refetch`.
- **Detalle (`DetailScreen`):** recibe solo `{ id, name }` y pide el instrumento con `useInstrument`. Abre al instante con los datos que ya están en la caché de la lista, maneja carga y error con **Reintentar** y tiene el botón **Editar instrumento**.
- **Crear (`CreateScreen`):** formulario con `useForm` + `zodResolver`. Los errores aparecen bajo cada campo al presionar *Crear*, se deshabilitan los campos y el botón mientras se envía, se muestra el error si el POST falla y vuelve al catálogo al terminar.
- **Editar (`EditScreen`):** mismo formulario, con los datos actuales cargados desde la API mediante `reset()`. Guarda con `PUT`, deshabilita *Guardar cambios* mientras no haya modificaciones y vuelve al detalle al terminar.
- **Favoritos (`FavoritesScreen`):** cruza los ids del store con la lista de la API. Espera la carga solo si hay ids guardados e ignora los que ya no existen en la API.
>>>>>>> origin/week-6

---

## ✅ Requisitos implementados

<<<<<<< HEAD
**Autenticación base**
1. `LoginScreen` con `username` y `password`, validación Zod y llamada al store.
2. `RegisterScreen` con `username`, `email`, `password` y confirmación de contraseña.
3. `useAuthStore` con `login()`, `logout()` y `refreshTokens()` (además de `register()` y `clearError()`).
4. Access y refresh token en **SecureStore**; nunca en AsyncStorage ni MMKV.
5. Navegación condicional: `AuthNavigator` si `isAuthenticated === false`, `AppNavigator` si es `true`.
6. `ProfileScreen` con nombre, email y datos del dominio.

**Adaptación al dominio**
7. Catálogo de instrumentos con TanStack Query.
8. Perfil con nivel de cliente y cantidad de instrumentos favoritos.

**Opcionales**
9. Interceptor de Axios que detecta el 401, renueva el token y reintenta la petición.
10. Logout accesible desde el header de las pestañas y desde el Perfil.

TypeScript sin errores de compilación (`pnpm typecheck`).

---

## 🧪 Cómo probar el refresh automático

1. En `src/services/authService.ts` cambia temporalmente `TOKEN_EXPIRES_MINS` a `1`.
2. Inicia sesión: el Perfil muestra que el token vence en 1 minuto.
3. Espera más de 1 minuto y jala el Perfil hacia abajo.
4. En la consola de Metro aparece `[Auth] 401 → renovando access token…` y luego `[Auth] Token renovado, reintentando /auth/me`; el perfil carga y la hora de vencimiento cambia.
5. Devuelve `TOKEN_EXPIRES_MINS` a `30`.
=======
- Instancia de Axios centralizada con `baseURL` desde variable de entorno (`EXPO_PUBLIC_API_URL`), `timeout` e interceptor de respuesta.
- `useQuery` para la lista y para el detalle, con `queryKey` descriptiva en forma de array.
- `useMutation` para crear y para editar, con `invalidateQueries` en `onSuccess`.
- Estados de **carga**, **error** (con reintento) y **vacío** en la lista.
- **Pull-to-refresh** con `onRefresh` + `refreshing={isFetching}`.
- **`FormField` genérico** reutilizado en Crear y Editar.
- **Validación con Zod** (`zodResolver`) y mensajes de error en español bajo cada campo.
- **Formulario de edición** con `reset()` en `useEffect` al llegar los datos del servidor.
- **Estado de carga** en los formularios: botón deshabilitado y spinner mientras se envía.
- Navegación lista → detalle → edición con params tipados, y pantalla de creación.
- Respuestas y formularios tipados (`z.infer`/`z.input`/`z.output`, genéricos de Axios), sin `as any`.
- Sin estado de servidor en Zustand: el store solo guarda ids de favoritos.
- TypeScript sin errores de compilación (`pnpm typecheck`).
>>>>>>> origin/week-6

---

## 🎨 Decisiones de diseño

<<<<<<< HEAD
- **Dos instancias de Axios:** `api.ts` para el catálogo (MockAPI) y `authApi.ts` para las rutas protegidas de dummyjson. Son APIs distintas y el catálogo no necesita token.
- **La lógica de refresh vive en el store:** el interceptor solo llama al `refreshHandler` registrado; así no hay imports circulares entre store, servicios e instancia.
- **Registro honesto:** como dummyjson no guarda usuarios, el registro no inventa tokens falsos (que harían fallar `/auth/me`); confirma la creación y devuelve al Login.
- **`hasHydrated` y revisión al arrancar:** evitan el parpadeo del Login y las sesiones "fantasma" sin tokens.
- **Contraseña del login sin reglas de formato:** las reglas aplican al crear la cuenta; en el login, el servidor es quien valida.
- **Nivel de cliente fijo:** "Músico Plata" es un dato de dominio de demostración; la cantidad de favoritos sí sale del `favoritesStore`.
- **Lo de semanas anteriores se mantiene:** servicio + hook + pantalla, un solo formulario para Crear y Editar, y cada dato local en su almacén.
=======
- **Servicio + hook + pantalla:** cada capa tiene una sola responsabilidad. Las funciones del servicio no conocen React y los componentes no llaman a Axios directamente.
- **Un solo formulario para Crear y Editar:** `InstrumentFormFields` evita duplicar los campos y garantiza que ambas pantallas validen igual.
- **`z.coerce` con tres genéricos:** el `TextInput` entrega texto, así que el precio se convierte a número en Zod. Tipar el formulario con entrada y salida separadas evita recurrir a `any`.
- **`reset` con `keepDirtyValues`:** si llegan datos nuevos del servidor mientras el usuario edita, no se pierden sus cambios.
- **`placeholderData` en el detalle:** si el usuario llega desde la lista, el detalle muestra al instante lo que ya está en caché mientras se confirma con el servidor.
- **Error con datos en caché:** si falla un refetch pero ya hay datos, se conserva la lista y se muestra un aviso, en lugar de reemplazarla por una pantalla de error.
- **Búsqueda en el cliente:** el catálogo es pequeño, así que se filtra con `useMemo` sobre los datos de la query, sin una petición por cada letra.
- **Validación al enviar:** los errores del formulario aparecen al presionar *Crear* o *Guardar*, no mientras el usuario todavía está escribiendo; después se revalidan al editar el campo.
- **URL fuera del código:** la URL de la API vive en `.env.local`, ignorado por git. `.env.example` documenta el formato.
- **Se elimina `mockData.ts`:** los datos iniciales pasan a `scripts/instruments.seed.json`, que solo sirve para poblar la API.
>>>>>>> origin/week-6

---

## 🗂️ Estructura

```
src/
├── components/
│   ├── FormField.tsx              ← Controller + TextInput + error (genérico)
│   ├── InstrumentFormFields.tsx   ← Campos compartidos de Crear y Editar
<<<<<<< HEAD
│   ├── ItemCard.tsx               ← Tarjeta con corazón de favoritos y modo compacto
│   └── LogoutButton.tsx           ← NUEVO: botón de logout del header
├── hooks/
│   ├── useInstruments.ts          ← TanStack Query + caché offline con AsyncStorage
│   ├── usePreferences.ts          ← Preferencias persistidas con MMKV
│   └── useProfile.ts              ← NUEVO: /auth/me + vencimiento del token
=======
│   └── ItemCard.tsx               ← Tarjeta con corazón de favoritos
├── hooks/useInstruments.ts        ← Hooks de TanStack Query
>>>>>>> origin/week-6
├── navigation/
│   ├── RootNavigator.tsx          ← Decide entre Auth y App según la sesión
│   ├── AuthNavigator.tsx          ← NUEVO: Stack de Login y Registro
│   ├── AppNavigator.tsx           ← NUEVO: Tabs (Catálogo, Favoritos, Perfil, Ajustes)
│   └── types.ts                   ← Tipos de los navegadores
<<<<<<< HEAD
├── schemas/
│   ├── authSchema.ts              ← NUEVO: schemas Zod de Login y Registro
│   └── instrumentSchema.ts        ← Schema Zod del instrumento
├── screens/
│   ├── LoginScreen.tsx            ← NUEVO
│   ├── RegisterScreen.tsx         ← NUEVO
│   ├── ProfileScreen.tsx          ← NUEVO
│   ├── CreateScreen.tsx
│   ├── DetailScreen.tsx
│   ├── EditScreen.tsx
│   ├── FavoritesScreen.tsx
│   ├── HomeScreen.tsx
│   └── SettingsScreen.tsx
=======
├── schemas/instrumentSchema.ts    ← Schema Zod y tipos del formulario
├── screens/
│   ├── CreateScreen.tsx           ← useForm + zodResolver + useMutation
│   ├── DetailScreen.tsx           ← Detalle con useInstrument y botón Editar
│   ├── EditScreen.tsx             ← Edición con reset() + useUpdateInstrument
│   ├── FavoritesScreen.tsx        ← Favoritos (ids del store + datos de la API)
│   └── HomeScreen.tsx             ← Header, búsqueda y lista con useInstruments
>>>>>>> origin/week-6
├── services/
│   ├── api.ts                     ← Axios del catálogo (MockAPI) y getErrorMessage
│   ├── instrumentsService.ts      ← Llamadas del catálogo
│   ├── authService.ts             ← NUEVO: login, registro y refresh (sin token)
│   ├── authApi.ts                 ← NUEVO: Axios con Bearer + interceptor 401
│   ├── profileService.ts          ← NUEVO: GET /auth/me
│   └── tokenService.ts            ← NUEVO: wrapper de SecureStore para los tokens
├── storage/mmkv.ts                ← Instancia global de MMKV
├── stores/
│   ├── authStore.ts               ← NUEVO: sesión con Zustand + persist
│   └── favoritesStore.ts          ← Favoritos con Zustand + persist
├── theme/index.ts                 ← COLORS, TYPOGRAPHY, SPACING, RADIUS
<<<<<<< HEAD
└── types/index.ts                 ← Instrument, payloads y tipos de auth
=======
└── types/index.ts                 ← Instrument, InstrumentCategory, payloads
scripts/
├── seed.mjs                       ← Sube los instrumentos iniciales a la API
└── instruments.seed.json          ← Los 12 instrumentos
>>>>>>> origin/week-6
```

---

## 🛠️ Tecnologías

Alineadas al **Expo SDK 57**. El archivo `.npmrc` tiene `save-exact=true` para que pnpm fije las versiones al instalar.

- Expo ~57.0.32, React Native 0.86.3, React 19.2.3 y TypeScript 6.0.3
<<<<<<< HEAD
- **jwt-decode** 4.0.0 (nuevo esta semana)
- **expo-secure-store** y **expo-dev-client** (versiones fijadas por `expo install`)
- **react-native-mmkv** 4.3.2 y **react-native-nitro-modules** 0.36.1
- `@react-native-async-storage/async-storage` 2.2.0
- **React Hook Form** 7.81.0, **Zod** 4.4.3 y **@hookform/resolvers** 5.4.0
- **Axios** 1.18.1 y **TanStack Query** 5.101.2
=======
- **React Hook Form** 7.81.0, **Zod** 4.4.3 y **@hookform/resolvers** 5.4.0
- **Axios** 1.18.1
- **TanStack Query** 5.101.2
>>>>>>> origin/week-6
- React Navigation 7: `native`, `native-stack` y `bottom-tabs`
- Zustand 5.0.14
- pnpm como gestor de paquetes

---

## 🚀 Cómo ejecutar

> ⚠️ **La app necesita un dev build** (MMKV no funciona en Expo Go). Se requiere Android Studio con el SDK de Android 16 (API 36) y JDK 17, y un celular con depuración USB o un emulador.

```bash
pnpm install
cp .env.example .env.local   # luego edita .env.local con la URL de tu API
pnpm expo run:android        # primer build: compila e instala la app de desarrollo
```

En Windows, en lugar de `cp` puedes usar `copy .env.example .env.local`.

Las siguientes veces no hace falta recompilar: abre la app instalada o corre

```bash
pnpm start --dev-client
```

Inicia sesión con `emilys` / `emilyspass`.

Las carpetas `android/` e `ios/` que genera el build local están en `.gitignore`.

Para verificar los tipos:

```bash
pnpm typecheck
```

---

## 🌿 Ramas

| Rama | Contenido |
|------|-----------|
| `week-1` | App de tarjetas con Core Components y Flexbox |
| `week-2` | Lista con búsqueda, `FlatList` y theming |
| `week-3` | Navegación con Tabs y Stack (React Navigation 7) |
| `week-4` | Estado global con Zustand, badge y persistencia |
| `week-5` | Networking con Axios y TanStack Query v5 |
<<<<<<< HEAD
| `week-6` | Formularios con React Hook Form y Zod (Crear y Editar) |
| `week-7` | Persistencia local: MMKV, AsyncStorage y SecureStore |
| `week-8` | Autenticación completa: JWT, SecureStore, auth store, interceptor 401 y navegación condicional |
=======
| `week-6` | Formularios con React Hook Form y Zod (Crear y Editar) |
>>>>>>> origin/week-6
