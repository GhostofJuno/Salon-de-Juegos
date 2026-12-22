import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TableroMemoria from "../components/TableroMemoria";
import { crearPartida, enviarJugada } from "../memoriaApi";
import "./Memoria.css";

const PARES = 8; // 16 cartas. Luego este valor sale de la configuracion de la sesion.
const PAUSA_FALLO_MS = 1000;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// miJugador = 1 o 2 cuando haya partidas en linea (KJOM-14). Sin valor, los dos juegan en la misma pantalla.
export default function Memoria({ miJugador = null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [estado, setEstado] = useState(null);
  const [volteadas, setVolteadas] = useState([]);
  const [duenos, setDuenos] = useState({}); // indice de carta -> jugador que la encontro
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState(null);

  const iniciar = useCallback(async () => {
    setError(null);
    setEstado(null);
    setVolteadas([]);
    setDuenos({});
    try {
      setEstado(await crearPartida(PARES));
    } catch {
      setError("memoria.errorCrear");
    }
  }, []);

  useEffect(() => {
    iniciar();
  }, [iniciar]);

  const nombre = (j) =>
    miJugador
      ? j === miJugador ? t("memoria.tu") : t("memoria.oponente")
      : t("memoria.jugador", { n: j });

  async function alVoltear(i) {
    if (!estado || bloqueado || estado.terminada) return;
    if (miJugador && estado.turno !== miJugador) return;
    if (volteadas.includes(i) || estado.encontradas[i]) return;

    const nuevas = [...volteadas, i];
    setVolteadas(nuevas);
    if (nuevas.length < 2) return;

    // Segunda carta: la jugada la valida la API
    setBloqueado(true);
    setError(null);
    const [a, b] = nuevas;
    try {
      const res = await enviarJugada(estado, a, b);
      if (res.esPareja) {
        setDuenos((prev) => ({ ...prev, [a]: estado.turno, [b]: estado.turno }));
      } else {
        await esperar(PAUSA_FALLO_MS);
      }
      setVolteadas([]);
      setEstado(res.estado);
    } catch {
      setError("memoria.errorJugada");
      setVolteadas([]);
    } finally {
      setBloqueado(false);
    }
  }

  return (
    <main className="memoria-pagina">
      <header className="memoria-barra">
        <button type="button" className="memoria-volver" onClick={() => navigate("/")} aria-label={t("memoria.volver")}>
          ◂
        </button>
        <h1>{t("memoria.titulo")}</h1>
      </header>

      {error && <p className="memoria-error" role="alert">{t(error)}</p>}

      <div className="memoria-contenido">
        <section>
          <p className="memoria-ayuda">{t("memoria.ayuda")}</p>
          {estado ? (
            <TableroMemoria
              cartas={estado.cartas}
              encontradas={estado.encontradas}
              duenos={duenos}
              volteadas={volteadas}
              bloqueado={bloqueado}
              onCarta={alVoltear}
            />
          ) : (
            !error && <p>{t("memoria.cargando")}</p>
          )}
        </section>

        <aside className="memoria-panel">
          <h2>{t("memoria.marcador")}</h2>
          {estado && (
            <>
              <p className="memoria-marcador">
                {nombre(1)} {estado.puntos["1"]} : {estado.puntos["2"]} {nombre(2)}
              </p>
              {!estado.terminada ? (
                <p className="memoria-turno">{t("memoria.turno", { nombre: nombre(estado.turno) })}</p>
              ) : (
                <div className="memoria-resultado">
                  <p>
                    {estado.ganador === "empate"
                      ? t("memoria.empate")
                      : t("memoria.gana", { nombre: nombre(estado.ganador) })}
                  </p>
                  <button type="button" onClick={iniciar}>{t("memoria.otra")}</button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
