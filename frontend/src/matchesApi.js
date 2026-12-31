import api from "./api";

// Sesiones e invitaciones (backend/matches). Aquí la partida sí se guarda en el servidor.
const datos = (promesa) => promesa.then((r) => r.data);

export const listarSesiones = () => datos(api.get("/matches")).then((d) => d.sesiones);
export const obtenerSesion = (id) => datos(api.get(`/matches/${id}`));
export const invitar = (cuerpo) => datos(api.post("/matches", cuerpo));
export const responderInvitacion = (id, aceptar) =>
  datos(api.post(`/matches/${id}/respuesta`, { aceptar }));
export const empezarPartida = (id) => datos(api.post(`/matches/${id}/empezar`));
export const enviarJugadaSesion = (id, jugada) => datos(api.post(`/matches/${id}/jugada`, jugada));
export const suspenderSesion = (id) => datos(api.post(`/matches/${id}/suspender`));
export const reanudarSesion = (id) => datos(api.post(`/matches/${id}/reanudar`));
export const cancelarSesion = (id) => datos(api.post(`/matches/${id}/cancelar`));
