from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import service, store


def _datos(request):
    return request.data if isinstance(request.data, dict) else {}


def _responder(accion, status=200):
    try:
        return Response(accion(), status=status)
    except service.MatchError as error:
        return Response({"error": error.codigo}, status=error.status)


@api_view(["GET", "POST"])
def sesiones(request):
    uid = request.user.uid
    if request.method == "GET":
        return _responder(lambda: {"sesiones": store.del_jugador(uid)})

    def crear():
        datos = _datos(request)
        nick = datos.get("oponente")
        if not isinstance(nick, str) or not nick.strip():
            raise service.MatchError("jugador_no_encontrado", 404)
        sesion = service.nueva_sesion(
            datos.get("juego"), datos.get("parametros"), datos.get("partidas"),
            store.buscar_jugador(uid), store.buscar_por_nick(nick.strip()),
        )
        return store.crear(sesion)

    return _responder(crear, 201)


@api_view(["GET"])
def detalle(request, sid):
    def leer():
        sesion = store.obtener(sid)
        service.numero_de(sesion, request.user.uid)  # solo participantes
        return sesion

    return _responder(leer)


@api_view(["POST"])
def responder(request, sid):
    uid, aceptar = request.user.uid, _datos(request).get("aceptar")
    return _responder(lambda: store.actualizar(sid, lambda s: service.responder(s, uid, aceptar)))


@api_view(["POST"])
def empezar(request, sid):
    uid = request.user.uid
    return _responder(lambda: store.actualizar(sid, lambda s: service.empezar(s, uid)))


@api_view(["POST"])
def jugada(request, sid):
    uid, datos = request.user.uid, _datos(request)
    return _responder(lambda: store.actualizar(sid, lambda s: service.jugar(s, uid, datos)))


@api_view(["POST"])
def suspender(request, sid):
    uid = request.user.uid
    return _responder(lambda: store.actualizar(sid, lambda s: service.suspender(s, uid)))


@api_view(["POST"])
def reanudar(request, sid):
    uid = request.user.uid
    return _responder(lambda: store.actualizar(sid, lambda s: service.reanudar(s, uid)))


@api_view(["POST"])
def cancelar(request, sid):
    uid = request.user.uid
    return _responder(lambda: store.actualizar(sid, lambda s: service.cancelar(s, uid)))
