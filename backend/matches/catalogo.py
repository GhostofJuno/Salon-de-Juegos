"""Catálogo de juegos: parámetros permitidos y conexión con cada motor.

Para agregar otro juego solo se agrega una entrada en JUEGOS.
"""
from games.engines import cuatro_en_linea, memoria

# La primera opción de cada parámetro es la que se usa por defecto.


def _jugar_memoria(estado, datos):
    carta1, carta2 = datos.get("carta1"), datos.get("carta2")
    nuevo, es_pareja = memoria.jugar(estado, carta1, carta2)
    return nuevo, {"carta1": carta1, "carta2": carta2, "esPareja": es_pareja}


def _jugar_cuatro(estado, datos):
    columna = datos.get("columna")
    nuevo, fila = cuatro_en_linea.jugar(estado, columna)
    return nuevo, {"fila": fila, "columna": columna}


def _crear_cuatro(p):
    filas, columnas = (int(x) for x in p["tamano"].split("x"))
    return cuatro_en_linea.crear_partida(filas, columnas, p["n"])


JUEGOS = {
    "memoria": {
        "opciones": {"pares": (6, 8), "estilo": ("geometria", "contraste")},
        "crear": lambda p: memoria.crear_partida(p["pares"]),
        "jugar": _jugar_memoria,
        "error": memoria.ErrorDeJuego,
    },
    "cuatro": {
        "opciones": {
            "fichas": ("rosa_blanco", "rosa_azul"),
            "tablero": ("clasico", "contraste"),
            "tamano": ("6x7", "5x6", "8x9"),  # filas x columnas
            "n": (4, 3, 5),
        },
        "crear": _crear_cuatro,
        "jugar": _jugar_cuatro,
        "error": cuatro_en_linea.ErrorDeJuego,
    },
}
