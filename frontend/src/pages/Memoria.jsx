import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TableroMemoria from "../components/TableroMemoria";
import { crearPartida, enviarJugada } from "../memoriaApi";
import "./Memoria.css";

const PARES = 8; // 16 cartas. Luego este valor sale de la configuración de la sesión.
const PAUSA_FALLO_MS = 1000;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Memoria({ miJugador = null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [partida, setPartida] = useState(null);
  const [turno, setTurno] = useState(1);
  const [volteadas, setVolteadas] = useState([]);
  const [emparejadas, setEmparejadas] = useState({}); // índice -> jugador que lo ganó
  const [puntos, setPuntos] = useState({ 1: 0, 2: 0 });
  const [terminada, setTerminada] = useState(false);
  const [ganador, setGanador] = useState(null);
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState(null);

  const iniciar = useCallback(async () => {
    setError(null);
    setPartida(null);
    setVolteadas([]);
    setEmparejadas({});
    setPuntos({ 1: 0, 2: 0 });
    setTerminada(false);
    setGanador(null);
    try {
      const nueva = await crearPartida(PARES);
      setPartida({ id: nueva.id, tablero: nueva.tablero });
      setTurno(nueva.turno);
    } catch {
      setError("memoria.errorCrear");
    }
  }, []);

  useEffect(() => {
    iniciar();
  }, [iniciar]);

  const nombre = (j) =>
    miJugador ? (j === miJugador ? t("memoria.tu") : t("memoria.oponente")) : t("memoria.jugador", { n: j });

  async function alVoltear(i) {
    if (!partida || bloqueado || terminada) return;
    if (miJugador && turno !== miJugador) return;
    if (volteadas.includes(i) || emparejadas[i] !== undefined) return;

    const nuevas = [...volteadas, i];
    setVolteadas(nuevas);
    if (nuevas.length < 2) return;

    // Segunda carta: la jugada la valida el API
    setBloqueado(true);
    setError(null);
    const [a, b] = nuevas;
    try {
      const res = await enviarJugada(partida.id, a, b);
      let puntosNuevos = puntos;
      if (res.esPareja) {
        setEmparejadas((prev) => ({ ...prev, [a]: turno, [b]: turno }));
        puntosNuevos = { ...puntos, [turno]: puntos[turno] + 1 };
        setPuntos(puntosNuevos);
        setVolteadas([]);
      } else {
        await esperar(PAUSA_FALLO_MS);
        setVolteadas([]);
      }
      setTurno(res.turno);
      if (res.terminada) {
        setTerminada(true);
        if (res.ganador !== undefined) setGanador(res.ganador);
        else if (puntosNuevos[1] === puntosNuevos[2]) setGanador(0);
        else setGanador(puntosNuevos[1] > puntosNuevos[2] ? 1 : 2);
      }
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
          {partida ? (
            <TableroMemoria
              tablero={partida.tablero}
              volteadas={volteadas}
              emparejadas={emparejadas}
              bloqueado={bloqueado}
              onCarta={alVoltear}
            />
          ) : (
            !error && <p>{t("memoria.cargando")}</p>
          )}
        </section>

        <aside className="memoria-panel">
          <h2>{t("memoria.marcador")}</h2>
          <p className="memoria-marcador">
            {nombre(1)} {puntos[1]} : {puntos[2]} {nombre(2)}
          </p>
          {!terminada ? (
            <p className="memoria-turno">{t("memoria.turno", { nombre: nombre(turno) })}</p>
          ) : (
            <div className="memoria-resultado">
              <p>
                {ganador === 0
                  ? t("memoria.empate")
                  : t("memoria.gana", { nombre: nombre(ganador) })}
              </p>
              <button type="button" onClick={iniciar}>{t("memoria.otra")}</button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
