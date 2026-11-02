/**
 * Contenido del sitio publico de El Huarike.
 *
 * El copy institucional es el real del restaurante (el mismo que usa el
 * prototipo de Figma). Precios, promociones, resenas, equipo e hitos son datos
 * de prueba plausibles, como acordaron los documentos de la feature.
 *
 * Las imagenes viven en `public/img/`. Mientras el archivo no exista, el
 * componente `Photo` dibuja el placeholder con el nombre y la ruta esperada.
 */

export const MARCA = {
  nombre: "El Huarike",
  claim: "La frescura de nuestro mar en un solo lugar",
  bajada:
    "Pescados y mariscos frescos, sazón de casa y un servicio que te hace volver.",
  descripcion:
    "Concepto gastronómico que exhibe lo más clásico de la comida marina peruana.",
  desde: "Desde 2006 · San Borja, Lima",
  slogan: "Tradición y peruanidad en cada receta",
};

export const CONTACTO = {
  direccion: "Av. San Borja Norte 401, Lima, Perú",
  distrito: "San Borja · Lima",
  telefonoFijo: "(01) 225-1616",
  telefonoFijoEnlace: "tel:+5112251616",
  celular: "+51 985 117488",
  celularEnlace: "tel:+51985117488",
  correo: "reservas@elhuarike.com",
  whatsappUrl:
    "https://wa.me/51985117488?text=Hola%20El%20Huarike%2C%20quiero%20consultar%20por%20una%20reserva",
  facebook: "https://www.facebook.com/elhuarike",
  instagram: "https://www.instagram.com/elhuarike",
  libroReclamaciones: "https://www.elhuarike.com/libro-de-reclamaciones",
};

export const NAVEGACION = [
  { to: "/", label: "Inicio", end: true },
  { to: "/carta", label: "Carta" },
  { to: "/promociones", label: "Promociones" },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/contacto", label: "Contacto" },
];

export const HORARIOS_TEXTO = [
  { nombre: "Desayunos", detalle: "Martes a domingo · 8:00 a 12:00" },
  { nombre: "Almuerzos", detalle: "Lunes a domingo · 12:00 a 17:00" },
];

/** Rutas de las imagenes. La lista completa esta en docs/imagenes-sitio-publico.md */
export const IMAGENES = {
  heroCebiche: "/img/hero-cebiche-casa.webp",
  heroArroz: "/img/hero-arroz-mariscos.webp",
  heroCausa: "/img/hero-causa-crocante.webp",
  historiaInicio: "/img/inicio-historia.webp",
  historiaNosotros: "/img/nosotros-historia.webp",
  nosotrosHero: "/img/nosotros-hero.webp",
  mapa: "/img/mapa-san-borja.webp",
  platoCebiche: "/img/plato-cebiche-clasico.webp",
  platoArroz: "/img/plato-arroz-mariscos.webp",
  platoCausa: "/img/plato-causa-crocante.webp",
  platoMarinero: "/img/plato-el-marinero.webp",
  platoTacuTacu: "/img/plato-tacu-tacu.webp",
  equipoAna: "/img/equipo-ana-quispe.webp",
  equipoLuis: "/img/equipo-luis-paredes.webp",
  equipoRosa: "/img/equipo-rosa-medina.webp",
  promoDestacada: "/img/promo-cebiche-2x1.webp",
  promoEjecutivo: "/img/promo-almuerzo-ejecutivo.webp",
  promoFamiliar: "/img/promo-domingo-familiar.webp",
  promoDesayuno: "/img/promo-desayuno-criollo.webp",
  promoCumpleanos: "/img/promo-cumpleanos.webp",
};

