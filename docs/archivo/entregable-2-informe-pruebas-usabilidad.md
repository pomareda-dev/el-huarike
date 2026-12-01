# Entregable 2 — Informe de pruebas de usabilidad

> **Nivel objetivo:** Sobresaliente (4/4 en C3 Usabilidad y experiencia del usuario).

## Ficha rápida

| Campo | Detalle |
|---|---|
| Qué es | Informe con resultados de las pruebas realizadas, problemas detectados y soluciones implementadas |
| Formato de entrega | Documento (PDF/markdown) con resultados, problemas y soluciones |
| Quién lo sube | 1 integrante designado (sube a EVA) <!-- completar: nombre --> |
| Criterio de la rúbrica | C3 Usabilidad y experiencia del usuario |
| Puntos en juego | 4 de 20 |
| Nivel objetivo | Sobresaliente = 4/4 |
| Mínimo metodológico | 2 rondas iterativas, ≥ 5 participantes por ronda |
| Insumo | Prototipo de Figma (entregable 1), versión v1 y versión v2 |
| Salida | Hallazgos priorizados por severidad, cambios aplicados y validación en R2 |

---

## Qué exige la rúbrica

### C3 — Usabilidad y experiencia del usuario

| Nivel | Descripción textual de la rúbrica | Puntos |
|---|---|---|
| En inicio | "No evidencia o no alcanza lo mínimo establecido en el nivel 'En proceso'." | 1 |
| En proceso | "La usabilidad es inicial, con algunos elementos funcionales y áreas confusas que dificultan la interacción y la experiencia del usuario." | 2.5 |
| Logrado | "La experiencia de usuario coherente y estructurada, con pruebas realizadas que validan mejoras basadas en la retroalimentación." | 3.5 |
| **Sobresaliente** | **"La experiencia es intuitiva y accesible, aplicando pruebas iterativas y mejoras fundamentadas que refuerzan los principios de diseño centrado en el usuario."** | **4** |

### Qué separa Logrado de Sobresaliente

Logrado exige "pruebas realizadas" en plural, pero no exige que las mejoras se **vuelvan a validar**. Sobresaliente exige tres cosas adicionales que Logrado no exige: **iterativas** (al menos una segunda ronda que compruebe los cambios), **accesible** (criterios de accesibilidad medidos, no supuestos) y **fundamentadas** (cada cambio rastreable a un hallazgo, no a una opinión). Un informe de una sola ronda obtiene Logrado como máximo, aunque sea extenso.

---

## Requisitos del nivel Sobresaliente

- **Dos rondas mínimas.** R1 sobre el prototipo v1; R2 sobre el prototipo v2 ya corregido.
- **≥ 5 participantes por ronda** (heurística de Nielsen), moderado y con protocolo think-aloud.
- **Tareas realistas derivadas de los user flows**, no tareas artificiales.
- **Métricas cuantitativas por tarea:** tasa de éxito, tiempo, tasa de error, número de clics/pasos, SEQ y SUS.
- **Severidad de cada hallazgo** en escala 0–4 de Nielsen.
- **Matriz de trazabilidad** completa: hallazgo → severidad → causa → cambio propuesto → pantalla/componente → estado → evidencia.
- **Comparativa R1 vs R2** que demuestre la mejora con números.
- **Complemento de accesibilidad:** WCAG 2.1 AA, contraste, teclado, lector de pantalla básico y auditoría automatizada (Lighthouse o axe DevTools).
- **Evidencia antes/después** por cada hallazgo.
- **Síntesis por patrón**, no una lista de opiniones sueltas.

---

## Cómo se construye, paso a paso

| # | Paso | Instrumento / herramienta | Salida esperada | Responsable sugerido |
|---|---|---|---|---|
| 1 | Definir tareas | Ficha de tarea con criterio de éxito | 3 tareas base con objetivo medible | <!-- completar --> |
| 2 | Preparar instrumentos | Guion de moderador, consentimiento informado, planilla de registro | Documentos listos en anexos | <!-- completar --> |
| 3 | Reclutar participantes | Convocatoria interna | ≥ 5 participantes para R1 y ≥ 5 para R2 | <!-- completar --> |
| 4 | Preparar entorno remoto | Videollamada + grabación de pantalla | Sesión grabada con notas | <!-- completar --> |
| 5 | Ejecutar R1 | Prototipo v1 en Figma, think-aloud | Datos por tarea y observaciones | <!-- completar --> |
| 6 | Calcular métricas R1 | Planilla de cálculo | Tabla de métricas R1 + SEQ + SUS | <!-- completar --> |
| 7 | Analizar hallazgos | Afinidad + escala de Nielsen | Hallazgos priorizados por severidad | <!-- completar --> |
| 8 | Trazar los cambios | Matriz de trazabilidad | Cada hallazgo con cambio propuesto y pantalla | <!-- completar --> |
| 9 | Iterar el diseño | Figma (entregable 1) | Prototipo v2 con cambios aplicados | <!-- completar --> |
| 10 | Capturar antes/después | Capturas de pantalla | Evidencia por hallazgo | <!-- completar --> |
| 11 | Ejecutar R2 | Prototipo v2, mismos instrumentos | Datos y observaciones R2 | <!-- completar --> |
| 12 | Comparar R1 vs R2 | Tabla comparativa + gráfico | Mejora cuantificada | <!-- completar --> |
| 13 | Auditar accesibilidad | Lighthouse / axe DevTools + revisión manual | Informe de accesibilidad | <!-- completar --> |
| 14 | Redactar el informe | Este outline | PDF final con anexos | <!-- completar --> |

