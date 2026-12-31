from django.urls import path

from . import views

urlpatterns = [
    path("matches", views.sesiones),
    path("matches/<str:sid>", views.detalle),
    path("matches/<str:sid>/respuesta", views.responder),
    path("matches/<str:sid>/empezar", views.empezar),
    path("matches/<str:sid>/jugada", views.jugada),
    path("matches/<str:sid>/suspender", views.suspender),
    path("matches/<str:sid>/reanudar", views.reanudar),
    path("matches/<str:sid>/cancelar", views.cancelar),
]
