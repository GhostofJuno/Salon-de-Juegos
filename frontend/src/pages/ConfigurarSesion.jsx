import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../AuthContext";
import { invitar, listarSesiones } from "../matchesApi";
import { mensajeError } from "../errors";
import "./Sesion.css";

// KJOM-31: parámetros de cada juego. La primera opción es la que viene marcada.
// Deben coincidir con backend/matches/catalogo.py
const PARAMETROS = {
  memoria: { pares: [6, 8], estilo: ["geometria", "contraste"] },
  cuatro: {
    fichas: ["rosa_blanco", "rosa_azul"],
    tablero: ["clasico", "contraste"],
    tamano: ["6x7", "5x6", "8x9"],
    n: [4, 3, 5],
  },
};

function Opciones({ titulo, valores, valor, onElegir, etiqueta }) {
  return (
    <fieldset className="ses-grupo">
      <legend>{titulo}</legend>
      <div className="ses-opciones">
        {valores.map((v) => (
          <button
            key={v}
            type="button"
            className="ses-opcion"
            aria-pressed={v === valor}
            onClick={() => onElegir(v)}
          >
            {etiqueta(v)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// KJOM-30: pantalla para configurar la sesión
export default function ConfigurarSesion() {
  const { juego } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const definicion = PARAMETROS[juego];

  const [oponente, setOponente] = useState("");
  const [recientes, setRecientes] = useState([]);
  const [partidas, setPartidas] = useState(1);
  const [elegidos, setElegidos] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Atajos con los oponentes recientes (hasta que exista la lista de amigos)
  useEffect(() => {
    listarSesiones()
      .then((sesiones) => {
        const nicks = sesiones.flatMap((s) =>
          Object.values(s.jugadores).filter((j) => j.uid !== user.uid).map((j) => j.nick)
        );
        setRecientes([...new Set(nicks)].slice(0, 4));
      })
      .catch(() => {});
  }, [user.uid]);

  if (!definicion) return <Navigate to="/" replace />;

  const parametros = Object.fromEntries(
    Object.entries(definicion).map(([k, v]) => [k, elegidos[k] ?? v[0]])
  );

  // KJOM-32: enviar la invitación
  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const sesion = await invitar({ juego, parametros, partidas, oponente });
      navigate(`/sesion/${sesion.id}`);
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <main className="ses-pagina">
      <header className="ses-barra">
        <button type="button" className="ses-volver" onClick={() => navigate("/")} aria-label={t("sesion.volver")}>
          ◂
        </button>
        <h1>{t("sesion.configurar")}</h1>
      </header>

      <form onSubmit={enviar}>
        <div className="ses-columnas">
          <section className="ses-panel">
            <h2>{t(`${juego}.titulo`)}</h2>
            <label className="ses-grupo">
              <span>{t("sesion.oponente")}</span>
              <input
                className="ses-input"
                value={oponente}
                onChange={(e) => setOponente(e.target.value)}
                placeholder={t("sesion.nickOponente")}
                required
              />
            </label>
            {recientes.length > 0 && (
              <div className="ses-opciones">
                {recientes.map((nick) => (
                  <button
                    key={nick}
                    type="button"
                    className="ses-opcion"
                    aria-pressed={nick === oponente}
                    onClick={() => setOponente(nick)}
                  >
                    {nick}
                  </button>
                ))}
              </div>
            )}
            <Opciones
              titulo={t("sesion.partidas")}
              valores={[1, 3]}
              valor={partidas}
              onElegir={setPartidas}
              etiqueta={(n) => t(n === 1 ? "sesion.unaPartida" : "sesion.tresPartidas")}
            />
          </section>

          <section className="ses-panel">
            {Object.entries(definicion).map(([nombre, valores]) => (
              <Opciones
                key={nombre}
                titulo={t(`sesion.param.${nombre}`)}
                valores={valores}
                valor={parametros[nombre]}
                onElegir={(v) => setElegidos((prev) => ({ ...prev, [nombre]: v }))}
                etiqueta={(v) => t(`sesion.valor.${v}`, { defaultValue: String(v) })}
              />
            ))}
          </section>
        </div>

        {error && <p className="ses-error" role="alert">{mensajeError(t, error)}</p>}
        <button type="submit" className="ses-principal" disabled={enviando}>
          {t("sesion.enviar")}
        </button>
      </form>
    </main>
  );
}
