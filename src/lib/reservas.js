/**
 * Disponibilidad y reservas del area de cliente.
 *
 * Sin backend, la ocupacion de las mesas se simula con una funcion determinista
 * (misma fecha, hora y mesa dan siempre el mismo resultado) y se cruza con las
 * reservas reales guardadas en `localStorage`. Asi el prototipo se comporta
 * igual en cada recarga, se puede testear y nunca "inventa" un doble uso de
 * mesa: si hay conflicto, la mesa no se ofrece.
 */

import { hoyISO, parsearFechaISO, sumarDias } from "./horario";

/** Cada reserva ocupa la mesa 90 minutos, como indica el prototipo. */
export const DURACION_MINUTOS = 90;

/** Cancelacion sin costo hasta 2 horas antes del turno. */
export const HORAS_CANCELACION = 2;

/** Tolerancia de llegada que se avisa en la confirmacion. */
export const TOLERANCIA_MINUTOS = 15;

export const TURNOS_RESERVA = [
  {
    id: "almuerzo",
    nombre: "Almuerzo",
    slots: ["12:00", "12:30", "13:00", "13:30"],
  },
  {
    id: "cena",
    nombre: "Cena",
    slots: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"],
  },
];

/** Franjas donde el prototipo muestra "alta demanda". */
export const HORAS_PICO = ["13:00", "19:30", "20:00", "20:30"];

/** 12 mesas, 38 asientos: las seis primeras son las del prototipo. */
export const MESAS = [
  { id: "mesa-1", numero: 1, zona: "Salón", capacidad: 2 },
  { id: "mesa-2", numero: 2, zona: "Terraza", capacidad: 4 },
  { id: "mesa-3", numero: 3, zona: "Salón", capacidad: 6 },
  { id: "mesa-4", numero: 4, zona: "Salón", capacidad: 4 },
  { id: "mesa-5", numero: 5, zona: "Terraza", capacidad: 4 },
  { id: "mesa-6", numero: 6, zona: "Salón", capacidad: 6 },
  { id: "mesa-7", numero: 7, zona: "Terraza", capacidad: 2 },
  { id: "mesa-8", numero: 8, zona: "Salón", capacidad: 2 },
  { id: "mesa-9", numero: 9, zona: "Salón", capacidad: 2 },
  { id: "mesa-10", numero: 10, zona: "Terraza", capacidad: 2 },
  { id: "mesa-11", numero: 11, zona: "Salón", capacidad: 2 },
  { id: "mesa-12", numero: 12, zona: "Terraza", capacidad: 2 },
];

export const TOTAL_MESAS = MESAS.length;

export const TOTAL_ASIENTOS = MESAS.reduce(
  (suma, mesa) => suma + mesa.capacidad,
  0,
);

/** Estados posibles de una reserva, en el orden en que se muestran. */
export const ESTADOS_RESERVA = {
  confirmada: { etiqueta: "Confirmada", tono: "success" },
  "por-confirmar": { etiqueta: "Por confirmar", tono: "accent" },
  "lista-espera": { etiqueta: "Lista de espera", tono: "warning" },
  "no-show": { etiqueta: "No asistió", tono: "danger" },
  finalizada: { etiqueta: "Finalizada", tono: "neutral" },
  cancelada: { etiqueta: "Cancelada", tono: "danger" },
};

export const estadoReserva = (reserva) =>
  ESTADOS_RESERVA[reserva?.estado] ?? ESTADOS_RESERVA.confirmada;

/** Slots del dia, agrupados por turno. */
export const turnosDelDia = () => TURNOS_RESERVA;

/** Turno al que pertenece una hora. */
export const turnoDeHora = (hora) =>
  TURNOS_RESERVA.find((turno) => turno.slots.includes(hora)) ?? null;

/** "20:00" -> 1200. */
const aMinutos = (hora) => {
  const [horas, minutos] = String(hora ?? "0:0").split(":").map(Number);
  return horas * 60 + minutos;
};

/** Hash estable de texto: la simulacion no puede cambiar entre renders. */
const hash = (texto) => {
  let valor = 2166136261;
  for (let indice = 0; indice < texto.length; indice += 1) {
    valor = Math.imul(valor ^ texto.charCodeAt(indice), 16777619) >>> 0;
  }
  return valor;
};

