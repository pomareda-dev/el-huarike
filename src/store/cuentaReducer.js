/**
 * Cuentas de cliente y sesión activa.
 *
 * Sin backend, las cuentas viven en `localStorage` (clave
 * `elhuarike.cuenta.v1`). La contraseña se guarda como huella de demostración:
 * no es seguridad real, es solo para no dejarla en texto plano.
 */

import { huellaClave, normalizarCorreo, sesionDeCuenta } from "@/lib/cuenta";

export const ESTADO_CUENTA_INICIAL = Object.freeze({
  version: 1,
  cuentas: Object.freeze([]),
  sesion: null,
});

const esObjeto = (valor) =>
  Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);

/** Normaliza una cuenta recuperada del almacenamiento. */
const cuentaValida = (valor) => {
  if (!esObjeto(valor)) return null;
  const correo = normalizarCorreo(valor.correo);
  const nombre = String(valor.nombre ?? "").trim();
  const clave = String(valor.clave ?? "");
  if (!correo || !nombre || !clave) return null;
  if (!correo.includes("@")) return null;

  return {
    correo,
    nombre,
    clave,
    rol: valor.rol === "admin" ? "admin" : "cliente",
    activa: valor.activa !== false,
    creadoEn: typeof valor.creadoEn === "string" ? valor.creadoEn : null,
  };
};

/**
 * `localStorage` es entrada no confiable: se descartan las cuentas con forma
 * inválida y la sesión se anula si apunta a una cuenta que ya no existe.
 */
export const hidratarCuentas = (guardado) => {
  if (!esObjeto(guardado)) {
    return { ...ESTADO_CUENTA_INICIAL, cuentas: [] };
  }

  const cuentas = Array.isArray(guardado.cuentas)
    ? guardado.cuentas.map(cuentaValida).filter(Boolean)
    : [];

  const correoSesion = esObjeto(guardado.sesion)
    ? normalizarCorreo(guardado.sesion.correo)
    : null;
  const cuentaSesion = cuentas.find((cuenta) => cuenta.correo === correoSesion);

  return {
    version: 1,
    cuentas,
    sesion:
      cuentaSesion && cuentaSesion.activa !== false
        ? sesionDeCuenta(cuentaSesion)
        : null,
  };
};

const adminsActivos = (cuentas = []) =>
  cuentas.filter(
    (cuenta) => cuenta.rol === "admin" && cuenta.activa !== false,
  );

const agregarCuenta = (estado, datos) => {
  const correo = normalizarCorreo(datos.correo);
  if (!correo || estado.cuentas.some((cuenta) => cuenta.correo === correo)) {
    return estado;
  }

  const cuenta = {
    correo,
    nombre: String(datos.nombre ?? "").trim(),
    clave: String(datos.clave ?? ""),
    rol: datos.rol === "admin" ? "admin" : "cliente",
    activa: true,
    creadoEn: datos.creadoEn ?? new Date().toISOString(),
  };

  return {
    ...estado,
    cuentas: [...estado.cuentas, cuenta],
    sesion: sesionDeCuenta(cuenta),
  };
};

export const cuentaReducer = (estado, accion) => {
  switch (accion?.type) {
    case "cuenta/registrar":
      return agregarCuenta(estado, accion.payload ?? {});

    case "cuenta/demo": {
      const { correo, nombre, clave } = accion.payload ?? {};
      const existente = estado.cuentas.find(
        (cuenta) => cuenta.correo === normalizarCorreo(correo),
      );
      if (existente) {
        return { ...estado, sesion: sesionDeCuenta(existente) };
      }
      return agregarCuenta(estado, { correo, nombre, clave });
    }

    case "sesion/iniciar": {
      const correo = normalizarCorreo(accion.payload?.correo);
      const cuenta = estado.cuentas.find((candidata) => candidata.correo === correo);
      if (!cuenta || cuenta.activa === false) return estado;
      return { ...estado, sesion: sesionDeCuenta(cuenta) };
    }

    case "cuenta/admin-demo": {
      const correo = normalizarCorreo(accion.payload?.correo);
      const existente = estado.cuentas.find(
        (candidata) => candidata.correo === correo,
      );
      if (existente) {
        if (existente.activa === false || existente.rol !== "admin") {
          return estado;
        }
        return { ...estado, sesion: sesionDeCuenta(existente) };
      }
      const cuenta = {
        correo,
        nombre: String(accion.payload?.nombre ?? "Ana Quispe").trim(),
        clave: String(accion.payload?.clave ?? ""),
        rol: "admin",
        activa: true,
        creadoEn: new Date().toISOString(),
      };
      return {
        ...estado,
        cuentas: [...estado.cuentas, cuenta],
        sesion: sesionDeCuenta(cuenta),
      };
    }

    case "cuenta/rol": {
      const correo = normalizarCorreo(accion.payload?.correo);
      const rol = accion.payload?.rol === "admin" ? "admin" : "cliente";
      const cuenta = estado.cuentas.find((candidata) => candidata.correo === correo);
      if (!cuenta || cuenta.rol === rol) return estado;
      if (rol === "cliente" && adminsActivos(estado.cuentas).length <= 1) {
        return estado;
      }
      const cuentas = estado.cuentas.map((candidata) =>
        candidata.correo === correo ? { ...candidata, rol } : candidata,
      );
      const actualizada = cuentas.find((candidata) => candidata.correo === correo);
      return {
        ...estado,
        cuentas,
        sesion:
          estado.sesion?.correo === correo
            ? sesionDeCuenta(actualizada)
            : estado.sesion,
      };
    }

    case "cuenta/estado": {
      const correo = normalizarCorreo(accion.payload?.correo);
      const activa = Boolean(accion.payload?.activa);
      const cuenta = estado.cuentas.find((candidata) => candidata.correo === correo);
      if (!cuenta || cuenta.activa === activa) return estado;
      if (!activa) {
        if (estado.sesion?.correo === correo) return estado;
        if (
          cuenta.rol === "admin" &&
          adminsActivos(estado.cuentas).length <= 1
        ) {
          return estado;
        }
      }
      const cuentas = estado.cuentas.map((candidata) =>
        candidata.correo === correo ? { ...candidata, activa } : candidata,
      );
      return {
        ...estado,
        cuentas,
        sesion:
          estado.sesion?.correo === correo && !activa ? null : estado.sesion,
      };
    }

    case "sesion/cerrar":
      return estado.sesion === null ? estado : { ...estado, sesion: null };

    /** Sesión que llega del API (login, registro o `auth/me` al arrancar). */
    case "sesion/establecer": {
      const sesion = accion.payload;
      if (!esObjeto(sesion) || !sesion.correo || !sesion.nombre) return estado;
      return {
        ...estado,
        sesion: {
          ...sesion,
          correo: normalizarCorreo(sesion.correo),
          rol: sesion.rol === "admin" ? "admin" : "cliente",
        },
      };
    }

    default:
      return estado;
  }
};

/** Atajo para las vistas: huella de la clave con la que se guarda la cuenta. */
export const claveParaGuardar = (clave) => huellaClave(clave);
