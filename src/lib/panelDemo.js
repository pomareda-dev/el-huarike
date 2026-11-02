/**
 * Reservas de demostracion del panel.
 *
 * Solo se siembran cuando alguien entra con la cuenta de demostracion
 * (`CUENTA_ADMIN_DEMO`). Se regeneran cuando cambia el dia para que «Reservas
 * de hoy» y Reportes nunca arranquen vacios en la sustentacion. Las reservas
 * reales no se tocan: llevar `demo: true` las identifica (ver D2 del documento
 * de la feature).
 */

import { hoyISO, sumarDias } from "./horario";
import { MESAS } from "./reservas";

const personas = [
  {
    nombre: "Lucía Ramírez",
    correo: "demo@elhuarike.com",
    telefono: "+51 987 654 321",
    notas: "Cumpleaños de la clienta: traer postre y una vela.",
  },
  {
    nombre: "Jorge Mendoza",
    correo: "jorge.mendoza@correo.pe",
    telefono: "+51 986 112 233",
    notas: "",
  },
  {
    nombre: "Rosa Ttito",
    correo: "rosa.ttito@correo.pe",
    telefono: "+51 955 334 112",
    notas: "Mesa junto a la ventana si es posible.",
  },
  {
    nombre: "Carlos Ayala",
    correo: "carlos.ayala@correo.pe",
    telefono: "+51 944 221 556",
    notas: "",
  },
  {
    nombre: "Milagros Sosa",
    correo: "milagros.sosa@correo.pe",
    telefono: "+51 933 778 990",
    notas: "Grupo familiar con dos niños.",
  },
  {
    nombre: "Diego Huamán",
    correo: "diego.huaman@correo.pe",
    telefono: "+51 922 445 667",
    notas: "",
  },
  {
    nombre: "Ana Torres",
    correo: "ana.torres@correo.pe",
    telefono: "+51 911 556 778",
    notas: "",
  },
  {
    nombre: "Rocío Vega",
    correo: "rocio.vega@correo.pe",
    telefono: "+51 900 667 889",
    notas: "Alergia al maní.",
  },
  {
    nombre: "Marco Chávez",
    correo: "marco.chavez@correo.pe",
    telefono: "+51 988 123 456",
    notas: "",
  },
  {
    nombre: "Diego Paredes",
    correo: "diego.paredes@correo.pe",
    telefono: "+51 977 234 567",
    notas: "",
  },
  {
    nombre: "Sofía Vargas",
    correo: "sofia.vargas@correo.com",
    telefono: "+51 966 345 678",
    notas: "",
  },
  {
    nombre: "Jorge Salas",
    correo: "jorge.salas@correo.pe",
    telefono: "+51 955 456 789",
    notas: "",
  },
];

const mesa = (numero) => MESAS.find((candidata) => candidata.numero === numero);

const crear = ({
  indice,
  hoy,
  fecha,
  hora,
  personas: cantidad,
  numeroMesa,
  estado,
  autor = "Ana Quispe",
}) => {
  const persona = personas[indice % personas.length];
  const asignada = mesa(numeroMesa);
  const folio = `HRK-${9001 + indice}`;
  const creadaEn = new Date(`${hoy}T09:00:00`).toISOString();
  return {
    id: `reserva-${folio.toLowerCase()}`,
    folio,
    correo: persona.correo,
    nombre: persona.nombre,
    telefono: persona.telefono,
    notas: persona.notas,
    platos: [],
    subtotal: 0,
    fecha,
    hora,
    personas: cantidad,
    mesaId: asignada.id,
    mesaNumero: asignada.numero,
    zona: asignada.zona,
    estado,
    creadaEn,
    creadaPor: autor,
    historial:
      estado === "confirmada"
        ? [
            {
              tipo: "estado",
              texto: "Confirmada por WhatsApp al cliente",
              autor,
              cuando: creadaEn,
            },
          ]
        : [],
    demo: true,
    demoDia: hoy,
  };
};

/**
 * Dia de demostracion: reservas de hoy, una de ayer y una de mañana.
 * Los indices de `personas` se reparten para que la tabla no repita clientes.
 */
export const reservasDemoPanel = ({ ahora = new Date() } = {}) => {
  const hoy = hoyISO(ahora);
  const ayer = sumarDias(new Date(`${hoy}T00:00:00`), -1);
  const manana = sumarDias(new Date(`${hoy}T00:00:00`), 1);

  return [
    crear({ indice: 0, hoy, fecha: hoy, hora: "12:30", personas: 2, numeroMesa: 1, estado: "confirmada" }),
    crear({ indice: 1, hoy, fecha: hoy, hora: "13:00", personas: 4, numeroMesa: 6, estado: "confirmada" }),
    crear({ indice: 2, hoy, fecha: hoy, hora: "13:30", personas: 6, numeroMesa: 3, estado: "por-confirmar" }),
    crear({ indice: 3, hoy, fecha: hoy, hora: "19:00", personas: 4, numeroMesa: 4, estado: "confirmada" }),
    crear({ indice: 4, hoy, fecha: hoy, hora: "19:30", personas: 2, numeroMesa: 7, estado: "confirmada" }),
    crear({ indice: 5, hoy, fecha: hoy, hora: "20:00", personas: 4, numeroMesa: 5, estado: "confirmada" }),
    crear({ indice: 6, hoy, fecha: hoy, hora: "20:30", personas: 2, numeroMesa: 9, estado: "por-confirmar" }),
    crear({ indice: 7, hoy, fecha: hoy, hora: "21:00", personas: 6, numeroMesa: 2, estado: "confirmada" }),
    crear({ indice: 8, hoy, fecha: hoy, hora: "21:30", personas: 2, numeroMesa: 1, estado: "cancelada" }),
    crear({ indice: 9, hoy, fecha: ayer, hora: "20:00", personas: 4, numeroMesa: 4, estado: "no-show" }),
    crear({ indice: 10, hoy, fecha: ayer, hora: "21:00", personas: 2, numeroMesa: 8, estado: "finalizada" }),
    crear({ indice: 11, hoy, fecha: manana, hora: "20:00", personas: 4, numeroMesa: 6, estado: "confirmada" }),
  ];
};
