"""Reglas de la sesión. No depende de Django ni de Firebase, así se puede probar solo."""
from .catalogo import JUEGOS

PARTIDAS_PERMITIDAS = (1, 3)
# Sesiones que todavía se pueden cancelar
CANCELABLES = ("pendiente", "aceptada", "jugando", "suspendida")


class MatchError(Exception):
    def __init__(self, codigo, status=400):
        super().__init__(codigo)
        self.codigo = codigo
        self.status = status


def _es_opcion(valor, opciones):
    # type() evita que True pase como 1 o 8.0 como 8
    return any(type(valor) is type(o) and valor == o for o in opciones)


def validar_parametros(juego, parametros):
    if not isinstance(juego, str) or juego not in JUEGOS:
        raise MatchError("juego_invalido")
    if parametros is None:
        parametros = {}
    if not isinstance(parametros, dict):
        raise MatchError("parametros_invalidos")
    opciones = JUEGOS[juego]["opciones"]
    if set(parametros) - set(opciones):
        raise MatchError("parametros_invalidos")
    limpios = {}
    for nombre, permitidos in opciones.items():
        valor = parametros.get(nombre, permitidos[0])
        if not _es_opcion(valor, permitidos):
            raise MatchError("parametros_invalidos")
        limpios[nombre] = valor
    return limpios


def nueva_sesion(juego, parametros, partidas, anfitrion, invitado):
    """anfitrion e invitado son dicts {"uid", "nick"}."""
    if not _es_opcion(partidas, PARTIDAS_PERMITIDAS):
        raise MatchError("partidas_invalidas")
    if anfitrion["uid"] == invitado["uid"]:
        raise MatchError("no_puedes_invitarte")
    return {
        "juego": juego,
        "parametros": validar_parametros(juego, parametros),
        "totalPartidas": partidas,
        "partidaActual": 0,
        "jugadores": {"1": anfitrion, "2": invitado},
        "participantes": [anfitrion["uid"], invitado["uid"]],
        "status": "pendiente",
        "estado": None,
        "ultima": None,
        "jugadas": 0,
        "duenos": {},
        "marcador": {"1": 0, "2": 0, "empates": 0},
        "version": 1,
    }


def numero_de(sesion, uid):
    for numero, jugador in sesion["jugadores"].items():
        if jugador["uid"] == uid:
            return int(numero)
    raise MatchError("no_es_tu_sesion", 403)


def _cambiar(sesion, **cambios):
    return {**sesion, **cambios, "version": sesion["version"] + 1}


def responder(sesion, uid, aceptar):
    if numero_de(sesion, uid) != 2:
        raise MatchError("solo_el_invitado", 403)
    if sesion["status"] != "pendiente":
        raise MatchError("invitacion_ya_respondida", 409)
    if not isinstance(aceptar, bool):
        raise MatchError("parametros_invalidos")
    return _cambiar(sesion, status="aceptada" if aceptar else "rechazada")


def empezar(sesion, uid):
    """Empieza la primera partida o la siguiente. Si ya está en curso no hace nada,
    para que no falle cuando los dos jugadores tocan el botón."""
    numero_de(sesion, uid)
    status, estado = sesion["status"], sesion["estado"]
    if status == "jugando" and not estado["terminada"]:
        return sesion
    if status not in ("aceptada", "jugando"):
        raise MatchError("sesion_no_disponible", 409)
    nuevo = JUEGOS[sesion["juego"]]["crear"](sesion["parametros"])
    return _cambiar(
        sesion, status="jugando", estado=nuevo, ultima=None, jugadas=0, duenos={},
        partidaActual=sesion["partidaActual"] + 1,
    )


def jugar(sesion, uid, datos):
    numero = numero_de(sesion, uid)
    if sesion["status"] != "jugando" or sesion["estado"]["terminada"]:
        raise MatchError("sesion_no_disponible", 409)
    # Evita aplicar a la partida nueva una jugada hecha sobre la anterior
    if datos.get("partida") != sesion["partidaActual"]:
        raise MatchError("partida_desactualizada", 409)
    if sesion["estado"]["turno"] != numero:
        raise MatchError("no_es_tu_turno", 409)

    juego = JUEGOS[sesion["juego"]]
    try:
        estado, ultima = juego["jugar"](sesion["estado"], datos)
    except juego["error"]:
        raise MatchError("jugada_invalida")

    duenos = dict(sesion["duenos"])
    if ultima.get("esPareja"):
        duenos[str(ultima["carta1"])] = numero
        duenos[str(ultima["carta2"])] = numero

    marcador = dict(sesion["marcador"])
    status = "jugando"
    if estado["terminada"]:
        clave = "empates" if estado["ganador"] == "empate" else str(estado["ganador"])
        marcador[clave] += 1
        if sesion["partidaActual"] >= sesion["totalPartidas"]:
            status = "terminada"

    return _cambiar(
        sesion, estado=estado, ultima=ultima, duenos=duenos, marcador=marcador,
        status=status, jugadas=sesion["jugadas"] + 1,
    )


def suspender(sesion, uid):
    """Pone en pausa una sesión que está jugando. El estado de la partida no se toca:
    queda guardado tal cual para retomarlo después (KJOM-34 y KJOM-35)."""
    numero_de(sesion, uid)
    if sesion["status"] == "suspendida":
        return sesion  # el otro jugador ya la había suspendido
    if sesion["status"] != "jugando":
        raise MatchError("no_se_puede_suspender", 409)
    return _cambiar(sesion, status="suspendida")


def reanudar(sesion, uid):
    """Vuelve a la partida justo donde quedó (KJOM-36)."""
    numero_de(sesion, uid)
    if sesion["status"] == "jugando":
        return sesion  # el otro jugador ya la había reanudado
    if sesion["status"] != "suspendida":
        raise MatchError("no_esta_suspendida", 409)
    return _cambiar(sesion, status="jugando")


def cancelar(sesion, uid):
    """Cierra la sesión para siempre (KJOM-37). La confirmación se pide en la pantalla."""
    numero_de(sesion, uid)
    if sesion["status"] == "cancelada":
        return sesion
    if sesion["status"] not in CANCELABLES:
        raise MatchError("no_se_puede_cancelar", 409)
    return _cambiar(sesion, status="cancelada")
