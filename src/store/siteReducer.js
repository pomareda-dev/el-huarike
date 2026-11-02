/**
 * Estado compartido del sitio publico y sus acciones.
 *
 * Se persiste completo en `localStorage` (clave `elhuarike.sitio.v1`): la
 * promocion elegida, el borrador de reserva del bloque "Reserva en 3 pasos" y
 * el historial de mensajes enviados desde Contacto.
 */

/** Cuantos mensajes enviados se conservan en el historial local. */
export const MAXIMO_MENSAJES = 10;

/** Maximo de comensales por reserva; arriba de eso se atiende por WhatsApp. */
export const MAXIMO_PERSONAS = 20;

/** Minimo de comensales por reserva. */
export const MINIMO_PERSONAS = 1;

export const ESTADO_INICIAL = Object.freeze({
  version: 1,
  promocion: null,
  borrador: Object.freeze({ fecha: null, personas: 2, turno: null }),
  mensajes: Object.freeze([]),
});

const borradorVacio = () => ({ ...ESTADO_INICIAL.borrador });

const acotarPersonas = (valor) => {
  const numero = Number.parseInt(valor, 10);
  if (Number.isNaN(numero)) return ESTADO_INICIAL.borrador.personas;
  return Math.min(MAXIMO_PERSONAS, Math.max(MINIMO_PERSONAS, numero));
};

const esObjeto = (valor) =>
  Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);

const promocionValida = (valor) => {
  if (valor === null || valor === undefined) return null;
  if (!esObjeto(valor) || typeof valor.codigo !== "string") return undefined;
  return { codigo: valor.codigo, nombre: String(valor.nombre ?? "") };
};

const borradorValido = (valor) => {
  if (valor === undefined) return borradorVacio();
  if (!esObjeto(valor)) return undefined;
  return {
    fecha: typeof valor.fecha === "string" ? valor.fecha : null,
    personas:
      valor.personas === undefined
        ? ESTADO_INICIAL.borrador.personas
        : acotarPersonas(valor.personas),
    turno: typeof valor.turno === "string" ? valor.turno : null,
  };
};

const mensajesValidos = (valor) => {
  if (valor === undefined) return [];
  if (!Array.isArray(valor)) return undefined;
  return valor.filter(esObjeto);
};

/**
 * Normaliza lo que se recupera del almacenamiento. `localStorage` es entrada
 * no confiable: si la forma no es la esperada se vuelve al estado inicial.
 */
export const hidratarEstado = (guardado) => {
  if (!esObjeto(guardado)) return { ...ESTADO_INICIAL, borrador: borradorVacio() };

  const promocion = promocionValida(guardado.promocion);
  const borrador = borradorValido(guardado.borrador);
  const mensajes = mensajesValidos(guardado.mensajes);

  if (promocion === undefined || borrador === undefined || mensajes === undefined) {
    return { ...ESTADO_INICIAL, borrador: borradorVacio() };
  }

  return { version: 1, promocion, borrador, mensajes };
};

export const siteReducer = (estado, accion) => {
  switch (accion?.type) {
    case "promo/seleccionar": {
      const { codigo, nombre } = accion.payload ?? {};
      if (typeof codigo !== "string" || codigo.length === 0) return estado;
      return {
        ...estado,
        promocion: { codigo, nombre: String(nombre ?? "") },
      };
    }

    case "promo/quitar":
      return estado.promocion === null ? estado : { ...estado, promocion: null };

    case "borrador/actualizar": {
      const cambios = { ...accion.payload };
      if ("personas" in cambios) cambios.personas = acotarPersonas(cambios.personas);
      return { ...estado, borrador: { ...estado.borrador, ...cambios } };
    }

    case "borrador/limpiar":
      return { ...estado, borrador: borradorVacio() };

    case "mensajes/agregar": {
      if (!esObjeto(accion.payload)) return estado;
      return {
        ...estado,
        mensajes: [accion.payload, ...estado.mensajes].slice(0, MAXIMO_MENSAJES),
      };
    }

    case "mensajes/limpiar":
      return estado.mensajes.length === 0 ? estado : { ...estado, mensajes: [] };

    default:
      return estado;
  }
};
