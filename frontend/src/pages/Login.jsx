import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { iniciarSesion } from "../authService";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function manejarSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await iniciarSesion(email, password);
      navigate("/");
    } catch (err) {
      const code = err.code || "default";
      setError(t(`errors.${code}`, t("errors.default")));
    }
  }

  return (
    <main>
      <h1>{t("login")}</h1>
      <form onSubmit={manejarSubmit}>
        <input
          type="email"
          placeholder={t("email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder={t("password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{t("login")}</button>
      </form>
      {error && <p>{error}</p>}
      <p>
        {t("noAccount")} <Link to="/registro">{t("register")}</Link>
      </p>
    </main>
  );
}