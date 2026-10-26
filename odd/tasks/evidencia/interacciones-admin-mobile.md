# Evidencia · Interacciones admin + mobile · `03 Prototipo`

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · regiones B (x=1600) y C (x=3200) + región D nueva (x=4800).
Ejecución de `odd/tasks/prototipo-interacciones.md` (T8/T9). No se tocaron `00 Fundaciones`, `01 Wireframes`, `02 UI Kit` ni la región A (x=0).

**Estado: PARCIAL — bloqueo estructural del destino de navegación.** Se cablearon las 24 reacciones que no dependen de un destino entre pantallas (M1, M2, M3, M4, M6-flechas, overlays de la región D). Toda la navegación entre pantallas (login, sidebar, filas, tab bar, flujos) queda pendiente de una decisión sobre la estructura de contenedores, documentada en §2.

## 1. Reglas aplicadas

- Transición base: `SMART_ANIMATE` + `easing: CUSTOM_CUBIC_BEZIER (0.2, 0.8, 0.2, 1)`, `duration: 0.24`. Overlays: `DISSOLVE` 0.20. Cambio de variante de botón/chip: `SMART_ANIMATE` 0.15.
- `setReactionsAsync` se ejecuta leyendo `node.reactions`, clonando y reescribiendo; cada nodo queda con un máximo de una reacción por tipo de trigger (los triggers distintos se acumulan como interacciones separadas, p. ej. `ON_PRESS` + `ON_CLICK` en "Confirmar reserva").
- Variables resueltas por nombre en la colección `prototipo` (`VariableCollectionId:2049:96`): `mesSeleccionado` `2049:97`, `fechaSeleccionada` `2049:98`, `turnoSeleccionado` `2049:99`, `mesaSeleccionada` `2049:100`, `personas` `2049:101`, `estaLogueado` `2049:102`, `mesDisponible` `2049:103`, `reservaConfirmada` `2049:104`, `vistaCalendario` `2049:105`, `rol` `2049:106`.

## 2. Bloqueo estructural (medido, no supuesto)

Figma sólo acepta como destino de `NAVIGATE` un **frame de nivel superior de la misma página** (o un frame hijo directo de una `SECTION`). Las pantallas de este archivo están anidadas así:

```
página 03 Prototipo
└─ FRAME region-b/admin-desktop (2056:290)      ← contenedor
   └─ FRAME celda/admin-* (7 celdas)            ← contenedor
      └─ FRAME admin-* (pantalla)               ← destino deseado
```

Evidencia observada (el script completo hace rollback; no quedó nodo de prueba):

| Prueba | Resultado observado |
| --- | --- |
| `NAVIGATE` desde un nodo de `admin-login-desktop` a `admin-reservas-lista-desktop` (`2056:1138`) | `Error: Reaction at index 0 was invalid (destination 2056:1138 was rejected … for NAVIGATE actions, destinations must be a different top-level frame on the same page)` |
| FRAME como destino dentro de una `SECTION` (nodos temporales eliminados) | aceptado |
| FRAME a dos niveles `SECTION → FRAME → FRAME` | rechazado |
| `SECTION → SECTION → FRAME` | aceptado |
| `CHANGE_TO` a variante del kit (`Button 2053:204`, `Input 2053:248`, `Chip 2053:309`) | aceptado |
| `OVERLAY` a frame de la región D + `CLOSE` + `AFTER_TIMEOUT` | aceptado |
| `ON_DRAG` con única acción `SET_VARIABLE` | rechazado (una reacción de drag exige una acción `NODE`) |

Consecuencia: **ninguna de las 17 pantallas es hoy un destino válido**, así que el 80% del cableado (§6, filas pendientes) no se puede ejecutar sin cambiar la estructura de contenedores. Los contenedores `region-b`, `region-c` y las 16 celdas no tienen `fills`, `strokes` ni radio: son andamiaje de layout (`layoutMode: VERTICAL`), no superficie visual.

## 3. Región D · overlays creados

| Frame | ID | Posición / tamaño | Contenido |
| --- | --- | --- | --- |
| `overlay-toast-exito` | `2059:802` | x=4800, y=1400 · 420×90 · `fills: []` · `clipsContent: false` | instancia `2059:803` de `Toast` `tono=exito` (`2056:144`) con texto "Reserva confirmada · Tu mesa está guardada" (línea de detalle del toast oculta) |
| `overlay-modal-cancelar` | `2059:813` | x=4800, y=1620 · 420×340 · `fills: []` · `clipsContent: false` | instancia `2059:814` de `Modal` (`2056:411`), que ya trae el efecto `elevacion/overlay` (`S:a70a5490124d071db5a84a0472f7ba6123dbf5c5`); se centra con x=-70 porque el componente mide 560 de ancho |

