// Autenticación contra el API (Sanctum, token Bearer, sin cookies).
//
// Contrato (ver ~/idat/huarike-api/docs/openapi.yaml):
// - POST auth/login    { correo, password }            -> 200 { token, user }
// - POST auth/register { nombre, correo, telefono,
//                        password, password_confirmation } -> 201 { token, user }
// - GET  auth/me       (Bearer)                        -> 200 { data: user }
// - POST auth/logout   (Bearer)                        -> 200
//
// Toda falla lanza `ApiError` ya normalizado (401 con campo, 422 con errors,
// 429 de throttle 5/min/IP, fallo de red).

import { apiFetch } from "./api.js";

/** Inicia sesión. Devuelve `{ token, user }` (user en snake_case). */
export function login(correo, password) {
  return apiFetch("auth/login", { metodo: "POST", cuerpo: { correo, password } });
}

/**
 * Registra una cuenta de cliente. El API siempre crea rol `cliente` y
 * cuenta activa. Devuelve `{ token, user }`.
 */
export function registro({ nombre, correo, telefono, password, password_confirmation }) {
  return apiFetch("auth/register", {
    metodo: "POST",
    cuerpo: { nombre, correo, telefono, password, password_confirmation },
  });
}

/** Datos de la sesión actual. Devuelve `{ data: user }` o 401 si el token murió. */
export function me(token) {
  return apiFetch("auth/me", { token });
}

/** Revoca el token actual en el servidor. Mejor esfuerzo: fallar no bloquea. */
export function logout(token) {
  return apiFetch("auth/logout", { metodo: "POST", token });
}
