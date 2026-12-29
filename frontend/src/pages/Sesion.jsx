import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../AuthContext";
import TableroMemoria from "../components/TableroMemoria";
import TableroCuatroEnLinea from "../components/TableroCuatroEnLinea";
import {
  empezarPartida,
  enviarJugadaSesion,
  obtenerSesion,
  responderInvitacion,
} from "../matchesApi";
import { mensajeError } from "../errors";
import "./Sesion.css";

const CADA_MS = 2500; // cada cuánto se consulta lo que hizo el otro jugador
const PAUSA_FALLO_MS = 1200;

// Sala de espera (KJOM-32) y partidas seguidas de la sesión (KJOM-33)
export default function Sesion() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sesion, setSesion] = useState(null);
  const [error, setError] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [primera, setPrimera] = useState(null); // primera carta elegida
  const [fallo, setFallo] = useState([]); // par que no coincidió, visible un momento

  // Solo se acepta una versión igual o más nueva, por si llega tarde una consulta vieja
  const guardar = useCallback((nueva) => {
    setSesion((actual) =>
      actual && actual.id === nueva.id && actual.version >= nueva.version ? actual : nueva
    );
  }, []);

  const final = sesion?.status === "rechazada" || sesion?.status === "terminada";

  useEffect(() => {
    if (final) return undefined;
    let activo = true;
    const consultar = () =>
      obtenerSesion(id)
        .then((s) => {
          if (activo) {
            guardar(s);
            setError(null);
          }
        })
        .catch((e) => activo && setError(e));
    consultar();
    const reloj = setInterval(consultar, CADA_MS);
    return () => {
      activo = false;
      clearInterval(reloj);
    };
  }, [id, final, guardar]);

  // Cuando alguien falla el par, los dos jugadores ven las cartas un momento
  const marca = sesion ? `${sesion.partidaActual}-${sesion.jugadas}` : "";
  useEffect(() => {
    const u = sesion?.ultima;
    setPrimera(null);
    if (!u || u.esPareja !== false) {
      setFallo([]);
      return undefined;
    }
    setFallo([u.carta1, u.carta2]);
    const espera = setTimeout(() => setFallo([]), PAUSA_FALLO_MS);
    return () => clearTimeout(espera);
  }, [marca]); // solo cuando hay una jugada nueva

  async function ejecutar(accion) {
    setOcupado(true);
    setError(null);
    try {
      guardar(await accion());
    } catch (e) {
      setError(e);
      setPrimera(null);
    } finally {
      setOcupado(false);
    }
  }

  const aviso = error && <p className="ses-error" role="alert">{mensajeError(t, error)}</p>;

  if (!sesion) {
    return <main className="ses-pagina">{aviso || <p>{t("common.loading")}</p>}</main>;
  }

  const yo = sesion.jugadores["1"].uid === user.uid ? 1 : 2;
  const rival = sesion.jugadores[yo === 1 ? "2" : "1"];
  const { estado, parametros, status } = sesion;
  const enJuego = estado && (status === "jugando" || status === "terminada");
  const miTurno = enJuego && !estado.terminada && estado.turno === yo;

  const jugar = (jugada) =>
    ejecutar(() => enviarJugadaSesion(id, { ...jugada, partida: sesion.partidaActual }));

  function alVoltear(i) {
    if (!miTurno || ocupado || fallo.length || estado.encontradas[i] || primera === i) return;
    if (primera === null) setPrimera(i);
    else jugar({ carta1: primera, carta2: i });
  }

  const titulo = !enJuego
    ? t("sesion.sala")
    : estado.terminada ? t("sesion.resultado") : t(`${sesion.juego}.titulo`);

  let resultado = null;
  if (enJuego && estado.terminada) {
    resultado =
      estado.ganador === "empate" ? "empate" : estado.ganador === yo ? "victoria" : "derrota";
  }

  return (
    <main className="ses-pagina">
      <header className="ses-barra">
        <button type="button" className="ses-volver" onClick={() => navigate("/")} aria-label={t("sesion.volver")}>
          ◂
        </button>
        <h1>{titulo}</h1>
      </header>
      {aviso}

      {/* KJOM-32: sala de espera */}
      {!enJuego && status === "pendiente" && (
        <section className="ses-panel ses-aviso" role="status">
          {yo === 1 ? (
            <>
              <h2>{t("sesion.enviada")}</h2>
              <p>{t("sesion.esperando", { nick: rival.nick })}</p>
            </>
          ) : (
            <>
              <h2>{t("sesion.teInvitaron", { nick: rival.nick })}</h2>
              <p>{t(`${sesion.juego}.titulo`)}</p>
              <button type="button" className="ses-principal" disabled={ocupado}
                onClick={() => ejecutar(() => responderInvitacion(id, true))}>
                {t("sesion.aceptar")}
              </button>
              <button type="button" className="ses-secundario" disabled={ocupado}
                onClick={() => ejecutar(() => responderInvitacion(id, false))}>
                {t("sesion.rechazar")}
              </button>
            </>
          )}
        </section>
      )}

      {status === "aceptada" && (
        <section className="ses-panel ses-aviso" role="status">
          <h2>{t("sesion.aceptada")}</h2>
          <p>{t("sesion.yaPueden")}</p>
          <button type="button" className="ses-principal" disabled={ocupado}
            onClick={() => ejecutar(() => empezarPartida(id))}>
            {t("sesion.empezar")}
          </button>
        </section>
      )}

      {status === "rechazada" && (
        <section className="ses-panel ses-aviso" role="status">
          <h2>{t("sesion.rechazada")}</h2>
          <p>{t("sesion.noDisponible")}</p>
          <button type="button" className="ses-principal"
            onClick={() => navigate(yo === 1 ? `/configurar/${sesion.juego}` : "/")}>
            {t(yo === 1 ? "sesion.elegirOtro" : "sesion.volver")}
          </button>
        </section>
      )}

      {/* KJOM-33: partidas seguidas con el mismo oponente */}
      {enJuego && (
        <div className="ses-columnas">
          <section
            className={
              sesion.juego === "memoria"
                ? `estilo-${parametros.estilo}`
                : `fichas-${parametros.fichas} tablero-${parametros.tablero}`
            }
          >
            {sesion.juego === "memoria" ? (
              <TableroMemoria
                cartas={estado.cartas}
                encontradas={estado.encontradas}
                duenos={sesion.duenos}
                volteadas={primera === null ? fallo : [primera]}
                bloqueado={!miTurno || ocupado || fallo.length > 0}
                onCarta={alVoltear}
              />
            ) : (
              <TableroCuatroEnLinea
                tablero={estado.tablero}
                lineaGanadora={estado.lineaGanadora}
                deshabilitado={!miTurno || ocupado}
                onColumna={(columna) => jugar({ columna })}
                etiquetaColumna={(n) => t("cuatro.columna", { n })}
              />
            )}
          </section>

          <aside className="ses-panel">
            <h2>{t("sesion.marcador")}</h2>
            <p>{t("sesion.partidaDe", { actual: sesion.partidaActual, total: sesion.totalPartidas })}</p>
            <p className="ses-marcador">
              {t("sesion.tu")} {sesion.marcador[yo]} : {sesion.marcador[yo === 1 ? 2 : 1]} {rival.nick}
            </p>
            {sesion.juego === "cuatro" && (
              <p className={`fichas-${parametros.fichas}`}>
                <span className={`c4-ficha j${yo}`} /> {t("sesion.tuColor")}
              </p>
            )}
            {!resultado ? (
              <p><strong>{miTurno ? t("sesion.tuTurno") : t("sesion.turnoDe", { nick: rival.nick })}</strong></p>
            ) : (
              <div className="ses-resultado" role="status">
                <h3>{t(`sesion.${resultado}`)}</h3>
                {status === "jugando" ? (
                  <button type="button" className="ses-principal" disabled={ocupado}
                    onClick={() => ejecutar(() => empezarPartida(id))}>
                    {t("sesion.siguiente")}
                  </button>
                ) : (
                  <p>{t("sesion.fin")}</p>
                )}
                <button type="button" className="ses-secundario" onClick={() => navigate("/")}>
                  {t("sesion.volver")}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
