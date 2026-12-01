// Handlers de MSW del panel administrativo (grupo /panel/**).
//
// Las formas replican el OpenAPI (~/idat/huarike-api/docs/openapi.yaml) y el
// smoke test en vivo (scripts/panel-smoke.sh): recursos snake_case, mesas
// anidadas en la reserva, paginación `{ data, meta }` con `meta.resumen` y
// 404 con el cuerpo real del deploy (`{"message":"api.not_found"}`).
//
// Uso en tests (opt-in como los handlers públicos):
//   beforeEach(() => {
//     reiniciarFixturasPanel();
//     server.use(...handlersPanel);
//   });

import { http, HttpResponse } from "msw";

import { hoyISO } from "../lib/horario.js";
import { urlApi } from "../services/api.js";

const base = urlApi();

/** Etiquetas de estado tal como las devuelve el servidor. */
export const ETIQUETAS_ESTADO = {
  confirmada: "Confirmada",
  "por-confirmar": "Por confirmar",
  "lista-espera": "Lista de espera",
  "no-show": "No asistió",
  finalizada: "Finalizada",
  cancelada: "Cancelada",
};

/** Las 12 mesas del seeder, con ids numéricos (forma vista en el deploy). */
export const MESAS_PANEL = [
  { id: 1, numero: 1, zona: "Salón", capacidad: 2, activa: true },
  { id: 2, numero: 2, zona: "Terraza", capacidad: 4, activa: true },
  { id: 3, numero: 3, zona: "Salón", capacidad: 6, activa: true },
  { id: 4, numero: 4, zona: "Salón", capacidad: 4, activa: true },
  { id: 5, numero: 5, zona: "Terraza", capacidad: 4, activa: true },
  { id: 6, numero: 6, zona: "Salón", capacidad: 6, activa: true },
  { id: 7, numero: 7, zona: "Terraza", capacidad: 2, activa: true },
  { id: 8, numero: 8, zona: "Salón", capacidad: 2, activa: true },
  { id: 9, numero: 9, zona: "Salón", capacidad: 2, activa: true },
  { id: 10, numero: 10, zona: "Terraza", capacidad: 2, activa: true },
  { id: 11, numero: 11, zona: "Salón", capacidad: 2, activa: true },
  { id: 12, numero: 12, zona: "Terraza", capacidad: 2, activa: true },
];

const cuando = (hora) => `${hoyISO()}T${hora}:00.000-05:00`;

/** Reserva con la forma exacta del recurso del API (snake_case). */
export const reservaApi = (folio, cambios = {}) => {
  const fecha = cambios.fecha ?? hoyISO();
  const estado = cambios.estado ?? "confirmada";
  const mesa = cambios.mesa === null ? null : (cambios.mesa ?? MESAS_PANEL[3]);
  return {
    folio,
    fecha,
    fecha_larga: "jueves, 26 de noviembre",
    hora: "20:00",
    turno: "cena",
    personas: 2,
    estado,
    estado_etiqueta: ETIQUETAS_ESTADO[estado],
    nombre: "Persona",
    correo: "persona@correo.pe",
    telefono: "+51 987 654 321",
    notas: null,
    subtotal: 0,
    creada_por: "Ana Quispe",
    tolerancia_minutos: 15,
    mesa: mesa
      ? { id: mesa.id, numero: mesa.numero, zona: mesa.zona, capacidad: mesa.capacidad }
      : null,
    platos: [],
    historial: [
      {
        tipo: "creacion",
        texto: "Reserva creada por teléfono",
        autor: "Ana Quispe",
        cuando: cuando("10:14"),
      },
    ],
    actualizado_en: cuando("10:14"),
    ...cambios,
  };
};

/** Ocho reservas para hoy, con estados y turnos variados (2 páginas). */
const reservasBase = () => [
  reservaApi("HRK-2481", {
    nombre: "Lucía Ramírez",
    correo: "lucia.ramirez@correo.pe",
    hora: "12:30",
    turno: "almuerzo",
    mesa: MESAS_PANEL[3],
  }),
  reservaApi("HRK-2482", {
    nombre: "Jorge Mendoza",
    estado: "por-confirmar",
    hora: "13:00",
    turno: "almuerzo",
    mesa: MESAS_PANEL[1],
  }),
  reservaApi("HRK-2483", {
    nombre: "Rosa Ttito",
    personas: 6,
    hora: "19:00",
    mesa: MESAS_PANEL[2],
  }),
  reservaApi("HRK-2484", {
    nombre: "Carlos Ayala",
    estado: "cancelada",
    hora: "19:30",
    mesa: MESAS_PANEL[4],
  }),
  reservaApi("HRK-2485", {
    nombre: "Milagros Sosa",
    personas: 4,
    hora: "20:00",
    mesa: MESAS_PANEL[5],
  }),
  reservaApi("HRK-2486", {
    nombre: "Diego Huamán",
    hora: "20:30",
    mesa: MESAS_PANEL[6],
  }),
  reservaApi("HRK-2487", {
    nombre: "Ana Torres",
    hora: "21:00",
    mesa: MESAS_PANEL[7],
  }),
  reservaApi("HRK-2488", {
    nombre: "Rocío Vega",
    hora: "21:30",
    mesa: MESAS_PANEL[8],
  }),
];

let reservasFixturas = reservasBase();

/** Copia mutable de las mesas del seeder para los handlers de mutación. */
let mesasFixturas = MESAS_PANEL.map((mesa) => ({ ...mesa, actualizado_en: cuando("02:04") }));

/** Siembra un conjunto propio de reservas (forma del API) para un test. */
export const sembrarReservasPanel = (reservas) => {
  reservasFixturas = [...reservas];
};

/** Siembra un conjunto propio de mesas (forma del API) para un test. */
export const sembrarMesasPanel = (mesas) => {
  mesasFixturas = mesas.map((mesa) => ({
    ...mesa,
    actualizado_en: mesa.actualizado_en ?? cuando("02:04"),
  }));
};

/** Asientos de las mesas activas, como los calcula el servidor. */
const asientosActivosFixtura = () =>
  mesasFixturas
    .filter((mesa) => mesa.activa)
    .reduce((suma, mesa) => suma + (Number(mesa.capacidad) || 0), 0);

/** «Ahora» fijo del mock (HH:MM): hace deterministas los indicadores. */
export const AHORA_FIXTURA = "13:15";

const minutosDe = (hora) => {
  const [horas, minutos] = String(hora).split(":").map(Number);
  return horas * 60 + minutos;
};

