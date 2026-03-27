from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='users')
router.register(r'books', views.BookViewSet, basename='books')
router.register(r'clubs', views.BookClubViewSet, basename='clubs')
router.register(r'meetings', views.MeetingViewSet, basename='meetings')

urlpatterns = [
    path('', include(router.urls)),
]
