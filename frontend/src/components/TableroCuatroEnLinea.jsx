import { useState } from "react";
import "./TableroCuatroEnLinea.css";

// Dibuja el tablero y las fichas. No sabe de reglas: solo pinta lo que dice el estado
// y avisa en qué columna hicieron clic.
export default function TableroCuatroEnLinea({
  tablero,
  lineaGanadora,
  deshabilitado,
  onColumna,
  etiquetaColumna,
}) {
  const [columnaActiva, setColumnaActiva] = useState(null);
  const columnas = tablero[0].length;

  const esGanadora = (f, c) =>
    Boolean(lineaGanadora) && lineaGanadora.some(([lf, lc]) => lf === f && lc === c);

  const columnaLlena = (c) => tablero[0][c] !== 0;

  return (
    <div className="c4-tablero" style={{ "--columnas": columnas }}>
      {/* Encabezados 1..N: también sirven para soltar la ficha */}
      {Array.from({ length: columnas }, (_, c) => (
        <button
          key={`h${c}`}
          type="button"
          className={"c4-encabezado" + (columnaActiva === c ? " activa" : "")}
          disabled={deshabilitado || columnaLlena(c)}
          aria-label={etiquetaColumna(c + 1)}
          onClick={() => onColumna(c)}
          onMouseEnter={() => setColumnaActiva(c)}
          onMouseLeave={() => setColumnaActiva(null)}
        >
          {c + 1}
        </button>
      ))}

      {tablero.map((fila, f) =>
        fila.map((valor, c) => (
          <div
            key={`${f}-${c}`}
            className={
              "c4-casilla" +
              (valor ? ` j${valor}` : "") +
              (esGanadora(f, c) ? " ganadora" : "")
            }
            onClick={() => !deshabilitado && !columnaLlena(c) && onColumna(c)}
            onMouseEnter={() => setColumnaActiva(c)}
            onMouseLeave={() => setColumnaActiva(null)}
          />
        ))
      )}
    </div>
  );
}
