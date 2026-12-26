import api from "./api";

// Contrato real del backend (KJOM-24/25/26, games/views_cuatro_en_linea.py).
// La API no guarda la partida: el front manda el estado completo en cada jugada.

export async function crearPartida(filas = 6, columnas = 7) {
  const { data } = await api.post("/cuatro-en-linea/partida", { filas, columnas });
  return data.estado;
  // estado = { tablero (filas x columnas, 0 vacío / 1 / 2), n, turno, terminada, ganador, lineaGanadora }
}

export async function soltarFicha(estado, columna) {
  const { data } = await api.post("/cuatro-en-linea/jugada", { estado, columna });
  return data; // { fila, columna, estado }
}
