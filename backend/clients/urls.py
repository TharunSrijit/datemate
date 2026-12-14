from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ClientProfileViewSet,
    FoodViewSet,
    HobbyViewSet,
    MovieGenreViewSet,
)

router = DefaultRouter()
router.register(r"clients", ClientProfileViewSet, basename="clients")
router.register(r"hobbies", HobbyViewSet, basename="hobbies")
router.register(r"foods", FoodViewSet, basename="foods")
router.register(r"genres", MovieGenreViewSet, basename="genres")

urlpatterns = [
    path("", include(router.urls)),
]
