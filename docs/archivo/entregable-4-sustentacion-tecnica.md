# Entregable 4 — Sustentación técnica (PDF + defensa oral)

> **Nivel objetivo:** Sobresaliente (4/4 transversal en los 5 criterios).

## Ficha rápida

| Campo | Detalle |
|---|---|
| Qué es | Sustentación técnica del proyecto: **documento PDF** (se sube a EVA) + **defensa oral** ante la clase |
| Formato de entrega | PDF con los campos exigidos por la rúbrica + presentación y demo en vivo |
| Quién lo sube | 1 integrante designado (sube a EVA) <!-- completar: nombre --> |
| Criterios de la rúbrica | Transversal: evidencia los 5 criterios (C1–C5) |
| Puntos en juego | — (no tiene puntaje propio; su calidad condiciona la percepción de los 5 criterios) |
| Nivel objetivo | Que el PDF y la defensa se rastreen contra los 5 criterios en nivel Sobresaliente |
| Regla de oro | El PDF debe leerse **solo**, sin la demo ni explicaciones orales |

---

## Qué exige la rúbrica

La rúbrica (sección "Producto" y "Parámetros de formato de presentación") exige textualmente:

> "Adicional a ello, se realizará una sustentación técnica explicando la aplicación web desarrollada, considerando:
> - Diseño y funcionalidades principales.
> - Decisiones de diseño basadas en principios de usabilidad.
> - Mejoras realizadas tras las pruebas de usuario."

> "Documento en formato PDF de la sustentación técnica, conteniendo: descripción del proyecto, link del prototipo interactivo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas realizadas, problemas detectados y soluciones implementadas."

### Qué separa Logrado de Sobresaliente (transversal)

Logrado es un PDF que describe el proyecto. Sobresaliente exige que **cada uno de los 5 criterios tenga evidencia explícita y trazable** dentro del PDF y de la defensa: wireframes con principios avanzados (C1), prototipo fluido con microinteracciones (C2), pruebas iterativas y accesibilidad medidas (C3), interacciones avanzadas y gestos (C4), entorno React modular con herramientas especializadas (C5). Un PDF generalista sin esa trazabilidad posiciona el proyecto por debajo de lo que los entregables 1–3 ya demostraron.

---

## Requisitos del nivel Sobresaliente

### Del documento PDF

- Se lee completo **sin depender de la demo**; cada afirmación tiene captura o referencia.
- Contiene los 6 campos obligatorios de la rúbrica: descripción del proyecto, link del prototipo interactivo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas realizadas, problemas detectados y soluciones implementadas.
- Tabla `criterio → dónde se evidencia en el PDF → diapositiva → minuto del guion` completada.
- Enlaces de Figma y del repositorio funcionales y con permiso de lectura.
- Capturas del prototipo real y métricas R1 vs R2 con números.

### De la defensa oral

- 10–15 diapositivas, una idea por diapositiva, ~1 minuto por diapositiva.
- Reparto claro de 3 voces; cada integrante defiende un bloque y responde su área.
- Guion de demo en vivo ordenado, con plan de contingencia (video pregrabado ~90 s y capturas de respaldo).
- Ensayo con cronómetro y checklist técnico previo (navegador, datos semilla, tamaño de ventana, internet, respaldo offline).

---

## Cómo se construye, paso a paso

| # | Paso | Herramienta / insumo | Salida esperada | Responsable sugerido |
|---|---|---|---|---|
| 1 | Definir hilo narrativo | Contexto del problema y objetivos | Esqueleto del PDF y de las diapositivas | <!-- completar --> |
| 2 | Redactar análisis de usuarios y alcance | Entregables 1–2 | Sección de análisis | <!-- completar --> |
| 3 | Documentar arquitectura de información y flujos | FigJam del entregable 1 | Mapa de navegación y flujos en el PDF | <!-- completar --> |
| 4 | Documentar wireframes y UI Kit | Página 01/02 de Figma | Capturas y decisiones | <!-- completar --> |
| 5 | Documentar prototipo y microinteracciones | Página 03 de Figma + grabación | Enlace + capturas + video embebido/código | <!-- completar --> |
| 6 | Documentar usabilidad y accesibilidad | Informe del entregable 2 | Métricas R1/R2 y checklist WCAG | <!-- completar --> |
| 7 | Documentar la implementación React | Repo del entregable 3 | Estructura, componentes, hooks, tests | <!-- completar --> |
| 8 | Armar tabla de trazabilidad de criterios | Rúbrica | `criterio → PDF → diapositiva → minuto` | <!-- completar --> |
| 9 | Diseñar diapositivas | Presentación | 10–15 diapositivas con una idea cada una | <!-- completar --> |
| 10 | Preparar el guion de la demo | Prototipo + app real | Orden exacto de acciones y contingencias | <!-- completar --> |
| 11 | Grabar video de respaldo (~90 s) | Grabación de pantalla | Video offline de la demo | <!-- completar --> |
| 12 | Repartir las 3 voces | Guion | Cada integrante con su bloque y respuestas | <!-- completar --> |
| 13 | Preparar respuestas del jurado | Sección de preguntas probables | 10–12 Q&A ensayadas | <!-- completar --> |
| 14 | Ensayar con cronómetro | Reunión del grupo | Tiempo total dentro del límite | <!-- completar --> |
| 15 | Checklist técnico previo | Equipo de presentación | Navegador, datos semilla, respaldo offline | <!-- completar --> |
| 16 | Generar PDF y subir a EVA | Exportador de PDF | PDF con los 6 campos obligatorios | <!-- completar --> |

