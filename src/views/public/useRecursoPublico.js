import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/services/api";

/** Carga un recurso público y permite reintentar sin dejar respuestas tardías. */
export const useRecursoPublico = (ruta, opciones = {}) => {
  const [estado, setEstado] = useState({ cargando: true, datos: null, error: null });
  const clave = `${ruta}?${new URLSearchParams(opciones.query ?? {}).toString()}`;

  const cargar = useCallback(async () => {
    setEstado((anterior) => ({ ...anterior, cargando: true, error: null }));
    try {
      const datos = await apiFetch(ruta, opciones);
      setEstado({ cargando: false, datos, error: null });
    } catch (error) {
      setEstado({ cargando: false, datos: null, error });
    }
  // `clave` representa las opciones serializables que afectan la petición.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruta, clave]);

  useEffect(() => {
    // Diferir el arranque evita un setState síncrono durante el efecto y deja
    // que React pinte primero el estado de carga estable.
    void Promise.resolve().then(cargar);
  }, [cargar]);

  return { ...estado, recargar: cargar };
};
