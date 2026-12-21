import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registrar } from "../authService";

export default function Registro() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [nick, setNick] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function manejarSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await registrar(email, password, nick);
      navigate("/");
    } catch (err) {
      const code =
        err.code || err.response?.data?.error || "default";
      setError(t(`errors.${code}`, t("errors.default")));
    }
  }

  return (
    <main>
      <h1>{t("register")}</h1>
      <form onSubmit={manejarSubmit}>
        <input
          type="text"
          placeholder={t("nick")}
          value={nick}
          onChange={(e) => setNick(e.target.value)}
          required
        />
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
        <button type="submit">{t("register")}</button>
      </form>
      {error && <p>{error}</p>}
      <p>
        {t("hasAccount")} <Link to="/login">{t("login")}</Link>
      </p>
    </main>
  );
}