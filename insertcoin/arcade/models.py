from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
import datetime


# ---------------------------------------------------------------------------
# Funções auxiliares
# ---------------------------------------------------------------------------

def obter_perfil(user):
    """Devolve o Perfil do utilizador; se ainda não existir, cria um vazio
    (mesma abordagem do exemplo "Perfil de utilizador com imagem")."""
    try:
        return Perfil.objects.get(user=user)
    except Perfil.DoesNotExist:
        return Perfil.objects.create(user=user)


def info_utilizador(user):
    """Dados públicos e resumidos de um utilizador (usados em vários modelos)."""
    perfil = obter_perfil(user)
    oficial = Estudio.objects.filter(user=user, aprovado=True).exists()
    return {
        'id': user.id,
        'username': user.username,
        'avatar': perfil.avatar.url,
        'is_staff': user.is_staff,
        'estudio': oficial,
    }


def info_jogo(jogo):
    """Dados resumidos de um jogo (título e capa)."""
    if jogo is None:
        return None
    return {'id': jogo.id, 'titulo': jogo.titulo, 'capa': jogo.capa.url}


def info_genero(genero):
    """Dados resumidos de um género (nome, cor neon e ícone)."""
    if genero is None:
        return None
    return {'id': genero.id, 'nome': genero.nome, 'cor': genero.cor, 'icone': genero.icone}


# ---------------------------------------------------------------------------
# Utilizadores: Perfil (jogador) e Estúdio (relações um-para-um com User)
# ---------------------------------------------------------------------------

class Perfil(models.Model):
    TIPOS = [('jogador', 'Jogador'), ('estudio', 'Estúdio')]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    tipo = models.CharField(max_length=10, choices=TIPOS, default='jogador')
    avatar = models.ImageField(upload_to='avatares', default='default.png')
    bio = models.CharField(max_length=300, blank=True, default='')

    def __str__(self):
        return self.user.username


class Estudio(models.Model):
    """Conta de estúdio. Só pode sugerir jogos, promovê-los e criar eventos
    depois de aprovada pelo administrador."""
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    nome = models.CharField(max_length=100)
    descricao = models.TextField(blank=True, default='')
    website = models.CharField(max_length=200, blank=True, default='')
    logo = models.ImageField(upload_to='estudios', default='estudios/default.png')
    aprovado = models.BooleanField(default=False)
    data_pedido = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.nome

    def username(self):
        return self.user.username

    def num_jogos(self):
        return self.jogo_set.filter(estado='aprovado').count()


# ---------------------------------------------------------------------------
# Catálogo: Género, Plataforma e Jogo
# ---------------------------------------------------------------------------

class Genero(models.Model):
    nome = models.CharField(max_length=50)
    descricao = models.CharField(max_length=300, blank=True, default='')
    cor = models.CharField(max_length=7, default='#00f0ff')   # cor neon (hexadecimal)
    icone = models.CharField(max_length=8, default='🎮')       # emoji do género

    def __str__(self):
        return self.nome

    def num_jogos(self):
        return self.jogo_set.filter(estado='aprovado').count()

    def num_salas(self):
        return self.chat_set.filter(tipo='publico').count()


class Plataforma(models.Model):
    nome = models.CharField(max_length=50)

    def __str__(self):
        return self.nome


