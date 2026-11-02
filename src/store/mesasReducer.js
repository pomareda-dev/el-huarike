/**
 * Mesas del salon: lista editable por el panel administrativo.
 *
 * Sin backend, las mesas viven en `localStorage` (clave
 * `elhuarike.mesas.v1`). Se siembran desde `MESAS` para que el panel y el flujo
 * del cliente partan de la misma fuente.
 */

import { mesasIniciales, validarMesa, ZONAS } from "@/lib/mesas";

export const ESTADO_MESAS_INICIAL = Object.freeze({
  version: 1,
  mesas: Object.freeze([]),
});

const esObjeto = (valor) =>
  Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);

const textoONulo = (valor) =>
  typeof valor === "string" && valor.trim() !== "" ? valor.trim() : null;

const entero = (valor) => {
  const numero = Number.parseInt(valor, 10);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
};

const mesaValida = (valor) => {
  if (!esObjeto(valor)) return null;
  const zona = textoONulo(valor.zona);
  const capacidad = entero(valor.capacidad);
  const numero = entero(valor.numero);
  if (!zona || !capacidad || !numero) return null;
  return {
    id: textoONulo(valor.id) ?? `mesa-${numero}`,
    numero,
    zona,
    capacidad,
    activa: valor.activa !== false,
  };
};

/** `localStorage` es entrada no confiable: se descarta lo que no tenga forma. */
export const hidratarMesas = (guardado, { respaldo = true } = {}) => {
  if (!esObjeto(guardado) || !Array.isArray(guardado.mesas)) {
    return { version: 1, mesas: respaldo ? mesasIniciales() : [] };
  }
  const mesas = guardado.mesas.map(mesaValida).filter(Boolean);
  if (mesas.length === 0 && respaldo) {
    return { version: 1, mesas: mesasIniciales() };
  }
  return { version: 1, mesas };
};

const idLibre = (mesas, numero) => {
  let candidato = `mesa-${numero}`;
  let sufijo = 2;
  while (mesas.some((mesa) => mesa.id === candidato)) {
    candidato = `mesa-${numero}-${sufijo}`;
    sufijo += 1;
  }
  return candidato;
};

const siguienteNumero = (mesas) =>
  mesas.reduce((mayor, mesa) => Math.max(mayor, Number(mesa.numero) || 0), 0) + 1;

const cambiosPermitidos = (cambios = {}) => {
  const limpios = {};
  if (ZONAS.includes(cambios.zona)) limpios.zona = cambios.zona;
  if (cambios.capacidad !== undefined) {
    const capacidad = entero(cambios.capacidad);
    if (capacidad) limpios.capacidad = capacidad;
  }
  if (cambios.activa !== undefined) limpios.activa = Boolean(cambios.activa);
  return limpios;
};

export const mesasReducer = (estado, accion) => {
  switch (accion?.type) {
    case "mesa/agregar": {
      const datos = accion.payload ?? {};
      const errores = validarMesa(datos);
      if (Object.keys(errores).length > 0) return estado;
      const numero = siguienteNumero(estado.mesas);
      return {
        ...estado,
        mesas: [
          ...estado.mesas,
          {
            id: idLibre(estado.mesas, numero),
            numero,
            zona: datos.zona,
            capacidad: Number(datos.capacidad),
            activa: datos.activa !== false,
          },
        ],
      };
    }

    case "mesa/actualizar": {
      const { id } = accion.payload ?? {};
      const cambios = cambiosPermitidos(accion.payload?.cambios);
      const actual = estado.mesas.find((mesa) => mesa.id === id);
      if (!actual || Object.keys(cambios).length === 0) return estado;
      const siguiente = { ...actual, ...cambios };
      const errores = validarMesa(siguiente);
      if (Object.keys(errores).length > 0) return estado;
      return {
        ...estado,
        mesas: estado.mesas.map((mesa) =>
          mesa.id === id ? siguiente : mesa,
        ),
      };
    }

    case "mesa/activa": {
      const { id, activa } = accion.payload ?? {};
      const actual = estado.mesas.find((mesa) => mesa.id === id);
      if (!actual) return estado;
      return {
        ...estado,
        mesas: estado.mesas.map((mesa) =>
          mesa.id === id ? { ...mesa, activa: Boolean(activa) } : mesa,
        ),
      };
    }

    default:
      return estado;
  }
};
