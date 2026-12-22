import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .engines import cuatro_en_linea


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
        estado = cuatro_en_linea.crear_partida(
            datos.get("filas", cuatro_en_linea.FILAS_POR_DEFECTO),
            datos.get("columnas", cuatro_en_linea.COLUMNAS_POR_DEFECTO),
            datos.get("n"),
        )
    except cuatro_en_linea.ErrorDeJuego as error:
        return JsonResponse({"error": str(error)}, status=400)
    return JsonResponse({"estado": estado}, status=201)


@csrf_exempt
@require_POST
def jugada(request):
    datos = _leer_json(request)
    if datos is None:
        return JsonResponse({"error": "JSON inválido"}, status=400)
    columna = datos.get("columna")
    try:
        nuevo, fila = cuatro_en_linea.jugar(datos.get("estado"), columna)
    except cuatro_en_linea.ErrorDeJuego as error:
        return JsonResponse({"error": str(error)}, status=400)
    return JsonResponse({"fila": fila, "columna": columna, "estado": nuevo})