### Reparto sugerido de las 3 voces

| Voz | Bloque que defiende | Evidencia que debe dominar |
|---|---|---|
| Integrante 1 <!-- completar --> | Problema, usuarios, wireframes y prototipo | C1 y C2: entregable 1 completo |
| Integrante 2 <!-- completar --> | Pruebas de usabilidad y accesibilidad | C3: entregable 2, métricas y antes/después |
| Integrante 3 <!-- completar --> | Implementación React y reglas de negocio | C5: entregable 3, hooks y tests |

Cada voz responde de su área durante el Q&A; nadie improvisa sobre el bloque del otro.

### Guion de demo en vivo (orden sugerido)

1. Login como administrador.
2. Calendario interactivo con reservas existentes (datos semilla).
3. Nueva reserva: mostrar detección de duplicado en vivo.
4. Vista de disponibilidad como cliente y creación de reserva.
5. Confirmación con toast y microinteracciones.
6. (Contingencia) Si falla algo: video pregrabado de 90 s + capturas del prototipo.

### Plan de contingencia

| Riesgo | Respuesta preparada |
|---|---|
| Sin internet o Figma inaccesible | Video pregrabado de la demo (90 s) + capturas del prototipo |
| Datos semilla vacíos o perdidos | Script de datos semilla del repo ejecutado antes de empezar |
| Proyector con resolución distinta | Tamaño de ventana y zoom configurados en el checklist previo |
| El integrante designado no puede asistir | La defensa la hace el grupo; confirmar disponibilidad de los 3 |

---

## Estructura del entregable

### Outline obligatorio del PDF

1. Portada: curso, docente, sección, integrantes, fecha <!-- completar -->
2. Resumen ejecutivo
3. Contexto y problema de negocio (duplicaciones, organización, alta demanda)
4. Objetivos del proyecto
5. Análisis de usuarios: administrador y cliente, necesidades y frustraciones
6. Alcance y no-alcance
7. Requisitos funcionales y no funcionales
8. Arquitectura de información y mapa de navegación
9. Flujos por rol (administrador y cliente)
10. Wireframes: muestras desktop y mobile, principios aplicados
11. Prototipo interactivo: enlace + capturas + microinteracciones
12. UI Kit y design tokens
13. Decisiones de usabilidad fundamentadas: heurísticas de Nielsen, principios de interacción, WCAG 2.1 AA, responsive
14. Resultados de las pruebas de usabilidad: rondas, métricas, hallazgos, mejoras con antes/después
15. Implementación en React: estructura, componentes reutilizables, hooks y por qué, gestión de estado, reglas de negocio, rendimiento y pruebas
16. Limitaciones y trabajo futuro
17. Conclusiones
18. Referencias
19. Anexos

### Tabla de trazabilidad (criterio → PDF → diapositiva → minuto)

| Criterio | Dónde se evidencia en el PDF | Diapositiva | Minuto del guion |
|---|---|---|---|
| C1 Wireframes | Secciones 8, 10, 12 | <!-- ### --> | <!-- ##:## --> |
| C2 Prototipos Figma | Secciones 9, 11 | <!-- ### --> | <!-- ##:## --> |
| C3 Usabilidad y accesibilidad | Secciones 13, 14 | <!-- ### --> | <!-- ##:## --> |
| C4 Interacciones avanzadas | Secciones 9, 11, 15 | <!-- ### --> | <!-- ##:## --> |
| C5 Entorno React | Sección 15 | <!-- ### --> | <!-- ##:## --> |

---

## Preguntas probables del jurado y respuesta