const horaDe = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(
    minutos % 60,
  ).padStart(2, "0")}`;

/**
 * Ocupación de una mesa para hoy, con las reglas del servidor (`MesaPanel`):
 * ventana de 90 min desde el inicio, solo reservas de hoy con mesa asignada,
 * y `cancelada` / `lista-espera` no cuentan. El cliente solo la muestra.
 */
const ocupacionDeMesa = (mesaId) => {
  const ahora = minutosDe(AHORA_FIXTURA);
  const delDia = reservasFixturas.filter(
    (reserva) =>
      reserva.fecha === hoyISO() &&
      reserva.mesa?.id === Number(mesaId) &&
      !["cancelada", "lista-espera"].includes(reserva.estado),
  );

  const enCurso = delDia.find(
    (reserva) => minutosDe(reserva.hora) <= ahora && ahora < minutosDe(reserva.hora) + 90,
  );
  if (enCurso) {
    return {
      ocupada: true,
      libre_a: horaDe(minutosDe(enCurso.hora) + 90),
      proxima_reserva: null,
    };
  }

  const proxima = delDia
    .filter((reserva) => minutosDe(reserva.hora) > ahora)
    .sort((uno, otro) => minutosDe(uno.hora) - minutosDe(otro.hora))[0];
  return {
    ocupada: false,
    libre_a: null,
    proxima_reserva: proxima ? proxima.hora : null,
  };
};

const porIdMesa = (id) =>
  mesasFixturas.find((mesa) => mesa.id === Number(id)) ?? null;

/** Validación de zona/capacidad igual que el servidor (422 por campo). */
const validarCuerpoMesa = (cuerpo) => {
  const errores = {};
  if (!["Salón", "Terraza"].includes(cuerpo.zona)) {
    errores.zona = ["La zona debe ser Salón o Terraza."];
  }
  const capacidad = Number(cuerpo.capacidad);
  if (!capacidad || capacidad < 1 || capacidad > 8) {
    errores.capacidad = ["La capacidad debe ser un número entre 1 y 8."];
  }
  return errores;
};

const platoApi = (id, categoriaId, nombre, precio, cambios = {}) => ({
  id,
  categoria_id: categoriaId,
  nombre,
  descripcion: `${nombre} preparado al estilo de El Huarike.`,
  precio,
  etiquetas: [],
  foto: null,
  disponible: true,
  destacado: false,
  destacado_posicion: null,
  ...cambios,
});

/** Carta del seeder con la forma exacta vista en el deploy (GET /panel/carta). */
export const CARTA_PANEL_BASE = () => [
  {
    id: 1,
    nombre: "Cebiches y tiraditos",
    posicion: 1,
    activa: true,
    platos: [
      platoApi(1, 1, "Cebiche clásico", 45, {
        etiquetas: ["Más pedido"],
        destacado: true,
        destacado_posicion: 1,
      }),
      platoApi(2, 1, "Cebiche mixto", 52, { etiquetas: ["Más pedido"] }),
      platoApi(4, 1, "Leche de tigre", 22, { etiquetas: ["Para compartir"] }),
      platoApi(3, 1, "Tiradito en ají amarillo", 46, {
        etiquetas: ["Sin gluten", "Picante suave"],
      }),
    ],
  },
  {
    id: 2,
    nombre: "Piqueos",
    posicion: 2,
    activa: true,
    platos: [
      platoApi(6, 2, "Causa crocante", 32, {
        foto: "storage/platos/causa.jpg",
        destacado: true,
        destacado_posicion: 2,
      }),
      platoApi(5, 2, "El marinero", 68, { etiquetas: ["Para compartir"] }),
      platoApi(7, 2, "Piqueo Huarike", 54, { etiquetas: ["Para compartir"] }),
    ],
  },
  {
    id: 3,
    nombre: "Arroces",
    posicion: 3,
    activa: true,
    platos: [
      platoApi(8, 3, "Arroz con mariscos", 48, { etiquetas: ["Sin gluten"] }),
      platoApi(9, 3, "Arroz con pato", 46),
      platoApi(10, 3, "Chaufa de mariscos", 42, { disponible: false }),
    ],
  },
  {
    id: 4,
    nombre: "Postres",
    posicion: 4,
    activa: true,
    platos: [platoApi(11, 4, "Suspiro limeño", 18), platoApi(12, 4, "Picarones", 16)],
  },
];

let cartaFixturas = CARTA_PANEL_BASE();

/** Devuelve las fixturas a las ocho reservas de hoy y las 12 mesas. */
export const reiniciarFixturasPanel = () => {
  reservasFixturas = reservasBase();
  mesasFixturas = MESAS_PANEL.map((mesa) => ({
    ...mesa,
    actualizado_en: cuando("02:04"),
  }));
  cartaFixturas = CARTA_PANEL_BASE();
  usuariosFixturas = usuariosBase();
  promocionesFixturas = promocionesBase();
  horariosFixturas = horariosBase();
  turnosFixturas = turnosBase();
};

/** Siembra un conjunto propio de categorías (forma del API) para un test. */
export const sembrarCartaPanel = (categorias) => {
  cartaFixturas = categorias.map((categoria) => ({
    ...categoria,
    platos: categoria.platos.map((plato) => ({ ...plato })),
  }));
};

// ── Fase 3: usuarios, promociones, horarios y turnos (smoke del deploy) ──

/** Id del admin con el que inicia sesión el panel en los tests (seeder). */
export const ADMIN_PROPIO_ID = 1;

/** Usuarios del seeder, forma del deploy (`GET /panel/usuarios`). */
const usuariosBase = () => [
  {
    id: 2,
    nombre: "Lucía Ramírez",
    correo: "demo@elhuarike.com",
    telefono: "+51 987 654 321",
    rol: "cliente",
    activa: true,
    creado_en: cuando("02:04"),
    actualizado_en: cuando("02:04"),
  },
  {
    id: 1,
    nombre: "Ana Quispe",
    correo: "ana.quispe@elhuarike.pe",
    telefono: "+51 999 888 777",
    rol: "admin",
    activa: true,
    creado_en: cuando("01:04"),
    actualizado_en: cuando("02:04"),
  },
];

/** Promociones del seeder, forma del deploy (`GET /panel/promociones`). */
const promocionesBase = () => [
  {
    id: 1,
    nombre: "Martes de cebiche 2×1",
    slug: "martes-de-cebiche-2x1",
    destacada: true,
    vigencia: "Vigente hasta el 31 de diciembre",
    categoria: "almuerzos",
    condiciones: [
      "2 cebiches clásicos por persona",
      "No acumulable con otras promociones",
      "Válido con reserva previa",
    ],
    codigo: "CEBICHE2X1",
    precio_texto: "2×1",
    foto: null,
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: 2,
    nombre: "Almuerzo ejecutivo S/ 29",
    slug: "almuerzo-ejecutivo-s-29",
    destacada: false,
    vigencia: "Lunes a viernes",
    categoria: "almuerzos",
    condiciones: ["No acumulable", "No incluye postre"],
    codigo: "EJECUTIVO29",
    precio_texto: "S/ 29",
    foto: null,
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: 5,
    nombre: "Cumpleaños en El Huarike",
    slug: "cumpleanos-en-el-huarike",
    destacada: false,
    vigencia: "Todo el año",
    categoria: "familia",
    condiciones: [
      "Desde 6 personas",
      "Avisar 24 horas antes",
      "Sujeto a disponibilidad",
    ],
    codigo: "CUMPLE",
    precio_texto: "Cortesía",
    foto: null,
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: 4,
    nombre: "Desayuno criollo S/ 19",
    slug: "desayuno-criollo-s-19",
    destacada: false,
    vigencia: "Martes a domingo",
    categoria: "desayunos",
    condiciones: ["Hasta las 12:00", "No acumulable"],
    codigo: "DESAYUNO19",
    precio_texto: "S/ 19",
    foto: null,
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: 3,
    nombre: "Domingo familiar S/ 149",
    slug: "domingo-familiar-s-149",
    destacada: false,
    vigencia: "Todos los domingos",
    categoria: "familia",
    condiciones: [
      "Grupos de 4 personas",
      "Menores de 8 años sin costo",
      "Reserva previa obligatoria",
    ],
    codigo: "FAMILIA149",
    precio_texto: "S/ 149",
    foto: null,
    activa: true,
    actualizado_en: cuando("02:04"),
  },
];

/** Horarios del seeder: `dias` usa 0=domingo … 6=sábado, como el server. */
const horariosBase = () => [
  {
    id: 1,
    nombre: "Desayunos",
    dias: [2, 3, 4, 5, 6, 0],
    abre: "08:00",
    cierra: "12:00",
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: 2,
    nombre: "Almuerzos",
    dias: [1, 2, 3, 4, 5, 6, 0],
    abre: "12:00",
    cierra: "17:00",
    activa: true,
    actualizado_en: cuando("02:04"),
  },
];

/** Turnos del seeder con sus slots (id string, como el server). */
const turnosBase = () => [
  {
    id: "almuerzo",
    nombre: "Almuerzo",
    slots: ["12:00", "12:30", "13:00", "13:30"],
    activa: true,
    actualizado_en: cuando("02:04"),
  },
  {
    id: "cena",
    nombre: "Cena",
    slots: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"],
    activa: true,
    actualizado_en: cuando("02:04"),
  },
];

let usuariosFixturas = usuariosBase();
let promocionesFixturas = promocionesBase();
let horariosFixturas = horariosBase();
let turnosFixturas = turnosBase();

/** Siembra un conjunto propio de usuarios (forma del API) para un test. */
export const sembrarUsuariosPanel = (usuarios) => {
  usuariosFixturas = usuarios.map((usuario) => ({ ...usuario }));
};

/** Siembra un conjunto propio de promociones (forma del API). */
export const sembrarPromocionesPanel = (promociones) => {
  promocionesFixturas = promociones.map((promocion) => ({
    ...promocion,
    condiciones: [...(promocion.condiciones ?? [])],
  }));
};

/** Siembra un conjunto propio de horarios (forma del API). */
export const sembrarHorariosPanel = (horarios) => {
  horariosFixturas = horarios.map((horario) => ({
    ...horario,
    dias: [...(horario.dias ?? [])],
  }));
};

/** Siembra un conjunto propio de turnos (forma del API). */
export const sembrarTurnosPanel = (turnos) => {
  turnosFixturas = turnos.map((turno) => ({ ...turno, slots: [...(turno.slots ?? [])] }));
};

// ── Fase 3: calendario, reportes, cambios y disponibilidad ──

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;

const fechaSumada = (fecha, dias) => {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10);
};

/** 0 = domingo … 6 = sábado (como `dias` del horario). */
const diaDeSemana = (fecha) => new Date(`${fecha}T00:00:00Z`).getUTCDay();

const lunesDe = (fecha) => {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const base = new Date(Date.UTC(anio, mes - 1, dia));
  return fechaSumada(fecha, -((base.getUTCDay() + 6) % 7));
};

/** Reservas vigentes del día: `cancelada` no cuenta, como el servidor. */
const vigentesDelDia = (fecha) =>
  reservasFixturas.filter(
    (reserva) => reserva.fecha === fecha && reserva.estado !== "cancelada",
  );

/** Slots activos de un turno según las fixturas de turnos. */
const slotsDeTurno = (turnoId) =>
  turnosFixturas.find((turno) => turno.id === turnoId && turno.activa)?.slots ?? [];

/** Ocupación del día en porcentajes truncados, como la calcula el servidor. */
const ocupacionDeDia = (fecha) => {
  const activas = mesasFixturas.filter((mesa) => mesa.activa).length;
  const vigentes = vigentesDelDia(fecha);
  const ocupacion = {};
  for (const turno of ["almuerzo", "cena"]) {
    const slots = Math.max(1, slotsDeTurno(turno).length);
    const delTurno = vigentes.filter((reserva) => reserva.turno === turno).length;
    ocupacion[turno] =
      activas === 0 ? 0 : Math.trunc((delTurno / (activas * slots)) * 100);
  }
  ocupacion.promedio = Math.round((ocupacion.almuerzo + ocupacion.cena) / 2);
  return { ...ocupacion, por_turno: { almuerzo: ocupacion.almuerzo, cena: ocupacion.cena } };
};

/** Máximo de mesas ocupadas a la misma hora (el pico del día). */
const picoDelDia = (fecha) => {
  const porHora = {};
  for (const reserva of vigentesDelDia(fecha)) {
    if (!reserva.mesa) continue;
    porHora[reserva.hora] = (porHora[reserva.hora] ?? 0) + 1;
  }
  return Math.max(0, ...Object.values(porHora));
};

/** Celda del calendario: solo agregados por día, sin estado por franja. */
const celdaDeFecha = (fecha, { anio = null, mes = null } = {}) => {
  const vigentes = vigentesDelDia(fecha);
  const [anioFecha, mesFecha] = fecha.split("-").map(Number);
  return {
    fecha,
    dia: Number(fecha.slice(8, 10)),
    del_mes: anio === null || (anioFecha === anio && mesFecha === mes),
    pasado: fecha < hoyISO(),
    es_hoy: fecha === hoyISO(),
    reservas: vigentes.length,
    personas: vigentes.reduce(
      (suma, reserva) => suma + (Number(reserva.personas) || 0),
      0,
    ),
    ocupacion: ocupacionDeDia(fecha),
    ocupadas_pico: picoDelDia(fecha),
    mesas_activas: mesasFixturas.filter((mesa) => mesa.activa).length,
  };
};

/** Métricas del día, forma del deploy (`GET /panel/reportes`). */
const metricasDeDia = (fecha) => {
  const vigentes = vigentesDelDia(fecha);
  const noShow = vigentes.filter((reserva) => reserva.estado === "no-show").length;
  const ayer = fechaSumada(fecha, -1);
  const reservasAyer = vigentesDelDia(ayer).length;
  return {
    fecha,
    reservas: vigentes.length,
    comensales: vigentes.reduce(
      (suma, reserva) => suma + (Number(reserva.personas) || 0),
      0,
    ),
    no_show: noShow,
    porcentaje_no_show:
      vigentes.length === 0 ? 0 : Math.trunc((noShow / vigentes.length) * 100),
    reservas_ayer: reservasAyer,
    delta: vigentes.length - reservasAyer,
    mesas_activas: mesasFixturas.filter((mesa) => mesa.activa).length,
    ocupacion: ocupacionDeDia(fecha),
  };
};

/** Validación de calendario igual que el servidor (422 por campo). */
const validarCalendario = (url) => {
  const anio = Number(url.searchParams.get("anio"));
  const mes = Number(url.searchParams.get("mes"));
  const errores = {};
  if (!Number.isInteger(anio) || anio < 2020 || anio > 2100) {
    errores.anio = ["El año es obligatorio."];
  }
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    errores.mes = ["El mes debe estar entre 1 y 12."];
  }
  return { anio, mes, errores };
};

/** Validación del rango: requerido, ordenado y de a lo sumo 366 días. */
const validarRango = (url) => {
  const desde = url.searchParams.get("desde");
  const hasta = url.searchParams.get("hasta");
  const errores = {};
  if (!FECHA_ISO.test(String(desde ?? ""))) errores.desde = ["Elige la fecha inicial."];
  if (!FECHA_ISO.test(String(hasta ?? ""))) errores.hasta = ["Elige la fecha final."];
  if (FECHA_ISO.test(String(desde ?? "")) && FECHA_ISO.test(String(hasta ?? ""))) {
    if (desde > hasta) errores.hasta = ["La fecha final debe ser posterior a la inicial."];
    const dias = (Date.parse(hasta) - Date.parse(desde)) / 86400000 + 1;
    if (dias > 366) errores.hasta = ["El rango no puede pasar de 366 días."];
  }
  return { desde, hasta, errores };
};

/** Id de una reserva a partir del folio (convención del seeder: HRK-2481 → 1). */
const idDeReserva = (folio) => {
  const numero = Number(String(folio).split("-").pop());
  return Number.isFinite(numero) ? numero - 2480 : null;
};

/** Usuarios filtrados y ordenados por `creado_en` desc, como el servidor. */
const usuariosFiltrados = (url) => {
  const texto = normalizar(url.searchParams.get("texto")).trim();
  const rol = url.searchParams.get("rol") ?? "todos";
  const estado = url.searchParams.get("estado") ?? "todas";
  return usuariosFixturas
    .filter((usuario) => {
      if (texto === "") return true;
      return normalizar(`${usuario.nombre} ${usuario.correo}`).includes(texto);
    })
    .filter((usuario) => rol === "todos" || usuario.rol === rol)
    .filter(
      (usuario) =>
        estado === "todas" || (estado === "activa" ? usuario.activa : !usuario.activa),
    )
    .sort((uno, otro) => String(otro.creado_en).localeCompare(String(uno.creado_en)));
};

/** Página de usuarios (6 por página), `meta` sin resumen como el deploy. */
const paginaUsuarios = (url) => {
  const filtradas = usuariosFiltrados(url);
  const porPagina = 6;
  const total = filtradas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const pagina = Math.min(
    Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1),
    totalPaginas,
  );
  const inicio = (pagina - 1) * porPagina;
  return {
    data: filtradas.slice(inicio, inicio + porPagina),
    meta: {
      pagina,
      por_pagina: porPagina,
      total,
      total_paginas: totalPaginas,
      desde: total === 0 ? 0 : inicio + 1,
      hasta: Math.min(inicio + porPagina, total),
    },
  };
};

/** Validación de usuario igual que el servidor (422 por campo). */
const validarCuerpoUsuario = (cuerpo, { creacion = false } = {}) => {
  const errores = {};
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 3) {
    errores.nombre = ["El nombre debe tener al menos 3 caracteres."];
  }
  if (!cuerpo.correo || !String(cuerpo.correo).includes("@")) {
    errores.correo = ["Escribe un correo válido."];
  }
  if (!cuerpo.telefono) {
    errores.telefono = ["Escribe un teléfono de contacto."];
  }
  if (!["admin", "cliente"].includes(cuerpo.rol)) {
    errores.rol = ["El rol debe ser admin o cliente."];
  }
  if (creacion) {
    if (!cuerpo.password || String(cuerpo.password).length < 8) {
      errores.password = ["La contraseña debe tener al menos 8 caracteres."];
    }
    if (cuerpo.password_confirmation !== cuerpo.password) {
      errores.password_confirmation = ["Las contraseñas no coinciden."];
    }
  }
  return errores;
};

/** Guarda R2 del servidor: es el único admin activo que queda. */
const esUltimoAdmin = (usuario) =>
  usuario.rol === "admin" &&
  usuario.activa &&
  usuariosFixturas.every(
    (otra) => otra.id === usuario.id || !(otra.rol === "admin" && otra.activa),
  );

/** Validación de promoción igual que el servidor (422 por campo). */
const CATEGORIAS_PROMOCION = ["desayunos", "almuerzos", "familia"];
const validarCuerpoPromocion = (cuerpo) => {
  const errores = {};
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 3) {
    errores.nombre = ["El nombre debe tener al menos 3 caracteres."];
  }
  if (!cuerpo.vigencia) {
    errores.vigencia = ["Describe la vigencia de la promoción."];
  }
  if (!CATEGORIAS_PROMOCION.includes(cuerpo.categoria)) {
    errores.categoria = ["Elige una categoría válida."];
  }
  if (!cuerpo.codigo) {
    errores.codigo = ["Escribe el código de la promoción."];
  }
  if (!cuerpo.precio_texto) {
    errores.precio_texto = ["Describe el precio o el beneficio."];
  }
  return errores;
};

const slugDe = (nombre) =>
  normalizar(nombre)
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Validación de horario igual que el servidor (422 por campo). */
const validarCuerpoHorario = (cuerpo) => {
  const errores = {};
  const nombre = String(cuerpo.nombre ?? "").trim();
  if (nombre.length === 0) {
    errores.nombre = ["Escribe el nombre de la franja."];
  } else if (nombre.length > 60) {
    errores.nombre = ["El nombre no puede pasar de 60 caracteres."];
  }
  if (!Array.isArray(cuerpo.dias) || cuerpo.dias.length === 0) {
    errores.dias = ["Elige al menos un día."];
  } else if (
    cuerpo.dias.some((dia) => !Number.isInteger(Number(dia)) || Number(dia) < 0 || Number(dia) > 6)
  ) {
    errores.dias = ["Los días deben estar entre 0 y 6."];
  }
  if (!HORA_VALIDA.test(String(cuerpo.abre ?? ""))) {
    errores.abre = ["Escribe la hora de apertura (HH:MM)."];
  }
  if (!HORA_VALIDA.test(String(cuerpo.cierra ?? ""))) {
    errores.cierra = ["Escribe la hora de cierre (HH:MM)."];
  } else if (
    HORA_VALIDA.test(String(cuerpo.abre ?? "")) &&
    String(cuerpo.cierra) <= String(cuerpo.abre)
  ) {
    errores.cierra = ["El cierre debe ser posterior a la apertura."];
  }
  return errores;
};

/** Regla del servidor: no se borra una franja con reservas futuras. */
const franjaConReservas = (horario) =>
  horario.activa &&
  reservasFixturas.some((reserva) => {
    if (reserva.fecha < hoyISO() || reserva.estado === "cancelada") return false;
    if (!horario.dias.includes(diaDeSemana(reserva.fecha))) return false;
    return horario.abre <= reserva.hora && reserva.hora < horario.cierra;
  });

/** Validación de turno igual que el servidor (slots únicos y ordenados). */
const validarCuerpoTurno = (cuerpo, { creacion = false } = {}) => {
  const errores = {};
  if (creacion) {
    const id = String(cuerpo.id ?? "").trim();
    if (!id || !/^[a-z0-9-]+$/.test(id)) {
      errores.id = ["El id es un slug (letras minúsculas, números y guiones)."];
    } else if (turnosFixturas.some((turno) => turno.id === id)) {
      errores.id = ["Ya existe un turno con ese id."];
    }
  }
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length === 0) {
    errores.nombre = ["Escribe el nombre del turno."];
  }
  if (!Array.isArray(cuerpo.slots) || cuerpo.slots.length === 0) {
    errores.slots = ["Agrega al menos un horario."];
  } else {
    const slots = cuerpo.slots.map(String);
    if (slots.some((slot) => !HORA_VALIDA.test(slot))) {
      errores.slots = ["Cada horario debe tener formato HH:MM."];
    } else if (new Set(slots).size !== slots.length) {
      errores.slots = ["Los horarios no pueden repetirse."];
    } else if (JSON.stringify([...slots].sort()) !== JSON.stringify(slots)) {
      errores.slots = ["Ordena los horarios de menor a mayor."];
    }
  }
  return errores;
};

/** Regla del servidor: no se borra un turno con reservas futuras. */
const turnoConReservas = (turnoId) =>
  reservasFixturas.some(
    (reserva) =>
      reserva.fecha >= hoyISO() &&
      reserva.estado !== "cancelada" &&
      reserva.turno === turnoId,
  );

/** Horas marcadas como pico por el seeder, como en el deploy. */
const HORAS_PICO = new Set(["13:00", "19:30", "20:00", "20:30"]);

const porIdPlato = (id) => {
  for (const categoria of cartaFixturas) {
    const plato = categoria.platos.find((candidato) => candidato.id === Number(id));
    if (plato) return { categoria, plato };
  }
  return {};
};

const porIdCategoria = (id) =>
  cartaFixturas.find((candidata) => candidata.id === Number(id)) ?? null;

/** Resumen de la carta, como lo calcula el servidor. */
const resumenCartaFixtura = () => {
  const platos = cartaFixturas.flatMap((categoria) => categoria.platos);
  return {
    categorias: cartaFixturas.length,
    platos: platos.length,
    disponibles: platos.filter((plato) => plato.disponible !== false).length,
    agotados: platos.filter((plato) => plato.disponible === false).length,
  };
};

/** Validación de categoría igual que el servidor (422 por campo). */
const validarCuerpoCategoria = (cuerpo) => {
  const errores = {};
  const nombre = String(cuerpo.nombre ?? "").trim();
  if (nombre.length < 3) {
    errores.nombre = ["El nombre debe tener al menos 3 letras."];
  } else if (nombre.length > 120) {
    errores.nombre = ["El nombre no puede pasar de 120 caracteres."];
  }
  return errores;
};

/** Tipos de imagen que acepta `POST panel/platos/{id}/foto`. */
const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

/** Validación de plato igual que el servidor (422 por campo). */
const validarCuerpoPlato = (cuerpo) => {
  const errores = {};
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 3) {
    errores.nombre = ["El nombre del plato debe tener al menos 3 caracteres."];
  }
  const precio = Number(cuerpo.precio);
  if (!precio || precio <= 0) {
    errores.precio = ["El precio debe ser mayor a 0."];
  }
  if (!porIdCategoria(cuerpo.categoria_id)) {
    errores.categoria_id = ["Elige una categoría válida."];
  }
  if (Array.isArray(cuerpo.etiquetas) && cuerpo.etiquetas.length > 10) {
    errores.etiquetas = ["Máximo 10 etiquetas."];
  }
  return errores;
};

/** Regla del servidor: no se borra una mesa con reservas activas. */
const mesaConReservas = (id) =>
  reservasFixturas.some(
    (reserva) =>
      reserva.mesa?.id === Number(id) &&
      !["cancelada", "no-show", "finalizada"].includes(reserva.estado),
  );

const normalizar = (texto) =>
  String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Estados que el filtro "pendiente" agrupa, igual que el servidor. */
const PENDIENTES = ["por-confirmar", "lista-espera"];

const reservasFiltradas = (url) => {
  const fecha = url.searchParams.get("fecha");
  const turno = url.searchParams.get("turno");
  const estado = url.searchParams.get("estado");
  const texto = url.searchParams.get("texto");

  return reservasFixturas
    .filter((reserva) => !fecha || reserva.fecha === fecha)
    .filter((reserva) => !turno || turno === "todos" || reserva.turno === turno)
    .filter((reserva) => {
      if (!estado || estado === "todos") return true;
      if (estado === "pendiente") return PENDIENTES.includes(reserva.estado);
      return reserva.estado === estado;
    })
    .filter((reserva) => {
      const buscado = normalizar(texto).trim();
      if (buscado === "") return true;
      const contenido = normalizar(
        [
          reserva.nombre,
          reserva.correo,
          reserva.telefono,
          reserva.folio,
          reserva.mesa ? `mesa ${reserva.mesa.numero}` : "sin mesa",
          reserva.mesa?.zona,
        ].join(" "),
      );
      return contenido.includes(buscado);
    })
    .sort(
      (uno, otro) =>
        String(uno.hora).localeCompare(String(otro.hora)) ||
        String(uno.nombre).localeCompare(String(otro.nombre)),
    );
};

const paginaReservas = (url) => {
  const filtradas = reservasFiltradas(url);
  const porPagina = 6;
  const total = filtradas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const pagina = Math.min(
    Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1),
    totalPaginas,
  );
  const inicio = (pagina - 1) * porPagina;
  return {
    data: filtradas.slice(inicio, inicio + porPagina),
    meta: {
      pagina,
      por_pagina: porPagina,
      total,
      total_paginas: totalPaginas,
      desde: total === 0 ? 0 : inicio + 1,
      hasta: Math.min(inicio + porPagina, total),
      resumen: {
        reservas: total,
        personas: filtradas.reduce(
          (suma, reserva) => suma + (Number(reserva.personas) || 0),
          0,
        ),
      },
    },
  };
};

const noEncontrado = () =>
  HttpResponse.json({ message: "api.not_found" }, { status: 404 });

const porFolio = (folio) =>
  reservasFixturas.find((reserva) => reserva.folio === folio) ?? null;

const validarCuerpoReserva = (cuerpo) => {
  const errores = {};
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 3) {
    errores.nombre = ["Escribe el nombre completo del cliente."];
  }
  if (!cuerpo.correo || !String(cuerpo.correo).includes("@")) {
    errores.correo = ["Escribe un correo válido."];
  }
  if (!cuerpo.telefono) {
    errores.telefono = ["Escribe un teléfono de contacto."];
  }
  if (!cuerpo.fecha) errores.fecha = ["Elige la fecha de la reserva."];
  if (!cuerpo.hora) errores.hora = ["Elige una hora."];
  if (!cuerpo.personas || cuerpo.personas < 1 || cuerpo.personas > 6) {
    errores.personas = ["Las reservas son de 1 a 6 personas."];
  }
  if (!cuerpo.mesa_id) errores.mesa_id = ["Elige una mesa."];
  return errores;
};

/** Reservas que ocupan una mesa en una franja (regla del servidor). */
const mesaOcupada = ({ fecha, hora, mesaId, exceptoFolio = null }) =>
  reservasFixturas.some(
    (reserva) =>
      reserva.folio !== exceptoFolio &&
      reserva.fecha === fecha &&
      reserva.hora === hora &&
      reserva.mesa?.id === Number(mesaId) &&
      !["cancelada", "no-show", "lista-espera"].includes(reserva.estado),
  );

/** Mesas alternativas que el servidor sugiere ante un 409 de conflicto. */
const mesasAlternativas = ({ fecha, hora, personas, exceptoFolio }) =>
  MESAS_PANEL.filter((mesa) => mesa.activa && mesa.capacidad >= personas).filter(
    (mesa) => !mesaOcupada({ fecha, hora, mesaId: mesa.id, exceptoFolio }),
  );

export const handlersPanel = [
  // GET panel/reservas/export.csv — antes que el patrón {folio}, igual que
  // en routes/api.php, para que la ruta estática gane al matching de MSW.
  http.get(`${base}/panel/reservas/export.csv`, ({ request }) => {
    const url = new URL(request.url);
    const filas = reservasFiltradas(url);
    const celda = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;
    const csv = [
      "Folio,Fecha,Hora,Cliente,Teléfono,Correo,Personas,Mesa,Zona,Estado",
      ...filas.map((reserva) =>
        [
          reserva.folio,
          reserva.fecha,
          reserva.hora,
          reserva.nombre,
          reserva.telefono,
          reserva.correo,
          reserva.personas,
          reserva.mesa ? `Mesa ${reserva.mesa.numero}` : "Sin mesa",
          reserva.mesa?.zona ?? "",
          reserva.estado_etiqueta,
        ]
          .map(celda)
          .join(","),
      ),
    ].join("\n");
    return new HttpResponse(`\uFEFF${csv}`, {
      headers: { "Content-Type": "text/csv; charset=UTF-8" },
    });
  }),

  // GET panel/reservas — listado filtrado y paginado con meta.resumen.
  http.get(`${base}/panel/reservas`, ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(paginaReservas(url));
  }),

  // GET panel/reservas/{folio} — detalle con historial.
  http.get(`${base}/panel/reservas/:folio`, ({ params }) => {
    const reserva = porFolio(params.folio);
    return reserva ? HttpResponse.json({ data: reserva }) : noEncontrado();
  }),

  // PATCH panel/reservas/{folio}/estado — cambia el estado y agrega historial.
  http.patch(`${base}/panel/reservas/:folio/estado`, async ({ params, request }) => {
    const reserva = porFolio(params.folio);
    if (!reserva) return noEncontrado();
    const { estado } = await request.json();

    if (!ETIQUETAS_ESTADO[estado]) {
      return HttpResponse.json(
        { message: "Ese estado no existe.", errors: { estado: ["Estado inválido."] } },
        { status: 422 },
      );
    }
    if (reserva.estado === "finalizada") {
      return HttpResponse.json(
        {
          message:
            "Una reserva finalizada solo puede marcarse como finalizada o no-show.",
        },
        { status: 409 },
      );
    }

    reserva.estado = estado;
    reserva.estado_etiqueta = ETIQUETAS_ESTADO[estado];
    reserva.historial.push({
      tipo: "estado",
      texto: `Estado cambiado a ${ETIQUETAS_ESTADO[estado]}`,
      autor: "Ana Quispe",
      cuando: cuando(new Date().toISOString().slice(11, 16)),
    });
    reserva.actualizado_en = cuando("10:16");
    return HttpResponse.json({ data: reserva });
  }),

  // POST panel/reservas — alta telefónica (mesa obligatoria, folio del server).
  http.post(`${base}/panel/reservas`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoReserva(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    if (mesaOcupada(cuerpo)) {
      return HttpResponse.json(
        {
          message: `La mesa ${cuerpo.mesa_id} ya tiene una reserva a esa hora.`,
          motivo: "conflicto",
          mesas: mesasAlternativas(cuerpo),
        },
        { status: 409 },
      );
    }

    const numero =
      Math.max(0, ...reservasFixturas.map((reserva) =>
        Number(String(reserva.folio).split("-").pop()),
      )) + 1;
    const mesa = MESAS_PANEL.find((candidata) => candidata.id === Number(cuerpo.mesa_id));
    const estado = cuerpo.estado ?? "confirmada";
    const nueva = reservaApi(`HRK-${numero}`, {
      fecha: cuerpo.fecha,
      hora: cuerpo.hora,
      turno: ["12:00", "12:30", "13:00", "13:30"].includes(cuerpo.hora)
        ? "almuerzo"
        : "cena",
      personas: cuerpo.personas,
      estado,
      nombre: cuerpo.nombre,
      correo: cuerpo.correo,
      telefono: cuerpo.telefono,
      notas: cuerpo.notas ?? null,
      creada_por: "Ana Quispe",
      mesa,
      historial: [
        {
          tipo: "creacion",
          texto: "Reserva creada por teléfono",
          autor: "Ana Quispe",
          cuando: cuando("10:14"),
        },
      ],
    });
    reservasFixturas.push(nueva);
    return HttpResponse.json({ data: nueva }, { status: 201 });
  }),

  // PUT|PATCH panel/reservas/{folio} — edición.
  http.patch(`${base}/panel/reservas/:folio`, async ({ params, request }) => {
    const reserva = porFolio(params.folio);
    if (!reserva) return noEncontrado();
    const cuerpo = await request.json();

    if (cuerpo.mesa_id && cuerpo.fecha && cuerpo.hora) {
      if (
        mesaOcupada({
          fecha: cuerpo.fecha,
          hora: cuerpo.hora,
          mesaId: cuerpo.mesa_id,
          exceptoFolio: reserva.folio,
        })
      ) {
        return HttpResponse.json(
          {
            message: `La mesa ${cuerpo.mesa_id} ya tiene una reserva a esa hora.`,
            motivo: "conflicto",
            mesas: mesasAlternativas({
              fecha: cuerpo.fecha,
              hora: cuerpo.hora,
              personas: cuerpo.personas ?? reserva.personas,
              exceptoFolio: reserva.folio,
            }),
          },
          { status: 409 },
        );
      }
    }

    const mesa =
      cuerpo.mesa_id !== undefined
        ? MESAS_PANEL.find((candidata) => candidata.id === Number(cuerpo.mesa_id)) ?? null
        : reserva.mesa;
    Object.assign(reserva, {
      ...(cuerpo.nombre !== undefined ? { nombre: cuerpo.nombre } : {}),
      ...(cuerpo.correo !== undefined ? { correo: cuerpo.correo } : {}),
      ...(cuerpo.telefono !== undefined ? { telefono: cuerpo.telefono } : {}),
      ...(cuerpo.fecha !== undefined ? { fecha: cuerpo.fecha } : {}),
      ...(cuerpo.hora !== undefined ? { hora: cuerpo.hora } : {}),
      ...(cuerpo.personas !== undefined ? { personas: cuerpo.personas } : {}),
      ...(cuerpo.notas !== undefined ? { notas: cuerpo.notas } : {}),
      ...(mesa ? { mesa: { id: mesa.id, numero: mesa.numero, zona: mesa.zona, capacidad: mesa.capacidad } } : {}),
    });
    reserva.historial.push({
      tipo: "edicion",
      texto: "Reserva editada",
      autor: "Ana Quispe",
      cuando: cuando("10:16"),
    });
    reserva.actualizado_en = cuando("10:16");
    return HttpResponse.json({ data: reserva });
  }),

  // GET panel/mesas — { mesas, asientos_activos }, forma vista en el deploy;
  // cada mesa llega con su `ocupacion` calculada por el servidor.
  http.get(`${base}/panel/mesas`, () =>
    HttpResponse.json({
      mesas: mesasFixturas.map((mesa) => ({
        ...mesa,
        actualizado_en: `${hoyISO()}T02:04:59-05:00`,
        ocupacion: ocupacionDeMesa(mesa.id),
      })),
      asientos_activos: asientosActivosFixtura(),
    }),
  ),

  // POST panel/mesas — crea con el número siguiente; el server valida.
  http.post(`${base}/panel/mesas`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoMesa(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const id = Math.max(0, ...mesasFixturas.map((mesa) => mesa.id)) + 1;
    const mesa = {
      id,
      numero: Math.max(0, ...mesasFixturas.map((candidata) => candidata.numero)) + 1,
      zona: cuerpo.zona,
      capacidad: Number(cuerpo.capacidad),
      activa: true,
    };
    mesasFixturas.push(mesa);
    return HttpResponse.json({ data: mesa }, { status: 201 });
  }),

  // PUT panel/mesas/{id} — edita zona o capacidad.
  http.put(`${base}/panel/mesas/:id`, async ({ params, request }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoMesa(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    Object.assign(mesa, {
      zona: cuerpo.zona,
      capacidad: Number(cuerpo.capacidad),
      ...(cuerpo.activa !== undefined ? { activa: Boolean(cuerpo.activa) } : {}),
    });
    mesa.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: mesa });
  }),

  // PATCH panel/mesas/{id}/activar — vuelve a recibir reservas.
  http.patch(`${base}/panel/mesas/:id/activar`, ({ params }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    mesa.activa = true;
    mesa.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: mesa });
  }),

  // PATCH panel/mesas/{id}/desactivar — no recibe reservas nuevas.
  http.patch(`${base}/panel/mesas/:id/desactivar`, ({ params }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    mesa.activa = false;
    mesa.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: mesa });
  }),

  // GET panel/carta — { resumen, categorias }, forma vista en el deploy.
  http.get(`${base}/panel/carta`, () =>
    HttpResponse.json({
      resumen: resumenCartaFixtura(),
      categorias: cartaFixturas.map((categoria) => ({
        ...categoria,
        platos: categoria.platos.map((plato) => ({
          ...plato,
          actualizado_en: `${hoyISO()}T02:04:59-05:00`,
        })),
        actualizado_en: `${hoyISO()}T02:04:59-05:00`,
      })),
    }),
  ),

  // POST panel/platos — crea en la categoría indicada; el server valida.
  http.post(`${base}/panel/platos`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoPlato(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const categoria = porIdCategoria(cuerpo.categoria_id);
    const id =
      Math.max(0, ...cartaFixturas.flatMap((c) => c.platos.map((p) => p.id))) + 1;
    const plato = {
      id,
      categoria_id: categoria.id,
      nombre: cuerpo.nombre,
      descripcion: cuerpo.descripcion ?? null,
      precio: Number(cuerpo.precio),
      etiquetas: cuerpo.etiquetas ?? [],
      foto: null,
      disponible: cuerpo.disponible !== false,
      destacado: Boolean(cuerpo.destacado),
      destacado_posicion:
        cuerpo.destacado_posicion === undefined || cuerpo.destacado_posicion === null
          ? null
          : Number(cuerpo.destacado_posicion),
    };
    categoria.platos.push(plato);
    return HttpResponse.json({ data: plato }, { status: 201 });
  }),

  // PUT panel/platos/{id} — edición (incluye toggle disponible, destacado y
  // movimiento de categoría vía categoria_id).
  http.put(`${base}/panel/platos/:id`, async ({ params, request }) => {
    const { categoria: original, plato } = porIdPlato(params.id);
    if (!plato) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoPlato(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const destino = porIdCategoria(cuerpo.categoria_id);
    original.platos = original.platos.filter((candidato) => candidato.id !== plato.id);
    Object.assign(plato, {
      categoria_id: destino.id,
      nombre: cuerpo.nombre,
      ...(cuerpo.descripcion !== undefined ? { descripcion: cuerpo.descripcion } : {}),
      precio: Number(cuerpo.precio),
      ...(cuerpo.etiquetas !== undefined ? { etiquetas: cuerpo.etiquetas } : {}),
      ...(cuerpo.disponible !== undefined ? { disponible: Boolean(cuerpo.disponible) } : {}),
      ...(cuerpo.destacado !== undefined
        ? { destacado: Boolean(cuerpo.destacado) }
        : {}),
      ...(cuerpo.destacado_posicion !== undefined
        ? {
            destacado_posicion:
              cuerpo.destacado_posicion === null
                ? null
                : Number(cuerpo.destacado_posicion),
          }
        : {}),
    });
    destino.platos.push(plato);
    return HttpResponse.json({ data: plato });
  }),

  // DELETE panel/platos/{id} — quita el plato de su categoría.
  http.delete(`${base}/panel/platos/:id`, ({ params }) => {
    const { categoria, plato } = porIdPlato(params.id);
    if (!plato) return noEncontrado();
    categoria.platos = categoria.platos.filter(
      (candidato) => candidato.id !== plato.id,
    );
    return HttpResponse.json({ message: "Plato eliminado." });
  }),

  // POST panel/platos/{id}/foto — multipart (campo `foto`, jpg/png/webp ≤4 MB).
  http.post(`${base}/panel/platos/:id/foto`, async ({ params, request }) => {
    const { plato } = porIdPlato(params.id);
    if (!plato) return noEncontrado();
    const formulario = await request.formData();
    const foto = formulario.get("foto");
    if (!foto || !TIPOS_FOTO.includes(foto.type)) {
      return HttpResponse.json(
        {
          message: "La foto debe ser jpg, png o webp.",
          errors: { foto: ["La foto debe ser jpg, png o webp."] },
        },
        { status: 422 },
      );
    }
    if (foto.size > 4 * 1024 * 1024) {
      return HttpResponse.json(
        {
          message: "La foto no puede pasar de 4 MB.",
          errors: { foto: ["La foto no puede pasar de 4 MB."] },
        },
        { status: 422 },
      );
    }
    plato.foto = "storage/platos/mock.jpg";
    return HttpResponse.json({ foto: plato.foto });
  }),

  // POST panel/categorias — crea con posicion por defecto (max + 1).
  http.post(`${base}/panel/categorias`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoCategoria(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const categoria = {
      id: Math.max(0, ...cartaFixturas.map((candidata) => candidata.id)) + 1,
      nombre: String(cuerpo.nombre).trim(),
      posicion: cartaFixturas.length + 1,
      activa: true,
      platos: [],
    };
    cartaFixturas.push(categoria);
    return HttpResponse.json({ data: categoria }, { status: 201 });
  }),

  // PUT panel/categorias/{id} — renombra, activa/desactiva y reordena por
  // posicion (el array queda reindexado 1..n como hace el servidor).
  http.put(`${base}/panel/categorias/:id`, async ({ params, request }) => {
    const categoria = porIdCategoria(params.id);
    if (!categoria) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoCategoria(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    categoria.nombre = String(cuerpo.nombre).trim();
    if (cuerpo.activa !== undefined) categoria.activa = Boolean(cuerpo.activa);
    if (cuerpo.posicion !== undefined) {
      const desde = cartaFixturas.indexOf(categoria);
      const hasta = Math.min(
        Math.max(0, Number(cuerpo.posicion) - 1),
        cartaFixturas.length - 1,
      );
      cartaFixturas.splice(desde, 1);
      cartaFixturas.splice(hasta, 0, categoria);
    }
    cartaFixturas.forEach((candidata, indice) => {
      candidata.posicion = indice + 1;
    });
    return HttpResponse.json({ data: categoria });
  }),

  // DELETE panel/categorias/{id} — 409 si todavía tiene platos.
  http.delete(`${base}/panel/categorias/:id`, ({ params }) => {
    const categoria = porIdCategoria(params.id);
    if (!categoria) return noEncontrado();
    if (categoria.platos.length > 0) {
      return HttpResponse.json(
        {
          message: `La categoría ${categoria.nombre} todavía tiene platos. Muévelos o bórralos antes.`,
          motivo: "categoria-con-platos",
        },
        { status: 409 },
      );
    }
    cartaFixturas = cartaFixturas.filter((candidata) => candidata.id !== categoria.id);
    cartaFixturas.forEach((candidata, indice) => {
      candidata.posicion = indice + 1;
    });
    return HttpResponse.json({ message: "Categoría eliminada." });
  }),

  // DELETE panel/mesas/{id} — 409 si tiene reservas activas.
  http.delete(`${base}/panel/mesas/:id`, ({ params }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    if (mesaConReservas(mesa.id)) {
      return HttpResponse.json(
        {
          message: `La mesa ${mesa.numero} tiene reservas activas. Desactívala para que no reciba nuevas.`,
          motivo: "mesa-con-reservas",
        },
        { status: 409 },
      );
    }
    mesasFixturas = mesasFixturas.filter((candidata) => candidata.id !== mesa.id);
    return HttpResponse.json({ message: "Mesa eliminada." });
  }),

  // ── Fase 3: calendario, reportes y cambios ────────────────────────────

  // GET panel/calendario — 42 celdas (lunes primero) con agregados por día.
  http.get(`${base}/panel/calendario`, ({ request }) => {
    const url = new URL(request.url);
    const { anio, mes, errores } = validarCalendario(url);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const lunes = lunesDe(`${anio}-${String(mes).padStart(2, "0")}-01`);
    const celdas = Array.from({ length: 42 }, (_, indice) =>
      celdaDeFecha(fechaSumada(lunes, indice), { anio, mes }),
    );
    return HttpResponse.json({ anio, mes, celdas });
  }),

  // GET panel/calendario/semana — 7 celdas desde el lunes de la fecha.
  http.get(`${base}/panel/calendario/semana`, ({ request }) => {
    const url = new URL(request.url);
    const fecha = url.searchParams.get("fecha");
    if (!FECHA_ISO.test(String(fecha ?? ""))) {
      return HttpResponse.json(
        {
          message: "Los datos enviados no son válidos.",
          errors: { fecha: ["Elige una fecha válida."] },
        },
        { status: 422 },
      );
    }
    const lunes = lunesDe(fecha);
    const celdas = Array.from({ length: 7 }, (_, indice) =>
      celdaDeFecha(fechaSumada(lunes, indice)),
    );
    return HttpResponse.json({
      fecha,
      desde: lunes,
      hasta: fechaSumada(lunes, 6),
      celdas,
    });
  }),

  // GET panel/reportes — métricas del día (fecha opcional, hoy por defecto).
  http.get(`${base}/panel/reportes`, ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(
      metricasDeDia(url.searchParams.get("fecha") || hoyISO()),
    );
  }),

  // GET panel/reportes/rango — serie diaria; el server rechaza >366 días.
  http.get(`${base}/panel/reportes/rango`, ({ request }) => {
    const url = new URL(request.url);
    const { desde, hasta, errores } = validarRango(url);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const dias = [];
    for (
      let fecha = desde;
      fecha <= hasta && dias.length < 366;
      fecha = fechaSumada(fecha, 1)
    ) {
      const metricas = metricasDeDia(fecha);
      dias.push({
        fecha,
        reservas: metricas.reservas,
        comensales: metricas.comensales,
        ocupacion: metricas.ocupacion.promedio,
      });
    }
    return HttpResponse.json({ desde, hasta, dias });
  }),

  // GET panel/cambios — polling: reservas y mesas tocadas desde `desde`.
  http.get(`${base}/panel/cambios`, ({ request }) => {
    const url = new URL(request.url);
    const desde = url.searchParams.get("desde");
    if (!desde) {
      return HttpResponse.json(
        {
          message: "Los datos enviados no son válidos.",
          errors: { desde: ["Indica el instante desde el que consultar."] },
        },
        { status: 422 },
      );
    }
    // Comparar instantes, no textos: `Date.parse` evita que un ISO con otro
    // offset quede fuera de orden por su representación lexicográfica.
    const desdeMs = Date.parse(desde);
    const cambios = [
      ...reservasFixturas
        .filter((reserva) => Date.parse(reserva.actualizado_en) >= desdeMs)
        .map((reserva) => ({
          tipo: "reserva",
          id: idDeReserva(reserva.folio),
          folio: reserva.folio,
          numero: null,
          actualizado_en: reserva.actualizado_en,
        })),
      ...mesasFixturas
        .filter((mesa) => Date.parse(mesa.actualizado_en) >= desdeMs)
        .map((mesa) => ({
          tipo: "mesa",
          id: mesa.id,
          folio: null,
          numero: mesa.numero,
          actualizado_en: mesa.actualizado_en,
        })),
    ].sort((uno, otro) =>
      String(uno.actualizado_en).localeCompare(String(otro.actualizado_en)),
    );
    return HttpResponse.json({ desde, cambios });
  }),

  // GET disponibilidad — endpoint público que consume el panel del día.
  http.get(`${base}/disponibilidad`, ({ request }) => {
    const url = new URL(request.url);
    const fecha = url.searchParams.get("fecha");
    const personas = Number(url.searchParams.get("personas"));
    const errores = {};
    if (!FECHA_ISO.test(String(fecha ?? ""))) {
      errores.fecha = ["Elige una fecha válida."];
    }
    if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
      errores.personas = ["Las reservas son de 1 a 6 personas."];
    }
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const activas = mesasFixturas.filter((mesa) => mesa.activa);
    const slots = turnosFixturas
      .filter((turno) => turno.activa)
      .flatMap((turno) =>
        turno.slots.map((hora) => {
          const libres = activas.filter(
            (mesa) =>
              mesa.capacidad >= personas &&
              !mesaOcupada({ fecha, hora, mesaId: mesa.id }),
          ).length;
          const estado =
            libres === 0 ? "ocupado" : libres <= 3 ? "alta-demanda" : "disponible";
          return {
            hora,
            turno: turno.id,
            estado,
            mesas_libres: libres,
            resumen:
              estado === "disponible"
                ? `Quedan ${libres} mesas`
                : estado === "alta-demanda"
                  ? "Últimas mesas disponibles"
                  : "Sin mesas libres",
            pico: HORAS_PICO.has(hora),
          };
        }),
      );
    return HttpResponse.json({
      fecha,
      personas,
      mesas_activas: activas.length,
      slots,
    });
  }),

  // ── Fase 3: usuarios ─────────────────────────────────────────────────

  // GET panel/usuarios/export.csv — antes que el patrón {usuario}.
  http.get(`${base}/panel/usuarios/export.csv`, () => {
    const celda = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;
    const csv = [
      "Alta,Usuario,Correo,Rol,Estado",
      ...usuariosFixturas.map((usuario) =>
        [
          String(usuario.creado_en).slice(0, 10),
          usuario.nombre,
          usuario.correo,
          usuario.rol === "admin" ? "Admin" : "Cliente",
          usuario.activa ? "Activa" : "Inactiva",
        ]
          .map(celda)
          .join(","),
      ),
    ].join("\n");
    return new HttpResponse(`\uFEFF${csv}`, {
      headers: { "Content-Type": "text/csv; charset=UTF-8" },
    });
  }),

  // GET panel/usuarios/resumen — totales del header de usuarios.
  http.get(`${base}/panel/usuarios/resumen`, () =>
    HttpResponse.json({
      total: usuariosFixturas.length,
      administradores: usuariosFixturas.filter(
        (usuario) => usuario.rol === "admin" && usuario.activa,
      ).length,
      inactivas: usuariosFixturas.filter((usuario) => !usuario.activa).length,
    }),
  ),

  // GET panel/usuarios — listado filtrado y paginado (sin meta.resumen).
  http.get(`${base}/panel/usuarios`, ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(paginaUsuarios(url));
  }),

  // POST panel/usuarios — crea una cuenta; correo único y contraseñas.
  http.post(`${base}/panel/usuarios`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoUsuario(cuerpo, { creacion: true });
    if (
      cuerpo.correo &&
      usuariosFixturas.some((usuario) => usuario.correo === cuerpo.correo)
    ) {
      errores.correo = ["Ese correo ya está registrado."];
    }
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const usuario = {
      id: Math.max(0, ...usuariosFixturas.map((candidato) => candidato.id)) + 1,
      nombre: String(cuerpo.nombre).trim(),
      correo: cuerpo.correo,
      telefono: cuerpo.telefono,
      rol: cuerpo.rol,
      activa: true,
      creado_en: cuando("13:16"),
      actualizado_en: cuando("13:16"),
    };
    usuariosFixturas.push(usuario);
    return HttpResponse.json({ data: usuario }, { status: 201 });
  }),

  // PUT panel/usuarios/{id} — edita datos y rol (guarda R2 en el server).
  http.put(`${base}/panel/usuarios/:id`, async ({ params, request }) => {
    const usuario = usuariosFixturas.find(
      (candidato) => candidato.id === Number(params.id),
    );
    if (!usuario) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoUsuario(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    if (
      usuario.rol === "admin" &&
      cuerpo.rol === "cliente" &&
      esUltimoAdmin(usuario)
    ) {
      return HttpResponse.json(
        {
          message: "No podés dejar el panel sin administradores activos.",
          motivo: "ultimo-admin",
        },
        { status: 409 },
      );
    }
    Object.assign(usuario, {
      nombre: String(cuerpo.nombre).trim(),
      correo: cuerpo.correo,
      telefono: cuerpo.telefono,
      rol: cuerpo.rol,
      actualizado_en: cuando("13:16"),
    });
    return HttpResponse.json({ data: usuario });
  }),

  // PATCH panel/usuarios/{id}/activar — activa la cuenta.
  http.patch(`${base}/panel/usuarios/:id/activar`, ({ params }) => {
    const usuario = usuariosFixturas.find(
      (candidato) => candidato.id === Number(params.id),
    );
    if (!usuario) return noEncontrado();
    usuario.activa = true;
    usuario.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: usuario });
  }),

  // PATCH panel/usuarios/{id}/desactivar — R1 y R2 las aplica el servidor.
  http.patch(`${base}/panel/usuarios/:id/desactivar`, ({ params }) => {
    const usuario = usuariosFixturas.find(
      (candidato) => candidato.id === Number(params.id),
    );
    if (!usuario) return noEncontrado();
    if (usuario.id === ADMIN_PROPIO_ID) {
      return HttpResponse.json(
        {
          message: "No podés desactivar tu propia cuenta.",
          motivo: "autodesactivacion",
        },
        { status: 409 },
      );
    }
    if (esUltimoAdmin(usuario)) {
      return HttpResponse.json(
        {
          message: "No podés dejar el panel sin administradores activos.",
          motivo: "ultimo-admin",
        },
        { status: 409 },
      );
    }
    usuario.activa = false;
    usuario.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: usuario });
  }),

  // PATCH panel/usuarios/{id}/rol — cambia el rol respetando R2.
  http.patch(`${base}/panel/usuarios/:id/rol`, async ({ params, request }) => {
    const usuario = usuariosFixturas.find(
      (candidato) => candidato.id === Number(params.id),
    );
    if (!usuario) return noEncontrado();
    const { rol } = await request.json();
    if (!["admin", "cliente"].includes(rol)) {
      return HttpResponse.json(
        {
          message: "Los datos enviados no son válidos.",
          errors: { rol: ["El rol debe ser admin o cliente."] },
        },
        { status: 422 },
      );
    }
    if (usuario.rol === "admin" && rol === "cliente" && esUltimoAdmin(usuario)) {
      return HttpResponse.json(
        {
          message: "No podés dejar el panel sin administradores activos.",
          motivo: "ultimo-admin",
        },
        { status: 409 },
      );
    }
    usuario.rol = rol;
    usuario.actualizado_en = cuando("13:16");
    return HttpResponse.json({ data: usuario });
  }),

  // ── Fase 3: promociones ───────────────────────────────────────────────

  // GET panel/promociones — todas, incluidas inactivas.
  http.get(`${base}/panel/promociones`, () =>
    HttpResponse.json({ promociones: promocionesFixturas }),
  ),

  // POST panel/promociones — crea; el slug lo deriva el servidor del nombre.
  http.post(`${base}/panel/promociones`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoPromocion(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const promocion = {
      id: Math.max(0, ...promocionesFixturas.map((candidata) => candidata.id)) + 1,
      nombre: String(cuerpo.nombre).trim(),
      slug: cuerpo.slug || slugDe(cuerpo.nombre),
      destacada: Boolean(cuerpo.destacada),
      vigencia: cuerpo.vigencia,
      categoria: cuerpo.categoria,
      condiciones: cuerpo.condiciones ?? [],
      codigo: cuerpo.codigo,
      precio_texto: cuerpo.precio_texto,
      foto: null,
      activa: cuerpo.activa !== false,
      actualizado_en: cuando("13:16"),
    };
    promocionesFixturas.push(promocion);
    return HttpResponse.json({ data: promocion }, { status: 201 });
  }),

  // PUT panel/promociones/{id} — edita, destaca o activa/desactiva.
  http.put(`${base}/panel/promociones/:id`, async ({ params, request }) => {
    const promocion = promocionesFixturas.find(
      (candidata) => candidata.id === Number(params.id),
    );
    if (!promocion) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoPromocion(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    Object.assign(promocion, {
      nombre: String(cuerpo.nombre).trim(),
      destacada:
        cuerpo.destacada !== undefined ? Boolean(cuerpo.destacada) : promocion.destacada,
      vigencia: cuerpo.vigencia,
      categoria: cuerpo.categoria,
      ...(cuerpo.condiciones !== undefined ? { condiciones: cuerpo.condiciones } : {}),
      codigo: cuerpo.codigo,
      precio_texto: cuerpo.precio_texto,
      ...(cuerpo.activa !== undefined ? { activa: Boolean(cuerpo.activa) } : {}),
      actualizado_en: cuando("13:16"),
    });
    return HttpResponse.json({ data: promocion });
  }),

  // DELETE panel/promociones/{id} — soft-delete.
  http.delete(`${base}/panel/promociones/:id`, ({ params }) => {
    const promocion = promocionesFixturas.find(
      (candidata) => candidata.id === Number(params.id),
    );
    if (!promocion) return noEncontrado();
    promocionesFixturas = promocionesFixturas.filter(
      (candidata) => candidata.id !== promocion.id,
    );
    return HttpResponse.json({ message: "Promoción eliminada." });
  }),

  // POST panel/promociones/{id}/foto — multipart (campo `foto`, ≤4 MB).
  http.post(`${base}/panel/promociones/:id/foto`, async ({ params, request }) => {
    const promocion = promocionesFixturas.find(
      (candidata) => candidata.id === Number(params.id),
    );
    if (!promocion) return noEncontrado();
    const formulario = await request.formData();
    const foto = formulario.get("foto");
    if (!foto || !TIPOS_FOTO.includes(foto.type)) {
      return HttpResponse.json(
        {
          message: "La foto debe ser jpg, png o webp.",
          errors: { foto: ["La foto debe ser jpg, png o webp."] },
        },
        { status: 422 },
      );
    }
    if (foto.size > 4 * 1024 * 1024) {
      return HttpResponse.json(
        {
          message: "La foto no puede pasar de 4 MB.",
          errors: { foto: ["La foto no puede pasar de 4 MB."] },
        },
        { status: 422 },
      );
    }
    promocion.foto = "storage/promociones/mock.jpg";
    return HttpResponse.json({ foto: promocion.foto });
  }),

  // ── Fase 3: horarios ──────────────────────────────────────────────────

  // GET panel/horarios — todas las franjas, incluidas inactivas.
  http.get(`${base}/panel/horarios`, () =>
    HttpResponse.json({ horarios: horariosFixturas }),
  ),

  // POST panel/horarios — crea una franja de atención.
  http.post(`${base}/panel/horarios`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoHorario(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const horario = {
      id: Math.max(0, ...horariosFixturas.map((candidata) => candidata.id)) + 1,
      nombre: String(cuerpo.nombre).trim(),
      dias: cuerpo.dias.map(Number),
      abre: cuerpo.abre,
      cierra: cuerpo.cierra,
      activa: cuerpo.activa !== false,
      actualizado_en: cuando("13:16"),
    };
    horariosFixturas.push(horario);
    return HttpResponse.json({ data: horario }, { status: 201 });
  }),

  // PUT panel/horarios/{id} — edita o activa/desactiva una franja.
  http.put(`${base}/panel/horarios/:id`, async ({ params, request }) => {
    const horario = horariosFixturas.find(
      (candidata) => candidata.id === Number(params.id),
    );
    if (!horario) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoHorario(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    Object.assign(horario, {
      nombre: String(cuerpo.nombre).trim(),
      dias: cuerpo.dias.map(Number),
      abre: cuerpo.abre,
      cierra: cuerpo.cierra,
      ...(cuerpo.activa !== undefined ? { activa: Boolean(cuerpo.activa) } : {}),
      actualizado_en: cuando("13:16"),
    });
    return HttpResponse.json({ data: horario });
  }),

  // DELETE panel/horarios/{id} — 409 si tiene reservas futuras.
  http.delete(`${base}/panel/horarios/:id`, ({ params }) => {
    const horario = horariosFixturas.find(
      (candidata) => candidata.id === Number(params.id),
    );
    if (!horario) return noEncontrado();
    if (franjaConReservas(horario)) {
      return HttpResponse.json(
        {
          message: `La franja ${horario.nombre} tiene reservas futuras. Desactívala en su lugar.`,
          motivo: "franja-con-reservas",
        },
        { status: 409 },
      );
    }
    horariosFixturas = horariosFixturas.filter(
      (candidata) => candidata.id !== horario.id,
    );
    return HttpResponse.json({ message: "Franja eliminada." });
  }),

  // ── Fase 3: turnos ────────────────────────────────────────────────────

  // GET panel/turnos — todos los turnos, incluidos inactivos.
  http.get(`${base}/panel/turnos`, () =>
    HttpResponse.json({ turnos: turnosFixturas }),
  ),

  // POST panel/turnos — crea un turno (id slug, slots únicos y ordenados).
  http.post(`${base}/panel/turnos`, async ({ request }) => {
    const cuerpo = await request.json();
    const errores = validarCuerpoTurno(cuerpo, { creacion: true });
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    const turno = {
      id: String(cuerpo.id).trim(),
      nombre: String(cuerpo.nombre).trim(),
      slots: cuerpo.slots.map(String),
      activa: cuerpo.activa !== false,
      actualizado_en: cuando("13:16"),
    };
    turnosFixturas.push(turno);
    return HttpResponse.json({ data: turno }, { status: 201 });
  }),

  // PUT panel/turnos/{id} — edita slots o activa/desactiva (id string).
  http.put(`${base}/panel/turnos/:id`, async ({ params, request }) => {
    const turno = turnosFixturas.find((candidato) => candidato.id === params.id);
    if (!turno) return noEncontrado();
    const cuerpo = await request.json();
    const errores = validarCuerpoTurno(cuerpo);
    if (Object.keys(errores).length > 0) {
      return HttpResponse.json(
        { message: "Los datos enviados no son válidos.", errors: errores },
        { status: 422 },
      );
    }
    Object.assign(turno, {
      nombre: String(cuerpo.nombre).trim(),
      slots: cuerpo.slots.map(String),
      ...(cuerpo.activa !== undefined ? { activa: Boolean(cuerpo.activa) } : {}),
      actualizado_en: cuando("13:16"),
    });
    return HttpResponse.json({ data: turno });
  }),

  // DELETE panel/turnos/{id} — 409 si tiene reservas futuras.
  http.delete(`${base}/panel/turnos/:id`, ({ params }) => {
    const turno = turnosFixturas.find((candidato) => candidato.id === params.id);
    if (!turno) return noEncontrado();
    if (turnoConReservas(turno.id)) {
      return HttpResponse.json(
        {
          message: `El turno ${turno.nombre} tiene reservas futuras. Desactívalo en su lugar.`,
          motivo: "turno-con-reservas",
        },
        { status: 409 },
      );
    }
    turnosFixturas = turnosFixturas.filter((candidato) => candidato.id !== turno.id);
    return HttpResponse.json({ message: "Turno eliminado." });
  }),
];
