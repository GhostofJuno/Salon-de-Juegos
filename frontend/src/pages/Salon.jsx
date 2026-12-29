import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import api from "../api";
import { cerrarSesion } from "../authService";
import InvitacionesSalon from "../components/InvitacionesSalon";

export default function Salon() {
  const { t } = useTranslation();
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    api.get("/users/me").then((res) => setPerfil(res.data));
  }, []);

  return (
    <main>
      <h1>{t("salon.welcome")}</h1>
      {perfil && (
        <div>
          <p>{perfil.nick} ({perfil.email})</p>
          <p>{t("salon.level")}: {perfil.level}</p>
          <p>{t("salon.points")}: {perfil.points}</p>
        </div>
      )}
      <p><Link to="/configurar/memoria">{t("memoria.jugar")}</Link></p>
      <p><Link to="/configurar/cuatro">{t("cuatro.jugar")}</Link></p>
      <InvitacionesSalon />
      <button onClick={cerrarSesion}>{t("common.logout")}</button>
    </main>
  );
}