import { afterEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw/server.js";
import { ApiError, apiFetch, paginacion, urlApi } from "./api.js";

const base = urlApi();

describe("apiFetch", () => {
  afterEach(() => server.resetHandlers());

  it("devuelve el cuerpo JSON de una respuesta 200 y manda token y query", async () => {
    let pedido;
    server.use(
      http.get(`${base}/recurso`, ({ request }) => {
        pedido = {
          autorizacion: request.headers.get("Authorization"),
          url: request.url,
        };
        return HttpResponse.json({ data: { id: 7 }, extra: "ok" });
      }),
    );

    const respuesta = await apiFetch("recurso", {
      query: { pagina: 2, estado: "activa", vacio: null },
      token: "abc123",
    });

    expect(respuesta).toEqual({ data: { id: 7 }, extra: "ok" });
    expect(pedido.autorizacion).toBe("Bearer abc123");
    const url = new URL(pedido.url);
    expect(url.pathname).toBe("/api/v1/recurso");
    expect(url.searchParams.get("pagina")).toBe("2");
    expect(url.searchParams.get("estado")).toBe("activa");
    expect(url.searchParams.get("vacio")).toBeNull();
  });

  it("envía el cuerpo como JSON con Content-Type", async () => {
    let recibido;
    server.use(
      http.post(`${base}/recurso`, async ({ request }) => {
        recibido = {
          tipo: request.headers.get("Content-Type"),
          cuerpo: await request.json(),
        };
        return HttpResponse.json({ creado: true }, { status: 201 });
      }),
    );

    const respuesta = await apiFetch("/recurso", {
      metodo: "POST",
      cuerpo: { nombre: "Cebiche" },
    });

    expect(respuesta).toEqual({ creado: true });
    expect(recibido.tipo).toBe("application/json");
    expect(recibido.cuerpo).toEqual({ nombre: "Cebiche" });
  });

  it("normaliza el 401 de login con campo", async () => {
    const error = await apiFetch("auth/login", {
      metodo: "POST",
      cuerpo: { correo: "nadie@elhuarike.com", password: "loquesea" },
    }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(401);
    expect(error.campo).toBe("correo");
    expect(error.message).toBe("No encontramos una cuenta con ese correo.");
    expect(error.errors).toBeNull();
  });

  it("normaliza el 422 con errores por campo", async () => {
    const error = await apiFetch("auth/register", {
      metodo: "POST",
      cuerpo: {
        nombre: "Ana",
        correo: "usado@elhuarike.com",
        telefono: "987654321",
        password: "clave1234",
        password_confirmation: "clave1234",
      },
    }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.errors.correo).toEqual(["El correo ya está registrado."]);
    expect(error.message).toBe("Los datos enviados no son válidos");
  });

  it("normaliza el 409 con motivo y mesas", async () => {
    server.use(
      http.post(`${base}/reservas`, () =>
        HttpResponse.json(
          {
            message: "Esa mesa ya está ocupada en ese horario.",
            motivo: "conflicto",
            mesas: [{ id: 3, capacidad: 4 }],
          },
          { status: 409 },
        ),
      ),
    );

    const error = await apiFetch("reservas", {
      metodo: "POST",
      cuerpo: { mesa_id: 1 },
      token: "mock-token-cliente",
    }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.motivo).toBe("conflicto");
    expect(error.mesas).toEqual([{ id: 3, capacidad: 4 }]);
  });

  it("normaliza el 429 de exceso de solicitudes", async () => {
    const error = await apiFetch("auth/login", {
      metodo: "POST",
      cuerpo: { correo: "demo@elhuarike.com", password: "demasiadas" },
    }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(429);
    expect(error.motivo).toBeNull();
    expect(error.message).toContain("Demasiados intentos");
  });

  it("usa el mensaje del cuerpo en 403 y 404", async () => {
    server.use(
      http.get(`${base}/panel/usuarios`, () =>
        HttpResponse.json({ message: "No tienes permiso para ver esto." }, { status: 403 }),
      ),
      http.get(`${base}/platos/999`, () =>
        HttpResponse.json({ message: "El plato no existe." }, { status: 404 }),
      ),
    );

    const falta = await apiFetch("panel/usuarios", { token: "mock-token-cliente" }).catch((e) => e);
    expect(falta.status).toBe(403);
    expect(falta.message).toBe("No tienes permiso para ver esto.");

    const ausente = await apiFetch("platos/999").catch((e) => e);
    expect(ausente.status).toBe(404);
    expect(ausente.message).toBe("El plato no existe.");
  });

  it("convierte el fallo de red en un ApiError accionable", async () => {
    server.use(http.get(`${base}/carta`, () => HttpResponse.error()));

    const error = await apiFetch("carta").catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.deRed).toBe(true);
    expect(error.status).toBe(0);
    expect(error.message).toBe(
      "No pudimos conectar con El Huarike. Revisa tu conexión e inténtalo de nuevo.",
    );
  });

  it("tolera respuestas de error sin cuerpo JSON", async () => {
    server.use(
      http.get(`${base}/carta`, () => new HttpResponse("<html>502</html>", { status: 502 })),
    );

    const error = await apiFetch("carta").catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(502);
    expect(error.message).toContain("problema");
  });
});

describe("paginacion", () => {
  it("extrae datos y meta de una respuesta paginada", () => {
    const { datos, meta } = paginacion({
      data: [{ id: 1 }, { id: 2 }],
      meta: { pagina: 1, por_pagina: 6, total: 2, total_paginas: 1 },
    });
    expect(datos).toEqual([{ id: 1 }, { id: 2 }]);
    expect(meta).toEqual({ pagina: 1, por_pagina: 6, total: 2, total_paginas: 1 });
  });

  it("devuelve lista vacía y meta null ante respuestas incompletas", () => {
    expect(paginacion({})).toEqual({ datos: [], meta: null });
    expect(paginacion(undefined)).toEqual({ datos: [], meta: null });
  });
});
