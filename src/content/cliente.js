/**
 * Copy y datos del area de cliente (autenticacion y reservas).
 *
 * El texto es el del prototipo de Figma, pantalla por pantalla, en espanol
 * peruano neutro. Las listas de platos no se repiten aca: la preorden usa
 * `CATEGORIAS_CARTA` de `src/content/sitio.js`.
 */

import { CONTACTO, MARCA } from "./sitio";

/** Cuenta de demostracion del boton «Continuar con Google». */
export const CUENTA_DEMO = {
  correo: "demo@elhuarike.com",
  nombre: "Lucía Ramírez",
  clave: "reservas2024",
};

/** Panel izquierdo del login y del registro (desktop). */
export const AUTH_PANEL = {
  eyebrow: "Cocina marina · San Borja",
  claim: MARCA.claim,
  lead: "Reserva tu mesa, elige tu horario y confirma en menos de un minuto.",
  cifras: [
    { valor: "12", etiqueta: "mesas" },
    { valor: "38", etiqueta: "asientos" },
    { valor: "23:00", etiqueta: "cierre de cocina" },
  ],
};

export const AUTH_LOGIN = {
  titulo: "Ingresa a tu reserva",
  bajada: "Usa el correo con el que hiciste tu reserva.",
  bajadaMobile: "Usa el correo con el que reservaste. Tus reservas quedan guardadas.",
  boton: "Ingresar",
  google: "Continuar con Google",
  preguntaCuenta: "¿Aún no tienes cuenta?",
  accionCuenta: "Crear cuenta",
  pieLegal:
    "Al ingresar aceptas la política de reservas y el aviso de tolerancia de 15 minutos.",
  olvide: "¿Olvidaste tu contraseña?",
  recuperarTitulo: "Recuperar contraseña",
  recuperarMensaje: (correo) =>
    `Escríbenos a ${correo} con el correo de tu cuenta y te ayudamos a entrar.`,
  demoNota:
    "Entra con la cuenta de demostración: esta maqueta no abre ninguna ventana de Google.",
};

export const AUTH_REGISTRO = {
  titulo: "Crea tu cuenta",
  bajada: "Regístrate para reservar tu mesa en menos de un minuto.",
  boton: "Crear cuenta",
  google: "Continuar con Google",
  preguntaCuenta: "¿Ya tienes una cuenta?",
  accionCuenta: "Ingresar",
  pieLegal:
    "Al crear tu cuenta aceptas la política de privacidad y el tratamiento de tus datos.",
  demoNota:
    "Entra con la cuenta de demostración: esta maqueta no abre ninguna ventana de Google.",
  correoDuplicado: "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
};

export const CAMPOS_AUTH = {
  nombre: {
    label: "Nombre completo",
    ayuda: "Como figurarás en tu reserva",
    placeholder: "Lucía Ramírez",
  },
  correo: {
    label: "Correo electrónico",
    ayuda: "Te enviamos la confirmación a este correo",
    placeholder: "lucia.ramirez@correo.pe",
  },
  correoMobile: {
    label: "Correo",
    ayuda: "Lo usas para entrar a tus reservas",
  },
  clave: {
    label: "Contraseña",
    ayuda: "Mínimo 8 caracteres",
  },
};

/** Navegacion del area de cliente. «Ayuda» lleva al contacto del sitio. */
export const NAV_CLIENTE = [
  { to: "/reservar", label: "Disponibilidad" },
  { to: "/mis-reservas", label: "Mis reservas" },
  { to: "/contacto", label: "Ayuda", externo: true },
];

/** Tab bar mobile del area de cliente. */
export const TABBAR_CLIENTE = [
  { to: "/", label: "Inicio", icono: "grid", end: true },
  { to: "/reservar", label: "Disponibilidad", icono: "calendar" },
  { to: "/mis-reservas", label: "Mis reservas", icono: "clock" },
  { to: "/cuenta", label: "Cuenta", icono: "user" },
];

