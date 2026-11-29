<!-- Plantilla de PR de El Huarike. Los PRs de integración con el API se abren
     contra main y siguen los planes de docs/. La capa común es de solo lectura
     para las áreas: cualquier cambio ahí se pide por comentario, no se edita. -->

## Plan y ámbito

- Plan ejecutado: <!-- enlace al docs/plan-*.md que implementa este PR -->
- Tareas del plan que cubre: <!-- T# · T# · T# -->
- Fuera de ámbito (no incluye): <!-- tareas que quedan para otra fase/área -->

## Cambios

| Archivo | Cambio |
|---|---|
|  |  |

## Verificación

- [ ] `npm test` completo en verde (conteo: <!-- N -->)
- [ ] `npm run lint` limpio
- [ ] Verificación manual contra el deploy de pruebas cuando el cambio toca una vista o un flujo del API (credenciales demo del plan)

## Reglas de la capa común (lectura para las áreas)

- [ ] No instalé dependencias nuevas (`package.json` es del senior; si hacía falta algo, lo pedí por comentario en este PR)
- [ ] No modifiqué `src/services/api.js`, `src/services/auth.js`, `src/services/foto.js`, el slice de sesión de `src/store/` ni `src/test/msw/` (o el cambio está pedido y autorizado explícitamente en este PR)
- [ ] README: solo toqué la sección de mi área (público/cliente → Junior A, panel → Junior B, instalación → senior; el que llega último rebasa)

## Estado transicional

- [ ] Documenté toda incoherencia transicional que este PR introduce o resuelve (vistas aún locales, datos de ejemplo, etc.)

## Notas para el revisor

<!-- Hallazgos del deploy, decisiones tomadas, capturas si el PR toca vistas. -->
