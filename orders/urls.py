from django.urls import path

from .views import LoginView, OrderListCreateView

urlpatterns = [
    path('auth/login/', LoginView.as_view(), name='store-login'),
    path('orders/', OrderListCreateView.as_view(), name='my-orders'),
]