export const HERO_SLIDES = [
  {
    id: "cebiche",
    eyebrow: "Desde 2006 · San Borja",
    title: MARCA.claim,
    lead: MARCA.bajada,
    src: IMAGENES.heroCebiche,
    label: "Cebiche de la casa",
  },
  {
    id: "arroz",
    eyebrow: "Especialidad de la casa",
    title: "Arroz con mariscos que se recuerda",
    lead: "Tradicional plato marino bañado en nuestra salsa secreta, con mariscos frescos del día.",
    src: IMAGENES.heroArroz,
    label: "Arroz con mariscos",
  },
  {
    id: "causa",
    eyebrow: "Para compartir",
    title: "Causa crocante, piqueo y tradición",
    lead: "Rellena con una deliciosa pulpa de cangrejo, palta y mayonesa, acompañada de una salsa de maracuyá.",
    src: IMAGENES.heroCausa,
    label: "Causa crocante",
  },
];

export const ESPECIALIDADES = [
  {
    id: "cebiche-clasico",
    nombre: "Cebiche clásico",
    descripcion:
      "Delicioso y fresco pescado preparado de la forma tradicional con el toque de El Huarike.",
    precio: 45,
    foto: IMAGENES.platoCebiche,
    etiqueta: "Más pedido",
  },
  {
    id: "arroz-mariscos",
    nombre: "Arroz con mariscos",
    descripcion: "Tradicional plato marino bañado en nuestra salsa secreta.",
    precio: 48,
    foto: IMAGENES.platoArroz,
  },
  {
    id: "causa-crocante",
    nombre: "Causa crocante",
    descripcion:
      "Rellena con una deliciosa pulpa de cangrejo, palta y mayonesa, acompañada de una salsa de maracuyá.",
    precio: 32,
    foto: IMAGENES.platoCausa,
  },
  {
    id: "el-marinero",
    nombre: "El marinero",
    descripcion:
      "Piqueo de cebiche mixto, causa Huarike, tiradito de pescado, chicharrón de calamar y pulpo al olivo.",
    precio: 68,
    foto: IMAGENES.platoMarinero,
  },
];

export const PASOS_RESERVA = [
  {
    numero: 1,
    titulo: "Elige fecha, personas y turno",
    detalle:
      "Solo fechas disponibles: no se puede reservar para un día que ya pasó.",
  },
  {
    numero: 2,
    titulo: "Elige horario y mesa disponibles",
    detalle:
      "El sistema descarta el horario que ya está ocupado antes de confirmar.",
  },
  {
    numero: 3,
    titulo: "Confirma y recibe el detalle por WhatsApp",
    detalle: "Te llega el resumen con mesa, turno y número de reserva.",
  },
];

export const PROMOCIONES = [
  {
    id: "cebiche-2x1",
    nombre: "Martes de cebiche 2×1",
    destacada: true,
    vigencia: "Vigente hasta el 31 de diciembre",
    categoria: "almuerzos",
    horario: "Todos los martes de 12:00 a 17:00, en salón y terraza.",
    descripcion:
      "Dos cebiches clásicos por persona al precio de uno. El clásico de la casa, para compartir.",
    condiciones: [
      "2 cebiches clásicos por persona",
      "No acumulable con otras promociones",
      "Válido con reserva previa",
    ],
    codigo: "CEBICHE2X1",
    precio: "2×1",
    foto: IMAGENES.promoDestacada,
    label: "Cebiche clásico 2×1",
  },
  {
    id: "almuerzo-ejecutivo",
    nombre: "Almuerzo ejecutivo S/ 29",
    vigencia: "Lunes a viernes",
    categoria: "almuerzos",
    horario: "Lunes a viernes de 12:00 a 16:00",
    descripcion: "Entrada + plato de fondo + chicha morada.",
    condiciones: ["No acumulable", "No incluye postre"],
    codigo: "EJECUTIVO29",
    precio: "S/ 29",
    foto: IMAGENES.promoEjecutivo,
    label: "Almuerzo ejecutivo",
  },
  {
    id: "domingo-familiar",
    nombre: "Domingo familiar S/ 149",
    vigencia: "Todos los domingos",
    categoria: "familia",
    horario: "Domingos de 12:00 a 17:00",
    descripcion: "4 platos a elección + jarra de chicha morada para compartir.",
    condiciones: [
      "Grupos de 4 personas",
      "Menores de 8 años sin costo",
      "Reserva previa obligatoria",
    ],
    codigo: "FAMILIA149",
    precio: "S/ 149",
    foto: IMAGENES.promoFamiliar,
    label: "Mesa familiar de domingo",
  },
  {
    id: "desayuno-criollo",
    nombre: "Desayuno criollo S/ 19",
    vigencia: "Martes a domingo",
    categoria: "desayunos",
    horario: "Martes a domingo de 8:00 a 12:00",
    descripcion: "Tamal, pan con chicharrón y café pasado de la casa.",
    condiciones: ["Hasta las 12:00", "No acumulable"],
    codigo: "DESAYUNO19",
    precio: "S/ 19",
    foto: IMAGENES.promoDesayuno,
    label: "Desayuno criollo",
  },
  {
    id: "cumpleanos",
    nombre: "Cumpleaños en El Huarike",
    vigencia: "Todo el año",
    categoria: "familia",
    horario: "Cualquier turno, con 24 horas de anticipación",
    descripcion: "Postre y sorpresa de la casa para el cumpleañero.",
    condiciones: [
      "Desde 6 personas",
      "Avisar 24 horas antes",
      "Sujeto a disponibilidad",
    ],
    codigo: "CUMPLE",
    precio: "Cortesía",
    foto: IMAGENES.promoCumpleanos,
    label: "Cumpleaños en mesa",
  },
];

