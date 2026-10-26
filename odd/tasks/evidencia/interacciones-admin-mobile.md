# Evidencia · Interacciones admin + mobile + cliente · `03 Prototipo`

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`).
Ejecución completa de `odd/tasks/prototipo-interacciones.md` (T8/T9) más la decisión **`convertir-a-sections`** (regiones A, B y C).
Alcance tocado: regiones A/B/C (contenedores + reacciones), región D nueva (x=4800) y los 2 frames nuevos del punto 3. No se modificaron `00 Fundaciones`, `01 Wireframes` ni `02 UI Kit`.

**Estado: completo.** 160 reacciones cableadas, 27/27 frames navegables, 0 pantallas inalcanzables desde los 4 beginning points.

## 1. Conversión estructural a SECTION

Motivo: Figma sólo acepta como destino de `NAVIGATE` un frame de nivel superior o hijo directo de una `SECTION`. Las pantallas estaban a dos niveles de `FRAME` (región → celda → pantalla).

| Contenedor original | Tipo nuevo | ID nuevo | Posición / tamaño | Celdas convertidas |
| --- | --- | --- | --- | --- |
| `2056:1160` `A - Cliente desktop` | SECTION | `2062:653` | 0,0 · 1500×9107 | `2062:654` `celda-01-cliente-login` · `2062:655` `celda-02-cliente-disponibilidad` · `2062:656` `celda-03-cliente-reserva-nueva` · `2062:657` `celda-04-cliente-confirmacion` · `2062:658` `celda-05-cliente-mis-reservas` · `2062:659` `celda-06-cliente-alta-demanda` |
| `2056:290` `region-b/admin-desktop` | SECTION | `2062:660` | 1600,0 · 1500×14578 | `2062:661` … `2062:667` (7 celdas originales) + `2062:849` `celda/admin-calendario-cargando-desktop` + `2062:1343` `celda/admin-calendario-noviembre-desktop` |
| `2056:437` `region-c-mobile` | SECTION | `2062:668` | 3200,0 · 420×12671 | `2062:669` … `2062:677` |

Reglas aplicadas: sección creada en la posición absoluta del frame, cada hijo reubicado con `nuevoX = absX_hijo − absX_seccion` y el frame viejo eliminado. Las pantallas quedaron como **hijo directo de la sección de su celda**. Los contenedores eran andamiaje de layout (`fills: 0`, `strokes: 0`, sin radio), así que no hubo cambio visual.

Verificación de posiciones absolutas tras la conversión (muestra de las 23 pantallas):

| Pantalla | ID | `absoluteBoundingBox` | Cadena |
| --- | --- | --- | --- |
| `cliente-login-desktop` | `2056:1686` | 0,48 · 1440×900 | SECTION › SECTION › PAGE |
| `cliente-disponibilidad-desktop` | `2056:2941` | 0,1550 · 1440×1005 | SECTION › SECTION › PAGE |
| `admin-login-desktop` | `2056:291` | 1600,48 · 1440×900 | SECTION › SECTION › PAGE |
| `admin-calendario-desktop` | `2056:1664` | 1600,3126 · 1440×973 | SECTION › SECTION › PAGE |
| `cliente-login-mobile` | `2056:438` | 3200,40 · 375×812 | SECTION › SECTION › PAGE |
| `admin-estado-vacio-mobile` | `2056:3721` | 3200,11386 · 375×812 | SECTION › SECTION › PAGE |

Las 23 pantallas conservaron exactamente su coordenada previa (los valores coinciden con los registrados en `evidencia/admin-desktop.md` y `evidencia/mobile.md`).

**Título de sección:** la API no expone ocultar el rótulo automático (`SectionNode.sectionContentsHidden` marca “contenido oculto”, no el título). Las secciones conservan el nombre del contenedor original (`A - Cliente desktop`, `region-b/admin-desktop`, `region-c-mobile`, `celda/...`). Ocultar el rótulo queda como ajuste manual opcional.

## 2. Restricciones de API verificadas (medidas)

| Operación | Resultado observado |
| --- | --- |
| `NAVIGATE` a pantalla dentro de FRAME anidado | `destination … was rejected … destinations must be a different top-level frame` |
| `NAVIGATE` a pantalla dentro de SECTION anidada en SECTION | aceptado |
| `NAVIGATE` de una pantalla a sí misma (ítem de sidebar/tab activo) | rechazado → esos ítems quedan sin reacción (§9.5) |
| `CHANGE_TO` a variante del mismo component set (Button/Input/Chip) | aceptado |
| `CHANGE_TO` de frame a frame (pantalla → pantalla) | rechazado → M5/M6 usan `NAVIGATE` + `SMART_ANIMATE` |
| `ON_DRAG` con una única acción `NODE` | aceptado |
| `ON_DRAG` con `SET_VARIABLE` + `NODE`, o dos interacciones `ON_DRAG` | rechazado |
| `page.flowStartingPoints = [...]` | **aceptado** (aunque el typings lo declara `ReadonlyArray`) |
| `OVERLAY` a frame suelto de la región D + `CLOSE` + `AFTER_TIMEOUT` | aceptado |

Transición configurada, serializada desde una reacción real (`2056:311`, login admin → lista):

```json
{"type":"NODE","destinationId":"2056:1138","navigation":"NAVIGATE",
 "transition":{"type":"SMART_ANIMATE",
 "easing":{"type":"CUSTOM_CUBIC_BEZIER","easingFunctionCubicBezier":{"x1":0.2,"y1":0.8,"x2":0.2,"y2":1}},
 "duration":0.24}}
