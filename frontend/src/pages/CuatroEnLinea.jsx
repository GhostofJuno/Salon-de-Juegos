import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TableroCuatroEnLinea from "../components/TableroCuatroEnLinea";
import { crearPartida, soltarFicha } from "../cuatroEnLineaApi";
import "./CuatroEnLinea.css";

// miJugador = 1 o 2 cuando haya partidas en línea (KJOM-32). Sin valor, los dos juegan en la misma pantalla.
export default function CuatroEnLinea({ miJugador = null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [estado, setEstado] = useState(null);
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState(null);

  const iniciar = useCallback(async () => {
    setError(null);
    setEstado(null);
    try {
      setEstado(await crearPartida());
    } catch {
      setError("cuatro.errorCrear");
    }
  }, []);

  useEffect(() => {
    iniciar();
  }, [iniciar]);

  const nombre = (j) =>
    miJugador
      ? j === miJugador ? t("cuatro.tu") : t("cuatro.oponente")
      : t("cuatro.jugador", { n: j });

  // KJOM-28: soltar la ficha en una columna con la API
  async function alElegirColumna(columna) {
    if (!estado || bloqueado || estado.terminada) return;
    if (miJugador && estado.turno !== miJugador) return;

    setBloqueado(true);
    setError(null);
    try {
      const res = await soltarFicha(estado, columna);
      setEstado(res.estado);
    } catch {
      setError("cuatro.errorJugada");
    } finally {
      setBloqueado(false);
    }
  }

  return (
    <main className="c4-pagina">
      <header className="c4-barra">
        <button type="button" className="c4-volver" onClick={() => navigate("/")} aria-label={t("cuatro.volver")}>
          ◂
        </button>
        <h1>{t("cuatro.titulo")}</h1>
      </header>

      {error && <p className="c4-error" role="alert">{t(error)}</p>}

      <div className="c4-contenido">
        <section>
          <p className="c4-ayuda">{t("cuatro.ayuda")}</p>
          {estado ? (
            <TableroCuatroEnLinea
              tablero={estado.tablero}
              lineaGanadora={estado.lineaGanadora}
              deshabilitado={bloqueado || estado.terminada}
              onColumna={alElegirColumna}
              etiquetaColumna={(n) => t("cuatro.columna", { n })}
            />
          ) : (
            !error && <p>{t("cuatro.cargando")}</p>
          )}
        </section>

        <aside className="c4-panel">
          <h2>{t("cuatro.partida")}</h2>
          {estado && (
            <>
              <p className="c4-fichas">
                <span className="c4-ficha j1" /> {nombre(1)}
                <span className="c4-ficha j2" /> {nombre(2)}
              </p>

              {!estado.terminada ? (
                <p className="c4-turno">{t("cuatro.turno", { nombre: nombre(estado.turno) })}</p>
              ) : (
                // KJOM-29: fin de la partida con ganador o empate
                <div className="c4-resultado" role="status">
                  <p>
                    {estado.ganador === "empate"
                      ? t("cuatro.empate")
                      : t("cuatro.gana", { nombre: nombre(estado.ganador) })}
                  </p>
                  <button type="button" onClick={iniciar}>{t("cuatro.otra")}</button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
