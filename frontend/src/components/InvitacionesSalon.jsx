import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../AuthContext";
import { listarSesiones } from "../matchesApi";

const CADA_MS = 5000;

// Invitaciones recibidas y sesiones en curso, para mostrarlas en el salón
export default function InvitacionesSalon() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [sesiones, setSesiones] = useState([]);

  useEffect(() => {
    const consultar = () => listarSesiones().then(setSesiones).catch(() => {});
    consultar();
    const reloj = setInterval(consultar, CADA_MS);
    return () => clearInterval(reloj);
  }, []);

  const abiertas = sesiones.filter((s) => ["pendiente", "aceptada", "jugando", "suspendida"].includes(s.status));
  if (!abiertas.length) return null;

  return (
    <section>
      <h2>{t("sesion.misSesiones")}</h2>
      {abiertas.map((s) => {
        const rival = Object.values(s.jugadores).find((j) => j.uid !== user.uid);
        const invitado = s.jugadores["2"].uid === user.uid;
        const clave =
          s.status === "suspendida" ? "reanudar"
            : s.status !== "pendiente" ? "entrar"
              : invitado ? "responder" : "verEspera";
        return (
          <p key={s.id}>
            {t(`${s.juego}.titulo`)} · {rival.nick}
            {s.status === "suspendida" && ` · ${t("sesion.suspendidaEtiqueta")}`} <Link to={`/sesion/${s.id}`}>{t(`sesion.${clave}`)}</Link>
          </p>
        );
      })}
    </section>
  );
}
