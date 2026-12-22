import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .engines import memoria


def _leer_json(request):
    try:
        datos = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return None
    return datos if isinstance(datos, dict) else None


@csrf_exempt
@require_POST
def crear_partida(request):
    datos = _leer_json(request)
    if datos is None:
        return JsonResponse({"error": "JSON inválido"}, status=400)
    try:
        estado = memoria.crear_partida(datos.get("pares", 8))
    except memoria.ErrorDeJuego as error:
        return JsonResponse({"error": str(error)}, status=400)
    return JsonResponse({"estado": estado}, status=201)


@csrf_exempt
@require_POST
def jugada(request):
    datos = _leer_json(request)
    if datos is None:
        return JsonResponse({"error": "JSON inválido"}, status=400)
    carta1, carta2 = datos.get("carta1"), datos.get("carta2")
    try:
        nuevo, es_pareja = memoria.jugar(datos.get("estado"), carta1, carta2)
    except memoria.ErrorDeJuego as error:
        return JsonResponse({"error": str(error)}, status=400)
    volteadas = [{"indice": i, "valor": nuevo["cartas"][i]} for i in (carta1, carta2)]
    return JsonResponse({"esPareja": es_pareja, "cartasVolteadas": volteadas, "estado": nuevo})