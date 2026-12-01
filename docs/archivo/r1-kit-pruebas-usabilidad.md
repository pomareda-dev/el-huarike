# Kit operativo de Ronda 1 — Pruebas de usabilidad sobre el prototipo v1

Documento de trabajo para ejecutar **R1** del entregable 2. No es el informe: es el material con el que se corre la sesión y se registran los datos. El informe se escribe después de R2, porque la rúbrica exige comparar dos rondas.

## 1. Alcance de R1

**Se prueba** el prototipo v1 ya cableado en Figma (PR #6): los cuatro flujos con sus beginning points reales.

| Flujo              | Beginning point en Figma         | Pantallas                 |
| ------------------ | -------------------------------- | ------------------------- |
| 01 Cliente desktop | `cliente-disponibilidad-desktop` | 6                         |
| 02 Admin desktop   | `admin-login-desktop`            | 8 (+ carga y mes alterno) |
| 03 Cliente mobile  | `cliente-login-mobile`           | 5                         |
| 04 Admin mobile    | `admin-reservas-lista-mobile`    | 4                         |

**No se prueba todavía:** el sitio público (quedó en wireframe), la carta editable, la selección de platos dentro de la reserva y los reportes con KPI. Esas pantallas no existen en v1 y son la v2.

**Decisiones que R1 debe iluminar:** si el cliente entiende qué franjas están ocupadas sin que se lo expliquen; si el panel admin comunica el estado de una reserva de un vistazo; si la navegación mobile se resuelve sin instrucciones; y qué textos se leen mal.

**Límites que el moderador conoce y no debe "arreglar":** no hay frame de error de credenciales en el cliente, varios ítems del sidebar y la tab bar apuntan a la pantalla actual y no reaccionan, y las fotos son bloques de marca. Si un participante choca con eso, es un hallazgo válido, no un fallo de la sesión.

## 2. Participantes

5 participantes para R1. Perfil sugerido: 3 con perfil de cliente (cualquier persona que haya reservado por teléfono o apps) y 2 con perfil administrativo (alguien que haya gestionado turnos, atención al público o caja), sin conocimiento previo del prototipo.

| #   | Código | Perfil | Fecha | Consentimiento |
| --- | ------ | ------ | ----- | -------------- |
| 1   | P1     |        |       | ☐              |
| 2   | P2     |        |       | ☐              |
| 3   | P3     |        |       | ☐              |
| 4   | P4     |        |       | ☐              |
| 5   | P5     |        |       | ☐              |

**Texto de consentimiento (leerlo antes de empezar):** "Estoy participando en una prueba de usabilidad de un prototipo académico. Se me explicó que no se evalúa mi desempeño, sino el diseño. Autorizo el registro de mis tiempos, errores y comentarios. La sesión puede grabarse en audio o video solo con mi permiso y el material se usa únicamente para el informe del curso, sin difusión pública. Puedo detener la sesión en cualquier momento."

## 3. Tareas

Se leen en voz alta tal como están escritas. El escenario nunca nombra botones ni pantallas: eso es justamente lo que se mide.

| ID  | Escenario para el participante                                                   | Éxito observable                                                                    | Tiempo objetivo | Errores previsibles                                                             |
| --- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------- |
| T1  | "Querés reservar mesa para 4 personas un jueves a las 20:00. Hacelo."            | Llega a la pantalla de confirmación con un folio visible                            | 3 min           | No encuentra el selector de personas; elige una franja ocupada sin darse cuenta |
| T2  | "Ese horario ya no tiene mesas. Conseguí otra opción para la misma noche."       | Llega a reservar en otra franja, o al aviso de alta demanda y elige una alternativa | 2 min           | No distingue franja ocupada de disponible; no ve la leyenda                     |
| T3  | "Hace un rato reservaste. Ahora necesitás cancelar esa reserva."                 | Encuentra la lista de reservas, abre el detalle y llega a la acción de cancelar     | 2 min           | Busca la reserva en el lugar equivocado; no encuentra la acción                 |
| T4  | "Sos del personal del restaurante. Registrá una reserva que llegó por teléfono." | Completa el formulario y confirma sin conflictos                                    | 3 min           | No entiende el resumen lateral; deja campos obligatorios vacíos                 |
| T5  | "Necesitás saber cuánta gente viene el jueves a la noche y si queda lugar."      | Identifica la ocupación del turno y evita duplicar una mesa                         | 3 min           | Lee mal el calendario; no encuentra el día                                      |
| T6  | "Estás desde el celular. Reservá la misma mesa para 4."                          | Completa el flujo en el frame de 375 sin perderse                                   | 3 min           | No ve la tab bar; los targets chicos lo hacen errar                             |

## 4. Guión de moderador

**Apertura (leer):** "Gracias por venir. Estamos probando un prototipo, no a vos: no hay respuestas correctas ni incorrectas y no puedo ayudarte con las tareas. Pensá en voz alta: decime qué ves, qué esperás que pase y qué te confunde. Si te trabás, está bien; eso es lo que necesitamos encontrar."

**Durante la tarea:** "¿Qué estás pensando?" · "¿Qué esperabas que pasara ahí?" · "Seguí cuando quieras."

**Frase prohibida y reemplazo:**

| No decir                     | Decir en cambio                                   |
| ---------------------------- | ------------------------------------------------- |
| "Hacé clic en el botón azul" | "¿Qué harías ahora?"                              |
| "Eso está mal"               | "¿Qué esperabas que pasara?"                      |
| "¿Te gusta cómo se ve?"      | "¿Qué te resultó fácil y qué te resultó difícil?" |

**Cierre (leer):** "De todo lo que viste, ¿qué fue lo más confuso? Si tuvieras que cambiar una sola cosa, ¿cuál sería? Gracias, con esto terminamos."

## 5. Planilla de registro por participante y tarea

| Participante | Tarea | Éxito (S/N) | Tiempo | Errores | Ayuda recibida | SEQ (1–7) | Nota del moderador |
| ------------ | ----- | ----------- | ------ | ------- | -------------- | --------- | ------------------ |
| P1           | T1    | S           | 3min   | 0       | No             | 7         |                    |
| P1           | T2    | S           | 2min   | 0       | No             | 6         |                    |
| P1           | T3    | S           | 2min   | 0       | No             | 7         |                    |
| P1           | T4    | S           | 3min   | 0       | No             | 7         |                    |
| P1           | T5    | S           | 3min   | 0       | No             | 7         |                    |
| P1           | T6    | S           | 3min   | 0       | No             | 7         |                    |

**SEQ — Single Ease Question:** "En general, ¿qué tan fácil o difícil te resultó esta tarea?" Escala de 1 (muy difícil) a 7 (muy fácil). Se pregunta al terminar cada tarea, no al final de la sesión.

## 6. SUS — System Usability Scale

Se administra una sola vez, al final de la sesión, con escala de 1 (muy en desacuerdo) a 5 (muy de acuerdo).

1. Creo que me gustaría usar este sistema con frecuencia.
2. Encontré el sistema innecesariamente complejo.
3. Pensé que el sistema era fácil de usar.
4. Creo que necesitaría apoyo técnico para poder usar este sistema.
5. Encontré las diversas funciones del sistema bien integradas.
6. Pensé que había demasiada inconsistencia en el sistema.
7. Imagino que la mayoría de la gente aprendería a usar este sistema muy rápido.
8. Encontré el sistema muy incómodo de usar.
9. Me sentí muy seguro al usar el sistema.
10. Necesité aprender muchas cosas antes de poder empezar a usar el sistema.

**Cálculo:** a los ítems impares (1, 3, 5, 7, 9) se les resta 1; a los pares (2, 4, 6, 8, 10) se les resta el valor a 5. Se suman los 10 resultados y se multiplica por 2.5. El total va de 0 a 100.

| Participante    | Ítems 1-5 | Ítems 6-10 | Puntaje SUS |
| --------------- | --------- | ---------- | ----------- |
| P1              | 20        | 19         | 97.5        |
| P2              |           |            |             |
| P3              |           |            |             |
| P4              |           |            |             |
| P5              |           |            |             |
| **Promedio R1** |           |            |             |

## 7. Matriz de hallazgos

Un hallazgo entra solo si se observó en la sesión. La severidad es la de Nielsen: 0 no es problema, 1 cosmético, 2 menor, 3 mayor (corregir antes de R2), 4 catástrofe (corregir obligatoriamente antes de R2).

| ID  | Hallazgo | Severidad (0–4) | Causa | Cambio propuesto | Pantalla / componente | Estado    | Evidencia antes/después |
| --- | -------- | --------------- | ----- | ---------------- | --------------------- | --------- | ----------------------- |
| H1  |          |                 |       |                  |                       | Pendiente |                         |
| H2  |          |                 |       |                  |                       | Pendiente |                         |
| H3  |          |                 |       |                  |                       | Pendiente |                         |

**Regla de oro del informe:** cada cambio de v2 tiene que poder rastrearse a un ID de esta tabla. Un cambio sin hallazgo es una opinión y la rúbrica lo penaliza como "no fundamentado".

## 8. Checklist de accesibilidad a observar

No se mide con instrumentos en R1: se **observa** durante la sesión y se confirma después con medición.

- ☐ ¿Alguien intentó usar un elemento y no pudo por su tamaño en mobile?
- ☐ ¿Se perdió el foco al navegar con teclado en desktop?
- ☐ ¿Confundió un estado por depender solo del color (franja ocupada, badge)?
- ☐ ¿Leyó mal un texto por contraste bajo?
- ☐ ¿Necesitó que le confirmaran en voz alta qué estado tenía la reserva?

## 9. Captura de evidencia

- Un archivo por hallazgo, con nombre `R1-P<participante>-T<tarea>-<tema>.png`.
- Del antes: captura del frame de v1 donde ocurrió.
- Del después (se completa en v2): captura del mismo frame ya corregido.
- Las tablas de este documento se transcriben tal cual al informe; no se reescriben de memoria.

## 10. Qué no se puede afirmar con R1

- **No valida mejoras.** R1 detecta problemas; la validación de los cambios es R2.
- **No cubre la v2.** Carta editable, selección de platos y reportes no existen todavía.
- **No mide accesibilidad con criterio técnico.** El contraste y los targets se miden aparte, con los números del prototipo (ya calculados: texto 17.67:1, secundario 6.16:1, borde de campo 3.80:1).
- **No es una encuesta de gusto.** Si una preferencia estética no se traduce en un problema observable, no entra al informe.
