import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registrar } from "../authService";
import { mensajeError } from "../errors";
import Marca from "../components/Marca";
import ilustracionRegistro from "../assets/figma/ilustracion-registro.png";

export default function Registro() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [nick, setNick] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  async function manejarSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await registrar(email, password, nick);
      navigate("/");
    } catch (err) {
      setError(err);
    }
  }

  return (
    <main className="pg">
      <Marca />
      <div className="pg-acceso">
        <div className="pg-formulario">
          <h1>{t("auth.register")}</h1>
          <p>{t("auth.registerSub")}</p>
          <form onSubmit={manejarSubmit}>
            <label className="pg-campo">
              {t("auth.nick")}
              <input
                type="text"
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                required
              />
            </label>
            <label className="pg-campo">
              {t("auth.email")}
              <input
                type="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="pg-campo">
              {t("auth.password")}
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && <p className="pg-error" role="alert">{mensajeError(t, error)}</p>}
            <button type="submit" className="pg-boton pg-blanco">{t("auth.register")}</button>
          </form>
          <Link to="/login" className="pg-boton pg-borde">{t("auth.haveAccount")}</Link>
        </div>
        <img className="pg-ilustracion" src={ilustracionRegistro} alt="" />
      </div>
    </main>
  );
}
