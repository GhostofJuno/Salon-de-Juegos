"""Guardado en Firestore. Las sesiones van en la colección "matches"."""
import json

from firebase_admin import firestore
from google.cloud.firestore_v1.base_query import FieldFilter

from .service import MatchError

# Firestore no permite listas dentro de listas (el tablero de 4 en línea lo es),
# por eso el estado se guarda como texto JSON.


def _a_doc(sesion):
    return {**sesion, "estado": json.dumps(sesion["estado"])}


def _de_doc(sid, doc):
    return {**doc, "estado": json.loads(doc["estado"]), "id": sid}


def _col(nombre="matches"):
    return firestore.client().collection(nombre)


def buscar_jugador(uid):
    snap = _col("users").document(uid).get()
    if not snap.exists:
        raise MatchError("perfil_no_encontrado", 404)
    return {"uid": uid, "nick": snap.to_dict()["nick"]}


def buscar_por_nick(nick):
    encontrados = list(_col("users").where(filter=FieldFilter("nick", "==", nick)).limit(2).stream())
    if not encontrados:
        raise MatchError("jugador_no_encontrado", 404)
    if len(encontrados) > 1:
        raise MatchError("nick_repetido", 409)
    return {"uid": encontrados[0].id, "nick": nick}


def crear(sesion):
    ref = _col().document()
    ref.set(_a_doc(sesion))
    return {**sesion, "id": ref.id}


def obtener(sid):
    snap = _col().document(sid).get()
    if not snap.exists:
        raise MatchError("sesion_no_encontrada", 404)
    return _de_doc(sid, snap.to_dict())


def del_jugador(uid):
    consulta = _col().where(filter=FieldFilter("participantes", "array_contains", uid))
    return [_de_doc(s.id, s.to_dict()) for s in consulta.stream()]


def actualizar(sid, cambio):
    """Aplica cambio(sesion) dentro de una transacción."""
    ref = _col().document(sid)

    @firestore.transactional
    def ejecutar(transaccion):
        snap = ref.get(transaction=transaccion)
        if not snap.exists:
            raise MatchError("sesion_no_encontrada", 404)
        nueva = cambio(_de_doc(sid, snap.to_dict()))
        nueva.pop("id", None)
        transaccion.set(ref, _a_doc(nueva))
        return {**nueva, "id": sid}

    return ejecutar(firestore.client().transaction())
