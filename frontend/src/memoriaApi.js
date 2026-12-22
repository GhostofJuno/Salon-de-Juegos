import api from "./api";

// Contrato real del backend (KJOM-10, games/views.py).
// La API no guarda la partida: el front manda el estado en cada jugada.

export async function crearPartida(pares) {
  const { data } = await api.post("/memoria/partida", { pares });
  return data.estado;
  // estado = { cartas, encontradas, turno, puntos: {"1","2"}, terminada, ganador }
}

export async function enviarJugada(estado, carta1, carta2) {
  const { data } = await api.post("/memoria/jugada", { estado, carta1, carta2 });
  return data; // { esPareja, cartasVolteadas, estado }
}
