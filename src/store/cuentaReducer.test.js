import { describe, expect, it } from "vitest";

import {
  ESTADO_CUENTA_INICIAL,
  cuentaReducer,
  hidratarCuentas,
} from "./cuentaReducer";

const estado = () => ({ ...ESTADO_CUENTA_INICIAL, cuentas: [] });

const alta = (cambios = {}) => ({
  type: "cuenta/registrar",
  payload: {
    nombre: "Lucía Ramírez",
    correo: "lucia.ramirez@correo.pe",
    clave: "0a1b2c3d",
    creadoEn: "2024-10-24T10:00:00.000Z",
    ...cambios,
  },
});

describe("cuentaReducer · registro y sesión", () => {
  it("crea la cuenta normalizada y deja la sesión iniciada", () => {
    const resultado = cuentaReducer(
      estado(),
      alta({ correo: "  Lucia.Ramirez@Correo.PE " }),
    );

    expect(resultado.cuentas).toHaveLength(1);
    expect(resultado.cuentas[0]).toMatchObject({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      clave: "0a1b2c3d",
      rol: "cliente",
    });
    expect(resultado.sesion).toEqual({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      rol: "cliente",
    });
  });

  it("no duplica una cuenta con el mismo correo", () => {
    const unaVez = cuentaReducer(estado(), alta());
    const dosVeces = cuentaReducer(unaVez, alta());

    expect(dosVeces).toBe(unaVez);
    expect(dosVeces.cuentas).toHaveLength(1);
  });

  it("entra con la cuenta demo y la reutiliza en el segundo intento", () => {
    const primera = cuentaReducer(estado(), {
      type: "cuenta/demo",
      payload: { correo: "demo@elhuarike.com", nombre: "Lucía Ramírez", clave: "x" },
    });
    cuentaReducer(primera, { type: "sesion/cerrar" });
    const segunda = cuentaReducer(primera, {
      type: "cuenta/demo",
      payload: { correo: "demo@elhuarike.com", nombre: "Lucía Ramírez", clave: "x" },
    });

    expect(segunda.cuentas).toHaveLength(1);
    expect(segunda.sesion.correo).toBe("demo@elhuarike.com");
  });

  it("abre y cierra la sesión de una cuenta existente", () => {
    const conCuenta = cuentaReducer(estado(), alta());
    const cerrada = cuentaReducer(conCuenta, { type: "sesion/cerrar" });
    const abierta = cuentaReducer(cerrada, {
      type: "sesion/iniciar",
      payload: { correo: "lucia.ramirez@correo.pe" },
    });

    expect(cerrada.sesion).toBeNull();
    expect(abierta.sesion.correo).toBe("lucia.ramirez@correo.pe");
  });

  it("no inventa sesión para un correo sin cuenta", () => {
    const conCuenta = cuentaReducer(estado(), alta());
    const cerrada = cuentaReducer(conCuenta, { type: "sesion/cerrar" });
    const intento = cuentaReducer(cerrada, {
      type: "sesion/iniciar",
      payload: { correo: "nadie@correo.pe" },
    });

    expect(intento).toBe(cerrada);
  });
});

describe("hidratarCuentas", () => {
  it("vuelve al estado inicial cuando lo guardado no es un objeto", () => {
    expect(hidratarCuentas(null)).toEqual({ ...ESTADO_CUENTA_INICIAL, cuentas: [] });
    expect(hidratarCuentas("basura")).toEqual({
      ...ESTADO_CUENTA_INICIAL,
      cuentas: [],
    });
  });

  it("descarta cuentas con forma inválida y conserva las buenas", () => {
    const hidratado = hidratarCuentas({
      cuentas: [
        { correo: "lucia.ramirez@correo.pe", nombre: "Lucía", clave: "0a1b2c3d" },
        { correo: "sin-clave@correo.pe", nombre: "Sin clave" },
        { correo: "sin-arroba", nombre: "Sin arroba", clave: "x" },
        "texto suelto",
      ],
      sesion: { correo: "lucia.ramirez@correo.pe" },
    });

    expect(hidratado.cuentas).toHaveLength(1);
    expect(hidratado.cuentas[0].correo).toBe("lucia.ramirez@correo.pe");
    expect(hidratado.sesion.correo).toBe("lucia.ramirez@correo.pe");
  });

  it("anula la sesión si apunta a una cuenta que ya no existe", () => {
    const hidratado = hidratarCuentas({
      cuentas: [],
      sesion: { correo: "fantasma@correo.pe", nombre: "Fantasma" },
    });

    expect(hidratado.sesion).toBeNull();
  });
});

