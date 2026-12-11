from django.urls import include, path
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('arcade/', include('arcade.urls')),
    path('admin/', admin.site.urls),
]

# Servir as imagens carregadas (MEDIA) durante o desenvolvimento
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
