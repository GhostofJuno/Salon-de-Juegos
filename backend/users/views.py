from django.shortcuts import render
from firebase_admin import firestore
from rest_framework.decorators import api_view
from rest_framework.response import Response


def perfil_ref(uid):
    return firestore.client().collection("users").document(uid)


@api_view(["POST"])
def crear_perfil(request):
    nick = (request.data.get("nick") or "").strip()
    if not 3 <= len(nick) <= 20:
        return Response({"error": "nick_invalido"}, status=400)

    ref = perfil_ref(request.user.uid)
    if ref.get().exists:
        return Response({"error": "perfil_existente"}, status=409)

    perfil = {
        "nick": nick,
        "email": request.user.email,
        "level": 1,
        "points": 0,
    }
    ref.set(perfil)
    return Response(perfil, status=201)


@api_view(["GET"])
def mi_perfil(request):
    snap = perfil_ref(request.user.uid).get()
    if not snap.exists:
        return Response({"error": "perfil_no_encontrado"}, status=404)
    return Response(snap.to_dict())