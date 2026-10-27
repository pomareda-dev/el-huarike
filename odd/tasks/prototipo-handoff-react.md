# Handoff prototipo → React (T11, alimenta C5)

Puente entre el prototipo de Figma y el entregable 3. Acá no se escribe código: se fija el mapeo de nombres para que Dev Mode y el repositorio hablen el mismo idioma.

## 1. Componentes: Figma → React

| Figma (component set / component) | React | Props que debe exponer |
| --- | --- | --- |
| `Button` | `Button` | `variant: 'primario' \| 'secundario' \| 'fantasma' \| 'peligro'`, `state`, `label`, `onClick` |
| `Input` | `Input` | `label`, `value`, `help`, `error`, `disabled` |
| `Select` | `Select` | `label`, `value`, `options`, `error` |
| `Badge` | `Badge` | `tone: 'neutral' \| 'acento' \| 'exito' \| 'error' \| 'alerta'`, `children` |
| `Chip` | `Chip` | `selected`, `disabled`, `children` |
| `TimeSlot` | `TimeSlot` | `hour`, `freeTables`, `state` |
| `CalendarCell` | `CalendarCell` | `day`, `state`, `freeTables` |
| `ReservationRow` | `ReservationRow` | `reservation`, `state` |
| `Toast` | `Toast` | `tone`, `title`, `message`, `onClose` |
| `EmptyState` | `EmptyState` | `icon`, `title`, `message`, `action` |
| `Skeleton` | `Skeleton` | `lines` |
| `Modal` | `Modal` | `title`, `children`, `primaryAction`, `secondaryAction` |
| `Navbar` | `Navbar` | `role` |
| `Sidebar` | `Sidebar` | `active` |
| `icono/<nombre>` | `Icon` | `name`, `size` (set cerrado de 20 nombres) |
| — (composición) | `AppLayout` / `PanelLayout` | ya existen en `src/layout/` y se conservan |

Regla: el nombre del componente React es idéntico al del set de Figma, en PascalCase, y cada archivo vive en `src/components/<Nombre>.jsx`.

## 2. Tokens: variable de Figma → CSS custom property

| Figma | CSS | Valor |
| --- | --- | --- |
| `marca/primario` | `--color-primary` | `#0B2E4F` |
| `marca/accion` | `--color-action` | `#1668A8` |
| `marca/accion-hover` | `--color-action-hover` | `#12568C` |
| `marca/acento` | `--color-accent` | `#E9B10B` |
| `marca/fondo` | `--color-surface-page` | `#F7F9FB` |
| `marca/superficie` | `--color-surface` | `#FFFFFF` |
| `marca/texto` | `--color-text` | `#0A1A26` |
| `marca/texto-secundario` | `--color-text-muted` | `#52646F` |
| `marca/borde` / `marca/borde-fuerte` | `--color-border` / `--color-border-strong` | `#D7DEE4` / `#76858F` |
| `estado/exito` y `-suave` | `--color-success` / `--color-success-soft` | `#1B6B3A` / `#E4F3E9` |
| `estado/error` y `-suave` | `--color-danger` / `--color-danger-soft` | `#B3261E` / `#FBE9E7` |
| `estado/alerta` y `-suave` | `--color-warning` / `--color-warning-soft` | `#8A5A00` / `#FFF4D6` |
| `elevacion/1..overlay` | `--shadow-1..4` | sombras de dos capas documentadas en Figma |
| `display/*`, `ui/*` | clases `.text-*` | Fraunces SemiBold/Bold + Inter Regular/Medium/SemiBold |

Los estilos de texto del repo se nombran igual que en Figma: `text-hero`, `text-page-title`, `text-section`, `text-card-title`, `text-subtitle`, `text-body`, `text-body-strong`, `text-label`, `text-caption`, `text-button`, `text-data`.

## 3. Pantallas: Figma → ruta y vista

| Frame Figma | Ruta React | Vista |
| --- | --- | --- |
| `cliente-login-desktop` / `cliente-login-mobile` | `/login` | `views/Login.jsx` (ya existe, se reescribe) |
| `cliente-disponibilidad-desktop` / `-mobile` | `/reservar` | `views/Disponibilidad.jsx` (nueva) |
| `cliente-reserva-nueva-desktop` / `-mobile` | `/reservar/datos` | `views/ReservaNueva.jsx` (nueva) |
| `cliente-confirmacion-desktop` / `-mobile` | `/reservar/confirmacion` | `views/Confirmacion.jsx` (nueva) |
| `cliente-mis-reservas-desktop` / `-mobile` | `/mis-reservas` | `views/MisReservas.jsx` (nueva) |
| `cliente-alta-demanda-desktop` | estado de `/reservar` | dentro de `Disponibilidad.jsx` |
| `admin-login-desktop` | `/panel/login` | `views/Login.jsx` con `rol=admin` |
| `admin-reservas-lista-desktop` / `admin-reservas-lista-mobile` | `/panel` | `views/Panel.jsx` (existe, se reescribe) |
| `admin-calendario-desktop` / `-mobile` | `/panel/calendario` | `views/Calendario.jsx` (nueva) |
| `admin-reserva-nueva-desktop` | `/panel/reservas/nueva` | `views/ReservaNueva.jsx` con `rol=admin` |
| `admin-reserva-detalle-desktop` | `/panel/reservas/:id` | `views/ReservaDetalle.jsx` (nueva) |
| `admin-mesas-desktop` / `-mobile` | `/panel/mesas` | `views/Mesas.jsx` (reemplaza `Listarmesa.jsx`) |
| `admin-estado-vacio-desktop` / `-error-desktop` | estados de `/panel` | dentro de `Panel.jsx` |

**Conflicto a resolver en el entregable 3:** el `App.jsx` actual expone `/servicios` y `/nosotros` del sitio público, mientras los wireframes públicos son Inicio · Carta · Promociones · Nosotros · Contacto. El prototipo de esta entrega cubre la **app de reservas**; el sitio público queda como wireframe y su alineación con React es una tarea aparte del entregable 3, no de este prototipo.

## 4. Estado y hooks (para que el prototipo sea honesto)

- `useState` obligatorio: reservas, fecha, hora, personas, mesa, `estaLogueado`, paso del flujo.
- `useEffect` obligatorio: recalcular disponibilidad al cambiar fecha/hora y detectar duplicados antes de confirmar (`mesDisponible`), más el temporizador de auto-cierre del toast (3 s).
- Las variables de la colección `prototipo` son el contrato de estado: `mesSeleccionado`, `fechaSeleccionada`, `turnoSeleccionado`, `mesaSeleccionada`, `personas`, `estaLogueado`, `mesDisponible`, `reservaConfirmada`, `vistaCalendario`, `rol`. En React se declaran con los mismos nombres, en camelCase.

## 5. Checklist de paridad antes de sustentar

- [ ] Cada componente de la tabla §1 tiene archivo React con el mismo nombre.
- [ ] Los tokens de §2 están en `src/styles.css` como custom properties, sin hex sueltos.
- [ ] Las rutas de §3 existen y navegan igual que el prototipo.
- [ ] Los 3 condicionales del prototipo (login con rol, mesa disponible, cambio de mes) tienen su equivalente en código.
- [ ] El toast se auto-cierra a los 3 s, igual que en el prototipo.
- [ ] Dev Mode abierto en el frame que se muestra en la sustentación.
