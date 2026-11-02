/**
 * Copy y datos de la demostracion del panel administrativo.
 *
 * Los textos son los del prototipo de Figma (`D - Admin desktop` y
 * `F - Admin mobile`), en espanol peruano neutro. Las credenciales de
 * demostracion solo crean la cuenta cuando alguien las usa (ver
 * `panel-administrativo.md`, D1).
 */

export const CUENTA_ADMIN_DEMO = {
  correo: "ana.quispe@elhuarike.pe",
  nombre: "Ana Quispe",
  clave: "panel2026",
};

export const NAV_PANEL = [
  { id: "reservas", nombre: "Reservas", ruta: "/panel/reservas", icono: "calendar" },
  { id: "calendario", nombre: "Calendario", ruta: "/panel/calendario", icono: "grid" },
  { id: "mesas", nombre: "Mesas", ruta: "/panel/mesas", icono: "mesa" },
  { id: "carta", nombre: "Carta", ruta: "/panel/carta", icono: "grid" },
  { id: "reportes", nombre: "Reportes", ruta: "/panel/reportes", icono: "info" },
  { id: "usuarios", nombre: "Usuarios", ruta: "/panel/usuarios", icono: "info" },
];

export const SHELL_PANEL = {
  subtitulo: "Panel de reservas",
  topbar: "Panel administrador",
  fechaHoy: "Hoy",
  salir: "Cerrar sesión",
  mas: "Más",
  turnos: { almuerzo: "Turno almuerzo", cena: "Turno cena", cerrado: "Cerrado" },
};

export const COPY_RESERVAS = {
  titulo: "Reservas de hoy",
  nueva: "Nueva reserva",
  buscar: "Buscar reserva",
  buscarAyuda: "Nombre, teléfono o mesa",
  turno: "Turno",
  estado: "Estado",
  columnas: ["Hora", "Cliente", "Personas", "Mesa", "Estado", "Acciones"],
  ver: "Ver",
  editar: "Editar",
  anterior: "Anterior",
  siguiente: "Siguiente",
  vacioTitulo: "Sin reservas para este filtro",
  vacioTexto:
    "No hay reservas que coincidan con los filtros elegidos. Ajusta el turno o el estado para ver más resultados.",
  limpiar: "Limpiar filtros",
  sinMesa: "Sin mesa",
  sinReservas: "Sin reservas",
  personas: (cantidad) => `${cantidad} ${cantidad === 1 ? "persona" : "personas"}`,
  pagina: (actual, total) => `Página ${actual} de ${total}`,
  resumen: (reservas, personas) =>
    `${reservas} ${reservas === 1 ? "reserva" : "reservas"} · ${personas} ${personas === 1 ? "persona" : "personas"}`,
};

export const COPY_NUEVA_RESERVA = {
  migas: "Reservas / Nueva reserva",
  migasEdicion: "Reservas / Editar reserva",
  titulo: "Nueva reserva",
  tituloEdicion: "Editar reserva",
  bajada: "Verifica el horario antes de confirmar",
  cliente: "Cliente",
  nombre: "Nombre completo",
  nombreAyuda: "Aparece en la confirmación al cliente",
  telefono: "Teléfono",
  telefonoAyuda: "9 dígitos, con código de país",
  reserva: "Reserva",
  fecha: "Fecha",
  hora: "Hora",
  personas: "Personas",
  personasAyuda: "Máximo 6 personas por mesa",
  mesa: "Mesa",
  notas: "Notas",
  notasOpcional: "Opcional",
  obligatorios: "Los campos son obligatorios salvo los indicados como opcionales.",
  resumen: "Resumen",
  resumenAyuda: "Revisa los datos antes de confirmar",
  clienteResumen: "Cliente",
  fechaResumen: "Fecha",
  horaResumen: "Hora",
  personasResumen: "Personas",
  mesaResumen: "Mesa",
  turnoResumen: "Turno",
  duracion: "Duración estimada 90 min",
  sinConflictos: "Sin conflictos",
  nota: "Verificamos mesa, capacidad y horario antes de confirmar.",
  confirmar: "Confirmar reserva",
  guardar: "Guardar cambios",
  cancelar: "Cancelar",
  salirSinPerder: "Puedes salir sin perder lo escrito.",
  exitoCrear: "Reserva creada",
  exitoEditar: "Reserva actualizada",
  mesasLibres: (cantidad) =>
    `${cantidad} ${cantidad === 1 ? "mesa libre" : "mesas libres"} a esta hora`,
  capacidadSuficiente: (personas) =>
    `Capacidad suficiente para ${personas} ${personas === 1 ? "persona" : "personas"}`,
};