export const DISPONIBILIDAD = {
  titulo: "Reserva tu mesa en El Huarike",
  bajada: "Elige fecha, horario y personas. Solo verás lo que está disponible.",
  filtros: [
    { id: "hoy", label: "Hoy", dias: 0 },
    { id: "manana", label: "Mañana", dias: 1 },
    { id: "semana", label: "Esta semana", dias: 6 },
  ],
  etiquetaPersonas: "Personas",
  etiquetaFecha: "Fecha de la reserva",
  personasRapidas: [2, 4, 6],
  textoPersonas: (personas) => `${personas} ${personas === 1 ? "persona" : "personas"}`,
  mesasTitulo: (personas) => `Mesas para ${personas} ${personas === 1 ? "persona" : "personas"}`,
  elegirMesa: "Elegir esta mesa",
  mesaElegida: "Mesa elegida",
  noDisponible: (hora) => `No disponible a las ${hora}`,
  sinMesas: "Sin mesas para este grupo",
  resumenTitulo: "Tu reserva",
  sinConflictos: "Sin conflictos",
  continuar: "Continuar",
  cambiarFecha: "Cambiar fecha",
  notaResumen: "Puedes cambiar tu elección hasta confirmar.",
  notaOcupadas: "Las franjas en gris ya no tienen mesas para este grupo.",
  enEspera: "Estás en lista de espera",
  sinHoraTitulo: "Elige una hora",
  sinHoraMensaje: "En cuanto elijas una franja te mostramos las mesas libres.",
  elegirHora: "Elige una hora",
  platosPaso: "Siguiente: elige tus platos (opcional)",
};

export const ALTA_DEMANDA = {
  titulo: (fecha) => `Alta demanda para el ${fecha}`,
  bajada:
    "Ese horario se llenó mientras elegías. Todavía puedes reservar en otra hora o entrar a la lista de espera.",
  avisoTitulo: (hora) => `Sin mesas para ${hora}`,
  avisoTexto: (personas, hora) =>
    `Las 12 mesas están reservadas para las ${hora}. Elige otra hora o entra a la lista de espera: te avisamos por WhatsApp en cuanto se libere una mesa para ${personas} personas.`,
  otraHoraEtiqueta: "Otra hora",
  otraHoraTitulo: (horas) => `Prueba ${horas.join(" o ")}`,
  otraHoraTexto: (personas, turno) =>
    `Quedan mesas para ${personas} personas en el turno ${turno}.`,
  verHorarios: (hora) => `Ver horarios de ${hora}`,
  esperaEtiqueta: "Lista de espera",
  esperaTitulo: "Te avisamos primero",
  esperaTexto: (personas, hora) =>
    `Si se libera una mesa para ${personas} personas a las ${hora}, te escribimos por WhatsApp y tienes 10 minutos para confirmar.`,
  esperaNota: "Sin costo y sin compromiso",
  esperaBoton: "Avísame si se libera",
  whatsapp: "Escribir por WhatsApp",
  pie: (telefono) =>
    `Te avisamos al ${telefono}. Si no respondes en 10 minutos, la mesa pasa al siguiente de la lista.`,
};

export const PREORDEN = {
  titulo: "Elige tus platos",
  bajada: (reserva) =>
    `Mesa ${reserva.mesaNumero} · ${reserva.personas} personas · Turno ${reserva.hora} · ${reserva.fechaLarga}`,
  carritoTitulo: "Tu preorden",
  carritoVacio: "Todavía no elegiste platos. Es opcional.",
  resumenPlatos: (platos, porciones) =>
    `${platos} ${platos === 1 ? "plato" : "platos"} · ${porciones} ${porciones === 1 ? "porción" : "porciones"}`,
  subtotal: "Subtotal",
  nota: "Puedes editar tu preorden hasta 2 horas antes del turno",
  continuar: "Continuar con mi preorden",
  sinPreorden: "Continuar sin preorden",
  agregar: "Agregar",
  quitar: "Quitar uno",
  buscar: "Buscar un plato",
  vacioTitulo: "No encontramos platos con esos filtros",
  vacioMensaje: "Prueba con otra categoría o limpia la búsqueda.",
  limpiar: "Limpiar filtros",
  volver: "Volver a disponibilidad",
};

