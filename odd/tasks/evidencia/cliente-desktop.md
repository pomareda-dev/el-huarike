# Evidencia · Región A «Cliente desktop» — página `03 Prototipo`

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · región `A - Cliente desktop` (`2056:1160`, 1500 × 9107, celdas apiladas en VERTICAL con 80 de separación, y = 0 · 1502 · 3109 · 4681 · 6183 · 7685).

Cada celda contiene: etiqueta `ui/etiqueta` con el nombre del frame, el frame de pantalla (1440 de ancho, alto por contenido, mínimo 900, fill `fondo`) y una tarjeta de especificación de 720 con objetivo, rol, estados cubiertos, decisión de usabilidad y reglas marcadas R1–R6 (pills activas/inactivas).

## Pantallas

| # | Frame | ID del frame | Tamaño | Instancias | Celda | Especificación | Captura |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `cliente-login-desktop` | `2056:1686` | 1440 × 900 | 5 | `2056:1687` | `2056:2585` | sí (`scale 0.3` y `0.5`) |
| 2 | `cliente-disponibilidad-desktop` | `2056:2941` | 1440 × 1005 | 33 | `2056:2942` | `2056:3891` | sí (`scale 0.3` y `0.5`) |
| 3 | `cliente-reserva-nueva-desktop` | `2057:582` | 1440 × 970 | 9 | `2057:583` | `2057:840` | sí (`scale 0.3` y `0.5`) |
| 4 | `cliente-confirmacion-desktop` | `2057:867` | 1440 × 900 | 8 | `2057:868` | `2058:591` | sí (`scale 0.3` y `0.5`) |
| 5 | `cliente-mis-reservas-desktop` | `2058:618` | 1440 × 900 | 12 | `2058:619` | `2058:956` | sí (`scale 0.3` y `0.5`) |
| 6 | `cliente-alta-demanda-desktop` | `2058:895` | 1440 × 900 | 9 | `2058:896` | `2058:983` | sí (`scale 0.3` y `0.5`) |

Capturas de verificación por par: celdas 1–2, 3–4 y 5–6 a `scale: 0.3`, más una captura por pantalla a `scale: 0.5`. Revisadas: sin texto recortado, sin solapes y sin botones vacíos.

## Contenido cubierto por pantalla

1. **`cliente-login-desktop`** — split 1440: panel `primario` con claim «La frescura de nuestro mar en un solo lugar» en `display/hero`, y card de 420 con «Ingresa a tu reserva», `Input` de correo en estado base y en estado error («Revisa el correo: falta el @»), `Input` de contraseña, `Button` primario «Ingresar», separador «o», `Button` secundario «Continuar con Google», enlace «¿Olvidaste tu contraseña?» y «Crear cuenta».
2. **`cliente-disponibilidad-desktop`** — topbar cliente; filtros con `Chip` activo «Hoy» + «Mañana» + «Esta semana»; selector de fecha «24/10/2024 · jueves»; franjas de almuerzo (12:00 · 12:30 ocupado · 13:00 · 13:30 ocupado) y cena (19:00 · 19:30 alta demanda · 20:00 activo · 20:30 alta demanda); personas 2/4/6 con 4 activo; grilla de 6 mesas con capacidad y `Badge` «Disponible»/«Ocupada»; resumen lateral con fecha, hora, personas, mesa, `Badge` «Sin conflictos» y `Button` «Continuar».
3. **`cliente-reserva-nueva-desktop`** — formulario con Nombre completo, Teléfono en estado error («El teléfono debe tener 9 dígitos»), Correo, notas (textarea simulada), checkbox de términos marcado; resumen lateral con los datos elegidos, `Badge` «Sin conflictos», `Button` «Confirmar reserva» y «Volver a disponibilidad».
4. **`cliente-confirmacion-desktop`** — ícono check en círculo `exito-suave`, `display/titulo-pagina` «Reserva confirmada», tarjeta con folio `HRK-2481`, fecha, hora, mesa, personas, `Badge` «Confirmada», botones «Agregar al calendario» y «Ver mis reservas», más toast de éxito flotante (`2057:918`) dentro del frame.
5. **`cliente-mis-reservas-desktop`** — 3 reservas próximas con `Badge` «Confirmada»/«Por confirmar»/«Lista de espera», acciones «Ver detalle» (secundario) y «Cancelar» (fantasma); sección «Pasadas» con 2 filas atenuadas al 60 % y `Badge` «Finalizada».
6. **`cliente-alta-demanda-desktop`** — aviso `alerta-suave` con ícono, «Sin mesas para 20:00», alternativas (otra hora con chips 21:00/21:30 y lista de espera), `Button` primario «Avísame si se libera» y `Button` secundario «Escribir por WhatsApp».

## Desvíos respecto del contrato

1. **Prólogo JS minificado en una sola línea.** El transporte del MCP rechaza de forma intermitente los scripts multilínea; cada llamada se envió en una línea con la misma DSL (mismos nombres `T`, `F`, `H`, `PAD`, `SZ`, `RECT`, `DIV`, `CARD`, `ICON`, `INST`, `SPACER`, `LABEL`, `B`) y los mismos tokens/estilos. No cambia el resultado en el archivo.
2. **Nombre de la región** `A - Cliente desktop` (guion en vez de «·»).
3. **`Select` del UI Kit no se usó.** Sus variantes miden 320 × 174 porque incluyen la lista de opciones embebida y desbalanceaban la barra de filtros. El selector de fecha y el de personas se resolvieron con composición propia (`CARD` + `ICON` `calendar` / `chevron-down` + `Chip` 2/4/6). Reportado para decisión, no se inventó un componente nuevo.
4. **Ancho de celda.** Las celdas 2–6 nacieron con 1440 (hug) y se normalizaron a 1500 al cierre; las seis miden 1500 y quedan alineadas a la izquierda de la región.
5. **Toast «Deshacer»** es una capa flotante con texto de acción, no un `Button`; su alto efectivo es menor a 44 aunque el toast completo es de 560 × 72. Si se exige target de 44 en el toast, hay que decidirlo antes de cambiarlo.
6. **Sin bloques de imagen.** Ninguna de las seis pantallas pedía foto; no se agregaron `RECT` de placeholder para no introducir contenido no solicitado.
