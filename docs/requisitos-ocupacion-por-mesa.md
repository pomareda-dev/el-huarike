# Requisitos — Indicador de ocupación por mesa en el panel

> Especificación para reponer en `/panel/mesas` el indicador que la Fase 2 quitó (S8 de
> `odd/tasks/panel-carta-mesas-api.md`): **"Ocupada ahora · libre HH:MM"** o
> **"Próxima reserva HH:MM"** por mesa. El backend ya lo expone: PR
> [pomareda-dev/huarike-api#16](https://github.com/pomareda-dev/huarike-api/pull/16)
> agrega `ocupacion` a cada mesa de `GET /api/v1/panel/mesas`. Este archivo es la fuente
> de verdad del alcance frontend; el contrato manda y vive en
> `huarike-api/docs/openapi.yaml` (schema `MesaPanel`).

## Camino rápido

1. Actualizar los handlers MSW (`src/test/handlers-panel.js`) para que
   `GET /panel/mesas` devuelva el shape `MesaPanel` (con `ocupacion`).
2. Renderizar el indicador en la vista de mesas del panel leyendo solo
   `ocupacion` (cero reglas de negocio en el cliente).
3. Tests por estado del indicador + `npm test` y `npm run lint` en verde.

## 1. Contexto

En la Fase 2 el indicador se quitó porque el API no exponía ocupación por mesa y el plan
exige **cero reglas de negocio en el cliente**; quedó documentado como pedido al backend.
Ese pedido ya está implementado en el backend (`feat/panel-mesas-ocupacion`, PR #16):
el server calcula la ocupación con las reservas reales de hoy y la entrega por mesa.
Esta fase solo la muestra.

## 2. Contrato

`GET /api/v1/panel/mesas` ahora devuelve cada mesa con un campo extra `ocupacion`
(schema `MesaPanel`; el resto de las mesas no cambia):

```json
{
  "mesas": [
    {
      "id": 1, "numero": 1, "zona": "Salón", "capacidad": 2,
      "activa": true, "actualizado_en": "2026-12-05T12:00:00-05:00",
      "ocupacion": { "ocupada": true, "libre_a": "13:30", "proxima_reserva": "20:00" }
    }
  ],
  "asientos_activos": 38
}
```

| Campo | Tipo | Significado |
|---|---|---|
| `ocupacion.ocupada` | `boolean` | Hay una reserva en curso sobre la mesa (ventana de 90 min desde su inicio) |
| `ocupacion.libre_a` | `"HH:MM" \| null` | A qué hora libera la mesa ocupada ahora; `null` si no está ocupada |
| `ocupacion.proxima_reserva` | `"HH:MM" \| null` | Primer inicio posterior a ahora de hoy; `null` si no queda ninguna |

Reglas que resuelve el server (informativas: el cliente nunca las recalcula):

- Ventana de ocupación: `inicio ≤ ahora < inicio + 90 min` (duración centralizada en el backend).
- Solo reservas de **hoy** con mesa asignada; `cancelada` y `lista-espera` no cuentan.
- Mesa sin reservas relevantes → `{ "ocupada": false, "libre_a": null, "proxima_reserva": null }`.
- Los strings vienen listos (`"13:30"`); se muestran tal cual.

## 3. Reglas de UI (render puro)

| `ocupacion` | Qué mostrar en la fila de la mesa |
|---|---|
| `ocupada: true` | `Ocupada ahora · libre {libre_a}` |
| `ocupada: false` con `proxima_reserva` | `Próxima reserva {proxima_reserva}` |
| `ocupada: false` sin `proxima_reserva` | Sin indicador (la fila queda en su estado base) |

Prohibido en el cliente: calcular ventanas, filtrar por estado de reserva, hacer aritmética
de horas o mirar `reservas` para deducir ocupación. El indicador se refresca con el
`GET /panel/mesas` que la vista ya hace (incluido su reintento manual ante error).

## 4. Implementación

| Dónde | Qué |
|---|---|
| `src/test/handlers-panel.js` | Handler de `GET /panel/mesas` devuelve mesas con `ocupacion` (casos ocupada, próxima y vacía) |
| Vista de mesas del panel | Indicador por fila según la tabla de §3, sobre el patrón `useRecursoPanel` existente |
| Tipos/dtos del recurso mesa | Agregar `ocupacion` (shape de §2) |

Superficie: solo vista de mesas del panel y sus tests. Sin tocar la capa común
(`services/*`, slice sesión, `test/msw/server.js`, `package.json`), las vistas
públicas/de cliente ni los stores (`MesasProvider` sigue igual; la vista ya no lo usa).
El indicador de disponibilidad del sitio público no cambia: `GET /mesas` y
`GET /disponibilidad/mesas` siguen devolviendo la `Mesa` plana sin `ocupacion`.

Deuda menor heredada de la Fase 2 que este trabajo puede saldar de paso si toca esa
zona: los skeletons `panel-mesa__skeleton` aún no tienen reglas CSS.

## 5. Pruebas

Por estado del indicador, con los handlers MSW de §4:

- Mesa ocupada → muestra "Ocupada ahora · libre HH:MM" con el valor del handler.
- Mesa libre con próxima → muestra "Próxima reserva HH:MM".
- Mesa sin reservas → no muestra indicador.
- Carga y error con reintentar: el indicador no aparece antes de que lleguen datos.
- Regresión: sin `ocupacion` en el payload público (si el handler de mesas públicas
  se toca, verificar que no filtre el campo).

`npm test` y `npm run lint` en verde antes de reportar, como en las fases anteriores.

## Checklist de aceptación

- [ ] Handlers MSW devuelven `ocupacion` en `GET /panel/mesas`.
- [ ] Los tres estados de §3 se renderizan exactamente con los strings del server.
- [ ] Ninguna regla de ocupación vive en el cliente (solo render de `ocupacion`).
- [ ] Tests por estado + carga/error en verde; `npm run lint` limpio.
- [ ] Sin cambios en capa común, vistas públicas/cliente ni stores.

## Fuera de alcance

- Ocupación histórica o de otros días (el server solo responde "hoy").
- Cambios en el backend: el contrato ya está implementado y documentado en
  `huarike-api/docs/openapi.yaml` (`MesaPanel`).