export const DATOS_RESERVA = {
  titulo: "Confirma tu reserva",
  bajada: "Revisa tus datos. Te enviaremos la confirmación por WhatsApp.",
  migaja: "Disponibilidad / Nueva reserva",
  seccionDatos: "Tus datos",
  seccionExtra: "Algo más",
  campos: {
    nombre: { label: "Nombre completo", ayuda: "Aparece en la confirmación al cliente" },
    telefono: {
      label: "Teléfono",
      ayuda: "9 dígitos, con o sin el +51",
      placeholder: "987 654 321",
    },
    correo: { label: "Correo electrónico", ayuda: "Recibirás el folio y el recordatorio acá" },
    notas: {
      label: "Notas",
      ayuda: "Opcional · alergias, silla para bebé o una ocasión especial",
      placeholder: "Cumpleaños, traer postre. Llegamos 10 minutos antes.",
    },
  },
  terminos:
    "Acepto la política de reservas y el aviso de 15 minutos de tolerancia.",
  notaCampos: "Los campos son obligatorios salvo los marcados como opcionales.",
  resumenTitulo: "Tu reserva",
  duracion: "Duración",
  duracionTexto: "90 minutos",
  confirmar: "Confirmar reserva",
  volver: "Volver a disponibilidad",
  pieWhatsapp: (telefono) =>
    `Recibirás la confirmación por WhatsApp al ${telefono}. Puedes cancelar sin costo hasta 2 horas antes.`,
  modificar: "Modificar mi preorden",
};

export const CONFIRMACION = {
  titulo: "Reserva confirmada",
  bajada: (telefono) =>
    `Te enviamos los detalles por WhatsApp al ${telefono}. Llega 10 minutos antes: la mesa se libera a los 15 minutos de tolerancia.`,
  bajadaEspera: (telefono) =>
    `Te escribimos por WhatsApp al ${telefono} en cuanto se libere una mesa. Tienes 10 minutos para confirmar.`,
  etiquetas: {
    fecha: "Fecha",
    hora: "Hora",
    mesa: "Mesa",
    personas: "Personas",
    estado: "Estado",
  },
  folio: (folio) => `Folio ${folio}`,
  agregarCalendario: "Agregar al calendario",
  verReservas: "Ver mis reservas",
  otraReserva: "Hacer otra reserva",
  toastTitulo: (mesa, hora) => `Reserva confirmada · Mesa ${mesa} · ${hora}`,
  toastTituloEspera: (hora) => `Lista de espera · ${hora}`,
  toastMensaje: (folio) => `Guarda el folio ${folio} para tu reserva`,
  deshacer: "Deshacer",
  sinReserva: {
    titulo: "No encontramos esa reserva",
    mensaje:
      "Puede que la hayas cancelado o que el enlace esté incompleto. Empieza de nuevo en disponibilidad.",
    accion: "Ir a disponibilidad",
  },
};

export const MIS_RESERVAS = {
  titulo: "Mis reservas",
  bajada: (cantidad) =>
    cantidad === 0
      ? "Todavía no tienes reservas. Elige fecha, horario y mesa en menos de un minuto."
      : `Tienes ${cantidad} ${cantidad === 1 ? "reserva próxima" : "reservas próximas"}. Puedes cancelar sin costo hasta 2 horas antes.`,
  proximas: "Próximas",
  pasadas: "Pasadas",
  rangoPasadas: "Últimos 3 meses",
  verDetalle: "Ver detalle",
  cancelar: "Cancelar",
  folio: (folio) => `Folio ${folio}`,
  vacioTitulo: "Aún no tienes reservas",
  vacioMensaje: "Cuando reserves una mesa, la vas a ver acá.",
  vacioAccion: "Reservar una mesa",
  sinPasadas: "Todavía no hay reservas pasadas en este navegador.",
  confirmarCancelacion: (folio) =>
    `¿Cancelamos la reserva ${folio}? No se puede deshacer.`,
  cancelada: (folio) => `Reserva ${folio} cancelada`,
  canceladaMensaje: "La mesa ya está libre para otra persona.",
  noCancelable: "Faltan menos de 2 horas: llámanos para cancelar",
  detalleTitulo: "Detalle de la reserva",
  detalleCerrar: "Cerrar detalle",
};

export const CUENTA = {
  titulo: "Tu cuenta",
  bajada: "Estos datos viven solo en este navegador: la demostración no tiene servidor.",
  cerrarSesion: "Cerrar sesión",
  editarPerfil: "Para cambiar tu nombre o correo, escríbenos",
  ayuda: "¿Necesitas ayuda con una reserva?",
  whatsapp: "Escribir por WhatsApp",
  telefono: CONTACTO.celular,
};
