# Evidencia — Región C · Prototipo mobile (9 pantallas, 375 × 812)

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · región `region-c-mobile` (`2056:437`), x = 3200, ancho de celda 420, apilado VERTICAL con 80 de separación. Región total: 420 × 12671. No se tocó x < 3200 ni las páginas `00 Fundaciones`, `01 Wireframes`, `02 UI Kit`.

Cada celda: etiqueta con el nombre del frame, frame de 375 × 812 (`clipsContent = true`) y tarjeta de especificación de 375 de ancho con objetivo, rol, estados cubiertos, decisión de usabilidad y reglas marcadas.

## IDs por pantalla

| # | Pantalla | Frame ID | Celda ID | Captura |
| --- | --- | --- | --- | --- |
| 1 | `cliente-login-mobile` | `2056:438` | `2056:500` | PNG a escala 1 verificada |
| 2 | `cliente-disponibilidad-mobile` | `2056:521` | `2056:632` | PNG a escala 1 verificada (tras corregir Select) |
| 3 | `cliente-reserva-nueva-mobile` | `2056:653` | `2056:724` | PNG a escala 1 verificada (tras corregir ayudas) |
| 4 | `cliente-confirmacion-mobile` | `2056:2163` | `2056:2231` | PNG a escala 1 verificada (toast `2056:2227`) |
| 5 | `cliente-mis-reservas-mobile` | `2056:2252` | `2056:2327` | PNG a escala 1 verificada |
| 6 | `admin-reservas-lista-mobile` | `2056:2348` | `2056:2424` | PNG a escala 1 verificada |
| 7 | `admin-calendario-mobile` | `2056:3338` | `2056:3548` | PNG a escala 1 verificada |
| 8 | `admin-mesas-mobile` | `2056:3569` | `2056:3700` | PNG a escala 1 verificada (tras reestructurar tarjetas) |
| 9 | `admin-estado-vacio-mobile` | `2056:3721` | `2056:3773` | PNG a escala 1 verificada |

Captura de región `scale: 0.3` tomada sobre `2056:437` al terminar (todas las celdas visibles, sin solapes entre celdas).

## Shell mobile (idéntico en las 9 pantallas)

- Header 56 con título (`ui/titulo-card`), acción de 24 dentro de un área táctil de 44 × 44 y borde inferior de 1 (`borde`).
- Contenido VERTICAL con padding 16 y spacing 16, `clipsContent`.
- Barra de acción inferior solo en `cliente-reserva-nueva-mobile`: 92 de alto, `Button` primario + caption de respaldo.
- Tab bar 64 con 4 ítems (ícono 24 + `ui/etiqueta`), activo en `primario` con barra indicadora de 2 px (señal de forma, no solo color).
  - Cliente: Inicio · Disponibilidad · Mis reservas · Cuenta.
  - Admin: Reservas · Calendario · Mesas · Más.

## Verificación observada

| Check | Resultado |
| --- | --- |
| Frames 375 × 812 con `clipsContent` | 9 / 9 |
| Tab bar visible en todas las pantallas | 9 / 9 |
| Desborde de contenido (`usado > alto disponible`) | 0 / 9 (máximo 676 de 692) |
| Paints `SOLID` sin variable en nodos propios | 0 |
| `Button` (12 instancias) | mínimo 133 × 44 |
| `Chip` (14 instancias) | mínimo 52 × 44 |
| `Input` (7) / `Select` (1) | mínimo 343 × 96 |
| Switch de mesas (8) | área táctil 48 × 44 sobre control visual 44 × 24 |
| Celdas de día del calendario (35) | mínimo 44 × 44 |
| `Badge` (18) | 62 × 28 (no interactivo) |
| Tipografías | Fraunces SemiBold (display) + Inter (UI) |
| Nodos en la región | 1036 |

Componentes usados (instancias): `Button` 12, `Input` 7, `Select` 1, `Badge` 18, `Chip` 14, íconos 47.

## Desvíos reportados (no se decidió nada nuevo)

1. **`Select` del UI Kit con campo de 128 de alto.** La variant `estado=base` trae un frame interno de 128 de alto por un spacer de 100 px que no es redimensionable desde la instancia. Se corrigió **solo en la instancia** de `cliente-disponibilidad-mobile` ocultando ese spacer: el control pasa de 174 a 96 de alto y queda alineado con `Input`. El componente maestro no se modificó.
2. **Texto de ayuda del `Input`.** La propiedad `Ayuda` no está ligada al nodo de texto en las variants `base` y `foco` (solo en `error`). Se sobreescribió el nodo de texto por instancia para que cada campo muestre su ayuda real. El componente maestro no se modificó.
3. **Copy nuevo, mínimo, no previsto en la ficha de pantalla:**
   - `cliente-login-mobile`: caption "Usa el correo con el que reservaste. Tus reservas quedan guardadas." y "Sistema de reservas" bajo el logo.
   - `cliente-mis-reservas-mobile`: caption "2 reservas próximas · jueves 24 de octubre" y acción "Repetir" (la frase "Repetir reserva" no cabe en media fila de 151 px).
   - `admin-estado-vacio-mobile`: Badge "2 filtros activos" y caption "Fecha 24/10 · turno cena".
   - `admin-mesas-mobile`: caption "8 mesas · 32 asientos · 1 inactiva".
   Para reemplazarlas por el copy definitivo basta editar el nodo de texto; no afectan la estructura.
4. **Tab activo en pantallas fuera de su sección.** `cliente-login-mobile` marca "Cuenta" (el shell exige tab bar siempre visible y la sesión se abre sobre la cuenta) y `cliente-reserva-nueva-mobile` marca "Disponibilidad" (pertenece al flujo de disponibilidad).
5. **Logotipo sin imágenes.** El logo es un bloque de 56 × 56 con relleno `primario` y monograma "EH" en `superficie`; no es una imagen y se puede sustituir por el logotipo real.
6. **Paints sin variable dentro de instancias (51).** Pertenecen a los íconos del UI Kit (`icono/*`), que no se modificaron. Todos los paints de nodos propios están ligados a `marca` / `estado`.
