/**
 * Reservas del cliente, borrador del flujo y preorden de platos.
 *
 * Se persiste completo en `localStorage` (clave `elhuarike.reservas.v1`) para
 * que el flujo sobreviva a una recarga: fecha, hora, personas, mesa elegida y
 * los platos de la preorden.
 */

/** Mesas de hasta 6 personas: los grupos mayores se atienden por WhatsApp. */
export const MAXIMO_PERSONAS = 6;
export const MINIMO_PERSONAS = 1;

export const BORRADOR_INICIAL = Object.freeze({
  fecha: null,
  hora: null,
  personas: 2,
  mesaId: null,
});

export const ESTADO_RESERVAS_INICIAL = Object.freeze({
  version: 1,
  reservas: Object.freeze([]),
  borrador: BORRADOR_INICIAL,
  preorden: Object.freeze([]),
});

const esObjeto = (valor) =>
  Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);

const acotarPersonas = (valor) => {
  const numero = Number.parseInt(valor, 10);
  if (Number.isNaN(numero)) return BORRADOR_INICIAL.personas;
  return Math.min(MAXIMO_PERSONAS, Math.max(MINIMO_PERSONAS, numero));
};

const textoONulo = (valor) =>
  typeof valor === "string" && valor.trim() !== "" ? valor : null;

const borradorValido = (valor) => {
  if (valor === undefined) return { ...BORRADOR_INICIAL };
  if (!esObjeto(valor)) return null;
  return {
    fecha: textoONulo(valor.fecha),
    hora: textoONulo(valor.hora),
    personas:
      valor.personas === undefined
        ? BORRADOR_INICIAL.personas
        : acotarPersonas(valor.personas),
    mesaId: textoONulo(valor.mesaId),
  };
};

/** Una reserva solo se conserva si tiene folio, fecha y hora. */
const reservaValida = (valor) => {
  if (!esObjeto(valor)) return null;
  const folio = String(valor.folio ?? "");
  if (folio === "") return null;
  const fecha = textoONulo(valor.fecha);
  const hora = textoONulo(valor.hora);
  if (!fecha || !hora) return null;

  return {
    ...valor,
    folio,
    fecha,
    hora,
    personas: acotarPersonas(valor.personas),
    platos: Array.isArray(valor.platos) ? valor.platos.filter(esObjeto) : [],
    subtotal: Number(valor.subtotal) || 0,
    historial: Array.isArray(valor.historial)
      ? valor.historial.filter(esObjeto)
      : [],
  };
};

const platoValido = (valor) => {
  if (!esObjeto(valor)) return null;
  const id = String(valor.id ?? "");
  if (id === "") return null;
  return {
    id,
    nombre: String(valor.nombre ?? ""),
    precio: Number(valor.precio) || 0,
    cantidad: Math.max(1, Number.parseInt(valor.cantidad, 10) || 1),
  };
};

export const hidratarReservas = (guardado) => {
  if (!esObjeto(guardado)) {
    return {
      ...ESTADO_RESERVAS_INICIAL,
      reservas: [],
      borrador: { ...BORRADOR_INICIAL },
      preorden: [],
    };
  }

  const borrador = borradorValido(guardado.borrador) ?? { ...BORRADOR_INICIAL };
  const reservas = Array.isArray(guardado.reservas)
    ? guardado.reservas.map(reservaValida).filter(Boolean)
    : [];
  const preorden = Array.isArray(guardado.preorden)
    ? guardado.preorden.map(platoValido).filter(Boolean)
    : [];

  return { version: 1, reservas, borrador, preorden };
};

const sumarPlato = (preorden, plato) => {
  const datos = platoValido(plato);
  if (!datos) return preorden;

  const existente = preorden.find((item) => item.id === datos.id);
  if (!existente) {
    return [...preorden, { ...datos, cantidad: 1 }];
  }
  return preorden.map((item) =>
    item.id === datos.id ? { ...item, cantidad: item.cantidad + 1 } : item,
  );
};