class Jogo(models.Model):
    ESTADOS = [('pendente', 'Pendente'), ('aprovado', 'Aprovado'), ('rejeitado', 'Rejeitado')]

    titulo = models.CharField(max_length=150)
    descricao = models.TextField()
    desenvolvedor = models.CharField(max_length=100)
    data_lancamento = models.DateField()
    capa = models.ImageField(upload_to='capas', default='capas/default.png')
    generos = models.ManyToManyField(Genero)             # um jogo pode ter vários géneros
    plataformas = models.ManyToManyField(Plataforma)
    estudio = models.ForeignKey(Estudio, on_delete=models.CASCADE, null=True, blank=True)
    estado = models.CharField(max_length=10, choices=ESTADOS, default='aprovado')
    data_criacao = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.titulo

    def media_avaliacoes(self):
        """Média das notas (1 a 5), calculada iterando sobre as avaliações."""
        avaliacoes = self.avaliacao_set.all()
        if len(avaliacoes) == 0:
            return 0
        soma = 0
        for avaliacao in avaliacoes:
            soma += avaliacao.nota
        return round(soma / len(avaliacoes), 1)

    def num_avaliacoes(self):
        return self.avaliacao_set.count()

    def num_favoritos(self):
        return self.jogofavorito_set.count()

    def distribuicao_notas(self):
        """Quantas avaliações existem para cada nota: [n1, n2, n3, n4, n5]."""
        contagem = [0, 0, 0, 0, 0]
        for avaliacao in self.avaliacao_set.all():
            contagem[avaliacao.nota - 1] += 1
        return contagem

    def generos_info(self):
        lista = []
        for genero in self.generos.all():
            lista.append(info_genero(genero))
        return lista

    def plataformas_info(self):
        lista = []
        for plataforma in self.plataformas.all():
            lista.append({'id': plataforma.id, 'nome': plataforma.nome})
        return lista

    def estudio_info(self):
        if self.estudio is None:
            return None
        return {'id': self.estudio.id, 'nome': self.estudio.nome, 'logo': self.estudio.logo.url}

    def lancado(self):
        return self.data_lancamento <= datetime.date.today()


class JogoFavorito(models.Model):
    """Jogo guardado na lista de um jogador, com o estado (à Backloggd)."""
    ESTADOS = [('quero_jogar', 'Quero jogar'), ('a_jogar', 'A jogar'), ('jogado', 'Jogado')]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE)
    estado = models.CharField(max_length=12, choices=ESTADOS, default='quero_jogar')
    data_adicao = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.user.username + ' -> ' + self.jogo.titulo

    def jogo_info(self):
        info = info_jogo(self.jogo)
        info['media_avaliacoes'] = self.jogo.media_avaliacoes()
        return info


# ---------------------------------------------------------------------------
# Avaliações dos jogos (com "gostos")
# ---------------------------------------------------------------------------

class Avaliacao(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE)
    nota = models.IntegerField(default=5)          # 1 a 5 estrelas
    texto = models.TextField(blank=True, default='')
    spoiler = models.BooleanField(default=False)
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.user.username + ' avaliou ' + self.jogo.titulo + ' (' + str(self.nota) + ')'

    def autor_info(self):
        return info_utilizador(self.user)

    def jogo_info(self):
        return info_jogo(self.jogo)

    def num_gostos(self):
        return self.gostoavaliacao_set.count()

    def gostos_ids(self):
        """Lista dos ids dos utilizadores que gostaram desta avaliação."""
        lista = []
        for gosto in self.gostoavaliacao_set.all():
            lista.append(gosto.user.id)
        return lista


class GostoAvaliacao(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    avaliacao = models.ForeignKey(Avaliacao, on_delete=models.CASCADE)

    def __str__(self):
        return self.user.username + ' gostou da avaliação ' + str(self.avaliacao.id)


# ---------------------------------------------------------------------------
# Comunidade: Publicações (à Reddit), Comentários e Votos
# ---------------------------------------------------------------------------

class Publicacao(models.Model):
    TIPOS = [
        ('discussao', 'Discussão'),
        ('grupo', 'Procuro grupo'),
        ('atualizacao', 'Atualização oficial'),
        ('anuncio', 'Anúncio'),
    ]

    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE, null=True, blank=True)
    genero = models.ForeignKey(Genero, on_delete=models.CASCADE, null=True, blank=True)
    tipo = models.CharField(max_length=12, choices=TIPOS, default='discussao')
    titulo = models.CharField(max_length=200)
    texto = models.TextField()
    imagem = models.ImageField(upload_to='publicacoes', null=True, blank=True)
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.titulo

    def autor_info(self):
        return info_utilizador(self.autor)

    def jogo_info(self):
        return info_jogo(self.jogo)

    def genero_info(self):
        return info_genero(self.genero)

    def pontuacao(self):
        """Soma dos votos (+1 / -1)."""
        total = 0
        for voto in self.voto_set.all():
            total += voto.valor
        return total

    def votos_info(self):
        """Dicionário {id_do_utilizador: valor_do_voto}, para o frontend saber
        se o utilizador atual já votou."""
        votos = {}
        for voto in self.voto_set.all():
            votos[voto.user.id] = voto.valor
        return votos

    def num_comentarios(self):
        return self.comentario_set.count()


