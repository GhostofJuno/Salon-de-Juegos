import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { iniciarSesion } from "../authService";
import { mensajeError } from "../errors";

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
    <main>
      <h1>{t("auth.login")}</h1>
      <form onSubmit={manejarSubmit}>
        <input
          type="email"
          placeholder={t("auth.email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder={t("auth.password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{t("auth.login")}</button>
      </form>
      {error && <p>{mensajeError(t, error)}</p>}
      <p>
        {t("auth.noAccount")} <Link to="/registro">{t("auth.register")}</Link>
      </p>
    </main>
  );
}