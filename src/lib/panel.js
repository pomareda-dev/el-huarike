/**
 * Reglas del panel administrativo.
 *
 * Todo lo que el panel calcula —filtros, paginacion, ocupacion por turno,
 * calendario, metricas del dia, resumen de usuarios— vive aca como funciones
 * puras con tests. Las vistas solo pintan y mueven el foco.
 */

import {
  ESTADOS_RESERVA,
  MESAS,
  TURNOS_RESERVA,
  hayConflicto,
  mesasLibres,
  mesaSimuladaOcupada,
  turnoDeHora,
} from "./reservas";
import { esFechaValida, hoyISO, parsearFechaISO, sumarDias } from "./horario";
import { validarNombre, validarTelefono } from "./cuenta";

export const POR_PAGINA_RESERVAS = 6;

/** Turno vigente del local: almuerzo 12–16, cena 19–23. */
export const turnoDelDia = (ahora = new Date()) => {
  const hora = ahora.getHours();
  if (hora >= 12 && hora < 16) return "almuerzo";
  if (hora >= 19 && hora < 23) return "cena";
  return "cerrado";
};
export const POR_PAGINA_USUARIOS = 6;

/** minusculas y sin tildes, para que "lucia" encuentre "Lucía". */
export const normalizarTexto = (texto) =>
  String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Estados que el filtro «Pendiente» agrupa. */
export const ESTADOS_PENDIENTES = ["por-confirmar", "lista-espera"];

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

/** Codigo de estado que aplica un filtro ("pendiente" agrupa dos estados). */
export const coincideEstado = (reserva, estado) => {
  if (!estado || estado === "todas") return true;
  if (estado === "pendiente") return ESTADOS_PENDIENTES.includes(reserva.estado);
  return reserva.estado === estado;
};

/**
 * Busca en nombre, correo, telefono, folio, mesa y zona. El termino vacio no
 * filtra. Acepta "mesa 4" o "4" para la mesa.
 */
export const coincideTexto = (reserva, termino) => {
  const buscado = normalizarTexto(termino).trim();
  if (buscado === "") return true;
  const contenido = normalizarTexto(
    [
      reserva.nombre,
      reserva.correo,
      reserva.telefono,
      reserva.folio,
      reserva.mesaNumero ? `mesa ${reserva.mesaNumero}` : "sin mesa",
      reserva.zona,
    ].join(" "),
  );
  return contenido.includes(buscado);
};

/** Reservas de una fecha, ordenadas por hora y nombre. */
export const reservasDelDia = (reservas = [], fechaISO) =>
  (reservas ?? [])
    .filter((reserva) => reserva.fecha === fechaISO)
    .sort(
      (uno, otro) =>
        String(uno.hora).localeCompare(String(otro.hora)) ||
        String(uno.nombre).localeCompare(String(otro.nombre)),
    );

/** Filtros de la lista de reservas: fecha, turno, estado y texto. */
export const filtrarReservas = (
  reservas = [],
  { fecha = null, turno = "todos", estado = "todas", texto = "" } = {},
) =>
  (reservas ?? [])
    .filter((reserva) => (fecha ? reserva.fecha === fecha : true))
    .filter((reserva) => {
      if (turno === "todos") return true;
      return turnoDeHora(reserva.hora)?.id === turno;
    })
    .filter((reserva) => coincideEstado(reserva, estado))
    .filter((reserva) => coincideTexto(reserva, texto))
    .sort(
      (uno, otro) =>
        String(uno.fecha).localeCompare(String(otro.fecha)) ||
        String(uno.hora).localeCompare(String(otro.hora)) ||
        String(uno.nombre).localeCompare(String(otro.nombre)),
    );

/** Totales del pie de la tabla: reservas y personas. */
export const resumenReservas = (reservas = []) => ({
  reservas: (reservas ?? []).length,
  personas: (reservas ?? []).reduce(
    (suma, reserva) => suma + (Number(reserva.personas) || 0),
    0,
  ),
});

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

/* ---------------------------------------------------------------------------
   Ocupacion
   ------------------------------------------------------------------------- */

const mesasDelDia = (mesas) => (mesas?.length ? mesas : MESAS);
const activas = (mesas) => mesasDelDia(mesas).filter((mesa) => mesa.activa !== false);

const reservaOcupa = (reserva) =>
  reserva.estado !== "cancelada" &&
  reserva.estado !== "no-show" &&
  reserva.estado !== "lista-espera" &&
  Boolean(reserva.mesaId);

/**
 * Mesas ocupadas en una franja. Las reservas reales mandan: una mesa con
 * reserva no se vuelve a contar por la simulacion determinista del cliente.
 */
