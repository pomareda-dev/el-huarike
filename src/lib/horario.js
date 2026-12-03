/**
 * Horarios de atencion y reglas de fecha del sitio publico.
 *
 * Los horarios son los publicados por el restaurante (y los que muestra el
 * prototipo): desayunos de martes a domingo de 8:00 a 12:00 y almuerzos de
 * lunes a domingo de 12:00 a 17:00.
 */

export const DIAS_SEMANA = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

export const HORARIOS = [
  {
    id: "desayunos",
    nombre: "Desayunos",
    dias: [2, 3, 4, 5, 6, 0],
    abre: "08:00",
    cierra: "12:00",
    detalle: "Martes a domingo · 8:00 a 12:00",
  },
  {
    id: "almuerzos",
    nombre: "Almuerzos",
    dias: [1, 2, 3, 4, 5, 6, 0],
    abre: "12:00",
    cierra: "17:00",
    detalle: "Lunes a domingo · 12:00 a 17:00",
  },
];

export const TURNOS = [
  {
    id: "desayuno",
    nombre: "Desayuno",
    horario: "desayunos",
    rango: "8:00 a 12:00",
  },
  {
    id: "almuerzo",
    nombre: "Almuerzo",
    horario: "almuerzos",
    rango: "12:00 a 17:00",
  },
];

const aMinutos = (hhmm) => {
  const [horas, minutos] = hhmm.split(":").map(Number);
  return horas * 60 + minutos;
};

const sinCeroInicial = (hhmm) => hhmm.replace(/^0/, "");

/** Convierte "2024-10-24" en una fecha local, sin pasar por UTC. */
export const parsearFechaISO = (iso) => {
  if (typeof iso !== "string") return null;
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!partes) return null;

  const [, anio, mes, dia] = partes;
  const fecha = new Date(Number(anio), Number(mes) - 1, Number(dia));

  // descarta fechas imposibles como 2024-02-31
  if (
    fecha.getFullYear() !== Number(anio) ||
    fecha.getMonth() !== Number(mes) - 1 ||
    fecha.getDate() !== Number(dia)
  ) {
    return null;
  }

  return fecha;
};

/** Fecha de hoy en formato ISO corto, en hora local. */
export const hoyISO = (ahora = new Date()) => {
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

/**
 * Estado del local en un momento dado: si esta abierto, en que franja, a que
 * hora cierra y cuando vuelve a abrir.
 */
export const estadoLocal = (ahora = new Date()) => {
  const dia = ahora.getDay();
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();

  const enCurso = HORARIOS.find(
    (horario) =>
      horario.dias.includes(dia) &&
      minutos >= aMinutos(horario.abre) &&
      minutos < aMinutos(horario.cierra),
  );

  if (enCurso) {
    return {
      abierto: true,
      franja: enCurso.id,
      franjaNombre: enCurso.nombre,
      cierraA: enCurso.cierra,
      mensaje: `Abierto ahora · cierra a las ${sinCeroInicial(enCurso.cierra)}`,
      proximaApertura: null,
    };
  }

  let proximaApertura = null;

  for (let desplazamiento = 0; desplazamiento <= 7 && !proximaApertura; desplazamiento += 1) {
    const fecha = new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate() + desplazamiento,
    );
    const diaBuscado = fecha.getDay();

    for (const horario of HORARIOS) {
      if (!horario.dias.includes(diaBuscado)) continue;
      const apertura = aMinutos(horario.abre);
      if (desplazamiento === 0 && apertura <= minutos) continue;

      proximaApertura = {
        dia: DIAS_SEMANA[diaBuscado],
        hora: horario.abre,
        franja: horario.id,
      };
      break;
    }
  }

  return {
    abierto: false,
    franja: null,
    franjaNombre: null,
    cierraA: null,
    mensaje: proximaApertura
      ? `Cerrado · abre el ${proximaApertura.dia} a las ${sinCeroInicial(proximaApertura.hora)}`
      : "Cerrado",
    proximaApertura,
  };
};

/** Indica si un turno se sirve en la fecha indicada. */
export const turnoDisponible = (turnoId, fechaISO) => {
  const turno = TURNOS.find((candidato) => candidato.id === turnoId);
  if (!turno) return false;

  const fecha = parsearFechaISO(fechaISO);
  if (!fecha) return false;

  const horario = HORARIOS.find((candidato) => candidato.id === turno.horario);
  return Boolean(horario) && horario.dias.includes(fecha.getDay());
};

/** Turnos que se sirven en la fecha indicada. */
export const turnosDeLaFecha = (fechaISO) =>
  TURNOS.filter((turno) => turnoDisponible(turno.id, fechaISO));

/** Una fecha de reserva solo es válida si es hoy o posterior. */
export const esFechaValida = (fechaISO, ahora = new Date()) => {
  const fecha = parsearFechaISO(fechaISO);
  if (!fecha) return false;
  return fechaISO >= hoyISO(ahora);
};

/**
 * Una hora de reserva ya pasó: solo cuando la fecha es hoy y la hora es
 * estrictamente anterior a la hora actual. Los días siguientes nunca la
 * tienen pasada, porque todavía no ocurrieron.
 */
export const esHoraPasada = (hora, fechaISO, ahora = new Date()) => {
  if (typeof hora !== "string" || typeof fechaISO !== "string") return false;
  if (fechaISO !== hoyISO(ahora)) return false;

  const partes = /^(\d{1,2}):(\d{2})$/.exec(hora);
  if (!partes) return false;

  const minutosHora = Number(partes[1]) * 60 + Number(partes[2]);
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  return minutosHora < minutosAhora;
};

/** Textos legibles de una fecha ISO corta. */
export const formatearFecha = (fechaISO, opciones) => {
  const fecha = parsearFechaISO(fechaISO);
  if (!fecha) return "";

  return new Intl.DateTimeFormat("es-PE", {
    timeZone: undefined,
    ...opciones,
  }).format(fecha);
};

export const fechaCorta = (fechaISO) =>
  formatearFecha(fechaISO, { day: "2-digit", month: "short" });

export const fechaLarga = (fechaISO) =>
  formatearFecha(fechaISO, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

/** Suma dias a una fecha local y devuelve ISO corto. */
export const sumarDias = (fecha, dias) => {
  const resultado = new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate() + dias,
  );
  return hoyISO(resultado);
};

/**
 * Días completos entre dos fechas ISO cortas, en hora local: 0 el mismo
 * día, negativo si `hastaISO` es anterior. `null` si alguna no es válida.
 */
export const diasEntre = (desdeISO, hastaISO) => {
  const desde = parsearFechaISO(desdeISO);
  const hasta = parsearFechaISO(hastaISO);
  if (!desde || !hasta) return null;

  return Math.round((hasta.getTime() - desde.getTime()) / 86400000);
};
