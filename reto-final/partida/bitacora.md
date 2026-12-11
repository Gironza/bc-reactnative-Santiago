# Bitácora de rescate — Casa Musical

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `instrumentos`,
> `name`, `price` o `category`. Las líneas que empiezan con ">" no cuentan.

## Misión 1

La ficha de Casa Musical reportó tarjetas aplastadas y una estrella sobre el avatar. La corrección manual devolvió el espacio flexible al contenido. La prueba asistida en Expo Web comprobó fila horizontal, inicial centrada en ambos ejes y estrella a la derecha.

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

## Misión 2

En Casa Musical pueden repetirse los nombres de los instrumentos. La corrección manual usa el id como clave y mantiene la búsqueda controlada. En Expo Web una consulta sin coincidencias mostró «Sin resultados» y al borrarla volvieron a mostrarse las tarjetas, sin avisos de claves duplicadas durante la prueba.

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

## Misión 3

La ficha de Casa Musical indicaba que route.params carecía de id. El modelo Instrumento usa un id numérico y el contrato manual de Detalle recibe ese mismo tipo. TypeScript pasó, el primer instrumento abrió su detalle y la pestaña Panel mostró el marcador durante la prueba asistida.

> ¿Qué error de navegación encontraste y cómo lo detectaste?

## Misión 4

En Casa Musical la estrella quedaba igual al marcar un instrumento. El store agregaba el id con push conservando la referencia que observa Zustand. Con un arreglo nuevo, la prueba asistida cambió dos estrellas al instante y al quitar la primera conservó la segunda en Favoritos.

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

## Misión 5

En Casa Musical un instrumento nuevo quedaba fuera del catálogo porque la mutación terminaba sin invalidar la consulta de la lista. Se invalida solo esa clave. La prueba asistida abrió dos detalles con rutas distintas y comprobó que el botón Reintentar recuperó la lista después de un fallo de conexión inducido en el navegador. La prueba de creación de la misión 6 también registró un GET de lista después del POST 201 y mostró el instrumento nuevo sin recargar.

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

## Misión 6

En Casa Musical el formulario enviaba campos vacíos porque useForm carecía de resolver. Se conectó Zod y se valida price como texto antes de convertirlo a número. La prueba asistida mostró mensajes inline sin POST al guardar vacío. Después se creó Ocarina de prueba Casa Musical, name Ocarina de arcilla, price 42000 y category cuerda. La API devolvió 201 y la lista mostró el instrumento sin recargar.

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

## Misión 7

En Casa Musical el arranque borraba los ids de los instrumentos favoritos. Se quitó ese efecto y se conservó el middleware persist con AsyncStorage, la clave fija y partialize para guardar solo ids. La prueba asistida marcó dos instrumentos, recargó Expo Web y encontró ambos en Favoritos.

> ¿Por qué se perdían los favoritos al recargar?

## Misión 8

En Casa Musical Axios enviaba el token sin Bearer y el interceptor volvía a escribirlo así al reintentar. Se corrigió el formato y se mantuvo la protección de un reintento. Tras expirar el token, la prueba asistida observó un detalle con 401, renovación con 200 y un reintento con 200 en la misma sesión.

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

## Misión 9

En Casa Musical los errores 500 podían interrumpir el catálogo porque QueryClient tenía retry desactivado. Se habilitaron tres reintentos de consulta. Con el jefe activo, la prueba asistida recorrió catálogo, detalles y Favoritos. El navegador registró 15 consultas de instrumentos exitosas, cuatro renovaciones y siete recuperaciones automáticas de errores 500. La recuperación más rápida tomó 1615 ms y la más lenta observada, 3390 ms.

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?
