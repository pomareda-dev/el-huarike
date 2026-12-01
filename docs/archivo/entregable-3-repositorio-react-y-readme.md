# Entregable 3 — Repositorio React y README de configuración del entorno

> **Nivel objetivo:** Sobresaliente (4/4 en C5 Configuración de un entorno de desarrollo con React).

## Ficha rápida

| Campo | Detalle |
|---|---|
| Qué es | Aplicación web funcional de reservas de mesas, desarrollada en React, subida a GitHub junto con un README que documenta la configuración del entorno |
| Formato de entrega | Repositorio en GitHub o plataforma similar, con permiso de lectura para el docente, + README con pasos para instalar, ejecutar y probar |
| Quién lo sube | 1 integrante designado (sube a EVA) <!-- completar: nombre --> |
| Criterio de la rúbrica | C5 Configuración de un entorno de desarrollo con React |
| Puntos en juego | 4 de 20 |
| Nivel objetivo | Sobresaliente = 4/4 |
| Tecnologías exigidas por el enunciado | React, JSX, componentes reutilizables, hooks `useState` y `useEffect` |

---

## Qué exige la rúbrica

### C5 — Configuración de un entorno de desarrollo con React

| Nivel | Descripción textual de la rúbrica | Puntos |
|---|---|---|
| En inicio | "No evidencia o no alcanza lo mínimo establecido en el nivel 'En proceso'." | 1 |
| En proceso | "Configura un entorno básico de React, con componentes mínimos y de reutilización limitada que resultan en una implementación inicial de hooks." | 2.5 |
| Logrado | "Configura un entorno funcional con React, integrando componentes reutilizables y hooks como useState y useEffect para una gestión estable del estado y los efectos secundarios." | 3.5 |
| **Sobresaliente** | **"Configura un entorno avanzado en React, optimizando la reutilización de componentes y asegurando escalabilidad, rendimiento y modularidad con herramientas especializadas."** | **4** |

### Qué separa Logrado de Sobresaliente

Logrado exige componentes reutilizables y `useState`/`useEffect` funcionando de forma estable. Sobresaliente exige tres dimensiones que Logrado no menciona: **escalabilidad** (estructura modular por features, no un solo archivo de componentes), **rendimiento** (memoización justificada, lazy loading, análisis de bundle) y **modularidad con herramientas especializadas** (router, testing, linting, CI, Storybook, design tokens). `create-react-app` con dos componentes no alcanza Sobresaliente: el entorno debe ser profesional y verificable.

---

## Requisitos del nivel Sobresaliente

- **Stack:** Vite + React (última estable) + **TypeScript** (recomendado; ver justificación) + React Router + Tailwind o CSS Modules con design tokens desde Figma + date-fns/dayjs + Vitest + React Testing Library + ESLint + Prettier + Husky + lint-staged + GitHub Actions CI + Storybook.
- **Arquitectura por features:** `src/features/reservas/...`, `src/components/ui`, `src/hooks`, `src/services`, `src/utils`, `src/context`, alias de imports y barrel exports.
- **Hooks con justificación:** `useState` para estado de reservas, filtros y formulario; `useEffect` para sincronizar calendario y evitar duplicados en tiempo real (con cleanup y reglas de dependencias correctas); `useMemo`/`useCallback`/`useRef` y hooks propios solo con justificación real.
- **Reglas de negocio verificables:** detección de solapamiento, capacidad por mesa, estados de reserva, validaciones, persistencia con `localStorage` o API mock, datos semilla.
- **Calidad:** tests unitarios y de componentes, cobertura con umbral en CI, test del flujo crítico, error boundaries, estados de carga/error/vacío en cada vista.
- **Accesibilidad y responsive:** mobile-first, `prefers-reduced-motion`, roles ARIA, foco, teclado, contraste y `aria-live` en el calendario.
- **README completo** (la rúbrica lo exige explícitamente: pasos para instalar, ejecutar y probar).
- **Repo limpio:** rama principal estable, historial legible con conventional commits, `.gitignore` correcto, sin `node_modules`, sin secretos, permiso de lectura para el docente.

---

## Cómo se construye, paso a paso