/**
 * Presion de ocupacion de una franja, de 0 a 100. Las horas pico se llenan
 * mas, para que el prototipo muestre "ocupado" y "alta demanda" de verdad.
 */
export const presionDeSlot = (fechaISO, hora) => {
  const base = hash(`${fechaISO}|${hora}`) % 100;
  if (HORAS_PICO.includes(hora)) return 58 + (base % 40);
  return 6 + (base % 32);
};

/** Una mesa esta tomada por la simulacion de ocupacion. */
export const mesaSimuladaOcupada = (fechaISO, hora, mesaId) =>
  hash(`${fechaISO}|${hora}|${mesaId}`) % 100 < presionDeSlot(fechaISO, hora);

/** Reservas que todavia ocupan mesa. */
export const reservasActivas = (reservas) =>
  (reservas ?? []).filter((reserva) => reserva.estado !== "cancelada");

/**
 * Dos reservas de la misma mesa chocan si empiezan a menos de 90 minutos.
 */
export const hayConflicto = ({ fechaISO, hora, mesaId, reservas }) => {
  const inicio = aMinutos(hora);
  return reservasActivas(reservas).some(
    (reserva) =>
      reserva.mesaId === mesaId &&
      reserva.fecha === fechaISO &&
      reserva.estado !== "lista-espera" &&
      Math.abs(aMinutos(reserva.hora) - inicio) < DURACION_MINUTOS,
  );
};

/** Mesas activas del salon: una mesa inactiva no recibe reservas. */
export const mesasActivas = (mesas = MESAS) =>
  (mesas ?? MESAS).filter((mesa) => mesa.activa !== false);

/** Mesas que pueden recibir a un grupo en una franja concreta. */
export const mesasLibres = ({
  fechaISO,
  hora,
  personas,
  reservas = [],
  mesas = MESAS,
}) =>
  mesasActivas(mesas)
    .filter((mesa) => mesa.capacidad >= personas)
    .filter(
      (mesa) =>
        !mesaSimuladaOcupada(fechaISO, hora, mesa.id) &&
        !hayConflicto({ fechaISO, hora, mesaId: mesa.id, reservas }),
    );

/**
 * Estado de una franja para un grupo: sin mesas, con pocas (alta demanda) o
 * con margen suficiente.
 */
export const estadoSlot = ({ fechaISO, hora, personas, reservas = [] }) => {
  const libres = mesasLibres({ fechaISO, hora, personas, reservas }).length;
  if (libres === 0) return "ocupado";
  if (libres <= 2) return "alta-demanda";
  return "disponible";
};

/** Mapa hora -> estado, para pintar la grilla de turnos. */
export const estadosDelDia = ({ fechaISO, personas, reservas = [] }) =>
  TURNOS_RESERVA.flatMap((turno) => turno.slots).reduce((mapa, hora) => {
    mapa[hora] = estadoSlot({ fechaISO, hora, personas, reservas });
    return mapa;
  }, {});

/** Slots con al menos una mesa libre para el grupo. */
export const slotsDisponibles = ({ fechaISO, personas, reservas = [] }) =>
  TURNOS_RESERVA.flatMap((turno) => turno.slots).filter(
    (hora) =>
      estadoSlot({ fechaISO, hora, personas, reservas }) !== "ocupado",
  );

/** Texto del estado de la grilla, con la cuenta real de mesas. */
export const resumenDeSlot = ({ fechaISO, hora, personas, reservas = [] }) => {
  const libres = mesasLibres({ fechaISO, hora, personas, reservas }).length;
  if (libres === 0) return "Sin mesas para este grupo";
  if (libres === 1) return "Queda 1 mesa";
  return `Quedan ${libres} mesas`;
};

/** Folio consecutivo: HRK-2481, HRK-2482, ... */
export const siguienteFolio = (reservas = []) => {
  const numeros = reservas
    .map((reserva) => Number.parseInt(String(reserva.folio ?? "").slice(4), 10))
    .filter((numero) => Number.isFinite(numero));
  const mayor = numeros.length > 0 ? Math.max(...numeros) : 2480;
  return `HRK-${mayor + 1}`;
};

/** Identificador estable para reservas creadas sin backend. */
export const idReserva = (folio) => `reserva-${folio.toLowerCase()}`;

