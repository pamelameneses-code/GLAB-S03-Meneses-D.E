from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('api/', include('orders.urls')),
    path('api/catalog/', include('catalog.urls')),
    path('api/', include('quiz.api_urls')),
    path('admin/', admin.site.urls),
    path('', include('quiz.urls')),
    path('news/', include('news.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