describe("cuentaReducer · roles, estado y cuenta de demostración", () => {
  const ana = {
    correo: "ana.quispe@elhuarike.pe",
    nombre: "Ana Quispe",
    clave: "0a1b2c3d",
    rol: "admin",
    activa: true,
    creadoEn: "2024-10-24T10:00:00.000Z",
  };
  const lucia = {
    correo: "lucia.ramirez@correo.pe",
    nombre: "Lucía Ramírez",
    clave: "0a1b2c3d",
    rol: "cliente",
    activa: true,
    creadoEn: "2024-10-24T10:00:00.000Z",
  };
  const conSesion = (cuentas, sesion) => ({ version: 1, cuentas, sesion });

  it("crea la cuenta de demostración como admin y deja la sesión iniciada", () => {
    const resultado = cuentaReducer(estado(), {
      type: "cuenta/admin-demo",
      payload: { correo: "ana.quispe@elhuarike.pe", nombre: "Ana Quispe", clave: "x" },
    });
    expect(resultado.cuentas[0]).toMatchObject({
      correo: "ana.quispe@elhuarike.pe",
      rol: "admin",
      activa: true,
    });
    expect(resultado.sesion.rol).toBe("admin");
  });

  it("asciende y degrada una cuenta sin dejar el panel sin administradores", () => {
    const base = conSesion([ana, lucia], { correo: ana.correo, nombre: ana.nombre, rol: "admin" });
    const ascendida = cuentaReducer(base, {
      type: "cuenta/rol",
      payload: { correo: lucia.correo, rol: "admin" },
    });
    expect(ascendida.cuentas.find((cuenta) => cuenta.correo === lucia.correo).rol).toBe(
      "admin",
    );

    const degradada = cuentaReducer(ascendida, {
      type: "cuenta/rol",
      payload: { correo: ana.correo, rol: "cliente" },
    });
    expect(degradada.cuentas.find((cuenta) => cuenta.correo === ana.correo).rol).toBe(
      "cliente",
    );

    const ultimoAdmin = cuentaReducer(degradada, {
      type: "cuenta/rol",
      payload: { correo: lucia.correo, rol: "cliente" },
    });
    expect(
      ultimoAdmin.cuentas.find((cuenta) => cuenta.correo === lucia.correo).rol,
    ).toBe("admin");
  });

  it("no deja desactivar la propia cuenta, la última admin activa ni dejar sin admin", () => {
    const propia = cuentaReducer(
      conSesion([ana, lucia], { correo: ana.correo, nombre: ana.nombre, rol: "admin" }),
      { type: "cuenta/estado", payload: { correo: ana.correo, activa: false } },
    );
    expect(propia.cuentas.find((cuenta) => cuenta.correo === ana.correo).activa).toBe(true);

    const ultimaAdmin = cuentaReducer(
      conSesion([ana, lucia], { correo: lucia.correo, nombre: lucia.nombre, rol: "cliente" }),
      { type: "cuenta/estado", payload: { correo: ana.correo, activa: false } },
    );
    expect(ultimaAdmin.cuentas.find((cuenta) => cuenta.correo === ana.correo).activa).toBe(
      true,
    );

    const jorge = { ...lucia, correo: "jorge@elhuarike.pe", rol: "admin" };
    const otra = cuentaReducer(
      conSesion([ana, jorge, lucia], {
        correo: lucia.correo,
        nombre: lucia.nombre,
        rol: "cliente",
      }),
      { type: "cuenta/estado", payload: { correo: jorge.correo, activa: false } },
    );
    expect(otra.cuentas.find((cuenta) => cuenta.correo === jorge.correo).activa).toBe(
      false,
    );
  });

  it("no inicia sesión con una cuenta desactivada", () => {
    const desactivada = conSesion([ana, { ...lucia, activa: false }], null);
    const intento = cuentaReducer(desactivada, {
      type: "sesion/iniciar",
      payload: { correo: lucia.correo },
    });
    expect(intento.sesion).toBeNull();
  });
});

describe("cuentaReducer · defensas de la hidratación y la demo", () => {
  it("no restaura la sesión de una cuenta inactiva guardada", () => {
    const hidratado = hidratarCuentas({
      cuentas: [
        {
          correo: "lucia.ramirez@correo.pe",
          nombre: "Lucía Ramírez",
          clave: "0a1b2c3d",
          rol: "cliente",
          activa: false,
        },
      ],
      sesion: { correo: "lucia.ramirez@correo.pe" },
    });
    expect(hidratado.cuentas).toHaveLength(1);
    expect(hidratado.sesion).toBeNull();
  });

  it("cuenta/admin-demo no asciende una cuenta existente", () => {
    const existente = cuentaReducer(estado(), alta());
    const intento = cuentaReducer(existente, {
      type: "cuenta/admin-demo",
      payload: {
        correo: "lucia.ramirez@correo.pe",
        nombre: "Lucía Ramírez",
        clave: "x",
      },
    });
    expect(intento).toBe(existente);
    expect(intento.cuentas[0].rol).toBe("cliente");
  });
});

describe("cuentaReducer · sesión desde el API", () => {
  const sesionApi = (cambios = {}) => ({
    id: 2,
    correo: "Lucia.Ramirez@Correo.PE ",
    nombre: "Lucía Ramírez",
    telefono: "+51 987 654 321",
    rol: "cliente",
    activa: true,
    ...cambios,
  });

  it("sesion/establecer deja la sesión del usuario del API", () => {
    const resultado = cuentaReducer(estado(), {
      type: "sesion/establecer",
      payload: sesionApi({ rol: "admin" }),
    });

    expect(resultado.sesion).toMatchObject({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      rol: "admin",
    });
    expect(resultado.cuentas).toHaveLength(0);
  });

  it("ignora una sesión sin correo o sin nombre", () => {
    const sinCorreo = cuentaReducer(estado(), {
      type: "sesion/establecer",
      payload: sesionApi({ correo: "" }),
    });
    expect(sinCorreo.sesion).toBeNull();

    const sinNombre = cuentaReducer(estado(), {
      type: "sesion/establecer",
      payload: { correo: "a@b.pe", nombre: "" },
    });
    expect(sinNombre.sesion).toBeNull();
  });

  it("un rol desconocido no se promueve a admin", () => {
    const resultado = cuentaReducer(estado(), {
      type: "sesion/establecer",
      payload: sesionApi({ rol: "superusuario" }),
    });
    expect(resultado.sesion.rol).toBe("cliente");
  });
});
