from django.urls import path
from . import views

app_name = 'arcade'

urlpatterns = [
    # Utilizadores e autenticação
    path('api/signup/', views.signup),
    path('api/login/', views.login_view),
    path('api/logout/', views.logout_view),
    path('api/user/', views.user_view),
    path('api/perfil/', views.perfil_view),
    path('api/utilizador/<str:username>', views.utilizador_publico),

    # Catálogo: géneros, plataformas e jogos
    path('api/generos/', views.generos),
    path('api/genero/<int:genero_id>', views.genero_detail),
    path('api/plataformas/', views.plataformas),
    path('api/plataforma/<int:plataforma_id>', views.plataforma_detail),
    path('api/jogos/', views.jogos),
    path('api/jogo/<int:jogo_id>', views.jogo_detail),
    path('api/jogo/<int:jogo_id>/capa', views.jogo_capa),
    path('api/jogo/<int:jogo_id>/extra', views.jogo_extra),
    path('api/jogo/<int:jogo_id>/estado', views.jogo_estado),

    # Lista de favoritos
    path('api/favoritos/', views.favoritos),
    path('api/favorito/<int:favorito_id>', views.favorito_detail),

    # Avaliações
    path('api/jogo/<int:jogo_id>/avaliacoes', views.avaliacoes_jogo),
    path('api/avaliacao/<int:avaliacao_id>', views.avaliacao_detail),
    path('api/avaliacao/<int:avaliacao_id>/gosto', views.avaliacao_gosto),
    path('api/avaliacoes/recentes', views.avaliacoes_recentes),

    # Publicações, votos e comentários
    path('api/publicacoes/', views.publicacoes),
    path('api/publicacao/<int:publicacao_id>', views.publicacao_detail),
    path('api/publicacao/<int:publicacao_id>/imagem', views.publicacao_imagem),
    path('api/publicacao/<int:publicacao_id>/votar', views.publicacao_votar),
    path('api/publicacao/<int:publicacao_id>/comentarios', views.comentarios),
    path('api/comentario/<int:comentario_id>', views.comentario_detail),

    # Chats e mensagens
    path('api/chats/', views.chats),
    path('api/chat/<int:chat_id>', views.chat_detail),
    path('api/chat/<int:chat_id>/mensagens', views.mensagens),
    path('api/mensagem/<int:mensagem_id>', views.mensagem_detail),
    path('api/conversas/', views.conversas),

    # Eventos e inscrições
    path('api/eventos/', views.eventos),
    path('api/evento/<int:evento_id>', views.evento_detail),
    path('api/evento/<int:evento_id>/imagem', views.evento_imagem),
    path('api/evento/<int:evento_id>/inscricao', views.evento_inscricao),
    path('api/inscricoes/', views.inscricoes),

    # Estúdios e promoções
    path('api/estudio/', views.meu_estudio),
    path('api/estudio/jogos/', views.estudio_jogos),
    path('api/estudio/<int:estudio_id>', views.estudio_publico),
    path('api/promocoes/', views.promocoes),
    path('api/promocao/<int:promocao_id>', views.promocao_detail),

    # Denúncias
    path('api/denuncias/', views.denuncias),
    path('api/denuncia/<int:denuncia_id>', views.denuncia_detail),

    # Administração
    path('api/admin/utilizadores/', views.admin_utilizadores),
    path('api/admin/utilizador/<int:user_id>', views.admin_utilizador_detail),
    path('api/admin/estudios/', views.admin_estudios),
    path('api/admin/estudio/<int:estudio_id>', views.admin_estudio_aprovar),
    path('api/admin/jogos/', views.admin_jogos),

    # Estatísticas
    path('api/estatisticas/', views.estatisticas),
]