export const ocupacionFranja = ({ fechaISO, hora, reservas = [], mesas = [] }) => {
  const activasDelDia = activas(mesas);
  const total = activasDelDia.length;
  const conReserva = new Set(
    (reservas ?? [])
      .filter(
        (reserva) =>
          reserva.fecha === fechaISO &&
          reserva.hora === hora &&
          reservaOcupa(reserva),
      )
      .map((reserva) => reserva.mesaId),
  );

  const ocupadas = activasDelDia.filter(
    (mesa) =>
      conReserva.has(mesa.id) ||
      (!conReserva.has(mesa.id) && mesaSimuladaOcupada(fechaISO, hora, mesa.id)),
  ).length;

  return {
    ocupadas,
    total,
    libres: total - ocupadas,
    porcentaje: total === 0 ? 0 : Math.round((ocupadas / total) * 100),
  };
};

/** Ocupacion de un turno: mesas ocupadas sobre mesas activas por franja. */
export const ocupacionTurno = ({
  fechaISO,
  turnoId,
  reservas = [],
  mesas = [],
}) => {
  const turno = TURNOS_RESERVA.find((candidato) => candidato.id === turnoId);
  const totalMesas = activas(mesas).length;
  if (!turno || totalMesas === 0) {
    return { porcentaje: 0, ocupadas: 0, capacidad: 0 };
  }

  const franjas = turno.slots.map((hora) =>
    ocupacionFranja({ fechaISO, hora, reservas, mesas }),
  );
  const ocupadas = franjas.reduce((suma, franja) => suma + franja.ocupadas, 0);
  const capacidad = totalMesas * turno.slots.length;
  return {
    porcentaje: Math.round((ocupadas / capacidad) * 100),
    ocupadas,
    capacidad,
  };
};

/** Ocupacion del dia: los dos turnos y el promedio ponderado. */
export const ocupacionDia = ({ fechaISO, reservas = [], mesas = [] }) => {
  const almuerzo = ocupacionTurno({
    fechaISO,
    turnoId: "almuerzo",
    reservas,
    mesas,
  });
  const cena = ocupacionTurno({ fechaISO, turnoId: "cena", reservas, mesas });
  const capacidad = almuerzo.capacidad + cena.capacidad;
  const ocupadas = almuerzo.ocupadas + cena.ocupadas;
  return {
    almuerzo: almuerzo.porcentaje,
    cena: cena.porcentaje,
    promedio: capacidad === 0 ? 0 : Math.round((ocupadas / capacidad) * 100),
  };
};

/** Estado de una franja para la tarjeta del dia seleccionado. */
export const estadoFranjaPanel = ({
  fechaISO,
  hora,
  personas = 1,
  reservas = [],
  mesas = [],
}) => {
  const libres = mesasLibres({
    fechaISO,
    hora,
    personas,
    reservas,
    mesas,
  }).length;
  if (libres === 0) return { estado: "ocupado", libres };
  if (libres <= 2) return { estado: "alta-demanda", libres };
  return { estado: "libre", libres };
};

export const ETIQUETAS_FRANJA = {
  libre: { etiqueta: "Libre", tono: "success" },
  ocupado: { etiqueta: "Ocupado", tono: "neutral" },
  "alta-demanda": { etiqueta: "Alta demanda", tono: "accent" },
};

/* ---------------------------------------------------------------------------
   Calendario
   ------------------------------------------------------------------------- */

const inicioDeSemana = (fecha) => {
  const dia = (fecha.getDay() + 6) % 7; // lunes = 0
  const lunes = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - dia);
  return lunes;
};

/**
 * Celdas del calendario, de lunes a domingo. Siempre 42 celdas para que el mes
 * no salte de alto al cambiar de mes.
 */
export const calendarioDelMes = ({
  anio,
  mes,
  reservas = [],
  mesas = [],
  hoy = hoyISO(),
}) => {
  const primero = new Date(anio, mes, 1);
  const lunes = inicioDeSemana(primero);
  const celdas = [];

  for (let indice = 0; indice < 42; indice += 1) {
    const fecha = new Date(
      lunes.getFullYear(),
      lunes.getMonth(),
      lunes.getDate() + indice,
    );
    const fechaISO = hoyISO(fecha);
    const delDia = reservasDelDia(reservas, fechaISO);
    const ocupacion = ocupacionDia({ fechaISO, reservas, mesas });
    const ocupadasPico = Math.max(
      ...TURNOS_RESERVA.flatMap((turno) =>
        turno.slots.map(
          (hora) =>
            ocupacionFranja({ fechaISO, hora, reservas, mesas }).ocupadas,
        ),
      ),
      0,
    );

    celdas.push({
      fechaISO,
      dia: fecha.getDate(),
      delMes: fecha.getMonth() === mes,
      pasado: fechaISO < hoy,
      esHoy: fechaISO === hoy,
      reservas: delDia.length,
      personas: delDia.reduce(
        (suma, reserva) => suma + (Number(reserva.personas) || 0),
        0,
      ),
      ocupacion,
      ocupadasPico,
      mesasActivas: activas(mesas).length,
    });
  }

  return celdas;
};

