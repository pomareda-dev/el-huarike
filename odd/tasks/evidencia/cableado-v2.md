# Evidencia · cableado de los flujos nuevos de la v2 (T6)

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`).

## Resultado

| Métrica | Valor |
| --- | --- |
| Nodos con reacciones en la página | 204 (157 de v1 + 47 de la v2) |
| Aristas entre pantallas mapeadas | 40 |
| Pantallas nuevas alcanzables desde algún beginning point | **13 / 13** |
| Beginning points de la página | 10 (5 de v1 + 5 de la v2) |

Beginning points nuevos: `05 Carta editable` (`2096:1112`), `06 Seleccion de platos` (`2101:1566`), `07 Carta mobile` (`2102:1723`), `08 Seleccion mobile` (`2102:1818`), `09 Reportes mobile` (`2102:1902`).

## Transiciones cableadas

| Desde | Acción | Hacia |
| --- | --- | --- |
| `admin-carta-desktop` | Nuevo plato / Editar (×10) | `admin-plato-editar-desktop` |
| `admin-carta-desktop` | Gestionar categorías | `admin-categoria-desktop` |
| `admin-carta-desktop` | Chip «Agotados» | `admin-carta-vacia-desktop` |
| `admin-carta-desktop` | Campo de búsqueda | `admin-carta-cargando-desktop` |
| `admin-carta-desktop` | Sidebar Reportes / Reservas / Calendario / Mesas | `admin-reportes-desktop` y las tres pantallas de v1 |
| `admin-carta-vacia-desktop` | Nuevo plato · chip «Todos» | `admin-plato-editar-desktop` · `admin-carta-desktop` |
| `admin-carta-cargando-desktop` | Nuevo plato · chip «Todos» | editar · carta |
| `admin-plato-editar-desktop` | Guardar cambios | `admin-plato-editar-error-desktop` (validación) |
| `admin-plato-editar-desktop` | Cancelar · Volver | `admin-carta-desktop` |
| `admin-plato-editar-error-desktop` | Guardar (corregido) · Volver | `admin-carta-desktop` |
| `admin-categoria-desktop` | Volver · Nueva categoría · Crear | `admin-carta-desktop` · sidebar a reportes |
| `admin-reportes-desktop` | Fecha 24/10 | `admin-reportes-vacio-desktop` |
| `admin-reportes-vacio-desktop` | Fecha 22/10 | `admin-reportes-desktop` |
| `cliente-seleccion-platos-desktop` | Continuar · Reservar sin platos | `cliente-reserva-nueva-desktop` (v1) |
| `cliente-seleccion-platos-desktop` | Campo de búsqueda | `cliente-seleccion-platos-vacio-desktop` |
| `cliente-seleccion-platos-vacio-desktop` | Limpiar búsqueda · Continuar | selección · `cliente-reserva-nueva-desktop` |
| `admin-carta-mobile` | Nuevo plato | `admin-plato-editar-desktop` |
| `cliente-seleccion-platos-mobile` | Continuar | `cliente-reserva-nueva-mobile` (v1) |
| `admin-reportes-mobile` | Ver todas | `admin-reportes-desktop` |

Todas son `ON_CLICK` con `NAVIGATE` y Smart Animate (`cubic-bezier(.2,.8,.2,1)`, 240 ms), la misma transición que usa v1.

## Defectos encontrados y corregidos

1. **El campo correcto es `actions`, no `action`.** La API rechaza el formato viejo con «Please update the `actions` field instead of the `action` field in order to prevent data loss». El formato de lectura de v1 sigue siendo `action`, así que la auditoría lee `r.actions || [r.action]`.
2. **`page.setFlowStartingPointsAsync` no existe**: los beginning points se asignan directo sobre la propiedad `page.flowStartingPoints`.
3. **Un patch anterior había ocultado todos los botones de `admin-carta-vacia-desktop`**, no solo el del `EmptyState` (el filtro se aplicaba a cualquier instancia de `Button` de la pantalla). Se detectó al cablear: los dos botones no tenían etiqueta. Corregido: solo se oculta el botón que está dentro del `EmptyState`, y los dos «Nuevo plato» vuelven a ser visibles y quedan cableados.
4. **Cuatro pantallas quedaban sin entrada** en la primera pasada: el error de validación, el vacío de búsqueda y las dos mobile que no son de la carta. Se resolvió con dos aristas nuevas (Guardar → error, búsqueda → vacío) y tres beginning points.

## Verificación

- Auditoría estructural de las reacciones: 13/13 pantallas nuevas alcanzables, con 0 o 1 salto desde su entrada y 2 saltos como máximo para los dos estados (error de validación y reportes vacío).
- Ninguna pantalla nueva quedó sin salida: las 13 tienen al menos una reacción de salida.
- Captura de `admin-carta-vacia-desktop` después del arreglo: los dos CTA visibles y el botón heredado del `EmptyState` oculto.
- v1 intacta: sus 157 nodos con reacciones y sus 5 beginning points siguen ahí; las aristas nuevas solo salen de pantallas de la v2 y solo una cruza a v1 (`Continuar` de la selección hacia `cliente-reserva-nueva-*`), que es el flujo que la v2 introduce.

## Pendiente

1. **Hallazgos de R1 sin registrar**: el cableado cubre los flujos nuevos. Los cambios que R1 pida sobre las cuatro pantallas compartidas (reserva, confirmación, detalle de reserva y sidebar) no se aplicaron porque no hay registro de hallazgos en el repo.
2. **Sin auto-navegación**: `admin-carta-cargando-desktop` se entra por clic, no por temporizador. La API de prototipado de Figma no expone esperas encadenadas a una navegación.
3. **Tab bars inertes**: los ítems de la tab bar mobile apuntan a su propia pantalla salvo los que tienen destino real; es la misma limitación que v1 documentó.
