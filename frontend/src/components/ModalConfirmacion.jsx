import "./ModalConfirmacion.css";

// Ventana de confirmación (pausa, reanudación y cancelación del prototipo).
// acciones: [{ etiqueta, onClick, principal, deshabilitado }]
export default function ModalConfirmacion({ titulo, texto, acciones }) {
  return (
    <div className="modal-fondo" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <div className="modal-caja">
        <h2 id="modal-titulo">{titulo}</h2>
        {texto && <p>{texto}</p>}
        {acciones.map(({ etiqueta, onClick, principal, deshabilitado }) => (
          <button
            key={etiqueta}
            type="button"
            className={principal ? "ses-principal" : "ses-secundario"}
            disabled={deshabilitado}
            onClick={onClick}
          >
            {etiqueta}
          </button>
        ))}
      </div>
    </div>
  );
}
