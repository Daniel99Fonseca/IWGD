from django.contrib import admin
from .models import *

# Todos os modelos de dados ficam também disponíveis no site de
# administração do Django (http://localhost:8000/admin)
admin.site.register(Perfil)
admin.site.register(Estudio)
admin.site.register(Genero)
admin.site.register(Plataforma)
admin.site.register(Jogo)
admin.site.register(JogoFavorito)
admin.site.register(Avaliacao)
admin.site.register(GostoAvaliacao)
admin.site.register(Publicacao)
admin.site.register(Comentario)
admin.site.register(Voto)
admin.site.register(Chat)
admin.site.register(Mensagem)
admin.site.register(EventoJogo)
admin.site.register(Inscricao)
admin.site.register(Promocao)
admin.site.register(Denuncia)
