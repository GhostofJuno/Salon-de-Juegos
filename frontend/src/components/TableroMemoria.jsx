import "./TableroMemoria.css";

// Figuras de las cartas. El valor que manda el API (0, 1, 2...) indica cuál se dibuja.
const FIGURAS = ["✿", "◔", "✸", "⬢", "★", "♥", "☾", "◆", "▲", "●", "✚", "☀"];

export default function TableroMemoria({
  tablero,
  volteadas,
  emparejadas,
  bloqueado,
  onCarta,
}) {
  const columnas = Math.ceil(Math.sqrt(tablero.length));

  return (
    <div
      className="memoria-tablero"
      style={{ gridTemplateColumns: `repeat(${columnas}, 1fr)` }}
    >
      {tablero.map((valor, i) => {
        const dueno = emparejadas[i];
        const boca_arriba = volteadas.includes(i) || dueno !== undefined;
        return (
          <button
            key={i}
            type="button"
            className={
              "memoria-carta" +
              (boca_arriba ? " arriba" : "") +
              (dueno !== undefined ? ` par j${dueno}` : "")
            }
            onClick={() => onCarta(i)}
            disabled={bloqueado || boca_arriba}
            aria-label={boca_arriba ? `Carta ${i + 1}` : `Carta ${i + 1} oculta`}
          >
            {boca_arriba ? (
              <span className={`figura f${valor % FIGURAS.length}`}>
                {FIGURAS[valor % FIGURAS.length]}
              </span>
            ) : (
              <span className="punto" />
            )}
          </button>
        );
      })}
    </div>
  );
}
