# Feature: Documentación de entregables — Evaluación parcial Interfaces 2

**Estado:** en progreso
**Origen autorizado:** pedido explícito del usuario de revisar `docs/rubrica-parcial-interfaces-2.md` y crear un documento markdown por entregable en `docs/`.
**Alcance:** solo documentación. No se toca código, ni Figma, ni el repositorio de la aplicación React del curso.
**Fuera de alcance:** implementar la aplicación React, diseñar wireframes reales, subir entregables a EVA, hacer commit/push (requiere pedido explícito).

## Contexto

La rúbrica define 5 criterios con 4 niveles de logro (En inicio / En proceso / Logrado / Sobresaliente) y suma 20 puntos:
puntaje = Criterio 1 + 2 + 3 + 4 + 5.

## Entregables derivados de la rúbrica

| # | Entregable | Criterios que cubre |
| --- | --- | --- |
| 1 | Wireframes y prototipos interactivos en Figma (enlace compartido) | C1, C2, C4 |
| 2 | Informe de pruebas de usabilidad (problemas + soluciones) | C3 |
| 3 | Repositorio GitHub con la app React + README de configuración del entorno | C5 |
| 4 | Documento PDF de sustentación técnica + defensa oral en clase | Transversal (los 5) |

## Tareas

- [x] T1. Leer y analizar la rúbrica; derivar la lista de entregables y su mapeo a criterios.
- [x] T2. Redactar `docs/entregable-1-wireframes-y-prototipos-figma.md` (251 líneas).
- [x] T3. Redactar `docs/entregable-2-informe-pruebas-usabilidad.md` (249 líneas).
- [x] T4. Redactar `docs/entregable-3-repositorio-react-y-readme.md` (240 líneas).
- [x] T5. Redactar `docs/entregable-4-sustentacion-tecnica.md` (227 líneas).
- [x] T6. Redactar el índice de entregables y checklist de cumplimiento (111 líneas), movido a `README.md` en la raíz del repo a pedido del usuario.
- [x] T7. Verificar cada documento contra los descriptores del nivel Sobresaliente.
- [x] T8. Cierre: reportar huecos, riesgos y próximo paso.
- [x] T9. Ajustar los enlaces relativos tras mover el índice a la raíz y agregar la sección "Estructura del repositorio".
- [x] T10. Commits de unidad de trabajo en la rama `docs/entregables-parcial-interfaces-2`.

## Criterios de aceptación

1. Un archivo markdown por entregable, en `docs/`, con nombres estables y referenciables.
2. La rúbrica original no se modifica.
3. Cada documento explica: qué es el entregable, qué debe contener, cómo se produce paso a paso, y qué exige exactamente el nivel Sobresaliente.
4. Cada documento incluye una checklist de autoevaluación accionable y una lista de errores típicos que bajan de nivel.
5. El índice vive en `README.md` (raíz) y todos sus enlaces relativos resuelven desde la raíz.

## Commits (rama `docs/entregables-parcial-interfaces-2`)

| Commit | Mensaje | Contenido |
| --- | --- | --- |
| `469a549` | `docs: add partial exam deliverable guides and index` | `README.md` + los 4 `docs/entregable-*.md` |
| `66d9a83` | `docs: record partial exam deliverable feature in odd tasks` | `odd/tasks/entregables-parcial-interfaces-2.md` |
| (este commit) | `docs: record branch commits in odd task evidence` | Evidencia de commits en este archivo |

Base: `c2d318c` (`main`). Push, PR y merge quedan a decisión del usuario.

## Evidencia

- Rúbrica fuente: `docs/rubrica-parcial-interfaces-2.md` (commit `c2d318c`, sin modificar).
- Verificación independiente (agente `gentle-ai-verify`, read-only): 7/7 checks PASS tras corregir 1 hallazgo.
  - Checks: fidelidad de citas, mapeo entregable→criterio→puntos, enlaces relativos, no modificación de archivos existentes, cobertura de descriptores Sobresaliente, reglas de formato de la rúbrica, contradicciones internas.
  - Hallazgo corregido: `docs/entregable-1-...md` citaba C4/Sobresaliente con la errata tipográfica de la rúbrica corregida en silencio. Ahora se cita textual con corrección editorial marcada: `"[I]mplementa ..."` más nota al pie.
- Verificación mecánica propia: 19/19 células de descriptor de los 5 criterios citadas literalmente en los documentos; 0 enlaces relativos rotos; `git status` solo con los 5 documentos nuevos + `odd/`.
- Pendiente: sin commits de esta feature (el usuario no autorizó commit).

## Puntaje máximo por criterio (objetivo Sobresaliente)

- C1 Diseño de wireframes: 4 pts
- C2 Prototipos interactivos en Figma: 4 pts
- C3 Usabilidad y experiencia del usuario: 4 pts
- C4 Interacciones avanzadas: 4 pts
- C5 Configuración de entorno con React: 4 pts
- **Total: 20 pts**
