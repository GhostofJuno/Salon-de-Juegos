LINEA_POR_DEFECTO = 4
MIN_LINEA = 3
FILAS_POR_DEFECTO = 6
COLUMNAS_POR_DEFECTO = 7
MIN_LADO = 3
MAX_LADO = 12
DIRECCIONES = ((0, 1), (1, 0), (1, 1), (1, -1))


class ErrorDeJuego(Exception):
    pass


def _es_entero(valor):
    return isinstance(valor, int) and not isinstance(valor, bool)


def _validar_linea(n, filas, columnas):
    maximo = max(filas, columnas)
    if not _es_entero(n) or not MIN_LINEA <= n <= maximo:
        raise ErrorDeJuego(f"N debe estar entre {MIN_LINEA} y {maximo} para este tablero")


def crear_partida(filas=FILAS_POR_DEFECTO, columnas=COLUMNAS_POR_DEFECTO, n=None):
    for lado in (filas, columnas):
        if not _es_entero(lado) or not MIN_LADO <= lado <= MAX_LADO:
            raise ErrorDeJuego(f"Las filas y columnas deben estar entre {MIN_LADO} y {MAX_LADO}")
    if n is None:
        n = min(LINEA_POR_DEFECTO, max(filas, columnas))
    _validar_linea(n, filas, columnas)
    return {
        "tablero": [[0] * columnas for _ in range(filas)],
        "n": n,
        "turno": 1,
        "terminada": False,
        "ganador": None,
        "lineaGanadora": None,
    }


def _validar_estado(estado):
    if not isinstance(estado, dict):
        raise ErrorDeJuego("Falta el estado del tablero")
    tablero = estado.get("tablero")
    if not isinstance(tablero, list) or not MIN_LADO <= len(tablero) <= MAX_LADO:
        raise ErrorDeJuego("Estado del tablero inválido")
    if not all(isinstance(fila, list) for fila in tablero):
        raise ErrorDeJuego("Estado del tablero inválido")
    filas, columnas = len(tablero), len(tablero[0])
    if not MIN_LADO <= columnas <= MAX_LADO or any(len(fila) != columnas for fila in tablero):
        raise ErrorDeJuego("Estado del tablero inválido")
    if not all(_es_entero(c) and c in (0, 1, 2) for fila in tablero for c in fila):
        raise ErrorDeJuego("Estado del tablero inválido")

    n = estado.get("n", LINEA_POR_DEFECTO)
    _validar_linea(n, filas, columnas)

    for c in range(columnas):
        hay_ficha = False
        for f in range(filas):
            if tablero[f][c] != 0:
                hay_ficha = True
            elif hay_ficha:
                raise ErrorDeJuego("Hay fichas flotando en el tablero")

    unos = sum(fila.count(1) for fila in tablero)
    dos = sum(fila.count(2) for fila in tablero)
    if unos == dos:
        esperado = 1
    elif unos == dos + 1:
        esperado = 2
    else:
        raise ErrorDeJuego("Cantidad de fichas inválida")
    if not _es_entero(estado.get("turno")) or estado["turno"] != esperado:
        raise ErrorDeJuego("Turno inválido")
    return n


def _fila_libre(tablero, columna):
    for fila in range(len(tablero) - 1, -1, -1):
        if tablero[fila][columna] == 0:
            return fila
    return None


def _linea_desde(tablero, fila, columna, jugador, n):
    filas, columnas = len(tablero), len(tablero[0])
    for df, dc in DIRECCIONES:
        celdas = [[fila, columna]]
        for signo in (1, -1):
            f, c = fila + df * signo, columna + dc * signo
            while 0 <= f < filas and 0 <= c < columnas and tablero[f][c] == jugador:
                celdas.append([f, c])
                f += df * signo
                c += dc * signo
        if len(celdas) >= n:
            return sorted(celdas)
    return None


def _hay_linea(tablero, n):
    for f, fila in enumerate(tablero):
        for c, jugador in enumerate(fila):
            if jugador != 0 and _linea_desde(tablero, f, c, jugador, n):
                return True
    return False


def _esta_lleno(tablero):
    return all(casilla != 0 for fila in tablero for casilla in fila)


def jugar(estado, columna):
    n = _validar_estado(estado)
    tablero = [list(fila) for fila in estado["tablero"]]
    if _hay_linea(tablero, n) or _esta_lleno(tablero):
        raise ErrorDeJuego("La partida ya terminó")
    if not _es_entero(columna) or not 0 <= columna < len(tablero[0]):
        raise ErrorDeJuego("Columna fuera del tablero")
    fila = _fila_libre(tablero, columna)
    if fila is None:
        raise ErrorDeJuego("La columna está llena")

    jugador = estado["turno"]
    tablero[fila][columna] = jugador
    linea = _linea_desde(tablero, fila, columna, jugador, n)
    lleno = _esta_lleno(tablero)

    nuevo = {
        "tablero": tablero,
        "n": n,
        "turno": 2 if jugador == 1 else 1,
        "terminada": bool(linea) or lleno,
        "ganador": jugador if linea else ("empate" if lleno else None),
        "lineaGanadora": linea,
    }
    return nuevo, fila