class Comentario(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    publicacao = models.ForeignKey(Publicacao, on_delete=models.CASCADE)
    texto = models.TextField()
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.autor.username + ': ' + self.texto[:40]

    def autor_info(self):
        return info_utilizador(self.autor)


class Voto(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    publicacao = models.ForeignKey(Publicacao, on_delete=models.CASCADE)
    valor = models.IntegerField(default=1)   # +1 (upvote) ou -1 (downvote)

    def __str__(self):
        return self.user.username + ' votou ' + str(self.valor) + ' em ' + str(self.publicacao.id)


# ---------------------------------------------------------------------------
# Chats: salas públicas (por género / jogo) e conversas privadas
# ---------------------------------------------------------------------------

class Chat(models.Model):
    TIPOS = [('publico', 'Sala pública'), ('privado', 'Conversa privada')]

    nome = models.CharField(max_length=100, blank=True, default='')
    descricao = models.CharField(max_length=300, blank=True, default='')
    tipo = models.CharField(max_length=10, choices=TIPOS, default='publico')
    genero = models.ForeignKey(Genero, on_delete=models.CASCADE, null=True, blank=True)
    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE, null=True, blank=True)
    participantes = models.ManyToManyField(User, blank=True)   # usado nas conversas privadas
    data_criacao = models.DateTimeField(default=timezone.now)

    def __str__(self):
        if self.tipo == 'privado':
            nomes = []
            for user in self.participantes.all():
                nomes.append(user.username)
            return 'Privado: ' + ' & '.join(nomes)
        return self.nome

    def genero_info(self):
        return info_genero(self.genero)

    def jogo_info(self):
        return info_jogo(self.jogo)

    def num_mensagens(self):
        return self.mensagem_set.count()

    def participantes_info(self):
        lista = []
        for user in self.participantes.all():
            lista.append(info_utilizador(user))
        return lista

    def ultima_mensagem(self):
        mensagens = self.mensagem_set.order_by('-data')
        if len(mensagens) == 0:
            return None
        ultima = mensagens[0]
        return {'autor': ultima.autor.username, 'texto': ultima.texto[:80], 'data': ultima.data}


class Mensagem(models.Model):
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE)
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    texto = models.CharField(max_length=500)
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.autor.username + ': ' + self.texto[:40]

    def autor_info(self):
        return info_utilizador(self.autor)


# ---------------------------------------------------------------------------
# Eventos de jogos e inscrições
# ---------------------------------------------------------------------------

class EventoJogo(models.Model):
    TIPOS = [
        ('torneio', 'Torneio'),
        ('lancamento', 'Lançamento'),
        ('atualizacao', 'Atualização'),
        ('live', 'Live / Stream'),
        ('comunidade', 'Encontro da comunidade'),
    ]

    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE)
    estudio = models.ForeignKey(Estudio, on_delete=models.CASCADE, null=True, blank=True)
    titulo = models.CharField(max_length=150)
    descricao = models.TextField()
    tipo = models.CharField(max_length=12, choices=TIPOS, default='comunidade')
    data_inicio = models.DateTimeField()
    local = models.CharField(max_length=150, default='Online')
    vagas = models.IntegerField(default=0)     # 0 = sem limite de vagas
    imagem = models.ImageField(upload_to='eventos', default='eventos/default.png')

    def __str__(self):
        return self.titulo

    def jogo_info(self):
        return info_jogo(self.jogo)

    def organizador(self):
        if self.estudio is None:
            return 'Equipa INSERT COIN'
        return self.estudio.nome

    def num_inscritos(self):
        return self.inscricao_set.count()

    def vagas_restantes(self):
        if self.vagas == 0:
            return None
        return self.vagas - self.num_inscritos()

    def comecou(self):
        """True se o evento já começou (as inscrições ficam fechadas)."""
        return self.data_inicio <= timezone.now()

    def inscritos_ids(self):
        lista = []
        for inscricao in self.inscricao_set.all():
            lista.append(inscricao.user.id)
        return lista