/** Semana del calendario (7 celdas) para la vista semanal. */
export const calendarioSemana = ({
  fechaISO,
  reservas = [],
  mesas = [],
  hoy = hoyISO(),
}) => {
  const fecha = parsearFechaISO(fechaISO);
  if (!fecha) return [];
  const lunes = inicioDeSemana(fecha);
  return Array.from({ length: 7 }, (_, indice) => {
    const dia = new Date(
      lunes.getFullYear(),
      lunes.getMonth(),
      lunes.getDate() + indice,
    );
    const iso = hoyISO(dia);
    const delDia = reservasDelDia(reservas, iso);
    return {
      fechaISO: iso,
      dia: dia.getDate(),
      pasado: iso < hoy,
      esHoy: iso === hoy,
      reservas: delDia.length,
      ocupacion: ocupacionDia({ fechaISO: iso, reservas, mesas }),
    };
  });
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
   Metricas del dia
   ------------------------------------------------------------------------- */

/** KPIs de reportes para una fecha, con el delta contra el dia anterior. */
export const metricasDelDia = ({
  fechaISO,
  reservas = [],
  mesas = [],
  ahora = new Date(),
}) => {
  const contables = (reservas ?? []).filter(
    (reserva) => reserva.fecha === fechaISO && reserva.estado !== "lista-espera",
  );
  const noShow = contables.filter(
    (reserva) => reserva.estado === "cancelada" || reserva.estado === "no-show",
  );
  const comensales = contables
    .filter(
      (reserva) =>
        reserva.estado !== "cancelada" && reserva.estado !== "no-show",
    )
    .reduce((suma, reserva) => suma + (Number(reserva.personas) || 0), 0);
  const ayer = sumarDias(parsearFechaISO(fechaISO) ?? ahora, -1);
  const ayerTotal = (reservas ?? []).filter(
    (reserva) => reserva.fecha === ayer && reserva.estado !== "lista-espera",
  ).length;

  return {
    reservas: contables.length,
    comensales,
    noShow: noShow.length,
    porcentajeNoShow:
      contables.length === 0
        ? 0
        : Math.round((noShow.length / contables.length) * 100),
    ayer: ayerTotal,
    delta: contables.length - ayerTotal,
    ocupacion: ocupacionDia({ fechaISO, reservas, mesas }),
  };
};

/* ---------------------------------------------------------------------------
   Usuarios
   ------------------------------------------------------------------------- */

export const ROLES = { admin: "Admin", cliente: "Cliente" };

export const resumenUsuarios = (cuentas = []) => ({
  total: (cuentas ?? []).length,
  administradores: (cuentas ?? []).filter((cuenta) => cuenta.rol === "admin").length,
  inactivas: (cuentas ?? []).filter((cuenta) => cuenta.activa === false).length,
});

export const filtrarUsuarios = (
  cuentas = [],
  { texto = "", rol = "todos", estado = "todas" } = {},
) => {
  const buscado = normalizarTexto(texto).trim();
  return (cuentas ?? [])
    .filter((cuenta) => {
      if (buscado === "") return true;
      return normalizarTexto(`${cuenta.nombre} ${cuenta.correo}`).includes(buscado);
    })
    .filter((cuenta) => rol === "todos" || cuenta.rol === rol)
    .filter((cuenta) => {
      if (estado === "todas") return true;
      const activa = cuenta.activa !== false;
      return estado === "activas" ? activa : !activa;
    })
    .sort(
      (uno, otro) =>
        String(otro.creadoEn ?? "").localeCompare(String(uno.creadoEn ?? "")),
    );
};

/** Un administrador activo que no se puede perder. */
const administradoresActivos = (cuentas = []) =>
  (cuentas ?? []).filter(
    (cuenta) => cuenta.rol === "admin" && cuenta.activa !== false,
  );

/** Una cuenta no puede desactivarse a si misma ni dejar el panel sin admins. */
export const puedeDesactivar = (cuentas = [], correo, sesion = null) => {
  if (sesion && sesion.correo === correo) {
    return { permitido: false, motivo: "No puedes desactivar tu propia cuenta" };
  }
  const cuenta = (cuentas ?? []).find((candidata) => candidata.correo === correo);
  if (!cuenta) return { permitido: false, motivo: "La cuenta no existe" };
  if (
    cuenta.rol === "admin" &&
    administradoresActivos(cuentas).length <= 1
  ) {
    return {
      permitido: false,
      motivo: "Debe quedar al menos un administrador activo",
    };
  }
  return { permitido: true, motivo: null };
};

/** Quitar el rol admin no puede dejar el panel sin administradores. */
export const puedeQuitarAdmin = (cuentas = [], correo) => {
  const cuenta = (cuentas ?? []).find((candidata) => candidata.correo === correo);
  if (!cuenta) return { permitido: false, motivo: "La cuenta no existe" };
  if (cuenta.rol !== "admin") return { permitido: true, motivo: null };
  if (administradoresActivos(cuentas).length <= 1) {
    return {
      permitido: false,
      motivo: "Debe quedar al menos un administrador activo",
    };
  }
  return { permitido: true, motivo: null };
};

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

/** Valida el formulario de alta/edicion de reserva; primer error con foco. */
/** Mesas que el administrador puede asignar: capacidad y sin choque real. */
export const mesasParaReserva = ({
  fechaISO,
  hora,
  personas,
  reservas = [],
  mesas = [],
  folio = null,
}) => {
  const otras = (reservas ?? []).filter((reserva) => reserva.folio !== folio);
  return (mesas?.length ? mesas : MESAS)
    .filter((mesa) => mesa.activa !== false && mesa.capacidad >= personas)
    .filter(
      (mesa) =>
        !fechaISO ||
        !hora ||
        !hayConflicto({ fechaISO, hora, mesaId: mesa.id, reservas: otras }),
    );
};

export const validarReservaAdmin = (
  datos,
  { reservas = [], mesas = [], ahora = new Date(), folio = null } = {},
) => {
  const errores = {};
  const nombre = validarNombre(datos.nombre);
  if (nombre) errores.nombre = nombre;
  const telefono = validarTelefono(datos.telefono);
  if (telefono) errores.telefono = telefono;

  if (!datos.fecha) {
    errores.fecha = "Elige la fecha de la reserva";
  } else if (!esFechaValida(datos.fecha, ahora)) {
    errores.fecha = "La fecha no puede ser anterior a hoy";
  }

  if (!datos.hora) {
    errores.hora = "Elige una hora";
  } else if (!turnoDeHora(datos.hora)) {
    errores.hora = "Esa hora no pertenece a ningún turno";
  }

  if (datos.personas < 1 || datos.personas > 6) {
    errores.personas = "Las reservas son de 1 a 6 personas";
  }

  const mesa = (mesas?.length ? mesas : MESAS).find(
    (candidata) => candidata.id === datos.mesaId,
  );
  if (!mesa) {
    errores.mesaId = "Elige una mesa";
  } else if (mesa.capacidad < datos.personas) {
    errores.mesaId = "La mesa no tiene capacidad para ese grupo";
  }

  const otras = (reservas ?? []).filter((reserva) => reserva.folio !== folio);
  const choque = !errores.mesaId && !errores.fecha && !errores.hora
    ? hayConflicto({
        fechaISO: datos.fecha,
        hora: datos.hora,
        mesaId: datos.mesaId,
        reservas: otras,
      })
    : false;
  if (choque) {
    errores.mesaId = "Esa mesa ya está ocupada en esa franja";
  }

  return errores;
};

/* ---------------------------------------------------------------------------
   CSV
   ------------------------------------------------------------------------- */

const celda = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;
const fila = (valores) => valores.map(celda).join(",");

export const csvDeReservas = (reservas = []) =>
  [
    fila(["Folio", "Fecha", "Hora", "Cliente", "Telefono", "Correo", "Personas", "Mesa", "Zona", "Estado"]),
    ...(reservas ?? []).map((reserva) =>
      fila([
        reserva.folio,
        reserva.fecha,
        reserva.hora,
        reserva.nombre,
        reserva.telefono,
        reserva.correo,
        reserva.personas,
        reserva.mesaNumero ? `Mesa ${reserva.mesaNumero}` : "Sin mesa",
        reserva.zona ?? "",
        estadoDeReserva(reserva).etiqueta,
      ]),
    ),
  ].join("\n");

export const csvDeUsuarios = (cuentas = []) =>
  [
    fila(["Alta", "Usuario", "Correo", "Rol", "Estado"]),
    ...(cuentas ?? []).map((cuenta) =>
      fila([
        fechaAlta(cuenta.creadoEn),
        cuenta.nombre,
        cuenta.correo,
        ROLES[cuenta.rol] ?? ROLES.cliente,
        cuenta.activa === false ? "Inactiva" : "Activa",
      ]),
    ),
  ].join("\n");

/** Descarga un CSV sin salir del navegador. */
export const descargarCsv = (nombre, contenido) => {
  if (typeof document === "undefined") return false;
  const blob = new Blob(["\uFEFF" + contenido], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
  return true;
};
