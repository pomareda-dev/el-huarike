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
    sesion: cuentaSesion ? sesionDeCuenta(cuentaSesion) : null,
  };
};

const agregarCuenta = (estado, datos) => {
  const correo = normalizarCorreo(datos.correo);
  if (!correo || estado.cuentas.some((cuenta) => cuenta.correo === correo)) {
    return estado;
  }

  const cuenta = {
    correo,
    nombre: String(datos.nombre ?? "").trim(),
    clave: String(datos.clave ?? ""),
    rol: "cliente",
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
      return cuenta ? { ...estado, sesion: sesionDeCuenta(cuenta) } : estado;
    }

    case "sesion/cerrar":
      return estado.sesion === null ? estado : { ...estado, sesion: null };

    default:
      return estado;
  }
};

/** Atajo para las vistas: huella de la clave con la que se guarda la cuenta. */
export const claveParaGuardar = (clave) => huellaClave(clave);
