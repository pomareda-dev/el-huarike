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
