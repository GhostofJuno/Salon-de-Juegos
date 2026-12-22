import "./TableroMemoria.css";

// Figuras de las cartas. El numero que manda la API (1, 2, 3...) indica cual se dibuja.
const FIGURAS = ["✿", "◔", "✸", "⬢", "★", "♥", "☾", "◆", "▲", "●", "✚", "☀"];

export default function TableroMemoria({
  cartas,
  encontradas,
  duenos,
  volteadas,
  bloqueado,
  onCarta,
}) {
  const columnas = Math.ceil(Math.sqrt(cartas.length));

  return (
    <div
      className="memoria-tablero"
      style={{ gridTemplateColumns: `repeat(${columnas}, 1fr)` }}
    >
      {cartas.map((valor, i) => {
        const dueno = duenos[i];
        const bocaArriba = volteadas.includes(i) || encontradas[i];
        const figura = FIGURAS[(valor - 1) % FIGURAS.length];
        return (
          <button
            key={i}
            type="button"
            className={
              "memoria-carta" +
              (bocaArriba ? " arriba" : "") +
              (encontradas[i] && dueno ? ` par j${dueno}` : "")
            }
            onClick={() => onCarta(i)}
            disabled={bloqueado || bocaArriba}
            aria-label={bocaArriba ? `Carta ${i + 1}` : `Carta ${i + 1} oculta`}
          >
            {bocaArriba ? <span className="figura">{figura}</span> : <span className="punto" />}
          </button>
        );
      })}
    </div>
  );
}
