import api from "./api";

// Contrato definido en KJOM-10 (API y motor de Memoria).

export async function crearPartida(pares) {
  const { data } = await api.post("/memoria/partidas", { pares });
  return data; // { id, tablero: [...], turno }
}

export async function enviarJugada(partidaId, carta1, carta2) {
  const { data } = await api.post(`/memoria/partidas/${partidaId}/jugada`, {
    carta1,
    carta2,
  });
  return data; // { esPareja, turno, terminada }
}
