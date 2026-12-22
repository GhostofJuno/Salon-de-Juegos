from django.urls import path

from . import views
from . import views, views_cuatro_en_linea

urlpatterns = [
    path("memoria/partida", views.crear_partida),
    path("memoria/jugada", views.jugada),
        path("cuatro-en-linea/partida", views_cuatro_en_linea.crear_partida),
    path("cuatro-en-linea/jugada", views_cuatro_en_linea.jugada),
]