export const COPY_DETALLE = {
  migas: (folio) => `Reservas / Reserva ${folio}`,
  titulo: (folio) => `Reserva ${folio}`,
  folio: "Folio de reserva",
  datos: "Datos de la reserva",
  cliente: "Cliente",
  telefono: "Teléfono",
  correo: "Correo",
  personas: "Personas",
  fecha: "Fecha",
  hora: "Hora",
  mesa: "Mesa",
  turno: "Turno",
  notas: "Notas",
  sinNotas: "Sin notas",
  historial: "Historial de cambios",
  creada: (fecha, autor) => `Creada el ${fecha}${autor ? ` por ${autor}` : ""}`,
  contacto: "Contacto",
  canal: "Canal preferido",
  whatsapp: "Enviar WhatsApp",
  llamar: "Llamar al cliente",
  politica: "Política de cancelación",
  politicaTexto:
    "Sin costo hasta 2 horas antes. La mesa se libera a los 15 minutos de tolerancia.",
  avisoCliente: "El cliente recibe el aviso por WhatsApp.",
  editar: "Editar",
  cancelar: "Cancelar reserva",
  confirmar: "Confirmar reserva",
  noShow: "Marcar no asistió",
  volver: "Volver",
  modalTitulo: "¿Cancelar esta reserva?",
  modalTexto: (folio, nombre, hora) =>
    `La reserva ${folio} de ${nombre} de las ${hora} se cancelará.`,
  modalAviso:
    "La mesa se libera y el cliente recibe el aviso. Esta acción no se puede deshacer.",
  modalConfirmar: "Sí, cancelar reserva",
  exitoCancelar: "Reserva cancelada",
  exitoConfirmar: "Reserva confirmada",
  exitoNoShow: "Reserva marcada como no asistió",
  sinReserva: "No encontramos esa reserva",
};

export const COPY_CALENDARIO = {
  titulo: "Calendario",
  mes: "Mes",
  semana: "Semana",
  hoy: "Hoy",
  nueva: "Nueva reserva",
  leyenda: [
    { id: "libre", nombre: "Libre" },
    { id: "ocupado", nombre: "Ocupado" },
    { id: "alta-demanda", nombre: "Alta demanda" },
    { id: "cerrado", nombre: "Cerrado" },
  ],
  diaSeleccionado: "Día seleccionado",
  sinSeleccion: "Elige un día del calendario",
  resumenDia: (reservas, personas) =>
    `${reservas} ${reservas === 1 ? "reserva" : "reservas"} · ${personas} ${personas === 1 ? "persona" : "personas"}`,
  mesasLibres: (cantidad, hora) =>
    `${cantidad} ${cantidad === 1 ? "mesa libre" : "mesas libres"} en la franja de ${hora}`,
  reservarEn: (hora) => `Reservar en ${hora}`,
  verTodas: "Ver todas las reservas",
  cargando: "Cargando calendario",
  ocupacionMedia: (porcentaje) => `${porcentaje} % de ocupación media`,
  almuerzo: "Alm",
  cena: "Cena",
  navAnterior: "Mes anterior",
  navSiguiente: "Mes siguiente",
};

export const COPY_MESAS = {
  titulo: "Mesas",
  agregar: "Agregar mesa",
  zona: "Zona",
  todas: "Todas",
  resumen: (total, asientos, inactivas) =>
    `${total} mesas · ${asientos} asientos · ${inactivas} ${inactivas === 1 ? "inactiva" : "inactivas"}`,
  contador: (visibles, total) => `${visibles} de ${total} mesas`,
  activa: "Activa",
  inactiva: "Inactiva",
  recibe: "Recibe reservas",
  noRecibe: "No recibe reservas",
  libre: "Libre por hoy",
  proxima: (hora) => `Próxima reserva ${hora}`,
  ocupada: (hora) => `Ocupada ahora · libre ${hora}`,
  editar: "Editar",
  zonaCampo: "Zona",
  capacidad: "Capacidad",
  capacidadAyuda: "De 1 a 8 asientos",
  guardar: "Guardar cambios",
  crear: "Agregar mesa",
  exitoCrear: "Mesa agregada",
  exitoEditar: "Mesa actualizada",
  exitoEstado: "Disponibilidad de la mesa actualizada",
};

export const COPY_CARTA = {
  titulo: "Carta",
  nuevo: "Nuevo plato",
  categorias: "Gestionar categorías",
  buscar: "Buscar plato o categoría",
  filtros: [
    { id: "todos", nombre: "Todos" },
    { id: "disponibles", nombre: "Disponibles" },
    { id: "agotados", nombre: "Agotados" },
  ],
  resumen: (platos, categorias, disponibles, agotados) =>
    `${platos} platos en ${categorias} categorías · ${disponibles} disponibles · ${agotados} agotados`,
  disponible: "Disponible",
  agotado: "Agotado",
  editar: "Editar",
  duplicar: "Duplicar",
  desactivar: "Desactivar",
  activar: "Activar",
  platos: (cantidad) => `${cantidad} ${cantidad === 1 ? "plato" : "platos"}`,
  vacio: "No encontramos platos con esos filtros",
  vacioTexto: "Prueba con otra palabra o cambia el filtro de disponibilidad.",
  limpiar: "Limpiar filtros",
  exitoDuplicar: "Plato duplicado",
  exitoEstado: "Disponibilidad del plato actualizada",
};

