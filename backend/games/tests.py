from django.test import TestCase

from .engines import memoria


def estado_fijo():
    return {"cartas": [1, 1, 2, 2], "encontradas": [False] * 4, "turno": 1,
            "puntos": {"1": 0, "2": 0}}


class MemoriaTests(TestCase):
    def test_partida_tiene_el_doble_de_cartas(self):
        self.assertEqual(len(memoria.crear_partida(8)["cartas"]), 16)

    def test_pareja_suma_punto_y_repite_turno(self):
        nuevo, es_pareja = memoria.jugar(estado_fijo(), 0, 1)
        self.assertTrue(es_pareja)
        self.assertEqual(nuevo["puntos"]["1"], 1)
        self.assertEqual(nuevo["turno"], 1)

    def test_no_pareja_cambia_turno(self):
        nuevo, es_pareja = memoria.jugar(estado_fijo(), 0, 2)
        self.assertFalse(es_pareja)
        self.assertEqual(nuevo["turno"], 2)

    def test_no_modifica_el_estado_original(self):
        estado = estado_fijo()
        memoria.jugar(estado, 0, 1)
        self.assertEqual(estado["encontradas"], [False] * 4)

    def test_misma_carta_es_invalida(self):
        with self.assertRaises(memoria.ErrorDeJuego):
            memoria.jugar(estado_fijo(), 0, 0)

    def test_estado_manipulado_es_invalido(self):
        estado = estado_fijo()
        estado["cartas"] = [1, 1, 1, 2]
        with self.assertRaises(memoria.ErrorDeJuego):
            memoria.jugar(estado, 0, 1)

    def test_fin_de_partida_y_ganador(self):
        nuevo, _ = memoria.jugar(estado_fijo(), 0, 1)
        final, _ = memoria.jugar(nuevo, 2, 3)
        self.assertTrue(final["terminada"])
        self.assertEqual(final["ganador"], 1)

    def test_api_crea_y_juega(self):
        r = self.client.post("/api/memoria/partida", {"pares": 2}, content_type="application/json")
        self.assertEqual(r.status_code, 201)
        r2 = self.client.post("/api/memoria/jugada",
                            {"estado": r.json()["estado"], "carta1": 0, "carta2": 1},
                            content_type="application/json")
        self.assertEqual(r2.status_code, 200)