const restarPlato = (preorden, id) =>
  preorden
    .map((item) => (item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item))
    .filter((item) => item.cantidad > 0);

export const reservasReducer = (estado, accion) => {
  switch (accion?.type) {
    case "borrador/actualizar": {
      const cambios = { ...accion.payload };
      if ("personas" in cambios) cambios.personas = acotarPersonas(cambios.personas);
      return { ...estado, borrador: { ...estado.borrador, ...cambios } };
    }

    case "borrador/limpiar":
      return { ...estado, borrador: { ...BORRADOR_INICIAL }, preorden: [] };

    case "reserva/crear": {
      const reserva = reservaValida(accion.payload);
      if (!reserva) return estado;
      if (estado.reservas.some((item) => item.folio === reserva.folio)) return estado;
      return { ...estado, reservas: [reserva, ...estado.reservas] };
    }

    case "reserva/cancelar":
      return {
        ...estado,
        reservas: estado.reservas.map((reserva) =>
          reserva.folio === accion.payload?.folio
            ? { ...reserva, estado: "cancelada" }
            : reserva,
        ),
      };

    case "reserva/actualizar": {
      const { folio, cambios, autor, cuando, tipo, texto } = accion.payload ?? {};
      if (!folio || !esObjeto(cambios)) return estado;
      const permitidos = [
        "estado",
        "nombre",
        "telefono",
        "correo",
        "personas",
        "fecha",
        "hora",
        "mesaId",
        "mesaNumero",
        "zona",
        "notas",
        "platos",
        "subtotal",
      ];
      const limpios = Object.fromEntries(
        Object.entries(cambios).filter(([clave]) => permitidos.includes(clave)),
      );
      if ("personas" in limpios) limpios.personas = acotarPersonas(limpios.personas);
      if (Object.keys(limpios).length === 0) return estado;
      const entrada = {
        tipo: tipo ?? "edicion",
        texto: texto ?? "Reserva actualizada",
        autor: autor ?? "Administrador",
        cuando: cuando ?? new Date().toISOString(),
      };
      return {
        ...estado,
        reservas: estado.reservas.map((reserva) =>
          reserva.folio === folio
            ? {
                ...reserva,
                ...limpios,
                historial: [...(reserva.historial ?? []), entrada],
              }
            : reserva,
        ),
      };
    }

    case "reservas/demo-panel": {
      const nuevas = Array.isArray(accion.payload?.reservas)
        ? accion.payload.reservas.map(reservaValida).filter(Boolean)
        : [];
      if (nuevas.length === 0) return estado;
      const hoy = accion.payload?.hoy;
      const yaSembrado = estado.reservas.some(
        (reserva) => reserva.demo && reserva.demoDia === hoy,
      );
      if (yaSembrado) return estado;
      return {
        ...estado,
        reservas: [
          ...nuevas,
          ...estado.reservas.filter((reserva) => !reserva.demo),
        ],
      };
    }

    case "reserva/quitar":
      return {
        ...estado,
        reservas: estado.reservas.filter(
          (reserva) => reserva.folio !== accion.payload?.folio,
        ),
      };

    case "reservas/sembrar": {
      const nuevas = Array.isArray(accion.payload)
        ? accion.payload.map(reservaValida).filter(Boolean)
        : [];
      const existentes = new Set(estado.reservas.map((reserva) => reserva.folio));
      const agregadas = nuevas.filter((reserva) => !existentes.has(reserva.folio));
      return agregadas.length === 0
        ? estado
        : { ...estado, reservas: [...agregadas, ...estado.reservas] };
    }

    case "preorden/agregar":
      return { ...estado, preorden: sumarPlato(estado.preorden, accion.payload) };

    case "preorden/quitar":
      return {
        ...estado,
        preorden: restarPlato(estado.preorden, accion.payload?.id),
      };

    case "preorden/limpiar":
      return estado.preorden.length === 0
        ? estado
        : { ...estado, preorden: [] };

    default:
      return estado;
  }
};
