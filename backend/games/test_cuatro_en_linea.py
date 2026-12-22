import copy

from django.test import TestCase

from .engines import cuatro_en_linea as c4


def jugar_secuencia(columnas, filas=6, ancho=7):
    estado = c4.crear_partida(filas, ancho)
    for columna in columnas:
        estado, _ = c4.jugar(estado, columna)
    return estado


class CuatroEnLineaTests(TestCase):
    # KJOM-24
    def test_crea_tablero_vacio_de_6_por_7(self):
        estado = c4.crear_partida()
        self.assertEqual(len(estado["tablero"]), 6)
        self.assertEqual(len(estado["tablero"][0]), 7)
        self.assertTrue(all(c == 0 for fila in estado["tablero"] for c in fila))
        self.assertEqual(estado["turno"], 1)

    # KJOM-25
    def test_la_ficha_cae_al_fondo_y_cambia_el_turno(self):
        estado, fila = c4.jugar(c4.crear_partida(), 3)
        self.assertEqual(fila, 5)
        self.assertEqual(estado["tablero"][5][3], 1)
        self.assertEqual(estado["turno"], 2)
        estado, fila = c4.jugar(estado, 3)
        self.assertEqual(fila, 4)
        self.assertEqual(estado["tablero"][4][3], 2)

    def test_columna_llena_es_invalida(self):
        estado = jugar_secuencia([0] * 6)
        with self.assertRaises(c4.ErrorDeJuego):
            c4.jugar(estado, 0)

    def test_columna_fuera_del_tablero_es_invalida(self):
        for columna in (-1, 7, "a", None, True):
            with self.assertRaises(c4.ErrorDeJuego):
                c4.jugar(c4.crear_partida(), columna)

    def test_fichas_flotando_son_invalidas(self):
        estado = c4.crear_partida()
        estado["tablero"][0][0] = 1
        estado["turno"] = 2
        with self.assertRaises(c4.ErrorDeJuego):
            c4.jugar(estado, 1)

    def test_no_modifica_el_estado_original(self):
        estado = c4.crear_partida()
        copia = copy.deepcopy(estado)
        c4.jugar(estado, 3)
        self.assertEqual(estado, copia)

    # KJOM-26
    def test_victoria_horizontal(self):
        estado = jugar_secuencia([0, 0, 1, 1, 2, 2, 3])
        self.assertTrue(estado["terminada"])
        self.assertEqual(estado["ganador"], 1)
        self.assertEqual(estado["lineaGanadora"], [[5, 0], [5, 1], [5, 2], [5, 3]])

    def test_victoria_vertical(self):
        estado = jugar_secuencia([0, 1, 0, 1, 0, 1, 0])
        self.assertEqual(estado["ganador"], 1)
        self.assertEqual(estado["lineaGanadora"], [[2, 0], [3, 0], [4, 0], [5, 0]])

    def test_victoria_diagonal(self):
        estado = jugar_secuencia([0, 1, 1, 2, 3, 2, 2, 3, 3, 6, 3])
        self.assertEqual(estado["ganador"], 1)
        self.assertEqual(estado["lineaGanadora"], [[2, 3], [3, 2], [4, 1], [5, 0]])

    def test_victoria_diagonal_inversa(self):
        estado = jugar_secuencia([6, 5, 5, 4, 3, 4, 4, 3, 3, 0, 3])
        self.assertEqual(estado["ganador"], 1)
        self.assertEqual(estado["lineaGanadora"], [[2, 3], [3, 4], [4, 5], [5, 6]])

    def test_empate(self):
        estado = {
            "tablero": [[1, 1, 2, 0], [2, 2, 1, 1], [1, 1, 2, 2], [2, 2, 1, 1]],
            "turno": 2,
        }
        nuevo, _ = c4.jugar(estado, 3)
        self.assertTrue(nuevo["terminada"])
        self.assertEqual(nuevo["ganador"], "empate")

    def test_no_se_juega_en_partida_terminada(self):
        estado = jugar_secuencia([0, 0, 1, 1, 2, 2, 3])
        with self.assertRaises(c4.ErrorDeJuego):
            c4.jugar(estado, 4)

    # Cambio del profe: N en Línea y tableros dinámicos
    def test_n_por_defecto_es_4_y_viaja_en_el_estado(self):
        self.assertEqual(c4.crear_partida()["n"], 4)

    def test_n_personalizado_con_tablero_dinamico(self):
        estado = c4.crear_partida(5, 5, 3)
        self.assertEqual(estado["n"], 3)
        for columna in [0, 0, 1, 1, 2]:
            estado, _ = c4.jugar(estado, columna)
        self.assertTrue(estado["terminada"])
        self.assertEqual(estado["ganador"], 1)

    def test_con_n_5_cuatro_fichas_no_ganan(self):
        estado = c4.crear_partida(6, 7, 5)
        for columna in [0, 0, 1, 1, 2, 2, 3]:
            estado, _ = c4.jugar(estado, columna)
        self.assertFalse(estado["terminada"])

    def test_n_invalido(self):
        for n in (2, 8, "4", True):
            with self.assertRaises(c4.ErrorDeJuego):
                c4.crear_partida(6, 7, n)

    def test_tablero_demasiado_chico(self):
        with self.assertRaises(c4.ErrorDeJuego):
            c4.crear_partida(2, 7)

    def test_tablero_3x3_usa_n_3_por_defecto(self):
        self.assertEqual(c4.crear_partida(3, 3)["n"], 3)

    # API
    def test_api_crea_y_juega(self):
        r = self.client.post("/api/cuatro-en-linea/partida", {}, content_type="application/json")
        self.assertEqual(r.status_code, 201)
        estado = r.json()["estado"]
        self.assertEqual(len(estado["tablero"]), 6)
        r2 = self.client.post("/api/cuatro-en-linea/jugada",
                            {"estado": estado, "columna": 3}, content_type="application/json")
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.json()["fila"], 5)

    def test_api_rechaza_columna_invalida(self):
        r = self.client.post("/api/cuatro-en-linea/partida", {}, content_type="application/json")
        r2 = self.client.post("/api/cuatro-en-linea/jugada",
                            {"estado": r.json()["estado"], "columna": 99},
                            content_type="application/json")
        self.assertEqual(r2.status_code, 400)

    def test_api_acepta_n(self):
        r = self.client.post("/api/cuatro-en-linea/partida",
                            {"filas": 8, "columnas": 8, "n": 5},
                            content_type="application/json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["estado"]["n"], 5)