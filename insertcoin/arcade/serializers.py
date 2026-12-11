from rest_framework import serializers
from .models import *

# Os serializadores convertem os modelos de dados entre Python e JSON.
# Para além dos atributos dos modelos, os "fields" incluem também métodos
# dos modelos (por exemplo media_avaliacoes), que são enviados apenas para
# leitura. Atributos como o autor não estão nos "fields": são preenchidos
# nas views com serializer.save(autor=request.user).


class PerfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Perfil
        fields = ('id', 'user', 'tipo', 'avatar', 'bio')


class EstudioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Estudio
        fields = ('id', 'nome', 'descricao', 'website', 'logo', 'aprovado',
                  'data_pedido', 'username', 'num_jogos')


class GeneroSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genero
        fields = ('id', 'nome', 'descricao', 'cor', 'icone', 'num_jogos', 'num_salas')


class PlataformaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plataforma
        fields = ('id', 'nome')


class JogoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Jogo
        fields = ('id', 'titulo', 'descricao', 'desenvolvedor', 'data_lancamento', 'capa',
                  'generos', 'plataformas', 'estado', 'data_criacao',
                  'media_avaliacoes', 'num_avaliacoes', 'num_favoritos', 'distribuicao_notas',
                  'generos_info', 'plataformas_info', 'estudio_info', 'lancado')


class JogoFavoritoSerializer(serializers.ModelSerializer):
    class Meta:
        model = JogoFavorito
        fields = ('id', 'jogo', 'estado', 'data_adicao', 'jogo_info')


class AvaliacaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Avaliacao
        fields = ('id', 'jogo', 'nota', 'texto', 'spoiler', 'data',
                  'autor_info', 'jogo_info', 'num_gostos', 'gostos_ids')


class PublicacaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publicacao
        fields = ('id', 'jogo', 'genero', 'tipo', 'titulo', 'texto', 'imagem', 'data',
                  'autor_info', 'jogo_info', 'genero_info', 'pontuacao', 'votos_info',
                  'num_comentarios')


class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = ('id', 'publicacao', 'texto', 'data', 'autor_info')


class ChatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chat
        fields = ('id', 'nome', 'descricao', 'tipo', 'genero', 'jogo', 'data_criacao',
                  'genero_info', 'jogo_info', 'num_mensagens', 'participantes_info',
                  'ultima_mensagem')


class MensagemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Mensagem
        fields = ('id', 'chat', 'texto', 'data', 'autor_info')


class EventoJogoSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventoJogo
        fields = ('id', 'jogo', 'titulo', 'descricao', 'tipo', 'data_inicio', 'local',
                  'vagas', 'imagem', 'jogo_info', 'organizador', 'num_inscritos',
                  'vagas_restantes', 'inscritos_ids', 'comecou')


class InscricaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inscricao
        fields = ('id', 'evento', 'data', 'evento_info')


class PromocaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promocao
        fields = ('id', 'jogo', 'genero', 'slogan', 'data_inicio', 'data_fim',
                  'ativa', 'jogo_info', 'genero_info')


class DenunciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Denuncia
        fields = ('id', 'motivo', 'descricao', 'publicacao', 'comentario', 'avaliacao',
                  'mensagem', 'estado', 'data', 'autor_info', 'alvo_info')


# Serializadores usados apenas para o carregamento de imagens (pedidos PUT
# com conteúdo multipart, como no exemplo do perfil com imagem dos slides)

class CapaJogoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Jogo
        fields = ('capa',)


class ImagemPublicacaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publicacao
        fields = ('imagem',)


class ImagemEventoSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventoJogo
        fields = ('imagem',)