| # | Paso | Comando / herramienta | Salida esperada | Responsable sugerido |
|---|---|---|---|---|
| 1 | Inicializar el proyecto | `npm create vite@latest reservas-app -- --template react-ts` | Proyecto Vite + React + TypeScript | <!-- completar --> |
| 2 | Configurar enrutamiento | React Router | Rutas de login, calendario, reservas, disponibilidad, mesas | <!-- completar --> |
| 3 | Definir tokens y estilos base | Tailwind / CSS Modules + variables exportadas de Figma | Tema sincronizado con el entregable 1 | <!-- completar --> |
| 4 | Crear componentes UI reutilizables | `src/components/ui` | Button, Input, Select, Modal, Card, Badge, Toast, EmptyState | <!-- completar --> |
| 5 | Crear componentes de dominio | `src/features/reservas/components` | Calendar, TimeSlotPicker, ReservationForm, ReservationList, ReservationCard | <!-- completar --> |
| 6 | Implementar reglas de negocio | `src/utils/reservas.ts` | Funciones de solapamiento, capacidad y estados con tests | <!-- completar --> |
| 7 | Crear hooks propios | `src/hooks` | `useReservas`, `useDisponibilidad`, `useFormReserva` | <!-- completar --> |
| 8 | Capa de datos | `src/services` + `src/context` | Persistencia con `localStorage` o API mock y datos semilla | <!-- completar --> |
| 9 | Manejar asíncrono y errores | Error boundaries + estados por vista | Carga/error/vacío en todas las vistas | <!-- completar --> |
| 10 | Optimizar rendimiento | `React.lazy` + `Suspense`, memoización, análisis de bundle | Rutas con lazy loading y justificación escrita | <!-- completar --> |
| 11 | Escribir tests | Vitest + React Testing Library | Tests de hooks, utilidades, componentes y flujo crítico | <!-- completar --> |
| 12 | Calidad de código | ESLint + Prettier + Husky + lint-staged | Pre-commit que bloquea errores de lint | <!-- completar --> |
| 13 | CI | GitHub Actions | `install`, `lint`, `test` y `build` en cada push | <!-- completar --> |
| 14 | Catálogo de componentes | Storybook | Story de cada componente de `ui` | <!-- completar --> |
| 15 | Despliegue | Vercel / Netlify | URL de la app funcional | <!-- completar --> |
| 16 | Redactar README y revisar el repo | README + revisión de historial | README completo, rama limpia, sin secretos | <!-- completar --> |

### Por qué TypeScript (recomendado)

| Argumento | Consecuencia en el proyecto |
|---|---|
| Tipado de props y datos | Errores de contrato detectados en compilación, no en runtime |
| Autocompletado y refactor seguro | Escalabilidad y mantenimiento del grupo de 3 |
| Tokens de Figma tipados | Los design tokens del entregable 1 llegan con tipos |
| Cobertura y CI más confiables | Los tests y el build validan tipos |

### Hooks exigidos y su justificación

| Hook | Uso obligatorio | Justificación |
|---|---|---|
| `useState` | Estado de reservas, filtros y formulario | Estado local controlado por el componente |
| `useEffect` | Sincronizar calendario, recalcular disponibilidad, detectar duplicados en tiempo real | Efectos secundarios sobre datos derivados; **cleanup** y dependencias correctas |
| `useMemo` | Listas filtradas o disponibilidad costosa | Evita recalcular en cada render; solo si hay medición |
| `useCallback` | Callbacks pasados a componentes memoizados | Estabilidad de referencias; solo con justificación |
| `useRef` | Enfocar campos o timers de toast | Referencias imperativas puntuales |
| Hooks propios | `useReservas`, `useDisponibilidad`, `useFormReserva` | Reutilización y separación de la lógica de negocio |

### Reglas de negocio verificables

- **Detección de solapamiento:** una nueva reserva que coincide con un horario ocupado de la misma mesa se rechaza y lo informa al usuario.
- **Capacidad por mesa:** validar personas ≤ capacidad; sugerir la siguiente mesa disponible.
- **Estados de reserva:** pendiente, confirmada, completada, cancelada; cada acción cambia el estado con confirmación.
- **Validaciones de formulario:** fecha futura, hora dentro del rango de operación, al menos 1 persona.
- **Persistencia:** `localStorage` o API mock con datos semilla reproducibles.