class Inscricao(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    evento = models.ForeignKey(EventoJogo, on_delete=models.CASCADE)
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.user.username + ' inscrito em ' + self.evento.titulo

    def evento_info(self):
        return {
            'id': self.evento.id,
            'titulo': self.evento.titulo,
            'data_inicio': self.evento.data_inicio,
            'tipo': self.evento.tipo,
            'comecou': self.evento.comecou(),
            'jogo': info_jogo(self.evento.jogo),
        }


# ---------------------------------------------------------------------------
# Promoções de jogos (feitas pelos estúdios na secção de um género)
# ---------------------------------------------------------------------------

class Promocao(models.Model):
    jogo = models.ForeignKey(Jogo, on_delete=models.CASCADE)
    genero = models.ForeignKey(Genero, on_delete=models.CASCADE)
    slogan = models.CharField(max_length=150)
    data_inicio = models.DateField(default=datetime.date.today)
    data_fim = models.DateField()

    def __str__(self):
        return self.jogo.titulo + ' em ' + self.genero.nome

    def ativa(self):
        hoje = datetime.date.today()
        return self.data_inicio <= hoje <= self.data_fim

    def jogo_info(self):
        info = info_jogo(self.jogo)
        info['descricao'] = self.jogo.descricao
        info['media_avaliacoes'] = self.jogo.media_avaliacoes()
        info['estudio'] = self.jogo.estudio.nome if self.jogo.estudio else self.jogo.desenvolvedor
        return info

    def genero_info(self):
        return info_genero(self.genero)


# ---------------------------------------------------------------------------
# Denúncias de conteúdos (moderadas pelo administrador)
# ---------------------------------------------------------------------------

class Denuncia(models.Model):
    MOTIVOS = [
        ('spam', 'Spam'),
        ('ofensivo', 'Linguagem ofensiva'),
        ('spoiler', 'Spoiler sem aviso'),
        ('assedio', 'Assédio'),
        ('outro', 'Outro'),
    ]
    ESTADOS = [('pendente', 'Pendente'), ('resolvida', 'Resolvida'), ('rejeitada', 'Rejeitada')]

    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    motivo = models.CharField(max_length=10, choices=MOTIVOS, default='outro')
    descricao = models.CharField(max_length=500, blank=True, default='')
    # O conteúdo denunciado é um (e só um) dos seguintes. Se o conteúdo for
    # apagado, a denúncia fica guardada no histórico (SET_NULL).
    publicacao = models.ForeignKey(Publicacao, on_delete=models.SET_NULL, null=True, blank=True)
    comentario = models.ForeignKey(Comentario, on_delete=models.SET_NULL, null=True, blank=True)
    avaliacao = models.ForeignKey(Avaliacao, on_delete=models.SET_NULL, null=True, blank=True)
    mensagem = models.ForeignKey(Mensagem, on_delete=models.SET_NULL, null=True, blank=True)
    estado = models.CharField(max_length=10, choices=ESTADOS, default='pendente')
    data = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return 'Denúncia ' + str(self.id) + ' (' + self.motivo + ')'

    def autor_info(self):
        return info_utilizador(self.autor)

    def alvo_info(self):
        """Descreve o conteúdo denunciado: tipo, texto e autor."""
        if self.publicacao is not None:
            return {'tipo': 'Publicação', 'id': self.publicacao.id,
                    'texto': self.publicacao.titulo + ' — ' + self.publicacao.texto[:150],
                    'autor': info_utilizador(self.publicacao.autor)}
        if self.comentario is not None:
            return {'tipo': 'Comentário', 'id': self.comentario.id,
                    'texto': self.comentario.texto[:200],
                    'autor': info_utilizador(self.comentario.autor),
                    'publicacao': self.comentario.publicacao.id}
        if self.avaliacao is not None:
            return {'tipo': 'Avaliação', 'id': self.avaliacao.id,
                    'texto': self.avaliacao.texto[:200],
                    'autor': info_utilizador(self.avaliacao.user),
                    'jogo': self.avaliacao.jogo.id}
        if self.mensagem is not None:
            return {'tipo': 'Mensagem', 'id': self.mensagem.id,
                    'texto': self.mensagem.texto[:200],
                    'autor': info_utilizador(self.mensagem.autor),
                    'chat': self.mensagem.chat.id}
        return None
