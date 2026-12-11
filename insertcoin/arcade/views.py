from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser
from rest_framework import status
import datetime
from .models import *
from .serializers import *


# ===========================================================================
# Funções auxiliares para verificar o tipo de utilizador
# ===========================================================================

def e_admin(user):
    """True se o utilizador for administrador (staff)."""
    return user.is_authenticated and user.is_staff


def obter_estudio_aprovado(user):
    """Devolve o Estudio do utilizador, se este for um estúdio aprovado."""
    if not user.is_authenticated:
        return None
    try:
        return Estudio.objects.get(user=user, aprovado=True)
    except Estudio.DoesNotExist:
        return None


def pode_gerir_jogo(user, jogo):
    """O administrador pode gerir qualquer jogo; um estúdio só os seus."""
    if e_admin(user):
        return True
    estudio = obter_estudio_aprovado(user)
    return estudio is not None and jogo.estudio == estudio


def pode_gerir_evento(user, evento):
    if e_admin(user):
        return True
    estudio = obter_estudio_aprovado(user)
    return estudio is not None and evento.estudio == estudio


def pode_ver_chat(user, chat):
    """Salas públicas podem ser vistas por todos; conversas privadas apenas
    pelos seus participantes."""
    if chat.tipo == 'publico':
        return True
    return user.is_authenticated and chat.participantes.filter(id=user.id).exists()


def dados_utilizador(user):
    """Informação completa sobre um utilizador (enviada ao frontend)."""
    perfil = obter_perfil(user)
    estudio = None
    try:
        e = Estudio.objects.get(user=user)
        estudio = {'id': e.id, 'nome': e.nome, 'aprovado': e.aprovado, 'logo': e.logo.url}
    except Estudio.DoesNotExist:
        pass
    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'is_staff': user.is_staff,
        'is_active': user.is_active,
        'tipo': perfil.tipo,
        'avatar': perfil.avatar.url,
        'bio': perfil.bio,
        'estudio': estudio,
        'data_registo': user.date_joined,
    }


def precisa_login():
    return Response({'msg': 'Tens de fazer login para realizar esta ação.'},
                    status=status.HTTP_401_UNAUTHORIZED)


def sem_permissao():
    return Response({'msg': 'Não tens permissão para realizar esta ação.'},
                    status=status.HTTP_403_FORBIDDEN)


# ===========================================================================
# Signup, login, logout e dados do utilizador
# ===========================================================================