### Tareas base sugeridas

| # | Tarea | Rol | Criterio de éxito |
|---|---|---|---|
| T1 | Crear una reserva | Cliente | Reserva creada y confirmada sin ayuda del moderador |
| T2 | Resolver un conflicto de horario duplicado | Administrador | El sistema advierte el duplicado y el usuario elige otro horario |
| T3 | Encontrar disponibilidad de un mes en hora punta | Cliente | Identifica una franja libre en menos de 1 minuto |

### Métricas a registrar por tarea

| Métrica | Definición | Unidad |
|---|---|---|
| Tasa de éxito | Tareas completadas sin asistencia / total | % |
| Tiempo por tarea | Duración desde el inicio hasta el éxito o abandono | segundos |
| Tasa de error | Errores cometidos / tareas | % |
| Clics / pasos | Acciones hasta completar la tarea | número |
| SEQ | Single Ease Question, dificultad percibida | 1–7 |
| SUS | System Usability Scale | 0–100 (referencia: > 68 por encima del promedio) |
| Severidad | Escala de Nielsen | 0–4 |

### Escala de severidad de Nielsen

| Valor | Significado | Acción |
|---|---|---|
| 0 | No es un problema | No requiere cambio |
| 1 | Problema cosmético | Corregir si hay tiempo |
| 2 | Problema menor | Prioridad baja |
| 3 | Problema mayor | Prioridad alta, corregir antes de R2 |
| 4 | Catástrofe de usabilidad | Corregir obligatoriamente antes de R2 |

### Matriz de trazabilidad (obligatoria)

| ID | Hallazgo | Severidad (0–4) | Causa | Cambio propuesto | Pantalla / componente | Estado | Evidencia antes/después |
|---|---|---|---|---|---|---|---|
| H-01 | <!-- completar --> | <!-- completar --> | <!-- completar --> | <!-- completar --> | <!-- completar --> | pendiente / hecho | <!-- completar --> |
| H-02 | | | | | | | |
| H-03 | | | | | | | |
| H-04 | | | | | | | |
| H-05 | | | | | | | |

### Checklist de accesibilidad (WCAG 2.1 AA)

| Criterio | Método de verificación | Resultado |
|---|---|---|
| Contraste de texto ≥ 4.5:1 | Medidor o plugin de contraste | <!-- completar --> |
| Navegación completa por teclado | Tabular por todo el flujo | <!-- completar --> |
| Foco visible | Observación directa | <!-- completar --> |
| Lector de pantalla básico | Recorrido con lector | <!-- completar --> |
| Sin dependencia exclusiva del color | Revisión de estados | <!-- completar --> |
| Auditoría automatizada | Lighthouse o axe DevTools | <!-- completar --> |

---

## Estructura del entregable

1. Portada (curso, docente, sección, integrantes, fecha) <!-- completar -->
2. Resumen ejecutivo con 3–5 hallazgos principales
3. Objetivo y alcance de las pruebas
4. Perfil de los participantes (rango, rol, experiencia con apps de reservas)
5. Metodología e instrumentos (guion, consentimiento, planilla, ficha de tarea)
6. Resultados Ronda 1: métricas por tarea y por participante
7. Resultados Ronda 1: hallazgos priorizados con severidad y matriz de trazabilidad
8. Plan de mejoras implementadas
9. Validación en Ronda 2: métricas y comparativa R1 vs R2
10. Revisión de accesibilidad WCAG 2.1 AA y auditoría automatizada
11. Conclusiones
12. Limitaciones
13. Anexos: guion de moderador, planilla de registro, capturas antes/después, consentimientos

### Plantilla de tabla de resultados (lista para llenar)

**Por tarea y ronda**

| Tarea | Ronda | Participantes | Éxito (%) | Tiempo prom. (s) | Errores (%) | Pasos prom. | SEQ prom. |
|---|---|---|---|---|---|---|---|
| T1 Crear reserva | R1 | | | | | | |
| T2 Conflicto duplicado | R1 | | | | | | |
| T3 Disponibilidad hora punta | R1 | | | | | | |
| T1 Crear reserva | R2 | | | | | | |
| T2 Conflicto duplicado | R2 | | | | | | |
| T3 Disponibilidad hora punta | R2 | | | | | | |

**SUS por participante y ronda**