export const COPY_PLATO = {
  migas: "Carta / Editar plato",
  migasNuevo: "Carta / Nuevo plato",
  titulo: "Editar plato",
  tituloNuevo: "Nuevo plato",
  volver: "Volver",
  nombre: "Nombre del plato",
  categoria: "Categoría",
  precio: "Precio",
  precioAyuda: "Con IGV incluido",
  descripcion: "Descripción",
  disponible: "Disponible en la carta",
  disponibleAyuda: "Si lo apagas, el plato sigue visible como agotado",
  foto: "Foto del plato · 1200 × 750",
  cambiarFoto: "Cambiar foto",
  vistaPrevia: "Vista previa en la carta",
  reglas: "Reglas",
  reglasLista: [
    "El precio se muestra con IGV incluido.",
    "La foto es opcional: sin foto se usa el placeholder de marca.",
    "Un plato agotado no se borra: queda visible como no disponible.",
  ],
  guardar: "Guardar cambios",
  crear: "Crear plato",
  cancelar: "Cancelar",
  exitoCrear: "Plato creado",
  exitoEditar: "Plato actualizado",
};

export const COPY_CATEGORIAS = {
  titulo: "Categorías",
  volver: "Volver a la carta",
  nueva: "Nueva categoría",
  nombre: "Nombre de la categoría",
  crear: "Crear",
  renombrar: "Renombrar",
  guardar: "Guardar",
  desactivar: "Desactivar",
  activar: "Activar",
  activa: "Activa",
  inactiva: "Inactiva",
  nota:
    "El orden de las categorías es el orden en que aparecen en la carta y en la selección de platos.",
  subir: "Subir categoría",
  bajar: "Bajar categoría",
  exitoCrear: "Categoría creada",
  exitoRenombrar: "Categoría renombrada",
  exitoEstado: "Categoría actualizada",
  vacio: "Todavía no hay categorías",
};

export const COPY_REPORTES = {
  titulo: "Reportes",
  fecha: "Fecha",
  exportar: "Exportar",
  kpis: {
    reservas: "Reservas de hoy",
    comensales: "Comensales esperados",
    ocupacion: "Ocupación por turno",
    noShow: "No-show y cancelaciones",
  },
  delta: (cantidad) =>
    `${cantidad >= 0 ? "+" : ""}${cantidad} vs. ayer`,
  reservasDetalle: (personas) => `${personas} comensales esperados`,
  ocupacionDetalle: "Almuerzo · Cena",
  noShowDetalle: (porcentaje) => `${porcentaje} % del día`,
  revisar: "Revisar",
  capacidad: (total) => `Capacidad: ${total} por turno`,
  reservasDelDia: "Reservas del día",
  verTodas: "Ver todas",
  detalle: "Detalle",
  reprogramar: "Reprogramar",
  confirmar: "Confirmar",
  vacioTitulo: "No hay reservas registradas",
  vacioTexto: "Prueba con otra fecha.",
  sinTurno: "Sin datos",
};

export const COPY_USUARIOS = {
  titulo: "Usuarios",
  exportar: "Exportar lista",
  buscar: "Buscar cuenta",
  buscarAyuda: "Nombre o correo",
  rol: "Rol",
  roles: [
    { id: "todos", nombre: "Todos los roles" },
    { id: "admin", nombre: "Administradores" },
    { id: "cliente", nombre: "Clientes" },
  ],
  estados: [
    { id: "todas", nombre: "Todas" },
    { id: "activas", nombre: "Activas" },
    { id: "inactivas", nombre: "Inactivas" },
    { id: "admin", nombre: "Administradores" },
  ],
  columnas: ["Alta", "Usuario", "Rol", "Correo", "Estado", "Acciones"],
  resumen: (total, admins, inactivas) =>
    `${total} cuentas registradas · ${admins} administradores · ${inactivas} inactivas`,
  activa: "Activa",
  inactiva: "Inactiva",
  hacerAdmin: "Hacer admin",
  quitarAdmin: "Quitar admin",
  activar: "Activar",
  desactivar: "Desactivar",
  sinResultados: "No encontramos cuentas con esos filtros",
  exitoRol: "Rol actualizado",
  exitoEstado: "Estado de la cuenta actualizado",
};
