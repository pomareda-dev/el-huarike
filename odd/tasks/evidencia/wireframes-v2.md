# Evidencia · fase 0 wireframes grises de la v2

Archivo `Hyig90ji56hAW0vmwhYuD5` · página nueva `05 Wireframes v2` (`2080:2`) · lienzo `lienzo Wireframes v2` (`2080:3`, 3655 × 6902).

Contrato de referencia: `odd/tasks/carta-platos-reportes-dsl.md` §10. La v1 no se toca: `01 Wireframes` (`7:4`) conserva sus 35 hijos y el lienzo `11:2` sigue en 4738 × 34 629.

## Estructura de la página

| Nodo | ID | Medida | Contenido |
| --- | --- | --- | --- |
| `lienzo Wireframes v2` | `2080:3` | 3655 × 6902 | tres columnas con 120 de separación y 80 de padding |
| `col Admin desktop v2` | `2080:4` | 1440 × 6742 | 4 celdas de administración |
| `col Cliente desktop v2` | `2080:8` | 1440 × 1512 | 1 celda de cliente |
| `col Mobile v2` | `2080:12` | 375 × 4304 | 3 celdas mobile |

## Las ocho celdas

| Frame | Celda | Pantalla | Medida | Tamaño de celda |
| --- | --- | --- | --- | --- |
| `admin-carta-desktop` | `2082:2` | `2082:4` | 1440 × 1428 | 1926 |
| `admin-plato-editar-desktop` | `2084:2` | `2084:4` | 1440 × 903 | 1379 |
| `admin-categoria-desktop` | `2085:2` | `2085:4` | 1440 × 651 | 1127 |
| `admin-reportes-desktop` | `2085:145` | `2085:147` | 1440 × 1274 | 1772 |
| `cliente-seleccion-platos-desktop` | `2086:2` | `2086:4` | 1440 × 792 | 1334 |
| `admin-carta-mobile` | `2086:183` | `2086:182` | 375 × 812 | 1288 |
| `cliente-seleccion-platos-mobile` | `2086:286` | `2086:285` | 375 × 812 | 1288 |
| `admin-reportes-mobile` | `2087:17` | `2087:19` | 375 × 812 | 1288 |

Las ocho celdas tienen sus tres piezas: etiqueta con el nombre del frame, frame gris y tarjeta de especificación de 720 con objetivo, rol, estados declarados, decisión de usabilidad y reglas marcadas. Las ocho llevan además su anotación de decisión, **debajo del frame** y con borde discontinuo.

## Contenido construido

- **`admin-carta-desktop`**: 10 platos en 4 categorías (Entradas 3, Fondos 3, Postres 2, Bebidas 2), buscador, filtros de disponibilidad, resumen `10 / 8 / 2` en el subtítulo, paginación `1–10 de 24`. `Arroz con pato` agotado con tres señales: badge `Agotado`, precio atenuado `#8A8A8A` y `Editar` deshabilitado con borde discontinuo.
- **`admin-plato-editar-desktop`**: formulario de cuatro campos (nombre, categoría, precio con prefijo `S/` y ayuda «Con IGV incluido», descripción multilínea), switch de disponibilidad con su etiqueta y su ayuda, columna de 360 con bloque de foto de 326 × 184, vista previa de la tarjeta y card de reglas, pie con `Cancelar` y `Guardar cambios`.
- **`admin-categoria-desktop`**: 4 categorías con asa de orden, conteo, `Renombrar` y `Desactivar`; tarjeta lateral de alta con campo y `Crear`; card de reglas de integridad; `Reordenar` en el pie de la lista.
- **`admin-reportes-desktop`**: 4 KPI (`24`, `86`, `41 % · 78 %`, `3 de 24` con `12 % del día` y badge `Revisar`), gráfico de ocupación con la cifra sobre cada barra (41 % / 78 %) y `Capacidad: 60 por turno`, listado de 6 reservas del día con hora, cliente, personas, mesa y estado, más `Ver todas`.
- **`cliente-seleccion-platos-desktop`**: grid de 2 × 3 tarjetas con foto, categoría, nombre, descripción, precio y acción (contador `− 1 +` o `Agregar`), tarjeta agotada con badge, precio atenuado, botón `No disponible` a ancho completo y «Vuelve a intentarlo mañana»; resumen lateral de 360 con dos `CartRow`, subtotal `S/ 97`, nota de las 2 horas y las dos salidas (`Continuar` y `Reservar sin platos`).
- **`admin-carta-mobile`**: 6 filas de 72 con switch de disponibilidad **y su etiqueta textual** al lado, buscador, chips, `Nuevo plato` y tab bar con `Carta` como ítem alcanzable.
- **`cliente-seleccion-platos-mobile`**: 3 filas con foto de 72 × 72, nombre, descripción, precio y contador; barra inferior pegada al borde (`y=740`, cierra en 812) con `2 platos · S/ 97` y `Continuar`.
- **`admin-reportes-mobile`**: KPI en 2 × 2, gráfico compacto de 118 de alto con las dos cifras, tres reservas del día, tab bar con `Más` activo.

