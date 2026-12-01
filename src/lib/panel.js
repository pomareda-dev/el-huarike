/**
 * Reglas de presentacion del panel administrativo.
 *
 * Los datos (filtros, paginacion, ocupacion, calendario, metricas, usuarios y
 * CSV) ahora los calcula el API: aca solo vive lo que es de la UI — etiquetas,
 * formato, navegacion de mes, paginacion y la validacion de formato del alta
 * telefonica — como funciones puras con tests. Las vistas solo pintan.
 */

import { ESTADOS_RESERVA, TURNOS_RESERVA, turnoDeHora } from "./reservas";
import { esFechaValida } from "./horario";
import { validarNombre, validarTelefono } from "./cuenta";

/** Turno vigente del local: almuerzo 12–16, cena 19–23. */
export const turnoDelDia = (ahora = new Date()) => {
  const hora = ahora.getHours();
  if (hora >= 12 && hora < 16) return "almuerzo";
  if (hora >= 19 && hora < 23) return "cena";
  return "cerrado";
};

/** minusculas y sin tildes, para que "lucia" encuentre "Lucía". */
export const normalizarTexto = (texto) =>
  String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export const ESTADOS_FILTRO = [
  { id: "todas", etiqueta: "Todas" },
  { id: "confirmada", etiqueta: "Confirmada" },
  { id: "pendiente", etiqueta: "Pendiente" },
  { id: "cancelada", etiqueta: "Cancelada" },
];

export const TURNOS_FILTRO = [
  { id: "todos", nombre: "Todos" },
  ...TURNOS_RESERVA.map((turno) => ({ id: turno.id, nombre: turno.nombre })),
];

/** Badge y etiqueta de un estado, con respaldo para datos viejos. */
export const estadoDeReserva = (reserva) =>
  ESTADOS_RESERVA[reserva?.estado] ?? ESTADOS_RESERVA.confirmada;

/** Pagina los elementos y devuelve los indices que muestra el pie. */
export const paginar = (items = [], { pagina = 1, porPagina = 6 } = {}) => {
  const total = (items ?? []).length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const actual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (actual - 1) * porPagina;
  return {
    items: (items ?? []).slice(inicio, inicio + porPagina),
    pagina: actual,
    totalPaginas,
    total,
    desde: total === 0 ? 0 : inicio + 1,
    hasta: Math.min(inicio + porPagina, total),
  };
};

/** Mes anterior o siguiente como { anio, mes }. */
export const moverMes = ({ anio, mes }, direccion) => {
  const fecha = new Date(anio, mes + direccion, 1);
  return { anio: fecha.getFullYear(), mes: fecha.getMonth() };
};

/** "Octubre 2024" a partir de anio/mes. */
export const tituloMes = (anio, mes) => {
  const texto = new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
  }).format(new Date(anio, mes, 1));
  return (texto.charAt(0).toUpperCase() + texto.slice(1)).replace(" de ", " ");
};

/* ---------------------------------------------------------------------------
   Usuarios
   ------------------------------------------------------------------------- */

export const ROLES = { admin: "Admin", cliente: "Cliente" };

/** Alta en formato dd/mm/aa; vacio si la cuenta no tiene fecha. */
export const fechaAlta = (creadoEn) => {
  const fecha = creadoEn ? new Date(creadoEn) : null;
  if (!fecha || Number.isNaN(fecha.getTime())) return "—";
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(fecha);
};

/* ---------------------------------------------------------------------------
   Formulario de reserva del administrador
   ------------------------------------------------------------------------- */

/**
 * Mesas que la UI ofrece en el alta: activas y con capacidad para el grupo.
 *
 * Es una cortesía de visualización: la disponibilidad real (conflictos de
 * franja, mesas inactivas, capacidad) la valida el servidor, que responde
 * 409 con `mesas[]` alternativas cuando la elegida no sirve.
 */
export const mesasCompatiblesPanel = (mesas = [], personas = 1) =>
  (mesas ?? [])
    .filter((mesa) => mesa.activa !== false && mesa.capacidad >= personas)
    .sort((una, otra) => una.numero - otra.numero);

/**
 * Validación de formato del alta telefónica: la UI anticipa en cliente el
 * 422 que devolvería el servidor para poder enfocar el primer campo con
 * error. Las reglas de negocio (conflictos, capacidad de la mesa) no viven
 * acá: las responde el servidor.
 */
export const validarFormularioReservaPanel = (datos) => {
  const errores = {};
  const nombre = validarNombre(datos.nombre);
  if (nombre) errores.nombre = nombre;
  const telefono = validarTelefono(datos.telefono);
  if (telefono) errores.telefono = telefono;

  if (!datos.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
    errores.correo = "Escribe un correo válido para la confirmación";
  }

  if (!datos.fecha) {
    errores.fecha = "Elige la fecha de la reserva";
  } else if (!esFechaValida(datos.fecha)) {
    errores.fecha = "La fecha no puede ser anterior a hoy";
  }

  if (!datos.hora) {
    errores.hora = "Elige una hora";
  } else if (!turnoDeHora(datos.hora)) {
    errores.hora = "Esa hora no pertenece a ningún turno";
  }

  if (!datos.personas || datos.personas < 1 || datos.personas > 6) {
    errores.personas = "Las reservas son de 1 a 6 personas";
  }

  if (!datos.mesaId) {
    errores.mesaId = "Elige una mesa";
  }

  return errores;
};
