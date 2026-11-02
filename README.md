# Evaluación parcial — Desarrollo de Interfaces 2 (IDAT)

Guía de trabajo del equipo para el proyecto **Aplicación web de reservas de mesas para restaurantes**.
Su objetivo es convertir cada criterio de la rúbrica en requisitos operativos y verificables, con nivel objetivo **Sobresaliente (4/4)** en los 5 criterios.

- **Modalidad:** grupal, 3 integrantes.
- **Entrega:** solo **1 integrante** sube el entregable a EVA; la calificación es común a todos.
- **Herramientas:** Figma (diseño y prototipo), React (implementación), GitHub (código y README).

---

## 1. Entregables

| # | Entregable | Formato de entrega | Criterios | Puntos | Documento |
|---|---|---|---|---|---|
| 1 | Wireframes + prototipo interactivo | enlace compartido de Figma con permiso de lectura | C1, C2, C4 | 12 | [entregable-1-wireframes-y-prototipos-figma.md](./docs/entregable-1-wireframes-y-prototipos-figma.md) |
| 2 | Informe de pruebas de usabilidad | documento (PDF/markdown) con resultados, problemas y soluciones | C3 | 4 | [entregable-2-informe-pruebas-usabilidad.md](./docs/entregable-2-informe-pruebas-usabilidad.md) |
| 3 | Repositorio GitHub con la app React + README de configuración del entorno | repo con permiso de lectura para el docente + README | C5 | 4 | [entregable-3-repositorio-react-y-readme.md](./docs/entregable-3-repositorio-react-y-readme.md) |
| 4 | Sustentación técnica (documento PDF) + defensa oral en clase | PDF subido a EVA + presentación | transversal (los 5) | — | [entregable-4-sustentacion-tecnica.md](./docs/entregable-4-sustentacion-tecnica.md) |

> Los entregables 1–3 forman el **Producto** exigido por la rúbrica. El entregable 4 es la **sustentación técnica** adicional que la rúbrica pide explícitamente.
>
> El **documento que se exporta a PDF y se sube a EVA** es [informe-examen-parcial.md](./docs/informe-examen-parcial.md): sigue la plantilla oficial del curso y reúne la evidencia de los cinco criterios. Los `entregable-*.md` son las guías de trabajo que lo alimentan.

---

## 2. Mapeo entregable → criterio → puntos

| Criterio | Nombre completo | Puntos máximos | Entregable(s) donde se evidencia | Nivel objetivo |
|---|---|---|---|---|
| C1 | Diseño de wireframes | 4 | 1, 4 | Sobresaliente |
| C2 | Prototipos interactivos en Figma | 4 | 1, 4 | Sobresaliente |
| C3 | Usabilidad y experiencia del usuario | 4 | 1 (accesibilidad), 2, 4 | Sobresaliente |
| C4 | Interacciones avanzadas | 4 | 1, 4 | Sobresaliente |
| C5 | Configuración de un entorno de desarrollo con React | 4 | 3, 4 | Sobresaliente |
| | **Total** | **20** | | |

**Fórmula de puntaje (textual de la rúbrica):**
`Puntaje en evaluación: Criterio 1 + Criterio 2 + Criterio 3 + Criterio 4 + Criterio 5`

---

## 3. Cronograma sugerido (3 integrantes)

Ajustar a las fechas reales del curso. Cada bloque asume una sesión o una semana de trabajo.

| Bloque | Foco | Salida verificable | Responsable principal |
|---|---|---|---|
| Sesión 1 | Análisis del problema, usuarios y alcance | Lista de necesidades (administrador / cliente) y alcance/no-alcance | <!-- completar --> |
| Sesión 2 | Arquitectura de información y user flows | Mapa de navegación + flujos por rol | <!-- completar --> |
| Sesión 3 | Wireframes low-fi desktop y mobile | Página `01 Wireframes` con todas las pantallas y estados | <!-- completar --> |
| Sesión 4 | UI Kit, variables y componentes | Página `02 UI Kit` con variants y auto layout | <!-- completar --> |
| Sesión 5 | Prototipo interactivo v1 | Flujo completo navegable + microinteracciones | <!-- completar --> |
| Sesión 6 | Ronda 1 de pruebas de usabilidad | Métricas R1 y hallazgos con severidad | <!-- completar --> |
| Sesión 7 | Iteración de diseño + prototipo v2 | Cambios aplicados y evidencia antes/después | <!-- completar --> |
| Sesión 8 | Ronda 2 de pruebas y validación | Comparativa R1 vs R2 | <!-- completar --> |
| Sesión 9–10 | Implementación React + README | Repo con app funcional, tests y README | <!-- completar --> |
| Sesión 11 | Sustentación técnica | PDF final + diapositivas + ensayo de demo | <!-- completar --> |