## Defectos encontrados y corregidos

La fase 0 pasó por dos rondas de captura. Los defectos no fueron cosméticos: los cuatro primeros son la misma clase de error.

1. **`FILL` sin padre de ancho fijo (dos veces).** Filas y columnas marcadas `FILL` dentro de contenedores que se ajustaban al contenido colapsaban a cero de ancho: nombres de plato invisibles, badges cortados («Dispo»), botones sin etiqueta. Se corrigió con el orden `appendChild` → `layoutSizingHorizontal='FILL'` y marcando también `FILL` cada fila apilada dentro de una card de ancho fijo. `admin-carta-desktop` se reconstruyó completa.
2. **Misma clase en `admin-plato-editar-desktop` y `admin-categoria-desktop`.** La columna derecha de 360 dejó las cards colapsadas y el texto de reglas en vertical (7 px de ancho). Corregido con `FILL` en las tres cards de la columna y en la card lateral de categorías.
3. **Desborde vertical en `admin-reportes-mobile`.** El contenido empujaba la tab bar fuera de los 812. Se reconstruyó con métricas más ajustadas (chart de 118, paddings de 10, filas de 42) y se verificó por captura: la tab bar queda dentro y `Más` activo.
4. **`No disponible` cortado en la tarjeta agotada.** Precio + badge + botón en la misma fila no entraban en 261 px. El botón pasó a una fila propia a ancho completo.
5. **Anotaciones encima del contenido.** Estaban posicionadas en absoluto dentro del screen y tapaban chips, cards y filas. Se movieron las siete a la celda, debajo del frame, con borde discontinuo y prefijo «Anotación · », que es la convención del contrato para anotaciones de accesibilidad. Queda además como regla para la fase 1.
6. **`layoutPositioning='ABSOLUTE'` y `remove()`.** El primero exige que el padre tenga `layoutMode !== 'NONE'`; el segundo borra el nodo, así que para mover un nodo hay que usar `parent.insertChild(index, node)` sin `remove()`.

## Verificación

- Captura e inspección propia de las ocho pantallas: sin texto recortado, sin columnas en cero, sin botón sin etiqueta, sin desborde del frame.
- Medidas por lectura del canvas, no por la captura: `listCard` 1136 y fila de plato 1134 × 80 en la carta; columna derecha 360 con tres cards de 360; resumen 360; grid de platos 816.
- Paleta: solo la rampa `G` (`#FFFFFF`, `#FAFAFA`, `#F0F0F0`, `#E0E0E0`, `#C7C7C7`, `#A8A8A8`, `#5F5F5F`, `#3F3F3F`, `#242424`, `#111111`). Cero variables de marca y cero instancias del kit en esta página, por diseño.
- Estados: en gris se declaran en la tarjeta de especificación, no se dibujan. La fase de alta fidelidad es la que suma los 5 frames de estado.
- v1 intacta: `01 Wireframes` con sus 35 hijos y el lienzo `11:2` en 4738 × 34 629.

## Desvío registrado

La delegación a subagentes no fue utilizable: los tres workers (`mvq0x8yu-1-pl4s`, `mvq0x8yy-2-bs9e`, `mvq0x8yz-3-k436`) fallaron al arrancar con «assistant reported an error» y cero llamadas de herramienta. No dejaron nodos ni archivos a medias. Las seis celdas restantes se construyeron inline, como en la sesión anterior con el kit de R1. No se reintentó la delegación porque el fallo fue del modelo del subagente, no de la tarea.
