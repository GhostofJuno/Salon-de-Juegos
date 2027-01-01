import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { iniciarSesion } from "../authService";
import { mensajeError } from "../errors";
import Marca from "../components/Marca";
import ilustracionLogin from "../assets/figma/ilustracion-login.png";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  async function manejarSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await iniciarSesion(email, password);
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
          <h1>{t("auth.login")}</h1>
          <p>{t("auth.loginSub")}</p>
          <form onSubmit={manejarSubmit}>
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
            <button type="submit" className="pg-boton pg-blanco">{t("auth.login")}</button>
          </form>
          <Link to="/registro" className="pg-boton pg-borde">{t("auth.createAccount")}</Link>
        </div>
        <img className="pg-ilustracion" src={ilustracionLogin} alt="" />
      </div>
    </main>
  );
}
