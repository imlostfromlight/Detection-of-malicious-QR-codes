from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', views.me, name='me'),

    # Scanning
    path('scan/url/', views.scan_url_view, name='scan_url'),
    path('scan/image/', views.scan_image_view, name='scan_image'),

    # History
    path('scans/', views.ScanHistoryView.as_view(), name='scan_history'),
    path('scans/<int:pk>/', views.ScanDetailView.as_view(), name='scan_detail'),

    # Dashboard stats
    path('stats/', views.stats_view, name='stats'),
]
