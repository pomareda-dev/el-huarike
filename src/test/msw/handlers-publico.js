import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";

const base = urlApi();

export const cartaPublica = {
  categorias: [{ id: 1, nombre: "Cebiches", activa: true, platos: [
    { id: 1, nombre: "Cebiche clásico", descripcion: "Fresco", precio: 45, etiquetas: ["Para compartir"], foto: null, disponible: true },
    { id: 4, nombre: "Tiradito en ají amarillo", descripcion: "Picante suave", precio: 46, etiquetas: ["Picante suave"], foto: null, disponible: true },
    { id: 2, nombre: "Chaufa de mariscos", descripcion: "Con mariscos", precio: 42, etiquetas: [], foto: null, disponible: false },
  ] }, { id: 2, nombre: "Postres", activa: true, platos: [{ id: 3, nombre: "Suspiro limeño", descripcion: "Dulce", precio: 18, etiquetas: ["Vegetariano"], foto: null, disponible: true }] }],
};

export const promocionesPublicas = [
  { id: 1, nombre: "Martes de cebiche 2×1", destacada: true, vigencia: "Hasta diciembre", categoria: "almuerzos", condiciones: ["No acumulable con otras promociones"], codigo: "CEBICHE2X1", precio_texto: "2×1", foto: null },
  { id: 2, nombre: "Desayuno criollo S/ 19", destacada: false, vigencia: "Martes a domingo", categoria: "desayunos", condiciones: ["Hasta las 12"], codigo: "DESAYUNO19", precio_texto: "S/ 19", foto: null },
  { id: 3, nombre: "Almuerzo ejecutivo S/ 29", destacada: false, vigencia: "Lunes a viernes", categoria: "almuerzos", condiciones: ["No acumulable"], codigo: "EJECUTIVO29", precio_texto: "S/ 29", foto: null },
];

export const handlersPublico = [
  http.get(`${base}/horarios`, () => HttpResponse.json({ estado: { abierto: true, mensaje: "Abierto ahora · cierra a las 17:00" }, horarios: [{ id: 1, nombre: "Desayunos", dias: [2, 3, 4, 5, 6, 0], abre: "08:00", cierra: "12:00" }, { id: 2, nombre: "Almuerzos", dias: [1, 2, 3, 4, 5, 6, 0], abre: "12:00", cierra: "17:00" }] })),
  http.get(`${base}/turnos`, () => HttpResponse.json({ turnos: [{ id: "desayuno", nombre: "Desayuno", slots: ["08:00"] }, { id: "almuerzo", nombre: "Almuerzo", slots: ["12:00", "12:30"] }] })),
  http.get(`${base}/disponibilidad`, () => HttpResponse.json({ slots: [{ turno: "almuerzo", hora: "12:00", resumen: "Quedan 3 mesas" }] })),
  http.get(`${base}/carta`, () => HttpResponse.json(cartaPublica)),
  http.get(`${base}/promociones`, () => HttpResponse.json({ promociones: promocionesPublicas, filtros: ["desayunos", "almuerzos"] })),
];