/**
 * Arma la reserva a partir del borrador y de los datos del formulario.
 * `mesaId` puede ser `null` cuando la reserva entra a la lista de espera.
 */
export const construirReserva = ({
  correo,
  nombre,
  telefono,
  notas = "",
  platos = [],
  borrador,
  reservas = [],
  mesas = MESAS,
  estado = "confirmada",
  creadaPor = null,
  ahora = new Date(),
}) => {
  const mesa = (mesas ?? MESAS).find(
    (candidato) => candidato.id === borrador.mesaId,
  ) ?? null;
  const folio = siguienteFolio(reservas);
  const subtotal = platos.reduce(
    (suma, plato) => suma + plato.precio * plato.cantidad,
    0,
  );

  return {
    id: idReserva(folio),
    folio,
    correo,
    nombre,
    telefono,
    notas,
    platos,
    subtotal,
    fecha: borrador.fecha,
    hora: borrador.hora,
    personas: borrador.personas,
    mesaId: mesa ? mesa.id : null,
    mesaNumero: mesa ? mesa.numero : null,
    zona: mesa ? mesa.zona : null,
    estado,
    creadaEn: ahora.toISOString(),
    creadaPor,
    historial: [],
  };
};

/** Fecha y hora de inicio de una reserva, en hora local. */
export const inicioDeReserva = (reserva) => {
  const fecha = parsearFechaISO(reserva?.fecha);
  if (!fecha) return null;
  const [horas, minutos] = String(reserva.hora ?? "0:0").split(":").map(Number);
  return new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate(),
    horas,
    minutos,
  );
};

/** Una reserva ya pasada se muestra atenuada y sin acciones. */
export const reservaEsPasada = (reserva, ahora = new Date()) => {
  if (reserva?.estado === "finalizada") return true;
  if (reserva?.estado === "no-show") return true;
  const inicio = inicioDeReserva(reserva);
  if (!inicio) return false;
  return inicio.getTime() + DURACION_MINUTOS * 60 * 1000 < ahora.getTime();
};

/** Se puede cancelar sin costo hasta 2 horas antes del turno. */
export const puedeCancelar = (reserva, ahora = new Date()) => {
  if (!reserva || reserva.estado === "cancelada") return false;
  if (reservaEsPasada(reserva, ahora)) return false;
  const inicio = inicioDeReserva(reserva);
  if (!inicio) return false;
  const limite = inicio.getTime() - HORAS_CANCELACION * 60 * 60 * 1000;
  return ahora.getTime() <= limite;
};

/** Próximas primero (por fecha y hora); las pasadas van al final. */
export const ordenarReservas = (reservas = [], ahora = new Date()) =>
  [...reservas].sort((uno, otro) => {
    const pasadoUno = reservaEsPasada(uno, ahora);
    const pasadoOtro = reservaEsPasada(otro, ahora);
    if (pasadoUno !== pasadoOtro) return pasadoUno ? 1 : -1;
    const claveUno = `${uno.fecha} ${uno.hora}`;
    const claveOtro = `${otro.fecha} ${otro.hora}`;
    return pasadoUno ? claveOtro.localeCompare(claveUno) : claveUno.localeCompare(claveOtro);
  });

/** Reservas proximas de una cuenta; las canceladas ya no se listan. */
export const reservasProximas = (reservas, correo, ahora = new Date()) =>
  ordenarReservas(reservas, ahora).filter(
    (reserva) =>
      reserva.correo === correo &&
      reserva.estado !== "cancelada" &&
      !reservaEsPasada(reserva, ahora),
  );

/** Reservas pasadas de una cuenta, sin las canceladas. */
export const reservasPasadas = (reservas, correo, ahora = new Date()) =>
  ordenarReservas(reservas, ahora).filter(
    (reserva) =>
      reserva.correo === correo &&
      reserva.estado !== "cancelada" &&
      reservaEsPasada(reserva, ahora),
  );

/** Totales de la preorden: porciones y subtotal. */
export const totalPreorden = (platos = []) =>
  platos.reduce(
    (total, plato) => ({
      porciones: total.porciones + plato.cantidad,
      subtotal: total.subtotal + plato.precio * plato.cantidad,
    }),
    { porciones: 0, subtotal: 0 },
  );