---

## Estructura del entregable

### Árbol de carpetas (objetivo del repo)

```text
reservas-app/
├── .github/workflows/ci.yml        # CI: install, lint, test, build
├── .husky/                         # hooks de pre-commit
├── public/
├── src/
│   ├── app/                        # Router, layout general, providers
│   ├── components/
│   │   ├── ui/                     # Button, Input, Select, Modal, Card, Badge, Toast, EmptyState...
│   │   └── layout/                 # Layout, Navbar, Sidebar
│   ├── features/
│   │   └── reservas/
│   │       ├── components/         # Calendar, TimeSlotPicker, ReservationForm...
│   │       ├── hooks/              # useReservas, useDisponibilidad
│   │       └── pages/              # Páginas del feature
│   ├── hooks/                      # useFormReserva y hooks compartidos
│   ├── services/                   # persistencia / API mock
│   ├── context/                    # Sesión, notificaciones (si aplica)
│   ├── utils/                      # solapamiento, capacidad, fechas, formatos
│   ├── tokens/                     # design tokens exportados desde Figma
│   └── styles/
├── stories/                        # Storybook
├── .env.example
├── .gitignore
├── README.md
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

### Componentes reutilizables mínimos

`Button`, `Input`, `Select`, `Modal`, `Card`, `Badge`/`Chip`, `Calendar`, `TimeSlotPicker`, `ReservationForm`, `ReservationList`, `ReservationCard`, `EmptyState`, `Toast`, `Layout`, `Navbar`, `Sidebar`.

Reglas: props tipadas y documentadas, **sin lógica de negocio incrustada** (solo presentación), nombres idénticos a los del UI Kit de Figma.

---

## Checklist de autoevaluación

- [ ] `npm install` funciona desde cero (probado en máquina limpia).
- [ ] `npm run dev` levanta la app sin errores de consola.
- [ ] `npm run build` compila TypeScript sin errores.
- [ ] `npm run preview` sirve el build de producción.
- [ ] `npm run test` pasa y `npm run test:coverage` supera el umbral definido.
- [ ] `npm run lint` y `npx prettier --check` pasan.
- [ ] El flujo crítico (crear reserva sin duplicar horario) tiene test automático.
- [ ] Cada hook de la tabla está usado con justificación escrita en el README o en comentarios.
- [ ] `useEffect` tiene cleanup y dependencias correctas (revisado por el integrante que defiende C5).
- [ ] Las reglas de negocio están en `src/utils` con tests.
- [ ] Existen estados de carga/error/vacío en todas las vistas.
- [ ] Existen error boundaries que evitan pantallas en blanco.
- [ ] `React.lazy` + `Suspense` se aplican por ruta.
- [ ] La memoización está justificada, no decorativa.
- [ ] El bundle se analizó y el informe está en el README.
- [ ] `prefers-reduced-motion` desactiva animaciones.
- [ ] El calendario usa `aria-live` para anunciar cambios.
- [ ] La app es responsive mobile-first y navegable con teclado.
- [ ] `.gitignore` excluye `node_modules`, `.env`, build y cobertura.
- [ ] No hay secretos ni credenciales en el repo (revisado).
- [ ] El historial usa conventional commits (`feat:`, `fix:`, `test:`).
- [ ] La rama principal está estable y el repo tiene permiso de lectura para el docente.
- [ ] Storybook muestra una story por componente de `ui`.
- [ ] El README tiene todas las secciones del listado obligatorio.
- [ ] El README funciona como procedimiento de verificación seguido paso a paso.

### Contenido obligatorio del README

1. Descripción del proyecto y capturas/GIF de la app.
2. Requisitos previos (Node ≥ 20, npm/pnpm).
3. Pasos de clonado, `install`, `dev`, `build`, `preview`, `test`, `test:coverage`, `lint`, `storybook`.
4. Variables de entorno con `.env.example`.
5. Estructura de carpetas y arquitectura (features, capas, alias y barrel exports).
6. Decisiones de arquitectura y de hooks.
7. Script de datos semilla.
8. Despliegue (Vercel/Netlify) con URL actual.
9. Procedimiento para verificar las reglas de negocio.
10. Solución de problemas frecuentes.
11. Permisos y créditos (3 integrantes).
12. Enlace al prototipo de Figma y al informe de usabilidad.

### Cómo verificar cada criterio de la rúbrica en el código

| Nivel de la rúbrica (C5) | Dónde verificarlo | Ruta concreta |
|---|---|---|
| Entorno funcional | Componentes reutilizables y app ejecutable | `src/components/ui/*` y `src/app/` |
| Hooks en uso | Estado y efectos secundarios | `src/hooks/useFormReserva.ts`, `src/features/reservas/hooks/useReservas.ts` |
| Gestión estable del estado | Filtros y formulario | `src/features/reservas/pages/*` |
| Efectos secundarios | Recalcular disponibilidad y evitar duplicados | `src/features/reservas/hooks/useDisponibilidad.ts` |
| Reutilización optimizada | UI kit sin lógica de negocio, props tipadas | `src/components/ui/Button.tsx`, `Input.tsx` |
| Escalabilidad | Estructura por features y layouts generales | `src/features/`, `src/components/layout/` |
| Modularidad con herramientas especializadas | Router, tests, lint, CI, Storybook | `src/app/router.tsx`, `src/**/*.test.tsx`, `.github/workflows/ci.yml`, `stories/` |
| Rendimiento | Lazy loading y memoización justificada | `src/app/router.tsx`, componentes con `useMemo`/`memo` |
| Configuración del entorno documentada | README verificable desde cero | `README.md` |

---

## Errores típicos que bajan de nivel

| Error | Nivel que provoca | Cómo evitarlo |
|---|---|---|
| `create-react-app` sin herramientas especializadas | Logrado (3.5) como máximo | Usar Vite + TypeScript + las herramientas del stack |
| Todos los componentes en un archivo | "En proceso" | Estructura por features y capas |
| Hooks sin cleanup o con dependencias vacías | Estabilidad del estado comprometida | Revisar cada `useEffect` con las reglas de lint |
| `useMemo`/`useCallback` decorativos | No demuestra rendimiento | Justificar cada uso con medición |
| Sin tests | "En proceso" en C5 | Vitest + RTL con umbral de cobertura |
| Sin estados de carga/error/vacío | La app se rompe visualmente | Error boundaries + estados por vista |
| README incompleto | La rúbrica exige el README explícitamente | Cubrir las 12 secciones obligatorias |
| README que no fue probado | Doc que miente | Seguirlo desde cero en una máquina limpia |
| `node_modules`, `.env` o secretos en el repo | Bloquea la revisión y expone datos | `.gitignore` verificado y escaneo de secretos |
| Rama con trabajo a medias | Historial ilegible | Conventional commits y PR cortos |
| Repo sin permiso de lectura | El docente no puede revisar | Repo público o colaborador con rol de lectura |

---

## Evidencia a conservar

| Evidencia | Formato | Dónde se guarda |
|---|---|---|
| Capturas/GIF de la app funcionando | PNG/GIF | README + PDF de sustentación |
| Salida de `npm test` y `test:coverage` | PNG | Documento del entregable 4 |
| Salida de `npm run build` | PNG | Documento del entregable 4 |
| Informe de análisis de bundle | PNG/JSON | README + evidencia |
| Reporte de CI verde en GitHub Actions | PNG | Evidencia del equipo |
| Enlace de despliegue (Vercel/Netlify) | URL | README |
| Captura del repo con permiso de lectura configurado | PNG | Evidencia de entrega |
| Captura del envío a EVA (1 solo integrante) | PNG | Evidencia de entrega |

---

## Enlaces por completar

- Repositorio GitHub (permiso de lectura para el docente): <!-- completar -->
- URL de despliegue (Vercel/Netlify): <!-- completar -->
- Prototipo de Figma (entregable 1): <!-- completar -->
- Informe de usabilidad (entregable 2): <!-- completar -->
- Integrante designado para subir a EVA: <!-- completar -->