@api_view(['POST'])
def signup(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email', '')
    tipo = request.data.get('tipo', 'jogador')

    if not username or not password:
        return Response({'msg': 'O username e a password são obrigatórios.'},
                        status=status.HTTP_400_BAD_REQUEST)
    if len(password) < 4:
        return Response({'msg': 'A password tem de ter pelo menos 4 caracteres.'},
                        status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(username=username).exists():
        return Response({'msg': 'Esse username já existe.'}, status=status.HTTP_400_BAD_REQUEST)
    if tipo != 'estudio':
        tipo = 'jogador'
    if tipo == 'estudio' and not request.data.get('nome_estudio'):
        return Response({'msg': 'Indica o nome do estúdio.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, email=email, password=password)
    Perfil.objects.create(user=user, tipo=tipo)
    if tipo == 'estudio':
        # A conta de estúdio fica a aguardar a aprovação do administrador
        Estudio.objects.create(user=user,
                               nome=request.data.get('nome_estudio'),
                               descricao=request.data.get('descricao_estudio', ''),
                               website=request.data.get('website', ''))
    login(request, user)   # depois do registo o utilizador fica logo com sessão iniciada
    return Response(dados_utilizador(user), status=status.HTTP_201_CREATED)


@api_view(['POST'])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)   # criação da sessão
        return Response(dados_utilizador(user))
    return Response({'msg': 'Credenciais inválidas (ou conta suspensa).'},
                    status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
def logout_view(request):
    logout(request)
    return Response({'msg': 'Sessão terminada.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_view(request):
    return Response(dados_utilizador(request.user))


# ===========================================================================
# Perfil do utilizador (com imagem) e perfis públicos
# ===========================================================================

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def perfil_view(request):
    perfil = obter_perfil(request.user)

    if request.method == 'GET':
        return Response(dados_utilizador(request.user))

    elif request.method == 'PUT':
        serializer = PerfilSerializer(perfil, data=request.data)
        if serializer.is_valid():
            # o tipo de conta não pode ser alterado pelo próprio utilizador
            serializer.save(user=request.user, tipo=perfil.tipo)
            return Response(dados_utilizador(request.user))

    return Response({'msg': 'Erro ao atualizar o perfil.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def utilizador_publico(request, username):
    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    dados = dados_utilizador(user)
    del dados['email']
    favoritos = JogoFavorito.objects.filter(user=user).order_by('-data_adicao')
    avaliacoes = Avaliacao.objects.filter(user=user).order_by('-data')
    publicacoes = Publicacao.objects.filter(autor=user).order_by('-data')
    return Response({
        'utilizador': dados,
        'favoritos': JogoFavoritoSerializer(favoritos, many=True).data,
        'avaliacoes': AvaliacaoSerializer(avaliacoes, many=True).data,
        'publicacoes': PublicacaoSerializer(publicacoes, many=True).data,
    })


# ===========================================================================
# Géneros e plataformas (geridos pelo administrador)
# ===========================================================================

@api_view(['GET', 'POST'])
def generos(request):
    if request.method == 'GET':
        lista = Genero.objects.order_by('nome')
        serializer = GeneroSerializer(lista, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not e_admin(request.user):
            return sem_permissao()
        serializer = GeneroSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def genero_detail(request, genero_id):
    try:
        genero = Genero.objects.get(pk=genero_id)
    except Genero.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        # Página do género: jogos, promoções ativas, salas de chat e publicações
        hoje = datetime.date.today()
        jogos = genero.jogo_set.filter(estado='aprovado').order_by('titulo')
        promocoes = genero.promocao_set.filter(data_inicio__lte=hoje, data_fim__gte=hoje)
        salas = genero.chat_set.filter(tipo='publico').order_by('nome')
        publicacoes = genero.publicacao_set.order_by('-data')
        return Response({
            'genero': GeneroSerializer(genero).data,
            'jogos': JogoSerializer(jogos, many=True).data,
            'promocoes': PromocaoSerializer(promocoes, many=True).data,
            'salas': ChatSerializer(salas, many=True).data,
            'publicacoes': PublicacaoSerializer(publicacoes, many=True).data,
        })

    if not e_admin(request.user):
        return sem_permissao()

    if request.method == 'PUT':
        serializer = GeneroSerializer(genero, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

    elif request.method == 'DELETE':
        genero.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
def plataformas(request):
    if request.method == 'GET':
        serializer = PlataformaSerializer(Plataforma.objects.order_by('nome'), many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not e_admin(request.user):
            return sem_permissao()
        serializer = PlataformaSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'DELETE'])
def plataforma_detail(request, plataforma_id):
    try:
        plataforma = Plataforma.objects.get(pk=plataforma_id)
    except Plataforma.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not e_admin(request.user):
        return sem_permissao()

    if request.method == 'PUT':
        serializer = PlataformaSerializer(plataforma, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

    elif request.method == 'DELETE':
        plataforma.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


# ===========================================================================
# Jogos (catálogo)
# ===========================================================================

@api_view(['GET', 'POST'])
def jogos(request):
    if request.method == 'GET':
        # Apenas os jogos aprovados aparecem no catálogo
        lista = Jogo.objects.filter(estado='aprovado').order_by('titulo')
        serializer = JogoSerializer(lista, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        estudio = obter_estudio_aprovado(request.user)
        if not e_admin(request.user) and estudio is None:
            return sem_permissao()

        serializer = JogoSerializer(data=request.data)
        if serializer.is_valid():
            if e_admin(request.user):
                # o administrador adiciona diretamente ao catálogo
                jogo = serializer.save(estado='aprovado')
            else:
                # o estúdio sugere o jogo, que fica pendente de aprovação
                jogo = serializer.save(estudio=estudio, estado='pendente')
            return Response(JogoSerializer(jogo).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def jogo_detail(request, jogo_id):
    try:
        jogo = Jogo.objects.get(pk=jogo_id)
    except Jogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    pode_gerir = pode_gerir_jogo(request.user, jogo)

    if request.method == 'GET':
        if jogo.estado != 'aprovado' and not pode_gerir:
            return Response(status=status.HTTP_404_NOT_FOUND)
        return Response(JogoSerializer(jogo).data)

    if not pode_gerir:
        return sem_permissao()

    if request.method == 'PUT':
        serializer = JogoSerializer(jogo, data=request.data)
        if serializer.is_valid():
            if e_admin(request.user):
                serializer.save()
            else:
                serializer.save(estado=jogo.estado)   # o estúdio não muda o estado
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        jogo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def jogo_capa(request, jogo_id):
    try:
        jogo = Jogo.objects.get(pk=jogo_id)
    except Jogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not pode_gerir_jogo(request.user, jogo):
        return sem_permissao()
    if not request.data.get('capa'):
        return Response({'msg': 'Escolhe uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)

    serializer = CapaJogoSerializer(jogo, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(JogoSerializer(jogo).data)
    return Response({'msg': 'O ficheiro tem de ser uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def jogo_extra(request, jogo_id):
    """Conteúdos relacionados com um jogo: publicações, eventos, salas de chat
    e jogos do mesmo género."""
    try:
        jogo = Jogo.objects.get(pk=jogo_id)
    except Jogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    relacionados = []
    generos_do_jogo = jogo.generos.all()
    if len(generos_do_jogo) > 0:
        for outro in generos_do_jogo[0].jogo_set.filter(estado='aprovado'):
            if outro.id != jogo.id and len(relacionados) < 6:
                relacionados.append(outro)

    return Response({
        'publicacoes': PublicacaoSerializer(jogo.publicacao_set.order_by('-data'), many=True).data,
        'eventos': EventoJogoSerializer(jogo.eventojogo_set.order_by('data_inicio'), many=True).data,
        'salas': ChatSerializer(jogo.chat_set.filter(tipo='publico'), many=True).data,
        'relacionados': JogoSerializer(relacionados, many=True).data,
    })


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def jogo_estado(request, jogo_id):
    """O administrador aprova ou rejeita os jogos sugeridos pelos estúdios."""
    if not e_admin(request.user):
        return sem_permissao()
    try:
        jogo = Jogo.objects.get(pk=jogo_id)
    except Jogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    estado = request.data.get('estado')
    if estado not in ['pendente', 'aprovado', 'rejeitado']:
        return Response({'msg': 'Estado inválido.'}, status=status.HTTP_400_BAD_REQUEST)
    jogo.estado = estado
    jogo.save()
    return Response(JogoSerializer(jogo).data)


# ===========================================================================
# Lista de favoritos / estado dos jogos de cada jogador
# ===========================================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def favoritos(request):
    if request.method == 'GET':
        lista = JogoFavorito.objects.filter(user=request.user).order_by('-data_adicao')
        return Response(JogoFavoritoSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if JogoFavorito.objects.filter(user=request.user, jogo=request.data.get('jogo')).exists():
            return Response({'msg': 'Esse jogo já está na tua lista.'},
                            status=status.HTTP_400_BAD_REQUEST)
        serializer = JogoFavoritoSerializer(data=request.data)
        if serializer.is_valid():
            favorito = serializer.save(user=request.user)
            return Response(JogoFavoritoSerializer(favorito).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def favorito_detail(request, favorito_id):
    try:
        favorito = JogoFavorito.objects.get(pk=favorito_id, user=request.user)
    except JogoFavorito.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'PUT':
        estado = request.data.get('estado')
        if estado in ['quero_jogar', 'a_jogar', 'jogado']:
            favorito.estado = estado
            favorito.save()
            return Response(JogoFavoritoSerializer(favorito).data)

    elif request.method == 'DELETE':
        favorito.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


# ===========================================================================
# Avaliações e gostos
# ===========================================================================

@api_view(['GET', 'POST'])
def avaliacoes_jogo(request, jogo_id):
    try:
        jogo = Jogo.objects.get(pk=jogo_id)
    except Jogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        lista = jogo.avaliacao_set.order_by('-data')
        return Response(AvaliacaoSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        if Avaliacao.objects.filter(user=request.user, jogo=jogo).exists():
            return Response({'msg': 'Já avaliaste este jogo. Podes editar a tua avaliação.'},
                            status=status.HTTP_400_BAD_REQUEST)
        serializer = AvaliacaoSerializer(data=request.data)
        if serializer.is_valid():
            if serializer.validated_data['nota'] < 1 or serializer.validated_data['nota'] > 5:
                return Response({'msg': 'A nota tem de ser entre 1 e 5.'},
                                status=status.HTTP_400_BAD_REQUEST)
            avaliacao = serializer.save(user=request.user, jogo=jogo)
            return Response(AvaliacaoSerializer(avaliacao).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def avaliacao_detail(request, avaliacao_id):
    try:
        avaliacao = Avaliacao.objects.get(pk=avaliacao_id)
    except Avaliacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'PUT':
        if avaliacao.user != request.user:
            return sem_permissao()
        serializer = AvaliacaoSerializer(avaliacao, data=request.data)
        if serializer.is_valid():
            if serializer.validated_data['nota'] < 1 or serializer.validated_data['nota'] > 5:
                return Response({'msg': 'A nota tem de ser entre 1 e 5.'},
                                status=status.HTTP_400_BAD_REQUEST)
            serializer.save(user=avaliacao.user, jogo=avaliacao.jogo, data=timezone.now())
            return Response(serializer.data)

    elif request.method == 'DELETE':
        if avaliacao.user != request.user and not e_admin(request.user):
            return sem_permissao()
        avaliacao.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def avaliacao_gosto(request, avaliacao_id):
    """Dar / retirar o "gosto" numa avaliação."""
    try:
        avaliacao = Avaliacao.objects.get(pk=avaliacao_id)
    except Avaliacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    gostos = GostoAvaliacao.objects.filter(user=request.user, avaliacao=avaliacao)
    if gostos.exists():
        gostos.delete()
    else:
        GostoAvaliacao.objects.create(user=request.user, avaliacao=avaliacao)
    return Response(AvaliacaoSerializer(avaliacao).data)


@api_view(['GET'])
def avaliacoes_recentes(request):
    lista = Avaliacao.objects.order_by('-data')[:8]
    return Response(AvaliacaoSerializer(lista, many=True).data)


# ===========================================================================
# Publicações (comunidade), votos e comentários
# ===========================================================================

@api_view(['GET', 'POST'])
def publicacoes(request):
    if request.method == 'GET':
        lista = Publicacao.objects.order_by('-data')
        return Response(PublicacaoSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        serializer = PublicacaoSerializer(data=request.data)
        if serializer.is_valid():
            tipo = serializer.validated_data.get('tipo', 'discussao')
            jogo = serializer.validated_data.get('jogo')
            if tipo == 'anuncio' and not e_admin(request.user):
                return Response({'msg': 'Só a administração pode publicar anúncios.'},
                                status=status.HTTP_403_FORBIDDEN)
            if tipo == 'atualizacao':
                estudio = obter_estudio_aprovado(request.user)
                if estudio is None or jogo is None or jogo.estudio != estudio:
                    return Response({'msg': 'Só o estúdio do jogo pode publicar atualizações oficiais.'},
                                    status=status.HTTP_403_FORBIDDEN)
            publicacao = serializer.save(autor=request.user)
            return Response(PublicacaoSerializer(publicacao).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def publicacao_detail(request, publicacao_id):
    try:
        publicacao = Publicacao.objects.get(pk=publicacao_id)
    except Publicacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(PublicacaoSerializer(publicacao).data)

    elif request.method == 'PUT':
        if publicacao.autor != request.user:
            return sem_permissao()
        serializer = PublicacaoSerializer(publicacao, data=request.data)
        if serializer.is_valid():
            serializer.save(autor=publicacao.autor, tipo=publicacao.tipo)
            return Response(serializer.data)

    elif request.method == 'DELETE':
        if publicacao.autor != request.user and not e_admin(request.user):
            return sem_permissao()
        publicacao.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def publicacao_imagem(request, publicacao_id):
    try:
        publicacao = Publicacao.objects.get(pk=publicacao_id)
    except Publicacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if publicacao.autor != request.user:
        return sem_permissao()
    if not request.data.get('imagem'):
        return Response({'msg': 'Escolhe uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)

    serializer = ImagemPublicacaoSerializer(publicacao, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(PublicacaoSerializer(publicacao).data)
    return Response({'msg': 'O ficheiro tem de ser uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def publicacao_votar(request, publicacao_id):
    """Upvote (+1) / downvote (-1). Votar novamente no mesmo sentido retira o voto."""
    try:
        publicacao = Publicacao.objects.get(pk=publicacao_id)
    except Publicacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    valor = request.data.get('valor')
    if valor not in [1, -1]:
        return Response({'msg': 'Voto inválido.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        voto = Voto.objects.get(user=request.user, publicacao=publicacao)
        if voto.valor == valor:
            voto.delete()
        else:
            voto.valor = valor
            voto.save()
    except Voto.DoesNotExist:
        Voto.objects.create(user=request.user, publicacao=publicacao, valor=valor)

    return Response(PublicacaoSerializer(publicacao).data)


@api_view(['GET', 'POST'])
def comentarios(request, publicacao_id):
    try:
        publicacao = Publicacao.objects.get(pk=publicacao_id)
    except Publicacao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        lista = publicacao.comentario_set.order_by('data')
        return Response(ComentarioSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        serializer = ComentarioSerializer(data=request.data)
        if serializer.is_valid():
            comentario = serializer.save(autor=request.user, publicacao=publicacao)
            return Response(ComentarioSerializer(comentario).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def comentario_detail(request, comentario_id):
    try:
        comentario = Comentario.objects.get(pk=comentario_id)
    except Comentario.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if comentario.autor != request.user and not e_admin(request.user):
        return sem_permissao()
    comentario.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ===========================================================================
# Chats: salas públicas, conversas privadas e mensagens
# ===========================================================================

@api_view(['GET', 'POST'])
def chats(request):
    if request.method == 'GET':
        lista = Chat.objects.filter(tipo='publico').order_by('nome')
        return Response(ChatSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        serializer = ChatSerializer(data=request.data)
        if serializer.is_valid():
            if not serializer.validated_data.get('nome'):
                return Response({'msg': 'A sala tem de ter um nome.'},
                                status=status.HTTP_400_BAD_REQUEST)
            chat = serializer.save(tipo='publico')
            return Response(ChatSerializer(chat).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'DELETE'])
def chat_detail(request, chat_id):
    try:
        chat = Chat.objects.get(pk=chat_id)
    except Chat.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not pode_ver_chat(request.user, chat):
        return sem_permissao()

    if request.method == 'GET':
        return Response(ChatSerializer(chat).data)

    elif request.method == 'DELETE':
        if not e_admin(request.user):
            return sem_permissao()
        chat.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
def mensagens(request, chat_id):
    try:
        chat = Chat.objects.get(pk=chat_id)
    except Chat.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not pode_ver_chat(request.user, chat):
        return sem_permissao()

    if request.method == 'GET':
        lista = chat.mensagem_set.order_by('data')
        return Response(MensagemSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        serializer = MensagemSerializer(data=request.data)
        if serializer.is_valid():
            mensagem = serializer.save(autor=request.user, chat=chat)
            return Response(MensagemSerializer(mensagem).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def mensagem_detail(request, mensagem_id):
    try:
        mensagem = Mensagem.objects.get(pk=mensagem_id)
    except Mensagem.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if mensagem.autor != request.user and not e_admin(request.user):
        return sem_permissao()
    mensagem.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def conversas(request):
    """Conversas privadas do utilizador. Com POST inicia (ou reabre) uma
    conversa com outro utilizador."""
    if request.method == 'GET':
        lista = Chat.objects.filter(tipo='privado', participantes=request.user)
        return Response(ChatSerializer(lista, many=True).data)

    elif request.method == 'POST':
        try:
            outro = User.objects.get(username=request.data.get('username'))
        except User.DoesNotExist:
            return Response({'msg': 'Utilizador não encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        if outro == request.user:
            return Response({'msg': 'Não podes iniciar uma conversa contigo próprio.'},
                            status=status.HTTP_400_BAD_REQUEST)

        existentes = Chat.objects.filter(tipo='privado', participantes=request.user).filter(participantes=outro)
        if existentes.exists():
            return Response(ChatSerializer(existentes[0]).data)

        chat = Chat.objects.create(tipo='privado')
        chat.participantes.add(request.user, outro)
        return Response(ChatSerializer(chat).data, status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


# ===========================================================================
# Eventos de jogos e inscrições
# ===========================================================================

@api_view(['GET', 'POST'])
def eventos(request):
    if request.method == 'GET':
        lista = EventoJogo.objects.order_by('data_inicio')
        return Response(EventoJogoSerializer(lista, many=True).data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return precisa_login()
        estudio = obter_estudio_aprovado(request.user)
        if not e_admin(request.user) and estudio is None:
            return sem_permissao()

        serializer = EventoJogoSerializer(data=request.data)
        if serializer.is_valid():
            jogo = serializer.validated_data['jogo']
            if e_admin(request.user):
                evento = serializer.save()
            elif jogo.estudio == estudio:
                evento = serializer.save(estudio=estudio)
            else:
                return Response({'msg': 'Só podes criar eventos para os teus jogos.'},
                                status=status.HTTP_403_FORBIDDEN)
            return Response(EventoJogoSerializer(evento).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def evento_detail(request, evento_id):
    try:
        evento = EventoJogo.objects.get(pk=evento_id)
    except EventoJogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(EventoJogoSerializer(evento).data)

    if not pode_gerir_evento(request.user, evento):
        return sem_permissao()

    if request.method == 'PUT':
        serializer = EventoJogoSerializer(evento, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        evento.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def evento_imagem(request, evento_id):
    try:
        evento = EventoJogo.objects.get(pk=evento_id)
    except EventoJogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not pode_gerir_evento(request.user, evento):
        return sem_permissao()
    if not request.data.get('imagem'):
        return Response({'msg': 'Escolhe uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)

    serializer = ImagemEventoSerializer(evento, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(EventoJogoSerializer(evento).data)
    return Response({'msg': 'O ficheiro tem de ser uma imagem.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def evento_inscricao(request, evento_id):
    """Inscreve o utilizador no evento ou, se já estiver inscrito, cancela."""
    try:
        evento = EventoJogo.objects.get(pk=evento_id)
    except EventoJogo.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    inscricoes = Inscricao.objects.filter(user=request.user, evento=evento)
    if inscricoes.exists():
        inscricoes.delete()
    else:
        if evento.comecou():
            return Response({'msg': 'Este evento já começou.'}, status=status.HTTP_400_BAD_REQUEST)
        if evento.vagas > 0 and evento.num_inscritos() >= evento.vagas:
            return Response({'msg': 'Já não há vagas para este evento.'},
                            status=status.HTTP_400_BAD_REQUEST)
        Inscricao.objects.create(user=request.user, evento=evento)
    return Response(EventoJogoSerializer(evento).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def inscricoes(request):
    lista = Inscricao.objects.filter(user=request.user).order_by('evento__data_inicio')
    return Response(InscricaoSerializer(lista, many=True).data)


# ===========================================================================
# Estúdios: área do estúdio, página pública e promoções
# ===========================================================================

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def meu_estudio(request):
    """Dados do estúdio do utilizador (mesmo que ainda não esteja aprovado)."""
    try:
        estudio = Estudio.objects.get(user=request.user)
    except Estudio.DoesNotExist:
        return Response({'msg': 'Esta conta não é de um estúdio.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(EstudioSerializer(estudio).data)

    elif request.method == 'PUT':
        serializer = EstudioSerializer(estudio, data=request.data)
        if serializer.is_valid():
            serializer.save(aprovado=estudio.aprovado)   # o estúdio não se aprova a si próprio
            return Response(serializer.data)

    return Response({'msg': 'Erro ao atualizar o estúdio.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def estudio_jogos(request):
    """Todos os jogos do estúdio (aprovados, pendentes e rejeitados) e as suas promoções."""
    estudio = obter_estudio_aprovado(request.user)
    if estudio is None:
        return sem_permissao()
    jogos_estudio = Jogo.objects.filter(estudio=estudio).order_by('-data_criacao')
    promocoes_estudio = Promocao.objects.filter(jogo__estudio=estudio).order_by('-data_inicio')
    eventos_estudio = EventoJogo.objects.filter(estudio=estudio).order_by('data_inicio')
    return Response({
        'jogos': JogoSerializer(jogos_estudio, many=True).data,
        'promocoes': PromocaoSerializer(promocoes_estudio, many=True).data,
        'eventos': EventoJogoSerializer(eventos_estudio, many=True).data,
    })


@api_view(['GET'])
def estudio_publico(request, estudio_id):
    try:
        estudio = Estudio.objects.get(pk=estudio_id, aprovado=True)
    except Estudio.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    return Response({
        'estudio': EstudioSerializer(estudio).data,
        'jogos': JogoSerializer(estudio.jogo_set.filter(estado='aprovado'), many=True).data,
        'eventos': EventoJogoSerializer(estudio.eventojogo_set.order_by('data_inicio'), many=True).data,
        'publicacoes': PublicacaoSerializer(Publicacao.objects.filter(autor=estudio.user).order_by('-data'),
                                            many=True).data,
    })


@api_view(['GET', 'POST'])
def promocoes(request):
    if request.method == 'GET':
        hoje = datetime.date.today()
        lista = Promocao.objects.filter(data_inicio__lte=hoje, data_fim__gte=hoje)
        return Response(PromocaoSerializer(lista, many=True).data)

    elif request.method == 'POST':
        estudio = obter_estudio_aprovado(request.user)
        if estudio is None:
            return sem_permissao()
        serializer = PromocaoSerializer(data=request.data)
        if serializer.is_valid():
            jogo = serializer.validated_data['jogo']
            genero = serializer.validated_data['genero']
            if jogo.estudio != estudio or jogo.estado != 'aprovado':
                return Response({'msg': 'Só podes promover os teus jogos aprovados.'},
                                status=status.HTTP_403_FORBIDDEN)
            if not jogo.generos.filter(id=genero.id).exists():
                return Response({'msg': 'Só podes promover o jogo num dos seus géneros.'},
                                status=status.HTTP_400_BAD_REQUEST)
            if serializer.validated_data['data_fim'] < serializer.validated_data.get('data_inicio', datetime.date.today()):
                return Response({'msg': 'A data de fim tem de ser posterior à de início.'},
                                status=status.HTTP_400_BAD_REQUEST)
            promocao = serializer.save()
            return Response(PromocaoSerializer(promocao).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def promocao_detail(request, promocao_id):
    try:
        promocao = Promocao.objects.get(pk=promocao_id)
    except Promocao.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if not pode_gerir_jogo(request.user, promocao.jogo):
        return sem_permissao()
    promocao.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ===========================================================================
# Denúncias (moderação)
# ===========================================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def denuncias(request):
    if request.method == 'GET':
        if not e_admin(request.user):
            return sem_permissao()
        lista = Denuncia.objects.order_by('-data')
        return Response(DenunciaSerializer(lista, many=True).data)

    elif request.method == 'POST':
        serializer = DenunciaSerializer(data=request.data)
        if serializer.is_valid():
            alvos = 0
            for campo in ['publicacao', 'comentario', 'avaliacao', 'mensagem']:
                if serializer.validated_data.get(campo) is not None:
                    alvos += 1
            if alvos != 1:
                return Response({'msg': 'A denúncia tem de indicar um conteúdo.'},
                                status=status.HTTP_400_BAD_REQUEST)
            serializer.save(autor=request.user, estado='pendente')
            return Response({'msg': 'Denúncia enviada. Obrigado por ajudares a moderar!'},
                            status=status.HTTP_201_CREATED)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def denuncia_detail(request, denuncia_id):
    """O administrador resolve a denúncia: remove o conteúdo ou rejeita a denúncia."""
    if not e_admin(request.user):
        return sem_permissao()
    try:
        denuncia = Denuncia.objects.get(pk=denuncia_id)
    except Denuncia.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    acao = request.data.get('acao')
    if acao == 'remover':
        # todas as denúncias sobre o mesmo conteúdo ficam resolvidas...
        relacionadas = [denuncia]
        alvo = None
        if denuncia.publicacao is not None:
            alvo = denuncia.publicacao
            relacionadas = Denuncia.objects.filter(publicacao=alvo)
        elif denuncia.comentario is not None:
            alvo = denuncia.comentario
            relacionadas = Denuncia.objects.filter(comentario=alvo)
        elif denuncia.avaliacao is not None:
            alvo = denuncia.avaliacao
            relacionadas = Denuncia.objects.filter(avaliacao=alvo)
        elif denuncia.mensagem is not None:
            alvo = denuncia.mensagem
            relacionadas = Denuncia.objects.filter(mensagem=alvo)
        for outra in relacionadas:
            outra.estado = 'resolvida'
            outra.save()
        # ...e depois o conteúdo é apagado (as denúncias ficam no histórico)
        if alvo is not None:
            alvo.delete()
    elif acao == 'rejeitar':
        denuncia.estado = 'rejeitada'
        denuncia.save()
    else:
        return Response({'msg': 'Ação inválida.'}, status=status.HTTP_400_BAD_REQUEST)

    denuncia = Denuncia.objects.get(pk=denuncia_id)   # voltar a ler da BD
    return Response(DenunciaSerializer(denuncia).data)


# ===========================================================================
# Administração: utilizadores, estúdios e catálogo completo
# ===========================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_utilizadores(request):
    if not e_admin(request.user):
        return sem_permissao()
    lista = []
    for user in User.objects.order_by('-date_joined'):
        dados = dados_utilizador(user)
        dados['num_publicacoes'] = user.publicacao_set.count()
        dados['num_avaliacoes'] = user.avaliacao_set.count()
        lista.append(dados)
    return Response(lista)


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_utilizador_detail(request, user_id):
    if not e_admin(request.user):
        return sem_permissao()
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    if user == request.user:
        return Response({'msg': 'Não podes alterar a tua própria conta aqui.'},
                        status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'PUT':
        if request.data.get('is_active') is not None:
            user.is_active = request.data.get('is_active')    # suspender / reativar a conta
        if request.data.get('is_staff') is not None:
            user.is_staff = request.data.get('is_staff')      # promover a administrador
        user.save()
        return Response(dados_utilizador(user))

    elif request.method == 'DELETE':
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    return Response(status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def admin_estudio_aprovar(request, estudio_id):
    if not e_admin(request.user):
        return sem_permissao()
    try:
        estudio = Estudio.objects.get(pk=estudio_id)
    except Estudio.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    estudio.aprovado = request.data.get('aprovado') is True
    estudio.save()
    return Response(EstudioSerializer(estudio).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_jogos(request):
    """Todos os jogos, incluindo os pendentes e os rejeitados."""
    if not e_admin(request.user):
        return sem_permissao()
    lista = Jogo.objects.order_by('-data_criacao')
    return Response(JogoSerializer(lista, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_estudios(request):
    if not e_admin(request.user):
        return sem_permissao()
    lista = Estudio.objects.order_by('aprovado', '-data_pedido')
    return Response(EstudioSerializer(lista, many=True).data)


# ===========================================================================
# Estatísticas gerais (página inicial)
# ===========================================================================

@api_view(['GET'])
def estatisticas(request):
    return Response({
        'jogos': Jogo.objects.filter(estado='aprovado').count(),
        'jogadores': User.objects.filter(is_active=True).count(),
        'avaliacoes': Avaliacao.objects.count(),
        'publicacoes': Publicacao.objects.count(),
        'eventos': EventoJogo.objects.filter(data_inicio__gte=timezone.now()).count(),
        'salas': Chat.objects.filter(tipo='publico').count(),
    })
