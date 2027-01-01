import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import api from "../api";
import { cerrarSesion } from "../authService";
import InvitacionesSalon from "../components/InvitacionesSalon";
import Marca from "../components/Marca";

export default function Salon() {
  const { t } = useTranslation();
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    api.get("/users/me").then((res) => setPerfil(res.data));
  }, []);

  return (
    <main className="pg pg-salon">
      <Marca />
      <h1>{t("salon.lema")}</h1>

      <div className="pg-tarjetas">
        <div className="pg-tarjeta">
          <h2>{t("salon.welcome")}</h2>
          {perfil && (
            <div>
              <p>{perfil.nick} ({perfil.email})</p>
              <p>{t("salon.level")}: {perfil.level}</p>
              <p>{t("salon.points")}: {perfil.points}</p>
            </div>
          )}
        </div>
        <div className="pg-tarjeta pg-juego">
          <h2>{t("memoria.titulo")}</h2>
          <Link to="/configurar/memoria" className="pg-boton pg-blanco">{t("memoria.jugar")}</Link>
        </div>
        <div className="pg-tarjeta pg-juego">
          <h2>{t("cuatro.titulo")}</h2>
          <Link to="/configurar/cuatro" className="pg-boton pg-blanco">{t("cuatro.jugar")}</Link>
        </div>
      </div>

      <InvitacionesSalon />
      <button onClick={cerrarSesion} className="pg-boton pg-borde">{t("common.logout")}</button>
    </main>
  );
}
