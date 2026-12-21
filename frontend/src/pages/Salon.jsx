import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api";
import { cerrarSesion } from "../authService";

export default function Salon() {
  const { t, i18n } = useTranslation();
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    api.get("/users/me").then((res) => setPerfil(res.data));
  }, []);

  return (
    <main>
      <h1>{t("welcome")}</h1>
      {perfil && (
        <div>
          <p>{perfil.nick} ({perfil.email})</p>
          <p>{t("level")}: {perfil.level}</p>
          <p>{t("points")}: {perfil.points}</p>
        </div>
      )}
      <p><Link to="/memoria">{t("memoria.jugar")}</Link></p>
      <button onClick={() => i18n.changeLanguage(i18n.language === "es" ? "en" : "es")}>
        {i18n.language === "es" ? "EN" : "ES"}
      </button>
      <button onClick={cerrarSesion}>{t("logout")}</button>
    </main>
  );
}