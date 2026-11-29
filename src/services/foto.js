// Resolutor de fotos del API.
//
// El backend guarda rutas relativas al disco ("storage/platos/abc.jpg") y las
// sirve desde el mismo origen del API, no desde el frontend. `fotoUrl` prefija
// ese origen; las rutas vacías se devuelven vacías para que el componente
// `Photo` muestre su placeholder de "imagen pendiente".

import { urlApi } from "./api.js";

/**
 * Convierte la ruta de foto del API en una URL completa.
 * - Rutas absolutas (http/https) y data: se devuelven tal cual.
 * - Rutas relativas se prefijan con el origen del API.
 * - Vacías/null/undefined devuelven "" (el placeholder lo resuelve Photo).
 */
export function fotoUrl(rutaRelativa) {
  if (!rutaRelativa) return "";
  const ruta = String(rutaRelativa).trim();
  if (!ruta) return "";
  if (/^(https?|data):/i.test(ruta)) return ruta;
  return `${new URL(urlApi()).origin}/${ruta.replace(/^\/+/, "")}`;
}
