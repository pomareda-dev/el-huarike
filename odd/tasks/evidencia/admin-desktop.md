# Evidencia · Región B · Admin desktop (`03 Prototipo`)

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · región B.
Contenedor de la región: `region-b/admin-desktop` (`2056:290`), x=1600, 1500 de ancho, 11 516 de alto, celdas apiladas en VERTICAL con 80 de separación. Ningún nodo de esta entrega invade x<1600.

Cada celda contiene: etiqueta `ui/etiqueta` con el nombre del frame, el frame de pantalla (1440 de ancho, alto por contenido, mínimo 900, fill `fondo`) y una tarjeta de especificación de 720 con objetivo, rol, estados cubiertos, decisión de usabilidad, reglas R1–R6 y nota de accesibilidad.

## Pantallas

| # | Pantalla | frameId | Tamaño | Instancias | Celda | Spec | Captura |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `admin-login-desktop` | `2056:291` | 1440 × 900 | 3 | `2056:333` | `2056:314` | `scale 0.3` (celda) + zoom 1× de la card |
| 2 | `admin-reservas-lista-desktop` | `2056:1138` | 1440 × 1052 | 40 | `2056:1158` | `2056:1139` | `scale 0.3` (celda) + zoom 0.8× de la tabla |
| 3 | `admin-calendario-desktop` | `2056:1664` | 1440 × 973 | 19 | `2056:1684` | `2056:1665` | `scale 0.3` (celda) + zoom 0.7× de la grilla |
| 4 | `admin-reserva-nueva-desktop` | `2056:1895` | 1440 × 1036 | 20 | `2056:1915` | `2056:1896` | `scale 0.3` (celda) + zoom 0.85× del formulario |
| 5 | `admin-reserva-detalle-desktop` | `2056:2765` | 1440 × 905 | 11 | `2056:2785` | `2056:2766` | `scale 0.3` (celda) |
| 6 | `admin-mesas-desktop` | `2056:3316` | 1440 × 900 | 26 | `2056:3336` | `2056:3317` | `scale 0.3` (celda) |
| 7 | `admin-estado-vacio-desktop` | `2056:3822` | 1440 × 640 | 3 | `2056:3888` | `2056:3850` | `scale 0.3` (celda) + zoom 0.45× |
| 8 | `admin-estado-error-desktop` | `2056:3836` | 1440 × 640 | 3 | `2056:3888` | `2056:3869` | `scale 0.3` (celda) |

Total: 8 pantallas, 7 celdas (vacío y error comparten celda), 125 instancias en la región, 0 botones sin label, 0 textos vacíos, 8 instancias con la variant `estado=foco`.

## Composición

- Shell admin reutilizado en las pantallas 2–6: sidebar 240 `primario` (brand, Reservas/Calendario/Mesas/Configuración con ítem activo, usuario al pie) + topbar 72 `superficie` con borde inferior, fecha del sistema y `Badge` "Turno cena".
- Instancias del kit: `Button` (primario, secundario, fantasma, peligro, foco), `Input` (base, foco), `Select` (base), `Badge` (exito, neutral, alerta, error, acento), `Chip` (activo, inactivo) e íconos del kit.
- Composición propia: tabla de reservas con 6 filas y paginación, grilla de calendario 7×5 con barras de almuerzo/cena, resumen de reserva, ficha con historial, cards de mesa con toggle, tarjetas de estado y tarjetas de especificación.
- Copy en español peruano neutro ("Elige", "Confirma"), datos consistentes: 24/10/2024, Lucía Ramírez, +51 987 654 321, Mesa 4 · Salón, turno cena 20:00.
- Sin imágenes: el único bloque gráfico son los íconos del kit. Sin hex sueltos: todo color va por variable `marca`/`estado` y estilos `ui/*`, `display/*`, `elevacion/*`.

## Desvíos y defectos del UI Kit (`02 UI Kit` no se modificó)

1. **`Select` sobredimensionado.** La variant `estado=base` mide 320×174: el field interno mide 128 de alto porque contiene un panel de opciones vacío de 212×100. Como consecuencia el valor solo dispone de ~42 px y cualquier texto largo se recorta; se usan valores cortos ("20:00", "Cena", "4") con la ayuda debajo explicando el detalle. `resize()` sobre descendientes de una instancia de `Select` se ignora en silencio, así que el field no se puede compactar sin editar el kit.
2. **`Input`: la property `Ayuda` no actualiza el texto visible.** Se sobrescribe el texto de ayuda por instancia. Además `layoutSizingHorizontal='FILL'` estira la instancia pero el field interno queda en 320, por eso los formularios usan filas de dos campos de 320.
3. **`Select`: el label no es una property.** El texto "Hora" se sobrescribe por instancia ("Turno", "Mesa", "Hora").
4. **`Chip` con 42 de alto.** Se redimensiona a 44 en todos los usos para cumplir targets ≥ 44.
5. **`Button` `estado=foco` sin anillo visible.** El stroke es INSIDE de 2 px del mismo color que el relleno, así que el foco no se distingue. La variant se usa igual (queda declarada en la instancia y en Dev Mode), el foco visible se demuestra en los `Input` `estado=foco` del login y de nueva reserva.
6. **`admin-login-desktop`:** la card mide 420 con padding lateral de 50 para que los campos de 320 entren exactos.
7. **Celda de estados:** una sola celda con dos etiquetas, dos frames de 1440×640 y dos tarjetas de especificación, según lo pedido.

## Verificación

- Región: `absoluteBoundingBox.x = 1600`, ancho 1500; ninguna pantalla ni spec card sale de la región.
- Capturas `scale: 0.3` por celda cada dos pantallas (y adicionales de control a 0.7–1×): sin texto recortado, sin solapes y sin botones vacíos.
- Correcciones puntuales aplicadas sobre lo construido: texto de ayuda de los `Input` (la property `Ayuda` no estaba vinculada), valor del `Select` de turno y de mesa (se recortaban), etiquetas "Cen/a" partidas en las celdas del calendario, badge "Confirmada" duplicado en la ficha de detalle, y variant `estado=foco` en el primer control de cada pantalla.
