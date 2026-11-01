import { useEffect } from "react";
import { createPortal } from "react-dom";

import { Icon } from "./Icon";

const TONOS = {
  success: { clase: "toast-brand--success", icono: "check" },
  info: { clase: "toast-brand--info", icono: "info" },
  danger: { clase: "toast-brand--danger", icono: "alert" },
};

/**
 * Aviso flotante con cierre automatico, equivalente al `Toast` del prototipo.
 * Se anuncia con `role="status"` para que un lector de pantalla lo lea sin
 * robar el foco.
 */
export const ToastBrand = ({
  mostrar,
  titulo,
  mensaje,
  tono = "success",
  autoCierre = 4000,
  onClose,
}) => {
  useEffect(() => {
    if (!mostrar || !autoCierre) return undefined;
    const temporizador = window.setTimeout(() => onClose?.(), autoCierre);
    return () => window.clearTimeout(temporizador);
  }, [mostrar, autoCierre, onClose]);

  if (!mostrar || typeof document === "undefined") return null;

  const estilo = TONOS[tono] ?? TONOS.success;

  return createPortal(
    <div className="toast-stack">
      <div className={`toast-brand ${estilo.clase}`} role="status" aria-live="polite">
        <span className="info-row__icon" aria-hidden="true">
          <Icon name={estilo.icono} size={18} />
        </span>
        <div className="d-flex flex-column gap-1 flex-grow-1">
          {titulo ? <span className="text-body-strong">{titulo}</span> : null}
          {mensaje ? (
            <span className="text-caption text-muted-ink">{mensaje}</span>
          ) : null}
        </div>
        <button
          type="button"
          className="btn btn-brand btn-brand-ghost"
          style={{ minHeight: 32, padding: "4px 8px" }}
          aria-label="Cerrar aviso"
          onClick={onClose}
        >
          <Icon name="x" size={16} />
        </button>
      </div>
    </div>,
    document.body,
  );
};
