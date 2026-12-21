import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registrar } from "../authService";
import { mensajeError } from "../errors";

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
    <main>
      <h1>{t("auth.register")}</h1>
      <form onSubmit={manejarSubmit}>
        <input
          type="text"
          placeholder={t("auth.nick")}
          value={nick}
          onChange={(e) => setNick(e.target.value)}
          required
        />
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
        <button type="submit">{t("auth.register")}</button>
      </form>
      {error && <p>{mensajeError(t, error)}</p>}
      <p>
        {t("auth.hasAccount")} <Link to="/login">{t("auth.login")}</Link>
      </p>
    </main>
  );
}