| Participante | Ronda | Puntaje SUS | Interpretación |
|---|---|---|---|
| P1 | R1 | | |
| P2 | R1 | | |
| P3 | R1 | | |
| P4 | R1 | | |
| P5 | R1 | | |
| **Promedio R1** | | | |
| P6 | R2 | | |
| P7 | R2 | | |
| P8 | R2 | | |
| P9 | R2 | | |
| P10 | R2 | | |
| **Promedio R2** | | | |

**Comparativa de mejora**

| Indicador | R1 | R2 | Variación | Mejora esperada |
|---|---|---|---|---|
| Tasa de éxito promedio (%) | | | | Aumenta |
| Tiempo promedio por tarea (s) | | | | Disminuye |
| Tasa de error promedio (%) | | | | Disminuye |
| Pasos promedio | | | | Disminuye |
| SEQ promedio | | | | Aumenta |
| SUS promedio | | | | Aumenta |
| Hallazgos severidad 3–4 abiertos | | | | Llega a 0 |

---

## Checklist de autoevaluación

- [ ] El informe documenta **2 rondas** (R1 sobre v1, R2 sobre v2).
- [ ] Cada ronda tiene **≥ 5 participantes** identificados.
- [ ] Existe consentimiento informado por participante en anexos.
- [ ] Existe guion de moderador y planilla de registro en anexos.
- [ ] Cada tarea tiene criterio de éxito explícito.
- [ ] Se registraron las 7 métricas de la tabla por tarea.
- [ ] Se calculó SUS en R1 y en R2.
- [ ] Cada hallazgo tiene severidad de Nielsen (0–4).
- [ ] La matriz de trazabilidad está completa y sin filas vacías.
- [ ] Cada hallazgo cerrado tiene evidencia antes/después.
- [ ] Existe la comparativa R1 vs R2 con números reales.
- [ ] Los hallazgos de severidad 3–4 quedaron en 0 al cierre de R2.
- [ ] Existe revisión WCAG 2.1 AA con resultados por criterio.
- [ ] Existe evidencia de auditoría automatizada (Lighthouse o axe).
- [ ] Se probó navegación por teclado.
- [ ] Se probó con lector de pantalla básico.
- [ ] Los hallazgos están agrupados por patrón, no como lista de opiniones.
- [ ] El documento tiene portada con datos completos.
- [ ] El resumen ejecutivo tiene entre 3 y 5 hallazgos.
- [ ] Se declaran las limitaciones del estudio.

---

## Errores típicos que bajan de nivel

| Error | Nivel que provoca | Cómo evitarlo |
|---|---|---|
| Una sola ronda de pruebas | Logrado (3.5) como máximo | Planificar R2 desde el inicio del cronograma |
| Menos de 5 participantes | Deteriora la validez y baja a "En proceso" | Reclutar al menos 5 por ronda |
| Solo comentarios cualitativos | "En proceso" | Registrar métricas numéricas por tarea |
| Hallazgos sin severidad | Logrado, no Sobresaliente | Aplicar la escala 0–4 de Nielsen a cada hallazgo |
| Cambios aplicados sin trazabilidad | "mejoras no fundamentadas" | Llenar la matriz de trazabilidad completa |
| Mejoras sin validar en R2 | Logrado, no Sobresaliente | Ejecutar R2 con los mismos instrumentos |
| Sin evidencia antes/después | No se puede verificar la mejora | Capturar pantalla por cada hallazgo cerrado |
| Accesibilidad declarada sin medir | C3 no logra "accesible" | Medir contraste, teclado y auditoría automatizada |
| Reporte como lista de opiniones | Baja la calidad del análisis | Agrupar hallazgos por patrón y causa raíz |
| Anexos ausentes | No se puede auditar la metodología | Incluir guion, planilla y consentimientos |

---

## Evidencia a conservar

| Evidencia | Formato | Dónde se guarda |
|---|---|---|
| Consentimientos informados firmados | PDF | Anexos del informe |
| Guion de moderador y ficha de tarea | PDF/markdown | Anexos del informe |
| Planilla de registro con datos crudos | XLSX/CSV | Carpeta del equipo <!-- completar --> |
| Grabaciones de las sesiones R1 y R2 | MP4 | Carpeta del equipo (acceso restringido) |
| Capturas antes/después por hallazgo | PNG | Anexos del informe |
| Reporte de Lighthouse o axe DevTools | PDF/HTML | Anexos del informe |
| Cálculo de SUS por participante | XLSX/CSV | Anexos del informe |
| Gráfico comparativo R1 vs R2 | PNG | Cuerpo del informe + diapositivas |
| Informe final en PDF | PDF | Evidencia de entrega + EVA |

---

## Enlaces por completar

- Informe de usabilidad (PDF): <!-- completar -->
- Carpeta de evidencia de las sesiones: <!-- completar -->
- Prototipo v1 y v2 en Figma: <!-- completar -->
- Reporte de auditoría de accesibilidad: <!-- completar -->
- Integrante designado para subir a EVA: <!-- completar -->