/**
 * Reservas de ejemplo de una cuenta recien creada: dos proximas y una pasada,
 * como la pantalla "Mis reservas" del prototipo. Se calculan desde hoy para que
 * la demostracion nunca muestre fechas vencidas.
 */
export const reservasDeEjemplo = ({ correo, nombre, telefono, ahora = new Date() }) => {
  const hoy = hoyISO(ahora);
  const base = [
    {
      fecha: sumarDias(new Date(`${hoy}T00:00:00`), 1),
      hora: "13:00",
      personas: 2,
      mesaId: "mesa-2",
      estado: "confirmada",
    },
    {
      fecha: sumarDias(new Date(`${hoy}T00:00:00`), 3),
      hora: "20:00",
      personas: 6,
      mesaId: "mesa-6",
      estado: "por-confirmar",
    },
    {
      fecha: sumarDias(new Date(`${hoy}T00:00:00`), -9),
      hora: "20:00",
      personas: 4,
      mesaId: "mesa-4",
      estado: "finalizada",
    },
  ];

  return base.map((datos, indice) => {
    const mesa = MESAS.find((candidato) => candidato.id === datos.mesaId);
    const folio = `HRK-${2475 + indice * 2}`;
    return {
      id: idReserva(folio),
      folio,
      correo,
      nombre,
      telefono,
      notas: "",
      platos: [],
      subtotal: 0,
      fecha: datos.fecha,
      hora: datos.hora,
      personas: datos.personas,
      mesaId: mesa.id,
      mesaNumero: mesa.numero,
      zona: mesa.zona,
      estado: datos.estado,
      creadaEn: ahora.toISOString(),
      ejemplo: true,
    };
  });
};

/* ---------------------------------------------------------------------------
   Textos de fecha y hora
   ------------------------------------------------------------------------- */

const formatear = (fechaISO, opciones) => {
  const fecha = parsearFechaISO(fechaISO);
  if (!fecha) return "";
  return new Intl.DateTimeFormat("es-PE", opciones).format(fecha);
};

const capitalizar = (texto) =>
  texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";

/** "Jueves 24 de octubre de 2024". */
export const fechaLargaConAnio = (fechaISO) =>
  capitalizar(
    formatear(fechaISO, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  );

/** "Jueves 24 de octubre". */
export const fechaLarga = (fechaISO) =>
  capitalizar(
    formatear(fechaISO, { weekday: "long", day: "numeric", month: "long" }),
  );

/** "jueves" en minusculas, para "24/10/2024 · jueves". */
export const diaSemana = (fechaISO) =>
  formatear(fechaISO, { weekday: "long" });

/** "24/10/2024 (jueves)". */
export const fechaConDia = (fechaISO) =>
  `${formatear(fechaISO, { day: "2-digit", month: "2-digit", year: "numeric" })} (${diaSemana(fechaISO)})`;

/** "JUE" para el bloque de fecha de la lista. */
export const diaCorto = (fechaISO) =>
  formatear(fechaISO, { weekday: "short" }).replace(".", "").toUpperCase();

/** "24". */
export const diaNumero = (fechaISO) => formatear(fechaISO, { day: "2-digit" });

/** "OCT". */
export const mesCorto = (fechaISO) =>
  formatear(fechaISO, { month: "short" }).replace(".", "").toUpperCase();

/** "Octubre 2024". */
export const mesConAnio = (fechaISO) =>
  capitalizar(formatear(fechaISO, { month: "long", year: "numeric" }));

/** "20:00 · turno cena". */
export const horaConTurno = (hora) => {
  const turno = turnoDeHora(hora);
  return turno ? `${hora} · turno ${turno.nombre.toLowerCase()}` : hora;
};

/** "Mesa 4 · Salón · 4 personas" o el aviso de lista de espera. */
export const descripcionMesa = (reserva) => {
  if (!reserva?.mesaNumero) return "Lista de espera · sin mesa asignada";
  return `Mesa ${reserva.mesaNumero} · ${reserva.zona} · ${reserva.personas} ${reserva.personas === 1 ? "persona" : "personas"}`;
};

/** Soles con dos decimales solo cuando hacen falta: "S/ 97" o "S/ 45.50". */
export const soles = (monto) => {
  const valor = Number(monto) || 0;
  return Number.isInteger(valor) ? `S/ ${valor}` : `S/ ${valor.toFixed(2)}`;
};
