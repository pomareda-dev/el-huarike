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
let mesasFixturas = MESAS_PANEL.map((mesa) => ({ ...mesa }));

/** Siembra un conjunto propio de reservas (forma del API) para un test. */
export const sembrarReservasPanel = (reservas) => {
  reservasFixturas = [...reservas];
};

/** Siembra un conjunto propio de mesas (forma del API) para un test. */
export const sembrarMesasPanel = (mesas) => {
  mesasFixturas = mesas.map((mesa) => ({ ...mesa }));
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
      platoApi(1, 1, "Cebiche clásico", 45, { etiquetas: ["Más pedido"] }),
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
      platoApi(6, 2, "Causa crocante", 32, { foto: "storage/platos/causa.jpg" }),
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
  mesasFixturas = MESAS_PANEL.map((mesa) => ({ ...mesa }));
  cartaFixturas = CARTA_PANEL_BASE();
};

/** Siembra un conjunto propio de categorías (forma del API) para un test. */
export const sembrarCartaPanel = (categorias) => {
  cartaFixturas = categorias.map((categoria) => ({
    ...categoria,
    platos: categoria.platos.map((plato) => ({ ...plato })),
  }));
};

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
    return HttpResponse.json({ data: mesa });
  }),

  // PATCH panel/mesas/{id}/activar — vuelve a recibir reservas.
  http.patch(`${base}/panel/mesas/:id/activar`, ({ params }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    mesa.activa = true;
    return HttpResponse.json({ data: mesa });
  }),

  // PATCH panel/mesas/{id}/desactivar — no recibe reservas nuevas.
  http.patch(`${base}/panel/mesas/:id/desactivar`, ({ params }) => {
    const mesa = porIdMesa(params.id);
    if (!mesa) return noEncontrado();
    mesa.activa = false;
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
    };
    categoria.platos.push(plato);
    return HttpResponse.json({ data: plato }, { status: 201 });
  }),

  // PUT panel/platos/{id} — edición (incluye toggle disponible y movimiento
  // de categoría vía categoria_id).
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
];
