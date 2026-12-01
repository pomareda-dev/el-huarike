import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, apiFetch } from "@/services/api";

import { esSinSesion, tokenPanel } from "./api";

/**
 * Carga un recurso del panel (`/panel/**`) con el token de la sesión y
 * reintentar, sin dejar que una respuesta tardía pise la última petición.
 *
 * `alSinSesion` se llama ante un 401/403 para que la vista vuelva al login
 * con su ruta actual, igual que hace `RequiereAdmin`.
 */
export const useRecursoPanel = (ruta, { query, alSinSesion } = {}) => {
  const inactivo = !ruta;
  const [estado, setEstado] = useState({
    cargando: !inactivo,
    datos: null,
    error: null,
  });
  const idSolicitud = useRef(0);
  // La vista suele pasar un cierre nuevo en cada render: guardarlo en un
  // ref evita que `cargar` cambie de identidad y relance la petición sin fin.
  const alSinSesionRef = useRef(alSinSesion);
  useEffect(() => {
    alSinSesionRef.current = alSinSesion;
  }, [alSinSesion]);
  const clave = `${ruta}?${new URLSearchParams(
    Object.entries(query ?? {}).filter(
      ([, valor]) => valor !== undefined && valor !== null,
    ),
  ).toString()}`;

  const cargar = useCallback(async () => {
    if (inactivo) return;
    const id = idSolicitud.current + 1;
    idSolicitud.current = id;
    setEstado((anterior) => ({ ...anterior, cargando: true, error: null }));
    try {
      const datos = await apiFetch(ruta, { query, token: tokenPanel() });
      if (idSolicitud.current !== id) return;
      setEstado({ cargando: false, datos, error: null });
    } catch (error) {
      if (idSolicitud.current !== id) return;
      if (esSinSesion(error)) {
        alSinSesionRef.current?.();
        return;
      }
      setEstado({
        cargando: false,
        datos: null,
        error: error instanceof ApiError ? error : new ApiError({ status: 0 }),
      });
    }
    // `clave` representa la ruta y los query que afectan la petición.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruta, clave, inactivo]);

  useEffect(() => {
    void Promise.resolve().then(cargar);
  }, [cargar]);

  return { ...estado, recargar: cargar };
};
