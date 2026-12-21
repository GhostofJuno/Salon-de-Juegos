from django.urls import path
from . import views

urlpatterns = [
    path("profile", views.crear_perfil),
    path("me", views.mi_perfil),
    path("preferences", views.actualizar_preferencias),
]