| # | Pregunta | Respuesta que debe dar el equipo |
|---|---|---|
| 1 | ¿Por qué usaron `useState` exactamente ahí? | Ejemplo concreto: estado de reservas y de formulario; alternativa sin hook y su problema |
| 2 | ¿Qué hace el `useEffect` y por qué está ahí? | Sincroniza disponibilidad y detecta duplicados; habilita cleanup y dependencias correctas |
| 3 | ¿Cómo evitan los duplicados de horario? | Explicar la función de solapamiento en `src/utils` y su test; mostrar el aviso en vivo en el prototipo |
| 4 | ¿Cómo midieron la mejora de usabilidad? | Comparativa R1 vs R2: éxito, tiempo, errores, SEQ y SUS con números |
| 5 | ¿Qué cambió la primera ronda de pruebas? | 1–2 hallazgos concretos con severidad y antes/después |
| 6 | ¿Por qué ese nivel de fidelidad en los wireframes? | Gris y sin imágenes para evaluar estructura; la fidelidad sube después, no al inicio |
| 7 | ¿Cómo escalaría la app a múltiples restaurantes? | Desacoplar la capa de datos, id de restaurante en el modelo, parámetros por ruta |
| 8 | ¿Por qué TypeScript y no solo JavaScript? | Tipos en props y datos, refactor seguro, tokens tipados; en STS también se menciona |
| 9 | ¿Qué herramientas especializadas hacen el entorno "avanzado"? | Router, Vite, testing, CI, lint, Storybook, lazy loading |
| 10 | ¿Qué limitaciones vieron y qué harían distinto? | Citar las limitaciones del informe y 1–2 mejoras futuras concretas |
| 11 | ¿Cómo se asegura la accesibilidad? | WCAG 2.1 AA medido, teclado, lector, axe/Lighthouse y `prefers-reduced-motion` |
| 12 | ¿Qué harían si tuvieran una semana más? | Respuesta priorizada y creíble (no "más features": calidad de datos o testeos) |

---

## Checklist de autoevaluación

### PDF

- [ ] El PDF tiene los 6 campos obligatorios de la rúbrica.
- [ ] El PDF se entiende completo sin la demo (se leyó sola la versión final).
- [ ] La portada tiene datos exactos del curso y los 3 integrantes <!-- completar -->.
- [ ] El link del prototipo de Figma funciona con permiso de lectura.
- [ ] El enlace al repositorio funciona con permiso de lectura.
- [ ] Hay capturas del prototipo real, no solo descripciones.
- [ ] Se muestran métricas R1 vs R2 con números.
- [ ] El mapa de navegación y los flujos están incluidos.
- [ ] Las decisiones de usabilidad citan heurísticas o principios por nombre.
- [ ] La tabla de trazabilidad está completa (sin "<!-- -->" vacíos).
- [ ] El PDF se exportó y abrió una vez después de exportar.

### Presentación y ensayo

- [ ] Son 10–15 diapositivas con una idea por diapositiva.
- [ ] Tipografía grande, sin párrafos largos.
- [ ] Las capturas son del prototipo real.
- [ ] Existe el gráfico de métricas R1 vs R2.
- [ ] El código mostrado es mínimo y relevante.
- [ ] El reparto de 3 voces está definido y cada uno ensayó su bloque.
- [ ] La demo se corrió completa al menos 3 veces.
- [ ] Existe video pregrabado de respaldo (~90 s).
- [ ] El ensayo duró dentro del límite de tiempo.
- [ ] El checklist técnico previo se ejecutó el día de la sustentación.

---

## Errores típicos que bajan de nivel

| Error | Nivel que provoca | Cómo evitarlo |
|---|---|---|
| PDF que depende de la demo | Se pierde todo lo no demostrado | El PDF se lee solo: capturas y números en él |
| Falta alguno de los 6 campos del PDF | Incumplimiento del formato de la rúbrica | Checklist de la sección anterior |
| Diapositivas con párrafos | La defensa pierde foco | Una idea por diapositiva, tipografía grande |
| Demo sin plan de contingencia | Riesgo de caer en blanco | Video pregrabado + capturas |
| Un solo integrante defiende todo | No se percibe trabajo grupal | Reparto de 3 voces ensayado |
| Respuestas improvisadas | Baja la percepción técnica | Ensayar las 12 preguntas probables |
| No se menciona qué cambiaron las pruebas | Evalúa mal C3 | 1–2 hallazgos con antes/después |
| Código extenso en diapositivas | Distrae del mensaje | Solo el fragmento relevante |
| Sin tabla de trazabilidad | No se conecta la sustentación con la rúbrica | Completarla antes de imprimir el PDF |

---

## Evidencia a conservar

| Evidencia | Formato | Dónde se guarda |
|---|---|---|
| PDF final de sustentación | PDF | EVA + carpeta del equipo |
| Diapositivas | PPTX/PDF | Carpeta del equipo |
| Video de respaldo de la demo (~90 s) | MP4 | Carpeta del equipo |
| Ensayo cronometrado (registros de tiempo) | Notas | Carpeta del equipo |
| Capturas del checklist técnico previo | PNG | Carpeta del equipo |
| Captura del envío a EVA (1 solo integrante) | PNG | Evidencia de entrega |

---

## Enlaces por completar

- PDF de sustentación: <!-- completar -->
- Prototipo de Figma (entregable 1): <!-- completar -->
- Repositorio GitHub (entregable 3): <!-- completar -->
- Informe de usabilidad (entregable 2): <!-- completar -->
- Video de respaldo de la demo: <!-- completar -->
- Integrante designado para subir a EVA: <!-- completar -->