```

## 3. Frames nuevos (punto 3)

| Frame | ID | Celda / etiqueta / spec | Cambios |
| --- | --- | --- | --- |
| `admin-calendario-cargando-desktop` | `2062:851` | celda `2062:849` (y=11532) · etiqueta `2062:850` · spec 720 `2062:1324` | clon del calendario; 5 semanas eliminadas y reemplazadas por 5 `Skeleton` (`2062:1899`, `2062:1903`, `2062:1907`, `2062:1911`, `2062:1915`); en `card/detalle-dia` 8 filas ocultas y 4 `Skeleton` (`2062:1919`, `2062:1923`, `2062:1927`, `2062:1931`) |
| `admin-calendario-noviembre-desktop` | `2062:1345` | celda `2062:1343` (y=13095) · etiqueta `2062:1344` · spec 720 `2062:1818` | rótulo `Noviembre 2024` (`2062:1395`), subtítulo `Noviembre 2024 · 61% de ocupación promedio` (`2062:1383`), media `61%` (`2062:1399`); semana del 1–7 (`2062:1479`) con ocupación reducida: `2062:1484` 5/12→3/12, `2062:1495` 6/12→4/12, `2062:1506` 7/12→5/12, `2062:1517` 9/16→7/16, `2062:1528` 11/16→9/16, `2062:1539` 12/16→10/16, `2062:1550` 16/16→14/16; ficha del día `2062:1787` `Domingo 24 de noviembre` |

Ambos usan la convención existente (celda 1500 con etiqueta `ui/etiqueta` + pantalla + spec card de 720). Región B creció de 11452 a 14578 para alojarlas.

## 4. Región D · overlays

| Frame | ID | Tamaño | Contenido |
| --- | --- | --- | --- |
| `overlay-toast-exito` | `2059:802` | 420×90 · `fills: []` | `Toast tono=exito` (`2056:144`) instancia `2059:803`, texto `Reserva confirmada · Tu mesa está guardada` (línea de detalle oculta) |
| `overlay-modal-cancelar` | `2059:813` | **560×340** (redimensionado desde 420) · `fills: []` | `Modal` (`2056:411`) instancia `2059:814` en `x=0`, `y=0`; conserva el efecto `elevacion/overlay` |

## 5. Registro de reacciones (§6 del documento)

### Cliente desktop (región A)

| Frame origen | Nodo (ID) | Trigger | Acción | Destino / variable | Duración |
| --- | --- | --- | --- | --- | --- |
| `cliente-login-desktop` (`2056:1686`) | `Button` "Ingresar" (`2056:1730`) | `ON_CLICK` | `CONDITIONAL estaLogueado` → `SET estaLogueado=true` + `SET rol="cliente"` + `NODE NAVIGATE`; rama falsa sin destino | `cliente-disponibilidad-desktop` (`2056:2941`) | 0.24 |
| `cliente-login-desktop` | bloque de marca (`2056:1690`) | `ON_CLICK` | `NAVIGATE` | `2056:2941` | 0.24 |
| `cliente-disponibilidad-desktop` (`2056:2941`) | `Button` "Continuar" (`2056:4105`) | `ON_CLICK` | `CONDITIONAL mesDisponible` → `SET mesaSeleccionada="Mesa 4"` + `NAVIGATE`; rama falsa `NAVIGATE` | `2057:582` / `2058:895` (alta demanda) | 0.24 |
| `cliente-disponibilidad-desktop` | chips fecha "Hoy" `2056:3955` · "Mañana" `2056:3957` · "Esta semana" `2056:3959` | `ON_CLICK` | `SET fechaSeleccionada` + `CHANGE_TO Chip estado=activo` (el activo sólo setea) | `2024-10-24` / `2024-10-25` / `2024-10-20` · `2053:309` | 0.15 |
| `cliente-disponibilidad-desktop` | chips hora `2056:3986` 12:00 · `2056:3990` 13:00 · `2056:3996` 19:00 · `2056:4000` 20:00 | `ON_CLICK` | `SET turnoSeleccionado` + `CHANGE_TO` (los inactivos) | `2053:309` | 0.15 |
| `cliente-disponibilidad-desktop` | chips personas `2056:3973` / `2056:3975` / `2056:3977` | `ON_CLICK` | `SET personas` | 2 / 4 / 6 | — |
| `cliente-disponibilidad-desktop` | `Button` "Ingresar" (`2056:2954`) | `ON_CLICK` | `NAVIGATE` | `cliente-login-desktop` (`2056:1686`) | 0.24 |
| `cliente-reserva-nueva-desktop` (`2057:582`) | `Button` "Confirmar reserva" (`2057:835`) | `ON_PRESS` | `CHANGE_TO` (M1) | `Button` `2053:204` | 0.15 |
| `cliente-reserva-nueva-desktop` | `Button` "Confirmar reserva" (`2057:835`) | `ON_CLICK` | `SET reservaConfirmada=true` + `OVERLAY` (M4) + `NAVIGATE` | `2059:802` · `2057:867` | 0.20 / 0.24 |
| `cliente-reserva-nueva-desktop` | `Button` "Volver a disponibilidad" (`2057:837`) | `ON_CLICK` | `NAVIGATE` | `2056:2941` | 0.24 |
| `cliente-reserva-nueva-desktop` | marca `2057:587` · `Button` "Ingresar" `2057:595` | `ON_CLICK` | `NAVIGATE` | `2056:2941` · `2056:1686` | 0.24 |
| `cliente-confirmacion-desktop` (`2057:867`) | "Ver mis reservas" `2057:914` · "Hacer otra reserva" `2057:916` | `ON_CLICK` | `NAVIGATE` | `2058:618` · `2056:2941` | 0.24 |
| `cliente-confirmacion-desktop` | marca `2057:872` · `Button` "Ingresar" `2057:880` | `ON_CLICK` | `NAVIGATE` | `2056:2941` · `2056:1686` | 0.24 |
| `cliente-mis-reservas-desktop` (`2058:618`) | marca `2058:623` · `Button` "Ingresar" `2058:631` | `ON_CLICK` | `NAVIGATE` | `2056:2941` · `2056:1686` | 0.24 |
| `cliente-alta-demanda-desktop` (`2058:895`) | "Ver horarios de 21:00" `2058:934` | `ON_CLICK` | `NAVIGATE` (CTA de vuelta) | `2056:2941` | 0.24 |
| `cliente-alta-demanda-desktop` | chips `2058:930` 21:00 · `2058:932` 21:30 | `ON_CLICK` | `SET turnoSeleccionado` + `CHANGE_TO` (el activo sólo setea) | `2053:309` | 0.15 |
| `cliente-alta-demanda-desktop` | marca `2058:900` · `Button` "Ingresar" `2058:908` | `ON_CLICK` | `NAVIGATE` | `2056:2941` · `2056:1686` | 0.24 |

### Admin desktop (región B)

| Frame origen | Nodo (ID) | Trigger | Acción | Destino / variable | Duración |
| --- | --- | --- | --- | --- | --- |
| `admin-login-desktop` (`2056:291`) | `Button` "Ingresar" (`2056:311`) | `ON_CLICK` | `CONDITIONAL estaLogueado` → `SET estaLogueado=true` + `SET rol="admin"` + `NAVIGATE`; rama falsa `NAVIGATE` | `2056:1138` / `2056:3836` | 0.24 |
| Sidebar (5 pantallas con shell) | Reservas: `2056:1631`, `2056:1862`, `2056:2732`, `2056:3283` | `ON_CLICK` | `NAVIGATE` | `admin-reservas-lista-desktop` (`2056:1138`) | 0.24 |
| Sidebar | Calendario: `2056:1111` (lista) | `ON_CLICK` | `NAVIGATE` (M5) | `admin-calendario-cargando-desktop` (`2062:851`) | 0.24 |
| Sidebar | Calendario: `2056:1637`, `2056:1868`, `2056:2738`, `2056:3289` | `ON_CLICK` | `NAVIGATE` | `admin-calendario-desktop` (`2056:1664`) | 0.24 |
| Sidebar | Mesas: `2056:1119`, `2056:1645`, `2056:1876`, `2056:2746`, `2056:3297` | `ON_CLICK` | `NAVIGATE` | `admin-mesas-desktop` (`2056:3316`) | 0.24 |
| Sidebar (cierre de sesión, §9.1) | bloque usuario: `2056:1132`, `2056:1658`, `2056:1889`, `2056:2759`, `2056:3310` | `ON_CLICK` | `NAVIGATE` | `admin-login-desktop` (`2056:291`) | 0.24 |
| `admin-reservas-lista-desktop` (`2056:1138`) | filas `2056:970`, `990`, `1010`, `1030`, `1050`, `1070` | `ON_CLICK` | `NAVIGATE` | `admin-reserva-detalle-desktop` (`2056:2765`) | 0.24 |
| `admin-reservas-lista-desktop` | "Ver" `2056:985`, `1005`, `1025`, `1045`, `1065`, `1085` | `ON_CLICK` | `NAVIGATE` | `2056:2765` | 0.24 |
| `admin-reservas-lista-desktop` | `Button` "Nueva reserva" (`2056:931`) | `ON_CLICK` | `NAVIGATE` | `admin-reserva-nueva-desktop` (`2056:1895`) | 0.24 |
| `admin-reservas-lista-desktop` | `Chip` "Pendiente" (`2056:956`) | `ON_CLICK` | `NAVIGATE` | `admin-estado-vacio-desktop` (`2056:3822`) | 0.24 |
| `admin-calendario-desktop` (`2056:1664`) | `Button` "Nueva reserva" `2056:1181` · "Reservar en 20:30" `2056:3939` | `ON_CLICK` | `NAVIGATE` | `2056:1895` | 0.24 |
| `admin-calendario-desktop` | "Ver todas las reservas" (`2056:1621`) | `ON_CLICK` | `NAVIGATE` | `2056:1138` | 0.24 |
| `admin-calendario-desktop` | flechas mes `2056:1186` / `2056:1191` | `ON_CLICK` | `SET mesSeleccionado="2024-11"` + `NAVIGATE` (M6) | `admin-calendario-noviembre-desktop` (`2062:1345`) | 0.24 |
| `admin-calendario-desktop` | semanas `2056:1205`, `1276`, `1354`, `1432`, `1510` | `ON_DRAG` | `NAVIGATE` (M6, §9.4) | `2062:1345` | 0.24 |
| `admin-calendario-desktop` | chips `2056:1175` "Mes" · `2056:1177` "Semana" | `ON_CLICK` | `SET vistaCalendario` | `"mes"` / `"semana"` | — |
| `admin-calendario-cargando-desktop` (`2062:851`) | frame completo | `AFTER_TIMEOUT` 1200 ms | `NAVIGATE` (M5) | `admin-calendario-desktop` (`2056:1664`) | 0.24 |
| `admin-calendario-cargando-desktop` | sidebar `it[0..2]` (`Reservas`/`Calendario`/`Mesas`), bloque usuario `2062:873`, `Button` "Nueva reserva", "Ver todas las reservas" | `ON_CLICK` | `NAVIGATE` | `2056:1138` / `2056:1664` / `2056:3316` / `2056:291` / `2056:1895` / `2056:1138` | 0.24 |
| `admin-calendario-noviembre-desktop` (`2062:1345`) | flechas `2062:1393` / `2062:1396` | `ON_CLICK` | `SET mesSeleccionado="2024-10"` + `NAVIGATE` (M6) | `2056:1664` | 0.24 |
| `admin-calendario-noviembre-desktop` | semanas `2062:1408`, `1479`, `1557`, `1635`, `1713` | `ON_DRAG` | `NAVIGATE` (M6) | `2056:1664` | 0.24 |
| `admin-calendario-noviembre-desktop` | sidebar (Reservas/Calendario/Mesas), bloque usuario `2062:1367`, `Button` "Nueva reserva" `2062:1389`, "Reservar en 20:30" `2062:1816`, "Ver todas las reservas" `2062:1817` | `ON_CLICK` | `NAVIGATE` | `2056:1138` / `2056:1664` / `2056:3316` / `2056:291` / `2056:1895` / `2056:1138` | 0.24 |
| `admin-reserva-nueva-desktop` (`2056:1895`) | `Button` "Confirmar reserva" (`2056:1849`) | `ON_PRESS` | `CHANGE_TO` (M1) | `Button` `2053:204` | 0.15 |
| `admin-reserva-nueva-desktop` | `Button` "Confirmar reserva" (`2056:1849`) | `ON_CLICK` | `SET reservaConfirmada=true` + `OVERLAY` (M4) + `NAVIGATE` | `2059:802` · `2056:1138` | 0.20 / 0.24 |
| `admin-reserva-nueva-desktop` | `Input` Teléfono (`2056:1766`) | `ON_CLICK` | `CHANGE_TO` (M2) | `Input estado=error` `2053:248` | 0.24 |
| `admin-reserva-nueva-desktop` | `Button` "Cancelar" (`2056:1851`) | `ON_CLICK` | `NAVIGATE` | `2056:1138` | 0.24 |
| `admin-reserva-detalle-desktop` (`2056:2765`) | `Button` "Cancelar reserva" (`2056:2631`) | `ON_CLICK` | `OVERLAY` | `overlay-modal-cancelar` (`2059:813`) | 0.20 |
| `admin-reserva-detalle-desktop` | `Button` "Cancelar reserva" de política (`2056:2721`) | `ON_CLICK` | `NAVIGATE` | `2056:1138` | 0.24 |
| `admin-reserva-detalle-desktop` | `Button` "Editar" (`2056:3941`) | `ON_CLICK` | `NAVIGATE` | `2056:1895` | 0.24 |
| `admin-mesas-desktop` (`2056:3316`) | sidebar (3 ítems) | `ON_CLICK` | `NAVIGATE` | `2056:1138` / `2056:1664` | 0.24 |
| `admin-estado-vacio-desktop` (`2056:3822`) | "Limpiar filtros" `2056:3945` · "Nueva reserva" `2056:3834` | `ON_CLICK` | `NAVIGATE` | `2056:1138` · `2056:1895` | 0.24 |
| `admin-estado-error-desktop` (`2056:3836`) | "Reintentar" `2056:3947` · "Volver al panel" `2056:3848` | `ON_CLICK` | `NAVIGATE` | `2056:1138` | 0.24 |
| `overlay-toast-exito` (`2059:802`) | frame | `AFTER_TIMEOUT` 3000 ms | `CLOSE` | — | — |
| `overlay-toast-exito` | ícono `icono/x` `I2059:803;2056:2448` | `ON_CLICK` | `CLOSE` | — | — |
| `overlay-modal-cancelar` (`2059:813`) | `Button` "Cancelar" `I2059:814;2056:432` | `ON_CLICK` | `CLOSE` | — | — |
| `overlay-modal-cancelar` | `Button` "Confirmar" `I2059:814;2056:434` | `ON_CLICK` | `CLOSE` + `NAVIGATE` | `2056:1138` | 0.24 |

### Mobile (región C)

| Frame origen | Nodo (ID) | Trigger | Acción | Destino / variable | Duración |
| --- | --- | --- | --- | --- | --- |
| `cliente-login-mobile` (`2056:438`) | `Button` "Ingresar" (`2056:465`) | `ON_CLICK` | `CONDITIONAL estaLogueado` → `SET estaLogueado=true` + `SET rol="cliente"` + `NAVIGATE` | `cliente-disponibilidad-mobile` (`2056:521`) | 0.24 |
| `cliente-login-mobile` | logo `2056:448` · tab Inicio `2056:470` · Disponibilidad `2056:479` · Mis reservas `2056:486` | `ON_CLICK` | `NAVIGATE` | `2056:521` / `2056:521` / `2056:521` / `2056:2252` | 0.24 |
| `cliente-disponibilidad-mobile` (`2056:521`) | `Button` "Elegir mesa" `2056:585`, `2056:592`, `2056:599` | `ON_CLICK` | `CONDITIONAL mesDisponible` → `SET mesaSeleccionada="Mesa 4"` + `NAVIGATE` | `cliente-reserva-nueva-mobile` (`2056:653`) | 0.24 |
| `cliente-disponibilidad-mobile` | chips fecha `2056:534`, `538`, `542`, `546`, `550`, `554` | `ON_CLICK` | `SET fechaSeleccionada` + `CHANGE_TO Chip estado=activo` | `2053:309` | 0.15 |
| `cliente-disponibilidad-mobile` | chips hora `2056:566` 19:00 · `2056:570` 20:00 · `2056:575` 21:00 | `ON_CLICK` | `SET turnoSeleccionado` + `CHANGE_TO` (M3) | `2053:309` | 0.15 |
| `cliente-disponibilidad-mobile` | `Select` "Personas" (`2056:556`) | `ON_CLICK` | `SET personas=4` | — | — |
| `cliente-disponibilidad-mobile` | tab Mis reservas `2056:618` · Cuenta `2056:625` | `ON_CLICK` | `NAVIGATE` | `2056:2252` · `2056:438` | 0.24 |
| `cliente-reserva-nueva-mobile` (`2056:653`) | `Button` "Confirmar reserva" (`2056:690`) | `ON_PRESS` | `CHANGE_TO` (M1) | `Button` `2053:204` | 0.15 |
| `cliente-reserva-nueva-mobile` | `Button` "Confirmar reserva" (`2056:690`) | `ON_CLICK` | `SET reservaConfirmada=true` + `OVERLAY` (M4) + `NAVIGATE` | `2059:802` · `cliente-confirmacion-mobile` (`2056:2163`) | 0.20 / 0.24 |
| `cliente-reserva-nueva-mobile` | tabs Inicio `2056:694` · Disponibilidad `2056:703` · Mis reservas `2056:710` · Cuenta `2056:717` | `ON_CLICK` | `NAVIGATE` | `2056:521`, `2056:521`, `2056:2252`, `2056:438` | 0.24 |
| `cliente-confirmacion-mobile` (`2056:2163`) | "Ver mis reservas" (`2056:2194`) | `ON_CLICK` | `NAVIGATE` | `cliente-mis-reservas-mobile` (`2056:2252`) | 0.24 |
| `cliente-confirmacion-mobile` | tabs `2056:2197`, `2206`, `2213`, `2220` | `ON_CLICK` | `NAVIGATE` | `2056:521`, `2056:521`, `2056:2252`, `2056:438` | 0.24 |
| `cliente-mis-reservas-mobile` (`2056:2252`) | tabs `2056:2297`, `2306`, `2320` | `ON_CLICK` | `NAVIGATE` | `2056:521`, `2056:521`, `2056:438` | 0.24 |
| `admin-reservas-lista-mobile` (`2056:2348`) | tabs Calendario `2056:2401` · Mesas `2056:2408` | `ON_CLICK` | `NAVIGATE` | `2056:3338` · `2056:3569` | 0.24 |
| `admin-reservas-lista-mobile` | `Input` "Buscar" (`2056:2356`) | `ON_CLICK` | `NAVIGATE` (§9.6) | `admin-estado-vacio-mobile` (`2056:3721`) | 0.24 |
| `admin-calendario-mobile` (`2056:3338`) | tabs Reservas `2056:3519` · Mesas `2056:3532` | `ON_CLICK` | `NAVIGATE` | `2056:2348` · `2056:3569` | 0.24 |
| `admin-mesas-mobile` (`2056:3569`) | tabs Reservas `2056:3671` · Calendario `2056:3677` | `ON_CLICK` | `NAVIGATE` | `2056:2348` · `2056:3338` | 0.24 |
| `admin-estado-vacio-mobile` (`2056:3721`) | "Limpiar filtros" (`2056:3740`) | `ON_CLICK` | `NAVIGATE` | `2056:2348` | 0.24 |
| `admin-estado-vacio-mobile` | tabs Reservas `2056:3744` · Calendario `2056:3750` · Mesas `2056:3757` | `ON_CLICK` | `NAVIGATE` | `2056:2348` · `2056:3338` · `2056:3569` | 0.24 |

## 6. Conteo de reacciones por frame

| Frame | ID | Reacciones |
| --- | --- | --- |
| `cliente-login-desktop` | `2056:1686` | 2 |
| `cliente-disponibilidad-desktop` | `2056:2941` | 12 |
| `cliente-reserva-nueva-desktop` | `2057:582` | 5 |
| `cliente-confirmacion-desktop` | `2057:867` | 4 |
| `cliente-mis-reservas-desktop` | `2058:618` | 2 |
| `cliente-alta-demanda-desktop` | `2058:895` | 5 |
| `admin-login-desktop` | `2056:291` | 1 |
| `admin-reservas-lista-desktop` | `2056:1138` | 17 |
| `admin-calendario-desktop` | `2056:1664` | 15 |
| `admin-reserva-nueva-desktop` | `2056:1895` | 8 |
| `admin-reserva-detalle-desktop` | `2056:2765` | 7 |
| `admin-mesas-desktop` | `2056:3316` | 3 |
| `admin-estado-vacio-desktop` | `2056:3822` | 2 |
| `admin-estado-error-desktop` | `2056:3836` | 2 |
| `admin-calendario-cargando-desktop` | `2062:851` | 10 |
| `admin-calendario-noviembre-desktop` | `2062:1345` | 16 |
| `cliente-login-mobile` | `2056:438` | 5 |
| `cliente-disponibilidad-mobile` | `2056:521` | 15 |
| `cliente-reserva-nueva-mobile` | `2056:653` | 6 |
| `cliente-confirmacion-mobile` | `2056:2163` | 5 |
| `cliente-mis-reservas-mobile` | `2056:2252` | 3 |
| `admin-reservas-lista-mobile` | `2056:2348` | 3 |
| `admin-calendario-mobile` | `2056:3338` | 2 |
| `admin-mesas-mobile` | `2056:3569` | 2 |
| `admin-estado-vacio-mobile` | `2056:3721` | 4 |
| `overlay-toast-exito` | `2059:802` | 2 |
| `overlay-modal-cancelar` | `2059:813` | 2 |

**Total: 160 reacciones** en 27 frames.

Microinteracciones: **M1** en 3 botones "Confirmar reserva" (admin, mobile, cliente desktop) · **M2** en el `Input` Teléfono de `admin-reserva-nueva-desktop` (base → error) · **M3** en chips de franja horaria (3 desktop + 3 mobile) y de fecha (3 desktop + 6 mobile) · **M4** en los 3 "Confirmar reserva" con `SET reservaConfirmada` + overlay y toast con `CLOSE`/`AFTER_TIMEOUT` · **M5** en el par cargando → calendario real · **M6** en 4 flechas y 10 filas de semana (5 por mes).

## 7. Alcanzabilidad verificada

`page.flowStartingPoints` quedó fijado por API con cuatro flujos:

| Flujo | Beginning point | ID | Frames alcanzables |
| --- | --- | --- | --- |
| 01 Cliente desktop | `cliente-disponibilidad-desktop` | `2056:2941` | 9 |
| 02 Admin desktop | `admin-login-desktop` | `2056:291` | 14 |
| 03 Cliente mobile | `cliente-login-mobile` | `2056:438` | 8 |
| 04 Admin mobile | `admin-reservas-lista-mobile` | `2056:2348` | 4 |

BFS sobre las reacciones `NAVIGATE`/`OVERLAY` de los 27 frames: **27 de 27 frames alcanzables, 0 inalcanzables**. Los únicos destinos que no son frames son las 3 variantes del kit usadas por `CHANGE_TO` (`2053:204` Button hover, `2053:248` Input error, `2053:309` Chip activo). `prototypeStartNode` resuelve a `cliente-disponibilidad-desktop`.

Callejones sin salida: ninguno. El único frame sin acción `NODE` es `overlay-toast-exito`, que cierra con `CLOSE` + `AFTER_TIMEOUT` (por diseño, vuelve a la pantalla de origen). Todas las pantallas tienen al menos una salida: los flujos cliente vuelven a disponibilidad (marca, "Hacer otra reserva", "Ver horarios de 21:00", tab Inicio), el panel admin vuelve al login por el bloque de usuario y a la lista por el sidebar, y el calendario alterna octubre ↔ noviembre en ambos sentidos.

## 8. Ajustes manuales (T9)

1. **Overlays:** seleccionar `2059:802` y `2059:813` → Prototype → Position `Manual`/`Center`, Background `rgba(10,26,38,0.45)`, "Close when clicking outside" activo. (La API no expone `overlayPositionType` ni `overlayBackground`.)
2. **Títulos de sección:** ocultar el rótulo de las secciones (`A - Cliente desktop`, `region-b/admin-desktop`, `region-c-mobile`, `celda/…`) si se quiere el canvas limpio; no hay API para hacerlo.
3. **Presentación:** `Present` → Desktop 1440 para los flujos 01/02 y `Custom size 375×812` para 03/04.
4. **Dev Mode:** activar y verificar spacing/padding/tokens en Inspect.

## 9. Desvíos y decisiones registradas

1. **Cierre de sesión admin:** no existe "Salir" en el topbar (0 coincidencias de texto en las 8 pantallas). Se usó el bloque de usuario del sidebar (`Ana Quispe` → `2056:1132`, `1658`, `1889`, `2759`, `3310`, `2062:873`, `2062:1367`) como disparador hacia `admin-login-desktop`.
2. **"Detalle":** no existe con ese copy; la acción de la tabla es "Ver" (6 instancias) y también se cableó la fila completa.
3. **`CHANGE_TO` frame→frame rechazado:** M5 y M6 usan `NAVIGATE` con `SMART_ANIMATE` 0.24 (mismo efecto declarado en el documento) en lugar de `CHANGE_TO`. `CHANGE_TO` se mantiene donde la API lo acepta: variantes de `Button`, `Input` y `Chip`.
4. **`ON_DRAG` de una sola acción:** Figma rechaza `SET_VARIABLE` junto a `NODE` en un drag, así que el arrastre de semana navega y `mesSeleccionado` se fija en las flechas (que sí admiten multi-acción).
5. **Auto-navegación rechazada:** los ítems de sidebar/tab que apuntan a la pantalla actual quedan sin reacción (Reservas en la lista, Calendario en el calendario, Mesas en mesas, Inicio/Disponibilidad en disponibilidad, Mis reservas en mis reservas, Cuenta en el login, y sus equivalentes mobile). Figma no permite un destino igual al frame que contiene el origen.
6. **Entrada al vacío mobile:** `admin-estado-vacio-mobile` no tenía ningún control que llevara a él (el único ícono del header es `icono/plus`). Se cableó el campo "Buscar" (`2056:2356`) → estado vacío, coherente con su copy ("Sin reservas para este filtro"). Mismo criterio que el chip "Pendiente" en desktop.
7. **Overlay del modal:** pasó de 420 a 560 de ancho y la instancia quedó en `x=0`; ya no hay desborde ni coordenada negativa.
8. **Ramas falsas sin destino:** no hay frame de error de credenciales en cliente desktop ni en mobile, así que la rama falsa del `CONDITIONAL estaLogueado` queda vacía (el estado de error se demuestra con el `Input estado=error` del propio login). En admin la rama falsa navega a `admin-estado-error-desktop`. Igual criterio en `CONDITIONAL mesDisponible` mobile (sin frame de alta demanda mobile).
9. **Sin destino (no inventados):** "Agregar al calendario", "Deshacer", "Ver detalle"/"Cancelar" de `cliente-mis-reservas-desktop`, "Ver detalle"/"Cancelar"/"Repetir" de `cliente-mis-reservas-mobile`, "Agregar mesa", "Enviar WhatsApp", "Llamar al cliente", "Configuración" y "Más".
10. **Noviembre:** se cambiaron rótulo, ocupación media y la ocupación de la semana 1–7; la ficha del día se ajustó a `Domingo 24 de noviembre` para no dejar copy de octubre en un frame de noviembre. Las mayúsculas del resto de la grilla (días 30, 31, 1, 2, 3) se conservan tal como estaban en el clon.