Ambos son frames sueltos a nivel de página (requisito de `OVERLAY`), sin fondo, en la banda x=4800 libre de la región A y de `ZZ scratch`.

## 4. Registro de reacciones cableadas (§6 del documento)

| Frame origen | Nodo (ID) | Trigger | Acción | Destino / variable | Duración | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| `admin-reserva-nueva-desktop` (`2056:1895`) | `Button` "Confirmar reserva" (`2056:1849`) | `ON_PRESS` | `NODE CHANGE_TO` (M1) | variante `Button` `estilo=primario, estado=hover` (`2053:204`) | 0.15 | cableado |
| `admin-reserva-nueva-desktop` | `Button` "Confirmar reserva" (`2056:1849`) | `ON_CLICK` | `SET_VARIABLE` + `NODE OVERLAY` (M4) | `reservaConfirmada=true` · `overlay-toast-exito` (`2059:802`) | 0.20 | cableado (falta el `NAVIGATE` a lista) |
| `admin-reserva-nueva-desktop` | `Input` Teléfono (`2056:1766`) | `ON_CLICK` | `NODE CHANGE_TO` (M2) | variante `Input` `estado=error` (`2053:248`) | 0.24 | cableado |
| `admin-reserva-detalle-desktop` (`2056:2765`) | `Button` "Cancelar reserva" (`2056:2631`) | `ON_CLICK` | `NODE OVERLAY` | `overlay-modal-cancelar` (`2059:813`) | 0.20 | cableado (falta confirmar → lista) |
| `admin-calendario-desktop` (`2056:1664`) | `Chip` "Mes" (`2056:1175`) | `ON_CLICK` | `SET_VARIABLE` | `vistaCalendario="mes"` | — | cableado |
| `admin-calendario-desktop` | `Chip` "Semana" (`2056:1177`) | `ON_CLICK` | `SET_VARIABLE` | `vistaCalendario="semana"` | — | cableado |
| `admin-calendario-desktop` | flecha mes anterior (`2056:1186`) | `ON_CLICK` | `CONDITIONAL` sobre `mesSeleccionado` (M6) | si `"2024-10"` → `"2024-11"`; si no → `"2024-10"` | — | cableado (falta `CHANGE_TO`: no existe celda de mes alterno) |
| `admin-calendario-desktop` | flecha mes siguiente (`2056:1191`) | `ON_CLICK` | `CONDITIONAL` sobre `mesSeleccionado` (M6) | idem | — | cableado (idem) |
| `cliente-disponibilidad-mobile` (`2056:521`) | `Chip` fecha 21 (`2056:534`) | `ON_CLICK` | `SET_VARIABLE` + `NODE CHANGE_TO` | `fechaSeleccionada="2024-10-21"` · `Chip estado=activo` (`2053:309`) | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Chip` fecha 22 (`2056:538`) | `ON_CLICK` | idem | `fechaSeleccionada="2024-10-22"` · `2053:309` | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Chip` fecha 23 (`2056:542`) | `ON_CLICK` | idem | `fechaSeleccionada="2024-10-23"` · `2053:309` | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Chip` fecha 24 (`2056:546`, ya activo) | `ON_CLICK` | `SET_VARIABLE` | `fechaSeleccionada="2024-10-24"` | — | cableado (sin `CHANGE_TO`: ya es `estado=activo`) |
| `cliente-disponibilidad-mobile` | `Chip` fecha 25 (`2056:550`) | `ON_CLICK` | `SET_VARIABLE` + `NODE CHANGE_TO` | `fechaSeleccionada="2024-10-25"` · `2053:309` | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Chip` fecha 26 (`2056:554`) | `ON_CLICK` | idem | `fechaSeleccionada="2024-10-26"` · `2053:309` | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Select` "Personas" (`2056:556`) | `ON_CLICK` | `SET_VARIABLE` | `personas=4` | — | cableado |
| `cliente-disponibilidad-mobile` | `Chip` 19:00 (`2056:566`) | `ON_CLICK` | `SET_VARIABLE` + `NODE CHANGE_TO` (M3) | `turnoSeleccionado="19:00"` · `Chip estado=activo` (`2053:309`) | 0.15 | cableado |
| `cliente-disponibilidad-mobile` | `Chip` 20:00 (`2056:570`, ya activo) | `ON_CLICK` | `SET_VARIABLE` (M3) | `turnoSeleccionado="20:00"` | — | cableado (sin `CHANGE_TO`: ya es `estado=activo`) |
| `cliente-disponibilidad-mobile` | `Chip` 21:00 (`2056:575`) | `ON_CLICK` | `SET_VARIABLE` + `NODE CHANGE_TO` (M3) | `turnoSeleccionado="21:00"` · `2053:309` | 0.15 | cableado |
| `cliente-reserva-nueva-mobile` (`2056:653`) | `Button` "Confirmar reserva" (`2056:690`) | `ON_PRESS` | `NODE CHANGE_TO` (M1) | `Button 2053:204` | 0.15 | cableado |
| `cliente-reserva-nueva-mobile` | `Button` "Confirmar reserva" (`2056:690`) | `ON_CLICK` | `SET_VARIABLE` + `NODE OVERLAY` (M4) | `reservaConfirmada=true` · `2059:802` | 0.20 | cableado (falta el `NAVIGATE` a confirmación) |
| `overlay-toast-exito` (`2059:802`) | frame del overlay | `AFTER_TIMEOUT` 3000 ms | `CLOSE` | — | — | cableado |
| `overlay-toast-exito` | ícono de cierre `icono/x` (`I2059:803;2056:2448`) | `ON_CLICK` | `CLOSE` | — | — | cableado |
| `overlay-modal-cancelar` (`2059:813`) | `Button` "Cancelar" (`I2059:814;2056:432`) | `ON_CLICK` | `CLOSE` | — | — | cableado |
| `overlay-modal-cancelar` | `Button` "Confirmar" (`I2059:814;2056:434`) | `ON_CLICK` | `CLOSE` | — | — | cableado (falta el `NAVIGATE` a lista) |

## 5. Pendiente (bloqueado por §2)

Todo lo que necesita un destino entre pantallas:

| Flujo | Nodos listos, sin reacción | Destino requerido |
| --- | --- | --- |
| Login admin | `Button` "Ingresar" (`2056:311`) + `CONDITIONAL estaLogueado` + `SET rol="admin"` | `admin-reservas-lista-desktop` (`2056:1138`) / `admin-estado-error-desktop` (`2056:3836`) |
| Sidebar admin (5 pantallas con shell) | Reservas `2056:1105`/`2056:1862`/`2056:2732`/`2056:1631`/`2056:3283`, Calendario `2056:1111`/`2056:1868`/`2056:2738`/`2056:1637`/`2056:3289`, Mesas `2056:1119`/`2056:1876`/`2056:2746`/`2056:1645`/`2056:3297` | `2056:1138`, `2056:1664`, `2056:3316` |
| Lista de reservas | 6 filas (`2056:970`, `990`, `1010`, `1030`, `1050`, `1070`), 6 "Ver" (`2056:985`, `1005`, `1025`, `1045`, `1065`, `1085`), "Nueva reserva" `2056:931`, chip "Pendiente" `2056:956` | `2056:2765`, `2056:1895`, `2056:3822` |
| Calendario | "Nueva reserva" `2056:1181`, "Ver todas las reservas" `2056:1621`, `ON_DRAG` en las 5 semanas (`2056:1205`, `1276`, `1354`, `1432`, `1510`) | `2056:1895`, `2056:1138` |
| Formularios / detalle | "Cancelar" `2056:1851` → lista; "Cancelar reserva" de política `2056:2721` → lista; "Confirmar reserva" → lista; modal "Confirmar" → lista | `2056:1138` |
| Estados | "Limpiar filtros" `2056:3945`, "Nueva reserva" `2056:3834`, "Reintentar" `2056:3947`, "Volver al panel" `2056:3848` | `2056:1138` / `2056:1895` |
| Mobile: tab bar (9 pantallas × 4 ítems) | cliente: `2056:470/479/486/493`, `2056:602/611/618/625`, `2056:694/703/710/717`, `2056:2197/2206/2213/2220` (ver §7), `2056:2297/2306/2313/2320`; admin: `2056:2395/2401/2408`, `2056:3519/3525/3532`, `2056:3671/3677/3684`, `2056:3744/3750/3757` | `cliente-disponibilidad-mobile` (`2056:521`), `cliente-mis-reservas-mobile` (`2056:2252`), `cliente-login-mobile` (`2056:438`), `2056:2348`, `2056:3338`, `2056:3569` |
| Mobile: flujo cliente | "Ingresar" `2056:465` (+`CONDITIONAL estaLogueado`/`rol`), "Elegir mesa" `2056:585/592/599` (+`CONDITIONAL mesDisponible`), "Confirmar reserva" `2056:690` → confirmación, "Ver mis reservas" `2056:2194` | `2056:521`, `2056:653`, `2056:2163`, `2056:2252` |
| Mobile: vacío admin | "Limpiar filtros" `2056:3740` | `2056:2348` |

Elementos ausentes en el archivo (no se inventaron):

1. **"Salir" del topbar admin:** no existe ningún nodo con ese texto en las 8 pantallas admin (búsqueda por texto "salir" en regiones B y C: sólo coinciden dos captions de especificación). La única salida de sesión queda sin cablear; si se autoriza, el candidato existente es el bloque de usuario del sidebar (`2056:1132`, `2056:1889`, `2056:2759`, `2056:1658`, `2056:3310`).
2. **"Detalle":** no existe botón con ese copy; la acción de detalle de la tabla es "Ver" (6 instancias, §5).
3. **Skeleton (M5):** `admin-calendario-desktop` no contiene ningún nodo `Skeleton`; el componente existe en el kit (`2056:403`) pero insertarlo en la pantalla alteraría el layout y `CHANGE_TO` a la grilla real exigiría un variant del mismo component set que no existe.
4. **Celda de mes alterno (noviembre):** no existe; por eso M6 conserva `SET_VARIABLE`/`CONDITIONAL` y no `CHANGE_TO`.
5. **Frame de error de credenciales mobile / estado de alta demanda:** no existen en la región C; los `CONDITIONAL` de login y `mesDisponible` quedan con rama falsa vacía cuando se cableen.

## 6. Conteo de reacciones por frame (estado actual)

| Frame | ID | Reacciones |
| --- | --- | --- |
| `admin-login-desktop` | `2056:291` | 0 |
| `admin-reservas-lista-desktop` | `2056:1138` | 0 |
| `admin-calendario-desktop` | `2056:1664` | 4 |
| `admin-reserva-nueva-desktop` | `2056:1895` | 3 |
| `admin-reserva-detalle-desktop` | `2056:2765` | 1 |
| `admin-mesas-desktop` | `2056:3316` | 0 |
| `admin-estado-vacio-desktop` | `2056:3822` | 0 |
| `admin-estado-error-desktop` | `2056:3836` | 0 |
| `cliente-login-mobile` | `2056:438` | 0 |
| `cliente-disponibilidad-mobile` | `2056:521` | 10 |
| `cliente-reserva-nueva-mobile` | `2056:653` | 2 |
| `cliente-confirmacion-mobile` | `2056:2163` | 0 |
| `cliente-mis-reservas-mobile` | `2056:2252` | 0 |
| `admin-reservas-lista-mobile` | `2056:2348` | 0 |
| `admin-calendario-mobile` | `2056:3338` | 0 |
| `admin-mesas-mobile` | `2056:3569` | 0 |
| `admin-estado-vacio-mobile` | `2056:3721` | 0 |
| `overlay-toast-exito` | `2059:802` | 2 (frame + ícono) |
| `overlay-modal-cancelar` | `2059:813` | 2 (botones) |

Total cableado: **24 reacciones**. Microinteracciones cerradas: M1 (2 botones), M2 (1 campo, admin), M3 (3 franjas + 6 fechas), M4 (2 disparadores + toast con `CLOSE`/`AFTER_TIMEOUT`), M6 parcial (2 flechas).

## 7. Alcanzabilidad (verificación)

Con el bloqueo de §2 **no hay flujo navegable todavía**: desde cualquier pantalla no se puede llegar a otra, así que cada pantalla es hoy un callejón sin salida. La verificación de alcanzabilidad completa (las 17 pantallas alcanzables desde el beginning point sin callejones) queda pendiente y se ejecutará al cerrar el cableado de navegación. Observaciones ya medibles:

- Las pantallas de la región A pertenecen a otro proceso; no se cableó ninguna de sus reacciones.
- `cliente-confirmacion-mobile` sí tiene tab bar (`2056:2196`); el 4.º hijo visible del frame es el toast de diseño (`2056:2227`), no la tab bar.
- `admin-estado-vacio-desktop` sólo se vuelve alcanzable por el chip "Pendiente" de la lista (§5); `admin-estado-error-desktop` por la rama falsa del login admin.

## 8. Ajustes manuales (T9, sin cambios respecto del documento §5)

1. Overlays: seleccionar `2059:802` / `2059:813` → Prototype → Position `Manual`/`Center`, Background `rgba(10,26,38,0.45)`, "Close when clicking outside" activo.
2. Beginning point: `cliente-disponibilidad-desktop` (región A, otro proceso) o `admin-reservas-lista-desktop` como alterno.
3. Presentación: Desktop para 1440 y `Custom size 375×812` para mobile.
4. Dev Mode: verificar spacing/padding/tokens en Inspect.
