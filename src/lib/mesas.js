/**
 * Reglas de mesas del restaurant.
 *
 * La lista inicial son las 12 mesas de `lib/reservas.js`: el panel administra
 * la misma fuente que el flujo del cliente. El administrador puede agregar
 * mesas, cambiar zona o capacidad y desactivarlas; una mesa inactiva no se
 * ofrece en `/reservar`, pero sus reservas existentes se conservan.
 */

import { MESAS } from "./reservas";

/** Zonas del salon. El prototipo agrega Barra, pero la app solo tiene estas. */
export const ZONAS = ["Salón", "Terraza"];

export const CAPACIDAD_MINIMA = 1;
export const CAPACIDAD_MAXIMA = 8;

/** Copia editable de las 12 mesas, todas activas al arrancar. */
export const mesasIniciales = () =>
  MESAS.map((mesa) => ({ ...mesa, activa: true }));

/** Numero libre para la proxima mesa: 13 si existen 12. */
export const siguienteNumeroMesa = (mesas = []) =>
  (mesas ?? []).reduce(
    (mayor, mesa) => Math.max(mayor, Number(mesa.numero) || 0),
    0,
  ) + 1;

const enteroEnRango = (valor) => {
  const numero = Number.parseInt(valor, 10);
  return Number.isInteger(numero) &&
    numero >= CAPACIDAD_MINIMA &&
    numero <= CAPACIDAD_MAXIMA
    ? numero
    : null;
};

/**
 * Valida una mesa nueva o editada. Devuelve mensajes por campo; `null` en un
 * campo significa que esta correcto.
 */
export const validarMesa = ({ zona, capacidad }) => {
  const errores = {};

  if (!ZONAS.includes(zona)) {
    errores.zona = "Elige una zona del salón";
  }

  if (enteroEnRango(capacidad) === null) {
    errores.capacidad = `La capacidad debe ser un número entre ${CAPACIDAD_MINIMA} y ${CAPACIDAD_MAXIMA}`;
  }

  return errores;
};

/** Total de asientos de las mesas activas. */
export const asientosActivos = (mesas = []) =>
  (mesas ?? [])
    .filter((mesa) => mesa.activa !== false)
    .reduce((suma, mesa) => suma + (Number(mesa.capacidad) || 0), 0);