---

## 4. Reglas de formato exigidas por la rúbrica

La rúbrica ("Parámetros de formato de presentación") exige textualmente:

- "Wireframes y prototipos interactivos en formato de enlace compartido desde Figma."
- "Código fuente subido a un repositorio en GitHub o plataforma similar, con permisos de acceso de lectura para el docente, seguido de la documentación sobre la configuración del entorno de desarrollo con React en el archivo README, explicando los pasos para instalar, ejecutar y probar la aplicación."
- "Documento en formato PDF de la sustentación técnica, conteniendo: descripción del proyecto, link del prototipo interactivo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas realizadas, problemas detectados y soluciones implementadas."
- "Solo 1 integrante del equipo debe subir el entregable a EVA, ya que la calificación será común a todos los integrantes."

| Requisito | Cómo se cumple | Verificación |
|---|---|---|
| Figma con permiso de lectura | Enlace con acceso "cualquiera con el enlace puede ver" | Abrir en ventana privada y navegar el prototipo sin editar |
| Repo con permiso de lectura para el docente | Repo público o docente agregado como colaborador con rol de lectura | Abrir el repo desde una cuenta sin permisos de escritura |
| README de configuración del entorno | Pasos de instalar, ejecutar y probar la app en React | Seguir el README desde cero en una máquina limpia |
| PDF de sustentación completa | Los 6 campos exigidos en la lista anterior | Checklist de la sección 5 |
| Solo 1 integrante sube a EVA | Acordar quién sube antes de la fecha | Confirmación del integrante designado |

---

## 5. Checklist global — antes de subir a EVA

- [ ] Los 5 criterios tienen evidencia localizable (no solo "existe el diseño").
- [ ] Enlace de Figma con permiso de lectura y **verificado en ventana privada**.
- [ ] Prototipo con "Beginning point" definido y flujo completo navegable.
- [ ] Informe de usabilidad con **2 rondas** (R1 sobre v1, R2 validando mejoras) y métricas comparadas.
- [ ] Repositorio con permiso de lectura para el docente.
- [ ] README con pasos probados de `install`, `dev`, `build` y `test`.
- [ ] PDF de sustentación con: descripción del proyecto, link del prototipo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas, problemas detectados y soluciones implementadas.
- [ ] Nombres completos de los 3 integrantes en el PDF y en el README del repo.
- [ ] **Solo 1 integrante** sube el entregable a EVA.
- [ ] Confirmación del integrante que sube, con captura de pantalla del envío.
- [ ] Archivo PDF descargado y abierto una vez después del envío para confirmar integridad.

---

## 6. Cómo leer estos documentos

Cada `entregable-*.md` tiene la misma estructura:

1. **Ficha rápida** — qué es, formato, quién lo sube, criterio y puntos.
2. **Qué exige la rúbrica** — los 4 niveles textuales y qué separa Logrado de Sobresaliente.
3. **Requisitos del nivel Sobresaliente** — requisitos operativos y verificables.
4. **Cómo se construye, paso a paso** — plan ordenado con herramienta y salida por paso.
5. **Estructura del entregable** — outline obligatorio o inventario obligatorio.
6. **Checklist de autoevaluación** — ítems verificables sobre el artefacto.
7. **Errores típicos que bajan de nivel**.
8. **Evidencia a conservar**.
9. **Enlaces por completar**.

---

## 7. Estructura del repositorio

