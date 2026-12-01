// Handlers de MSW: emulan el contrato del API para la suite de Vitest.
// El cuerpo de cada respuesta replica el OpenAPI del backend (snake_case).

import { http, HttpResponse } from "msw";
import { urlApi } from "../../services/api.js";
import { handlersCliente } from "./handlers-cliente.js";
import { handlersPublico } from "./handlers-publico.js";

const base = urlApi();

export const USUARIO_CLIENTE = {
  id: 2,
  nombre: "Lucía Ramírez",
  correo: "demo@elhuarike.com",
  telefono: "+51 987 654 321",
  rol: "cliente",
  activa: true,
  creado_en: "2026-11-29T02:04:59-05:00",
  actualizado_en: "2026-11-29T02:04:59-05:00",
};

export const USUARIO_ADMIN = {
  id: 1,
  nombre: "Ana Quispe",
  correo: "ana.quispe@elhuarike.pe",
  telefono: "+51 999 111 222",
  rol: "admin",
  activa: true,
  creado_en: "2026-11-29T02:04:59-05:00",
  actualizado_en: "2026-11-29T02:04:59-05:00",
};

/** Cuentas "registradas" por los handlers de register, para 422 de duplicado. */
export const correosRegistrados = new Set(["usado@elhuarike.com"]);

function tokenDe(usuario) {
  return `mock-token-${usuario.rol}`;
}

function noAutorizado(cuerpo) {
  return HttpResponse.json(cuerpo, { status: 401 });
}

function digitosPeruanos(telefono) {
  const digitos = String(telefono ?? "").replace(/\D/g, "");
  return digitos.startsWith("51") ? digitos.slice(2) : digitos;
}

export const handlers = [
  // POST auth/login
  http.post(`${base}/auth/login`, async ({ request }) => {
    const { correo, password } = await request.json();
    if (password === "demasiadas") {
      return HttpResponse.json(
        { message: "Demasiados intentos. Espera un minuto antes de reintentar." },
        { status: 429 },
      );
    }
    if (correo === "demo@elhuarike.com" && password === "reservas2024") {
      return HttpResponse.json({ token: tokenDe(USUARIO_CLIENTE), user: USUARIO_CLIENTE });
    }
    if (correo === "ana.quispe@elhuarike.pe" && password === "panel2026") {
      return HttpResponse.json({ token: tokenDe(USUARIO_ADMIN), user: USUARIO_ADMIN });
    }
    if (correo === "apagada@elhuarike.com" && password === "clave1234") {
      return noAutorizado({ message: "La cuenta está desactivada." });
    }
    if (correo === "demo@elhuarike.com" || correo === "ana.quispe@elhuarike.pe") {
      return noAutorizado({ message: "La contraseña no coincide.", campo: "password" });
    }
    return noAutorizado({ message: "No encontramos una cuenta con ese correo.", campo: "correo" });
  }),

  // POST auth/register
  http.post(`${base}/auth/register`, async ({ request }) => {
    const { nombre, correo, telefono, password, password_confirmation } =
      await request.json();
    const errors = {};
    if (!nombre || nombre.length < 3) {
      errors.nombre = ["El nombre debe tener al menos 3 caracteres."];
    }
    if (!correo || !correo.includes("@")) errors.correo = ["El correo no es válido."];
    if (correosRegistrados.has(correo)) errors.correo = ["El correo ya está registrado."];
    if (digitosPeruanos(telefono).length !== 9) {
      errors.telefono = ["El teléfono debe tener 9 dígitos."];
    }
    if (!password || password.length < 8) {
      errors.password = ["La contraseña debe tener al menos 8 caracteres."];
    }
    if (password !== password_confirmation) {
      errors.password_confirmation = ["Las contraseñas no coinciden."];
    }
    if (Object.keys(errors).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos", errors },
        { status: 422 },
      );
    }
    const user = {
      id: 10 + correosRegistrados.size,
      nombre,
      correo,
      telefono,
      rol: "cliente",
      activa: true,
      creado_en: "2026-11-29T02:04:59-05:00",
      actualizado_en: "2026-11-29T02:04:59-05:00",
    };
    correosRegistrados.add(correo);
    return HttpResponse.json({ token: tokenDe(user), user }, { status: 201 });
  }),

  // GET auth/me
  http.get(`${base}/auth/me`, ({ request }) => {
    const autorizacion = request.headers.get("Authorization") ?? "";
    if (autorizacion === `Bearer ${tokenDe(USUARIO_CLIENTE)}`) {
      return HttpResponse.json({ data: USUARIO_CLIENTE });
    }
    if (autorizacion === `Bearer ${tokenDe(USUARIO_ADMIN)}`) {
      return HttpResponse.json({ data: USUARIO_ADMIN });
    }
    return noAutorizado({ message: "No autenticado." });
  }),

  // POST auth/logout
  http.post(`${base}/auth/logout`, ({ request }) => {
    const autorizacion = request.headers.get("Authorization") ?? "";
    if (autorizacion === `Bearer ${tokenDe(USUARIO_CLIENTE)}`) return HttpResponse.json({});
    if (autorizacion === `Bearer ${tokenDe(USUARIO_ADMIN)}`) return HttpResponse.json({});
    return noAutorizado({ message: "No autenticado." });
  }),
  ...handlersCliente,
  ...handlersPublico,
];
