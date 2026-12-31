import unittest

from . import service

ANA = {"uid": "a", "nick": "Ana"}
BETO = {"uid": "b", "nick": "Beto"}


def sesion(juego="cuatro", partidas=1):
    return service.nueva_sesion(juego, {}, partidas, ANA, BETO)


def lista(partidas=1):
    s = service.responder(sesion(partidas=partidas), "b", True)
    return service.empezar(s, "a")


def ganar(s):
    """Ana (jugador 1) gana en vertical en la columna 0."""
    for uid, col in (("a", 0), ("b", 1), ("a", 0), ("b", 1), ("a", 0), ("b", 1), ("a", 0)):
        s = service.jugar(s, uid, {"columna": col, "partida": s["partidaActual"]})
    return s


class SesionTests(unittest.TestCase):
    def assertCodigo(self, codigo, funcion, *args):
        with self.assertRaises(service.MatchError) as ctx:
            funcion(*args)
        self.assertEqual(ctx.exception.codigo, codigo)

    def test_usa_parametros_por_defecto(self):
        self.assertEqual(sesion("memoria")["parametros"], {"pares": 6, "estilo": "geometria"})

    def test_rechaza_parametros_invalidos(self):
        self.assertCodigo("parametros_invalidos", service.validar_parametros, "memoria", {"pares": 7})
        self.assertCodigo("parametros_invalidos", service.validar_parametros, "cuatro", {"n": "4"})
        self.assertCodigo("juego_invalido", service.validar_parametros, "ajedrez", {})

    def test_no_se_puede_invitar_a_uno_mismo(self):
        self.assertCodigo("no_puedes_invitarte", service.nueva_sesion, "cuatro", {}, 1, ANA, ANA)

    def test_solo_el_invitado_responde_una_vez(self):
        self.assertCodigo("solo_el_invitado", service.responder, sesion(), "a", True)
        rechazada = service.responder(sesion(), "b", False)
        self.assertEqual(rechazada["status"], "rechazada")
        self.assertCodigo("invitacion_ya_respondida", service.responder, rechazada, "b", True)
        self.assertCodigo("sesion_no_disponible", service.empezar, rechazada, "a")

    def test_un_extrano_no_entra(self):
        self.assertCodigo("no_es_tu_sesion", service.empezar, lista(), "z")

    def test_turnos(self):
        self.assertCodigo("no_es_tu_turno", service.jugar, lista(), "b", {"columna": 0, "partida": 1})

    def test_empezar_dos_veces_no_reinicia(self):
        s = service.jugar(lista(), "a", {"columna": 0, "partida": 1})
        self.assertIs(service.empezar(s, "b"), s)

    def test_tres_partidas_seguidas(self):
        s = lista(partidas=3)
        for numero in (1, 2, 3):
            self.assertEqual(s["partidaActual"], numero)
            s = ganar(s)
            if numero < 3:
                self.assertEqual(s["status"], "jugando")
                s = service.empezar(s, "b")
        self.assertEqual(s["status"], "terminada")
        self.assertEqual(s["marcador"], {"1": 3, "2": 0, "empates": 0})
        self.assertCodigo("sesion_no_disponible", service.empezar, s, "a")

    def test_tamano_de_tablero(self):
        s = service.nueva_sesion("cuatro", {"tamano": "8x9", "n": 5}, 1, ANA, BETO)
        s = service.empezar(service.responder(s, "b", True), "a")
        self.assertEqual((len(s["estado"]["tablero"]), len(s["estado"]["tablero"][0])), (8, 9))
        self.assertEqual(s["estado"]["n"], 5)

    def test_memoria_guarda_dueno_del_par(self):
        s = service.responder(sesion("memoria"), "b", True)
        s = service.empezar(s, "a")
        cartas = s["estado"]["cartas"]
        otra = cartas.index(cartas[0], 1)
        s = service.jugar(s, "a", {"carta1": 0, "carta2": otra, "partida": 1})
        self.assertEqual(s["duenos"], {"0": 1, str(otra): 1})


class SuspenderReanudarCancelarTests(unittest.TestCase):
    def assertCodigo(self, codigo, funcion, *args):
        with self.assertRaises(service.MatchError) as ctx:
            funcion(*args)
        self.assertEqual(ctx.exception.codigo, codigo)

    def test_suspender_guarda_la_partida_tal_cual(self):
        s = service.jugar(lista(), "a", {"columna": 3, "partida": 1})
        pausada = service.suspender(s, "b")
        self.assertEqual(pausada["status"], "suspendida")
        self.assertEqual(pausada["estado"], s["estado"])
        self.assertEqual(pausada["marcador"], s["marcador"])
        self.assertGreater(pausada["version"], s["version"])

    def test_reanudar_continua_donde_quedo(self):
        s = service.jugar(lista(), "a", {"columna": 3, "partida": 1})
        seguida = service.reanudar(service.suspender(s, "a"), "b")
        self.assertEqual(seguida["status"], "jugando")
        self.assertEqual(seguida["estado"], s["estado"])
        # y se puede seguir jugando: le toca a Beto
        self.assertEqual(service.jugar(seguida, "b", {"columna": 3, "partida": 1})["jugadas"], 2)

    def test_no_se_juega_con_la_sesion_suspendida(self):
        pausada = service.suspender(lista(), "a")
        self.assertCodigo("sesion_no_disponible", service.jugar, pausada, "a", {"columna": 0, "partida": 1})
        self.assertCodigo("sesion_no_disponible", service.empezar, pausada, "a")

    def test_solo_se_suspende_lo_que_esta_jugando(self):
        self.assertCodigo("no_se_puede_suspender", service.suspender, sesion(), "a")
        self.assertCodigo("no_se_puede_suspender", service.suspender, ganar(lista()), "a")

    def test_solo_se_reanuda_lo_suspendido(self):
        self.assertCodigo("no_esta_suspendida", service.reanudar, sesion(), "a")

    def test_si_el_otro_ya_lo_hizo_no_falla(self):
        pausada = service.suspender(lista(), "a")
        self.assertIs(service.suspender(pausada, "b"), pausada)
        seguida = service.reanudar(pausada, "b")
        self.assertIs(service.reanudar(seguida, "a"), seguida)

    def test_un_extrano_no_puede_suspender_reanudar_ni_cancelar(self):
        pausada = service.suspender(lista(), "a")
        for accion in (service.suspender, service.reanudar, service.cancelar):
            self.assertCodigo("no_es_tu_sesion", accion, pausada, "z")

    def test_cancelar_en_cualquier_momento_abierto(self):
        for s in (sesion(), service.responder(sesion(), "b", True), lista(), service.suspender(lista(), "a")):
            self.assertEqual(service.cancelar(s, "a")["status"], "cancelada")

    def test_una_sesion_cancelada_ya_no_se_usa(self):
        cancelada = service.cancelar(lista(), "b")
        self.assertIs(service.cancelar(cancelada, "a"), cancelada)
        self.assertCodigo("sesion_no_disponible", service.jugar, cancelada, "a", {"columna": 0, "partida": 1})
        self.assertCodigo("no_esta_suspendida", service.reanudar, cancelada, "a")
        self.assertCodigo("no_se_puede_suspender", service.suspender, cancelada, "a")

    def test_no_se_cancela_lo_que_ya_termino(self):
        for s in (service.responder(sesion(), "b", False), ganar(lista())):
            self.assertCodigo("no_se_puede_cancelar", service.cancelar, s, "a")