```text
.
├── README.md                          # este índice: entregables, mapeo, cronograma, checklist EVA
├── docs/
│   ├── rubrica-parcial-interfaces-2.md            # rúbrica oficial (fuente de verdad, no se modifica)
│   ├── plantilla-entregable-examen-parcial.md     # plantilla oficial del entregable
│   ├── informe-examen-parcial.md                  # entregable: se exporta a PDF y se sube a EVA
│   ├── borrador-examen-parcial.md                 # borrador de partida del informe
│   ├── r1-kit-pruebas-usabilidad.md               # instrumentos de la ronda 1 de pruebas
│   ├── entregable-1-wireframes-y-prototipos-figma.md
│   ├── entregable-2-informe-pruebas-usabilidad.md
│   ├── entregable-3-repositorio-react-y-readme.md
│   └── entregable-4-sustentacion-tecnica.md
└── odd/
    └── tasks/
        └── entregables-parcial-interfaces-2.md     # seguimiento de tareas de esta documentación
```

> Este repositorio contiene la **planificación y las guías** del parcial **y** la aplicación React (`src/`, Vite + React + React Router). Como la aplicación vive acá, este `README.md` es el que la rúbrica exige para el entregable 3: además de la guía de trabajo, debe documentar los pasos para **instalar, ejecutar y probar** la aplicación.

---

> **Nota:** estos documentos son una **guía derivada** de `docs/rubrica-parcial-interfaces-2.md` para organizar el trabajo y alcanzar el nivel Sobresaliente. No son la rúbrica oficial. Ante cualquier discrepancia, **manda la rúbrica oficial** del curso.

---

## 8. La aplicación React: instalar, ejecutar y probar

El sitio público de El Huarike está implementado en este repositorio con **Vite + React 19 + React Router 7 + Bootstrap 5 + react-bootstrap**, respetando el design system del prototipo de Figma.

### Requisitos

- Node.js **20 o superior** (probado con Node 22).
- npm 10 o superior.

### Puesta en marcha

```bash
npm install       # instala dependencias
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # build de producción en dist/
npm run preview   # sirve el build
npm test          # 56 tests (Vitest + React Testing Library)
npm run lint      # ESLint sobre todo el repositorio
```

### Rutas

| Ruta | Vista | Descripción |
| --- | --- | --- |
| `/` | `views/public/Inicio.jsx` | Hero con carrusel, estado del local en vivo, historia, especialidades, widget de reserva, promociones, reseñas y ubicación |
| `/carta` | `views/public/Carta.jsx` | Buscador, categorías, filtros dietéticos, lista de platos y modal de detalle |
| `/promociones` | `views/public/Promociones.jsx` | Promo destacada con código copiable, grilla filtrable y cómo usar una promo |
| `/nosotros` | `views/public/Nosotros.jsx` | Historia, línea de tiempo, diferenciales y equipo |
| `/contacto` | `views/public/Contacto.jsx` | Formulario con validación en vivo, historial local de mensajes, horarios, mapa y libro de reclamaciones |
| `/login` | `views/Login.jsx` | Entrada al flujo de reservas (destino de todo CTA «Reservar») |
| `/panel`, `/panel/listarmesa` | `views/Panel.jsx`, `views/Listarmesa.jsx` | Panel de administración (fuera del alcance de esta entrega) |

Cualquier otra ruta cae en `views/public/NotFound.jsx`.

### Design system

Los tokens viven en `src/styles/tokens.css` y **se copiaron del prototipo de Figma** (archivo `Hyig90ji56hAW0vmwhYuD5`, colecciones `marca`, `estado`, `Espaciado`, `Radios`, `Bordes`, estilos `display/*`, `ui/*` y `elevacion/*`):

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-primary` | `#0B2E4F` | Bandas oscuras, sidebar, titulares |
| `--color-action` | `#1668A8` | CTA primario y enlaces |
| `--color-accent` | `#E9B10B` | Badges y highlights (**nunca** con texto blanco) |
| `--color-canvas` / `--color-surface` | `#F7F9FB` / `#FFFFFF` | Fondo de página y de cards |
| `--color-ink` / `--color-ink-muted` | `#0A1A26` / `#52646F` | Texto principal y secundario |