export const FILTROS_PROMOCIONES = [
  { id: "todas", label: "Todas" },
  { id: "desayunos", label: "Desayunos" },
  { id: "almuerzos", label: "Almuerzos" },
  { id: "familia", label: "Familia" },
];

export const CATEGORIAS_CARTA = [
  {
    id: "cebiches",
    nombre: "Cebiches y tiraditos",
    platos: [
      {
        id: "cebiche-clasico",
        nombre: "Cebiche clásico",
        descripcion:
          "Delicioso y fresco pescado preparado de la forma tradicional con el toque de El Huarike.",
        precio: 45,
        etiquetas: ["Más pedido"],
        foto: IMAGENES.platoCebiche,
        disponible: true,
      },
      {
        id: "cebiche-mixto",
        nombre: "Cebiche mixto",
        descripcion:
          "Pescado, calamar, conchas y langostinos en leche de tigre al punto.",
        precio: 52,
        etiquetas: ["Más pedido"],
        foto: IMAGENES.platoCebiche,
        disponible: true,
      },
      {
        id: "tiradito-aji-amarillo",
        nombre: "Tiradito en ají amarillo",
        descripcion:
          "Láminas de pescado en crema de ají amarillo con choclo y camote.",
        precio: 46,
        etiquetas: ["Sin gluten", "Picante suave"],
        foto: IMAGENES.platoCebiche,
        disponible: true,
      },
      {
        id: "leche-de-tigre",
        nombre: "Leche de tigre",
        descripcion: "Nuestro jugo de cebiche servido como entrada.",
        precio: 22,
        etiquetas: ["Para compartir"],
        foto: IMAGENES.platoCebiche,
        disponible: true,
      },
    ],
  },
  {
    id: "piqueos",
    nombre: "Piqueos",
    platos: [
      {
        id: "el-marinero",
        nombre: "El marinero",
        descripcion:
          "Piqueo de cebiche mixto, causa Huarike, tiradito de pescado, chicharrón de calamar y pulpo al olivo.",
        precio: 68,
        etiquetas: ["Para compartir"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
      {
        id: "causa-crocante",
        nombre: "Causa crocante",
        descripcion:
          "Rellena con pulpa de cangrejo, palta y mayonesa, con salsa de maracuyá.",
        precio: 32,
        etiquetas: ["Más pedido"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
      {
        id: "piqueo-huarike",
        nombre: "Piqueo Huarike",
        descripcion:
          "Cuatro bocados de la casa: chicharrón de calamar, conchitas, causa y tiradito.",
        precio: 54,
        etiquetas: ["Para compartir"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
    ],
  },
  {
    id: "arroces",
    nombre: "Arroces",
    platos: [
      {
        id: "arroz-mariscos",
        nombre: "Arroz con mariscos",
        descripcion:
          "Tradicional plato marino bañado en nuestra salsa secreta.",
        precio: 48,
        etiquetas: ["Sin gluten"],
        foto: IMAGENES.platoArroz,
        disponible: true,
      },
      {
        id: "arroz-pato",
        nombre: "Arroz con pato",
        descripcion:
          "Arroz con culantro y pato de corral, cocinado a fuego lento.",
        precio: 46,
        etiquetas: [],
        foto: IMAGENES.platoArroz,
        disponible: true,
      },
      {
        id: "chaufa-mariscos",
        nombre: "Chaufa de mariscos",
        descripcion: "Arroz salteado al wok con mariscos y cebollita china.",
        precio: 42,
        etiquetas: [],
        foto: IMAGENES.platoArroz,
        disponible: false,
      },
    ],
  },
  {
    id: "pescados",
    nombre: "Pescados",
    platos: [
      {
        id: "pescado-macho",
        nombre: "Pescado a lo macho",
        descripcion:
          "Filete de pescado con salsa de mariscos al ají panca y arroz blanco.",
        precio: 58,
        etiquetas: ["Picante medio"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
      {
        id: "tacu-tacu",
        nombre: "Tacu tacu con pescado",
        descripcion:
          "Tacu tacu de frejol y arroz con filete de pescado a la plancha.",
        precio: 46,
        etiquetas: ["Sin gluten"],
        foto: IMAGENES.platoTacuTacu,
        disponible: true,
      },
      {
        id: "chita-frita",
        nombre: "Chita frita",
        descripcion:
          "Pescado entero del día, frito y acompañado de yuca y sarza criolla.",
        precio: 52,
        etiquetas: ["Pescado del día"],
        foto: IMAGENES.platoTacuTacu,
        disponible: true,
      },
    ],
  },
  {
    id: "mariscos",
    nombre: "Mariscos",
    platos: [
      {
        id: "pulpo-olivo",
        nombre: "Pulpo al olivo",
        descripcion: "Pulpo tierno en crema de aceituna botija y limón.",
        precio: 56,
        etiquetas: ["Sin gluten"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
      {
        id: "conchitas-parmesana",
        nombre: "Conchitas a la parmesana",
        descripcion: "Conchas al gratín con parmesano y un toque de limón.",
        precio: 44,
        etiquetas: ["Para compartir"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
      {
        id: "jalea-mixta",
        nombre: "Jalea mixta",
        descripcion:
          "Pescado, calamar y langostinos crocantes con salsa criolla.",
        precio: 62,
        etiquetas: ["Para compartir"],
        foto: IMAGENES.platoMarinero,
        disponible: true,
      },
    ],
  },
  {
    id: "causas",
    nombre: "Causas",
    platos: [
      {
        id: "causa-cangrejo",
        nombre: "Causa de cangrejo",
        descripcion: "Papa amarilla con pulpa de cangrejo y palta.",
        precio: 38,
        etiquetas: ["Sin gluten"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
      {
        id: "causa-pulpa",
        nombre: "Causa de pulpa de cangrejo y maracuyá",
        descripcion: "Nuestra causa insignia con salsa de maracuyá.",
        precio: 36,
        etiquetas: ["Más pedido"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
    ],
  },
  {
    id: "postres",
    nombre: "Postres",
    platos: [
      {
        id: "suspiro",
        nombre: "Suspiro limeño",
        descripcion: "Manjar blanco con merengue al oporto.",
        precio: 18,
        etiquetas: ["Vegetariano"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
      {
        id: "picarones",
        nombre: "Picarones",
        descripcion: "Cuatro picarones con miel de chancaca.",
        precio: 16,
        etiquetas: ["Vegetariano"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
    ],
  },
  {
    id: "bebidas",
    nombre: "Bebidas",
    platos: [
      {
        id: "chicha-jarra",
        nombre: "Chicha morada (jarra)",
        descripcion: "Preparada en casa, sin colorantes.",
        precio: 18,
        etiquetas: ["Vegetariano"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
      {
        id: "limonada-frozen",
        nombre: "Limonada frozen",
        descripcion: "Limón, hierbabuena y hielo frappé.",
        precio: 14,
        etiquetas: ["Vegetariano"],
        foto: IMAGENES.platoCausa,
        disponible: true,
      },
    ],
  },
];

export const FILTROS_CARTA = [
  { id: "todos", label: "Todos" },
  { id: "para-compartir", label: "Para compartir" },
  { id: "sin-picante", label: "Sin picante" },
  { id: "vegetariano", label: "Vegetariano" },
];

export const RESENAS = [
  {
    id: "r1",
    valor: 5,
    cita: "El cebiche más fresco que probé en San Borja. La atención es rápida y el ambiente familiar.",
    autor: "María P.",
    origen: "Reseña de Google",
  },
  {
    id: "r2",
    valor: 5,
    cita: "Fuimos por el almuerzo ejecutivo y volvimos por el arroz con mariscos. Porciones generosas.",
    autor: "Jorge R.",
    origen: "Reseña de Google",
  },
  {
    id: "r3",
    valor: 4,
    cita: "Reservamos por WhatsApp un domingo y nos atendieron puntual. El suspiro limeño, imperdible.",
    autor: "Cecilia T.",
    origen: "Reseña de Google",
  },
];

export const HISTORIA = [
  "EL HUARIKE es un concepto gastronómico que exhibe lo más clásico de la comida marina peruana, con lo mejor en pescados y mariscos, un servicio de primera y un ambiente que transporta al consumidor a un lugar remoto, en donde el placer es el protagonista.",
  "El nombre EL HUARIKE hace referencia a los tradicionales “huarikes” limeños, lugares famosos aunque de perfil bajo, en donde uno podía comer muy sabroso.",
  "Desde el año 2006 brindando lo mejor del mar a su mesa.",
];

export const HITOS = [
  {
    anio: "2006",
    titulo: "Abrimos en San Borja",
    detalle: "Con doce mesas y una barra de cebiches.",
  },
  {
    anio: "2014",
    titulo: "Sumamos la terraza",
    detalle: "Espacio para 40 personas más.",
  },
  {
    anio: "2020",
    titulo: "Cocina para llevar",
    detalle: "Pedidos por WhatsApp y recojo en puerta.",
  },
  {
    anio: "2024",
    titulo: "Más de 90 000 platos servidos",
    detalle: "Dato de prueba del prototipo.",
  },
];

export const DIFERENCIALES = [
  {
    id: "pescado",
    icono: "check",
    titulo: "Pescado del día",
    detalle:
      "Compramos cada mañana en el terminal pesquero: si la pesca viene corta, el plato del día se avisa.",
  },
  {
    id: "sazon",
    icono: "info",
    titulo: "Sazón de casa",
    detalle:
      "La leche de tigre y las salsas se preparan en casa, sin conservantes ni colorantes.",
  },
  {
    id: "servicio",
    icono: "users",
    titulo: "Servicio de barrio",
    detalle:
      "Te conocemos por tu nombre. Reservas por WhatsApp y te confirmamos en minutos.",
  },
];

export const EQUIPO = [
  {
    id: "ana",
    nombre: "Ana Quispe",
    rol: "Chef ejecutiva",
    frase: "El cebiche se hace con pescado del día o no se hace.",
    foto: IMAGENES.equipoAna,
  },
  {
    id: "luis",
    nombre: "Luis Paredes",
    rol: "Jefe de salón",
    frase: "Una mesa bien atendida vuelve sin que la llames.",
    foto: IMAGENES.equipoLuis,
  },
  {
    id: "rosa",
    nombre: "Rosa Medina",
    rol: "Maestra cevichera",
    frase: "La sazón no se mide: se prueba.",
    foto: IMAGENES.equipoRosa,
  },
];

export const MOTIVOS_CONTACTO = [
  { value: "reserva-grupal", label: "Reserva grupal" },
  { value: "evento-privado", label: "Evento privado" },
  { value: "consulta", label: "Consulta" },
  { value: "reclamo", label: "Reclamo" },
];

export const TERMINOS_TEXTO =
  "He leído y acepto los términos y condiciones del uso de mis datos personales";
