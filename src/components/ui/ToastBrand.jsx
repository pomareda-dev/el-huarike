import { Toast, ToastContainer } from "react-bootstrap";
import { createPortal } from "react-dom";

import { Button } from "./Button";
import { Icon } from "./Icon";

const TONOS = {
  success: { clase: "toast-brand--success", icono: "check" },
  info: { clase: "toast-brand--info", icono: "info" },
  danger: { clase: "toast-brand--danger", icono: "alert" },
};

/**
 * Aviso flotante equivalente al `Toast` del prototipo, armado con el `Toast` de
 * react-bootstrap: el temporizador (`autohide`/`delay`), la animación de salida
 * y el apilado los pone la librería, y `toast-brand` aporta el estilo de marca
 * (superficie, borde de tono y sombra de overlay).
 *
 * Se monta en un portal sobre `document.body` para que un contenedor con
 * `transform` o `overflow` de la vista no recorte el aviso fijo.
 *
 * El anuncio es el del `Toast` nativo: `role="alert"` con `aria-live="assertive"`
 * y `aria-atomic="true"`. Es más urgente que un `role="status"`, a cambio de que
 * el aviso se lea siempre completo y sin robar el foco.
 */
export const ToastBrand = ({
  mostrar,
  titulo,
  mensaje,
  tono = "success",
  autoCierre = 4000,
  onClose,
  accion = null,
  className = "",
}) => {
  if (typeof document === "undefined") return null;

  const estilo = TONOS[tono] ?? TONOS.success;

  return createPortal(
    <ToastContainer
      position="bottom-end"
      containerPosition="fixed"
      className="p-3"
    >
      <Toast
        show={mostrar}
        onClose={onClose}
        // Con una acción disponible el aviso no se cierra solo: si desapareciera,
        // el usuario perdería la opción de deshacer.
        autohide={Boolean(autoCierre) && !accion}
        delay={autoCierre}
        className={`toast-brand ${estilo.clase} ${className}`.trim()}
      >
        <Toast.Body className="toast-brand__body">
          <span className="info-row__icon" aria-hidden="true">
            <Icon name={estilo.icono} size={18} />
          </span>
          <div className="d-flex flex-column gap-1 flex-grow-1">
            {titulo ? <span className="text-body-strong">{titulo}</span> : null}
            {mensaje ? (
              <span className="text-caption text-muted-ink">{mensaje}</span>
            ) : null}
          </div>
          {accion}
          <Button
            variante="ghost"
            className="toast-brand__close"
            aria-label="Cerrar aviso"
            onClick={onClose}
          >
            <Icon name="x" size={16} />
          </Button>
        </Toast.Body>
      </Toast>
    </ToastContainer>,
    document.body,
  );
};
