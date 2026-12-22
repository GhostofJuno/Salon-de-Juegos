from django.urls import path

from . import views

urlpatterns = [
    path("memoria/partida", views.crear_partida),
    path("memoria/jugada", views.jugada),
]