import { Modal } from "react-bootstrap";

/**
 * Modal del panel con los materiales de marca.
 *
 * El foco, el cierre con Escape y el `aria-modal` los pone react-bootstrap; acá
 * solo se define el cuerpo y el pie, y se permiten acciones propias para no
 * esconder el botón destructivo.
 */
export const ModalPanel = ({
  abierto,
  titulo,
  children,
  acciones,
  onClose,
  tono = "neutral",
}) => (
  <Modal
    show={abierto}
    onHide={onClose}
    centered
    dialogClassName={`panel-modal panel-modal--${tono}`}
    aria-labelledby="panel-modal-titulo"
  >
    <Modal.Header closeButton>
      <Modal.Title id="panel-modal-titulo" className="panel-modal__titulo">
        {titulo}
      </Modal.Title>
    </Modal.Header>
    <Modal.Body>{children}</Modal.Body>
    {acciones ? <Modal.Footer>{acciones}</Modal.Footer> : null}
  </Modal>
);
