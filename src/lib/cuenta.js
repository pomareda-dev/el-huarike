/**
 * Reglas de cuenta del area de cliente.
 *
 * No hay backend: la "base de datos" de cuentas vive en `localStorage`. Estas
 * funciones son puras y testeables, de modo que las vistas solo se ocupen de
 * pintar y de mover el foco.
 */

/** Largo minimo de contrasena que muestra el prototipo. */
export const MINIMO_CLAVE = 8;

/** Largo minimo del nombre completo. */
export const MINIMO_NOMBRE = 3;

/** Correo ya normalizado: sin espacios y en minusculas. */
export const normalizarCorreo = (correo) =>
  String(correo ?? "")
    .trim()
    .toLowerCase();

/**
 * Mensaje de error del correo, o `null` si es valido.
 *
 * Los textos siguen el prototipo: dice que falta, no solo que "es invalido".
 */
export const validarCorreo = (correo) => {
  const valor = normalizarCorreo(correo);
  if (valor === "") return "Escribe tu correo electrónico";
  if (!valor.includes("@")) return "Revisa el correo: falta el @";
  const [usuario, dominio] = valor.split("@");
  if (usuario === "") return "Revisa el correo: falta el nombre antes del @";
  if (!dominio || !dominio.includes(".")) {
    return "Revisa el correo: falta el dominio después del @";
  }
  if (/\s/.test(valor)) return "El correo no puede tener espacios";
  return null;
};

export const esCorreoValido = (correo) => validarCorreo(correo) === null;

/** Mensaje de error del nombre, o `null`. */
export const validarNombre = (nombre) => {
  const valor = String(nombre ?? "").trim();
  if (valor === "") return "Escribe tu nombre completo";
  if (valor.length < MINIMO_NOMBRE) return "El nombre debe tener al menos 3 letras";
  return null;
};

/** Mensaje de error de la contrasena, o `null`. */
export const validarClave = (clave) => {
  const valor = String(clave ?? "");
  if (valor === "") return "Escribe tu contraseña";
  if (valor.length < MINIMO_CLAVE) {
    return `La contraseña debe tener al menos ${MINIMO_CLAVE} caracteres`;
  }
  return null;
};

/**
 * Telefono peruano de contacto: 9 digitos, con o sin el +51 delante.
 * Se aceptan espacios y guiones porque asi lo escribe la gente.
 */
export const validarTelefono = (telefono) => {
  const digitos = String(telefono ?? "").replace(/[\s-]/g, "").replace(/^\+?51/, "");
  if (digitos === "") return "Escribe tu teléfono";
  if (!/^\d+$/.test(digitos)) return "El teléfono solo puede tener números";
  if (digitos.length !== 9) return "El teléfono debe tener 9 dígitos";
  return null;
};

/**
 * Huella de la contrasena para la demostracion.
 *
 * No es seguridad: es un hash djb2 en hexadecimal que solo evita dejar la
 * contrasena en texto plano a la vista en las herramientas del navegador.
 * Cualquier persona con acceso al equipo puede editar `localStorage`; el README
 * lo declara como limite conocido de una demo sin backend.
 */
export const huellaClave = (clave) => {
  let hash = 5381;
  const texto = String(clave ?? "");
  for (let indice = 0; indice < texto.length; indice += 1) {
    hash = ((hash << 5) + hash + texto.charCodeAt(indice)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
};

/** Iniciales para el avatar: "Lucía Ramírez" -> "LR". */
export const iniciales = (nombre) =>
  String(nombre ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");

/** Primer nombre, para los saludos. */
export const primerNombre = (nombre) => String(nombre ?? "").trim().split(/\s+/)[0] ?? "";

/** Cuenta cuyo correo coincide, o `null`. */
export const buscarCuenta = (cuentas, correo) => {
  const buscado = normalizarCorreo(correo);
  return (cuentas ?? []).find((cuenta) => cuenta.correo === buscado) ?? null;
};

/**
 * Valida un intento de ingreso contra las cuentas guardadas.
 * Devuelve `{ cuenta }` o `{ error }` con el mensaje para el formulario.
 */
export const validarAcceso = (cuentas, correo, clave) => {
  const errorCorreo = validarCorreo(correo);
  if (errorCorreo) return { error: errorCorreo, campo: "correo" };

  const errorClave = validarClave(clave);
  if (errorClave) return { error: errorClave, campo: "clave" };

  const cuenta = buscarCuenta(cuentas, correo);
  if (!cuenta) {
    return {
      error: "No encontramos una cuenta con ese correo. Crea una para continuar.",
      campo: "correo",
    };
  }
  if (cuenta.clave !== huellaClave(clave)) {
    return { error: "La contraseña no coincide con la de esta cuenta", campo: "clave" };
  }
  if (cuenta.activa === false) {
    return {
      error: "Tu cuenta está desactivada. Pide a un administrador que la reactive.",
      campo: "correo",
    };
  }
  return { cuenta };
};

/** Datos publicos de una cuenta: nunca se expone la clave fuera del store. */
export const sesionDeCuenta = (cuenta) => ({
  correo: cuenta.correo,
  nombre: cuenta.nombre,
  rol: cuenta.rol ?? "cliente",
});

/**
 * Sesión a partir del usuario que devuelve el API (snake_case).
 * Mantiene los campos que ya consumen vistas y guardas (`correo`, `nombre`,
 * `rol`) y agrega los que trae el backend: teléfono e id.
 */
export const sesionDeUsuario = (usuario = {}) => ({
  id: typeof usuario.id === "number" ? usuario.id : null,
  correo: normalizarCorreo(usuario.correo),
  nombre: String(usuario.nombre ?? "").trim(),
  telefono: usuario.telefono ?? null,
  rol: usuario.rol === "admin" ? "admin" : "cliente",
  activa: usuario.activa !== false,
});