Tipografía: **Fraunces** para títulos (`display/*`) e **Inter** para la interfaz (`ui/*`), cargadas desde Google Fonts en `index.html`. La escala de texto replica los tamaños del prototipo (hero 56/62, título de página 40/48, sección 28/36, cuerpo 15/22) con `clamp()` para que no desborde en mobile. Radios, espaciados y elevaciones también son los del Figma.

`src/styles/public.css` contiene el shell y las secciones; el tema de Bootstrap se armó sobre los tokens con la API de custom properties, sin recompilar SCSS.

### Estado y persistencia (sin backend)

La rúbrica no pide backend y sí nombra `localStorage` para la persistencia, así que el sitio usa:

- **`useState` / `useEffect`** para el estado de cada vista: carrusel, búsqueda, filtros, modal, validación del formulario, reloj de «abierto ahora».
- **Context + `useReducer`** (`src/store/`) para el estado compartido: la promoción elegida, el borrador de reserva del bloque «Reserva en 3 pasos» y el historial de mensajes enviados.
- **`localStorage`** (`src/services/storage.js`, clave `elhuarike.sitio.v1`) a través de un `useEffect` del provider, con lectura tolerante a JSON roto, cuota excedida o almacenamiento bloqueado.

La lógica de negocio pura vive en `src/lib/horario.js` (horarios, turnos por día, fechas sin pasado) y está cubierta por tests.

### Imágenes

Las fotos ya están en `public/img/` como WebP y el código apunta a cada archivo desde `IMAGENES` en `src/content/sitio.js`. El inventario completo —archivo exacto, dónde se ve, tamaño sugerido, qué debe mostrar y texto alternativo— está en [`docs/imagenes-sitio-publico.md`](./docs/imagenes-sitio-publico.md). Si alguna falta o se renombra, el componente `Photo` dibuja un placeholder con la ruta esperada, así el layout no se rompe.

### Estructura de `src/`

```text
src/
├── App.jsx                 # rutas: sitio público, /login y panel
├── main.jsx                # bootstrap CSS → tokens → public.css → panel
├── components/
│   ├── public/             # Topbar, Header (offcanvas), Footer (acordeones)
│   ├── ui/                 # Icon, Button, Badge, Chip, Photo, SectionHeading,
│   │                       # EmptyState, Rating, ToastBrand
│   └── ScrollToTop.jsx
├── content/sitio.js        # copy, datos de prueba y rutas de imágenes
├── layout/                 # PublicLayout y PanelLayout
├── lib/horario.js          # horarios, turnos y validación de fechas
├── services/storage.js     # localStorage a prueba de fallos
├── store/                  # Context + useReducer + persistencia
├── styles/                 # tokens.css y public.css
├── test/                   # setup de Vitest y helper de render
└── views/
    ├── public/             # Inicio, Carta, Promociones, Nosotros, Contacto
    └── Login.jsx, Panel.jsx, Listarmesa.jsx
```

### Accesibilidad

Un `h1` por página, jerarquía de encabezados sin saltos, foco visible propio del tema, targets táctiles de 44 px como mínimo, errores de formulario con `role="alert"` asociados por `aria-describedby`, contadores y avisos con `role="status"`, `prefers-reduced-motion` respetado en el carrusel y en las transiciones, y ningún estado comunicado solo por color (siempre hay texto o ícono: «Agotado hoy», «Abierto ahora», mensaje de error escrito).

### Tests

`npm test` ejecuta 56 tests con Vitest y React Testing Library:

- `services/storage.test.js` — persistencia tolerante a fallos.
- `store/siteReducer.test.js` — acciones, acotado de valores y saneamiento de lo hidratado.
- `lib/horario.test.js` — horarios, próxima apertura, turnos por día y fechas.
- `views/public/*.test.jsx` — búsqueda y filtros de la carta, validación y envío de contacto, copiado de códigos y guardado de promos, reglas del widget de reserva.
- `layout/PublicLayout.test.jsx` — navegación del shell y barra de promoción.
