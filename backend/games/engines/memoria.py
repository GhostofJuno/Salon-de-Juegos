import random
from collections import Counter

MIN_PARES = 2
MAX_PARES = 12


class ErrorDeJuego(Exception):
    pass


def _es_entero(valor):
    return isinstance(valor, int) and not isinstance(valor, bool)


def crear_partida(pares, barajar=True):
    if not _es_entero(pares) or not MIN_PARES <= pares <= MAX_PARES:
        raise ErrorDeJuego(f"El número de pares debe estar entre {MIN_PARES} y {MAX_PARES}")
    cartas = list(range(1, pares + 1)) * 2
    if barajar:
        random.shuffle(cartas)
    return {
        "cartas": cartas,
        "encontradas": [False] * len(cartas),
        "turno": 1,
        "puntos": {"1": 0, "2": 0},
        "terminada": False,
        "ganador": None,
    }


def _validar_estado(estado):
    if not isinstance(estado, dict):
        raise ErrorDeJuego("Falta el estado del tablero")
    cartas = estado.get("cartas")
    encontradas = estado.get("encontradas")
    puntos = estado.get("puntos")
    if (not isinstance(cartas, list) or not isinstance(encontradas, list)
            or not cartas or len(cartas) != len(encontradas)):
        raise ErrorDeJuego("Estado del tablero inválido")
    if not all(_es_entero(c) for c in cartas) or not all(isinstance(e, bool) for e in encontradas):
        raise ErrorDeJuego("Estado del tablero inválido")
    if any(veces != 2 for veces in Counter(cartas).values()):
        raise ErrorDeJuego("Cada carta debe aparecer exactamente dos veces")
    if not _es_entero(estado.get("turno")) or estado["turno"] not in (1, 2):
        raise ErrorDeJuego("Turno inválido")
    if not isinstance(puntos, dict) or not all(_es_entero(puntos.get(j)) for j in ("1", "2")):
        raise ErrorDeJuego("Puntos inválidos")


def jugar(estado, carta1, carta2):
    _validar_estado(estado)
    cartas = list(estado["cartas"])
    encontradas = list(estado["encontradas"])
    if all(encontradas):
        raise ErrorDeJuego("La partida ya terminó")
    for carta in (carta1, carta2):
        if not _es_entero(carta) or not 0 <= carta < len(cartas):
            raise ErrorDeJuego("Carta fuera del tablero")
        if encontradas[carta]:
            raise ErrorDeJuego("Esa carta ya fue encontrada")
    if carta1 == carta2:
        raise ErrorDeJuego("Debes elegir dos cartas distintas")

    turno = estado["turno"]
    puntos = {"1": estado["puntos"]["1"], "2": estado["puntos"]["2"]}
    es_pareja = cartas[carta1] == cartas[carta2]
    if es_pareja:
        encontradas[carta1] = True
        encontradas[carta2] = True
        puntos[str(turno)] += 1
    else:
        turno = 2 if turno == 1 else 1

    terminada = all(encontradas)
    ganador = None
    if terminada:
        ganador = 1 if puntos["1"] > puntos["2"] else 2 if puntos["2"] > puntos["1"] else "empate"

    nuevo = {"cartas": cartas, "encontradas": encontradas, "turno": turno,
            "puntos": puntos, "terminada": terminada, "ganador": ganador}
    return nuevo, es_pareja