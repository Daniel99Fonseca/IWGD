# ---------------------------------------------------------------------------
# INSERT COIN - script para popular a base de dados com dados de exemplo.
#
# Executar no diretório onde está o manage.py:
#   > python manage.py shell
#   >>> exec(open('dados_exemplo.py', encoding='utf-8').read())
#
# ATENÇÃO: o script começa por APAGAR todos os dados existentes.
#
# Capas dos jogos: coloque as imagens em arcade/media/capas/ com o nome
# <slug>.jpg (ou .png / .webp), por exemplo elden-ring.jpg. A lista dos
# slugs é mostrada no final da execução e está no ficheiro LEIA-ME.txt.
# ---------------------------------------------------------------------------
import os
import random
import datetime
import unicodedata
from django.conf import settings
from django.contrib.auth.models import User
from django.utils import timezone
from arcade.models import *

random.seed(2026)
AGORA = timezone.now()


def criar_slug(titulo):
    """'The Witcher 3: Wild Hunt' -> 'the-witcher-3-wild-hunt'"""
    texto = unicodedata.normalize('NFKD', titulo).encode('ascii', 'ignore').decode('ascii').lower()
    slug = ''
    for c in texto:
        if c.isalnum():
            slug += c
        elif c == "'":
            continue
        elif len(slug) > 0 and slug[-1] != '-':
            slug += '-'
    return slug.strip('-')


def procurar_capa(slug):
    """Devolve o caminho da capa (relativo a MEDIA_ROOT) se existir o ficheiro."""
    for extensao in ['jpg', 'jpeg', 'png', 'webp', 'avif']:
        nome = 'capas/' + slug + '.' + extensao
        if os.path.exists(os.path.join(settings.MEDIA_ROOT, nome)):
            return nome
    return 'capas/default.png'


def ha_dias(dias, horas=0, minutos=0):
    return AGORA - datetime.timedelta(days=dias, hours=horas, minutes=minutos)


def data_hora(ano, mes, dia, hora, minuto=0):
    return timezone.make_aware(datetime.datetime(ano, mes, dia, hora, minuto))


# ---------------------------------------------------------------------------
# 0. Limpar a base de dados
# ---------------------------------------------------------------------------

def limpar_dados():
    User.objects.all().delete()          # apaga também perfis, avaliações, etc. (CASCADE)
    Jogo.objects.all().delete()
    Genero.objects.all().delete()
    Plataforma.objects.all().delete()
    Chat.objects.all().delete()


# ---------------------------------------------------------------------------
# 1. Utilizadores
# ---------------------------------------------------------------------------

def criar_utilizador(username, password, email, avatar, bio, tipo='jogador', admin=False, dias=200):
    user = User.objects.create_user(username, email, password)
    user.date_joined = ha_dias(dias)
    if admin:
        user.is_staff = True
        user.is_superuser = True
    user.save()
    Perfil.objects.create(user=user, tipo=tipo, avatar=avatar, bio=bio)
    return user


def criar_utilizadores():
    utilizadores = {}
    utilizadores['admin'] = criar_utilizador(
        'admin', 'admin123', 'admin@insertcoin.pt', 'default.png',
        'Equipa de moderação do INSERT COIN. Respeita a comunidade e diverte-te!', admin=True, dias=400)

    jogadores = [
        ('pixel_ana', 'Metroidvanias, indies e tudo o que tenha pixel art. Ainda à espera de mais Silksong.'),
        ('ruiRespawn', 'Caçador profissional em Monster Hunter, amador em tudo o resto.'),
        ('ritaRPG', 'Se tem árvore de talentos e 100 horas de história, conta comigo. Honour Mode no BG3 ✔'),
        ('joao_gg', 'CS2, Valorant e café. Muito café.'),
        ('ines.speedrun', 'Speedrunner de Celeste e Hollow Knight. Frames perfeitos ou nada.'),
        ('tiago_noob', 'Comecei a jogar a sério este ano. Aceito recomendações!'),
        ('marta_cozy', 'Cozy games, chá e quintas virtuais. Stardew Valley é a minha casa.'),
        ('bruno_fps', 'Shooters cooperativos. Pela Super Terra! 🫡'),
        ('sofia_souls', 'Morri 1000 vezes ao Malenia e voltaria a fazê-lo. Fã de soulslikes e terror.'),
        ('diogo_dev', 'Estudante de informática. Jogo cartas, estratégia e roguelikes.'),
    ]
    for i, (username, bio) in enumerate(jogadores):
        utilizadores[username] = criar_utilizador(
            username, '12345', username.replace('.', '') + '@exemplo.pt',
            'avatares/avatar_' + str(i + 1) + '.png', bio, dias=random.randint(30, 300))

    # contas usadas nas denúncias de exemplo
    utilizadores['troll_420'] = criar_utilizador('troll_420', '12345', 'troll@exemplo.pt',
                                                 'avatares/avatar_11.png', 'gg ez', dias=12)
    utilizadores['spam_bot_99'] = criar_utilizador('spam_bot_99', '12345', 'spam@exemplo.pt',
                                                   'avatares/avatar_12.png', '', dias=3)

    # estúdios (dois aprovados e um a aguardar aprovação)
    estudios = {}
    dados_estudios = [
        ('neonforge', 'Neon Forge Studios', 'neon-forge.png', True,
         'Estúdio indie de Lisboa. Fazemos jogos rápidos, coloridos e com muito synthwave.',
         'https://neonforge.exemplo.pt'),
        ('pixellagoon', 'Pixel Lagoon', 'pixel-lagoon.png', True,
         'Pequena equipa do Porto apaixonada por pixel art, roguelikes e jogos relaxantes.',
         'https://pixellagoon.exemplo.pt'),
        ('bytebrawlers', 'Byte Brawlers', 'byte-brawlers.png', False,
         'Estúdio de Coimbra a desenvolver o nosso primeiro jogo de luta 2D.',
         'https://bytebrawlers.exemplo.pt'),
    ]
    for username, nome, logo, aprovado, descricao, website in dados_estudios:
        user = criar_utilizador(username, '12345', username + '@exemplo.pt', 'estudios/' + logo,
                                descricao, tipo='estudio', dias=random.randint(60, 250))
        estudios[username] = Estudio.objects.create(
            user=user, nome=nome, descricao=descricao, website=website,
            logo='estudios/' + logo, aprovado=aprovado, data_pedido=user.date_joined)
        utilizadores[username] = user
    return utilizadores, estudios


# ---------------------------------------------------------------------------
# 2. Géneros e plataformas
# ---------------------------------------------------------------------------

def criar_generos():
    dados = [
        ('Ação', '⚔️', '#ff3860', 'Reflexos rápidos, combate intenso e adrenalina.'),
        ('Aventura', '🗺️', '#ffe600', 'Exploração, histórias e mundos para descobrir.'),
        ('RPG', '🧙', '#9d4dff', 'Personagens que evoluem, escolhas e longas jornadas.'),
        ('Shooter', '🎯', '#ff8a00', 'Na primeira ou terceira pessoa: aponta, dispara, ganha.'),
        ('Estratégia', '♟️', '#00f0ff', 'Pensa antes de agir: táticas, impérios e MOBAs.'),
        ('Indie', '🌱', '#39ff14', 'Jogos independentes, criativos e cheios de personalidade.'),
        ('Plataformas', '🦘', '#4d9dff', 'Saltos de precisão, níveis desafiantes e speedruns.'),
        ('Roguelike', '💀', '#ff2bd6', 'Morre, aprende e tenta outra vez. Cada partida é diferente.'),
        ('Desporto', '⚽', '#00ffa3', 'Futebol, carros com bola e muito mais.'),
        ('Corrida', '🏎️', '#c0ff3e', 'Velocidade, circuitos e derrapagens.'),
        ('Terror', '👻', '#a0a0ff', 'Joga com as luzes apagadas... se tiveres coragem.'),
        ('Luta', '🥊', '#ff6f3c', 'Combos, frame data e a comunidade FGC.'),
        ('Simulação', '🌾', '#ffcf9e', 'Quintas, carros, cidades: a vida como ela (não) é.'),
        ('Puzzle', '🧩', '#ff9ef5', 'Quebra-cabeças para pôr o cérebro a trabalhar.'),
        ('Sandbox', '⛏️', '#6bd6ff', 'Mundos abertos onde a criatividade não tem limites.'),
        ('Cooperativo', '🤝', '#ffef9e', 'Melhor com amigos: joga em equipa.'),
    ]
    generos = {}
    for nome, icone, cor, descricao in dados:
        generos[nome] = Genero.objects.create(nome=nome, icone=icone, cor=cor, descricao=descricao)
    return generos


def criar_plataformas():
    plataformas = {}
    for nome in ['PC', 'PlayStation 5', 'PlayStation 4', 'Xbox Series X|S', 'Xbox One',
                 'Nintendo Switch', 'Nintendo Switch 2', 'Mobile']:
        plataformas[nome] = Plataforma.objects.create(nome=nome)
    return plataformas


# ---------------------------------------------------------------------------
# 3. Jogos
# ---------------------------------------------------------------------------

# Abreviaturas das plataformas
PC, PS5, PS4, XS, XO, NS, NS2, MOB = ('PC', 'PlayStation 5', 'PlayStation 4', 'Xbox Series X|S',
                                     'Xbox One', 'Nintendo Switch', 'Nintendo Switch 2', 'Mobile')

# (título, desenvolvedor, data de lançamento, géneros, plataformas, qualidade 1-5, descrição)
JOGOS = [
    ('Elden Ring', 'FromSoftware', '2022-02-25', ['Ação', 'RPG'], [PC, PS5, PS4, XS, XO], 5,
     'RPG de ação em mundo aberto nas Terras Intermédias, criado por Hidetaka Miyazaki com a colaboração de '
     'George R. R. Martin. Explora livremente, enfrenta chefes brutais e reclama o Anel Prístino.'),
    ('The Witcher 3: Wild Hunt', 'CD Projekt Red', '2015-05-19', ['RPG', 'Aventura'], [PC, PS5, PS4, XS, XO, NS], 5,
     'Geralt de Rívia procura Ciri, a sua filha adotiva, enquanto a Caçada Selvagem a persegue. Um dos RPG de '
     'mundo aberto mais aclamados de sempre, com as expansões Hearts of Stone e Blood and Wine.'),
    ('Hades', 'Supergiant Games', '2020-09-17', ['Roguelike', 'Ação', 'Indie'], [PC, PS5, PS4, XS, XO, NS], 5,
     'Zagreu, filho de Hades, tenta fugir do Submundo com a ajuda dos deuses do Olimpo. Combate rápido, '
     'narrativa que avança a cada tentativa e uma das melhores bandas sonoras indie.'),
    ('Hades II', 'Supergiant Games', '2025-09-25', ['Roguelike', 'Ação', 'Indie'], [PC, NS, NS2], 5,
     'Melinoë, princesa do Submundo, enfrenta Cronos, o Titã do Tempo. A sequela do aclamado roguelike traz '
     'novas armas, magia e o mesmo combate viciante.'),
    ('Hollow Knight', 'Team Cherry', '2017-02-24', ['Plataformas', 'Ação', 'Indie'], [PC, PS4, XO, NS], 5,
     'Metroidvania desenhado à mão no reino subterrâneo e em ruínas de Hallownest. Exploração, combate '
     'exigente e uma atmosfera inesquecível.'),
    ('Hollow Knight: Silksong', 'Team Cherry', '2025-09-04', ['Plataformas', 'Ação', 'Indie'],
     [PC, PS5, PS4, XS, XO, NS, NS2], 5,
     'Hornet é capturada e levada para Pharloom, um reino governado pela seda e pela música. A tão esperada '
     'sequela de Hollow Knight.'),
    ('Celeste', 'Maddy Makes Games', '2018-01-25', ['Plataformas', 'Indie'], [PC, PS4, XO, NS], 5,
     'Ajuda a Madeline a sobreviver aos seus demónios interiores na subida da montanha Celeste. Plataformas '
     'de precisão com uma história sobre ansiedade e superação.'),
    ('Stardew Valley', 'ConcernedApe', '2016-02-26', ['Simulação', 'Indie', 'Cooperativo'], [PC, PS4, XO, NS, MOB], 5,
     'Herdas a velha quinta do teu avô em Stardew Valley. Cultiva, pesca, explora as minas e cria laços com '
     'os habitantes da vila, sozinho ou em cooperativo.'),
    ('Minecraft', 'Mojang Studios', '2011-11-18', ['Sandbox', 'Aventura', 'Cooperativo'],
     [PC, PS5, PS4, XS, XO, NS, MOB], 5,
     'Constrói, explora e sobrevive num mundo feito de blocos gerado proceduralmente. O jogo mais vendido de '
     'sempre.'),
    ("Baldur's Gate 3", 'Larian Studios', '2023-08-03', ['RPG', 'Estratégia'], [PC, PS5, XS], 5,
     'RPG baseado em Dungeons & Dragons, com combate por turnos e escolhas com consequências reais. Jogo do '
     'Ano nos The Game Awards 2023.'),
    ('Cyberpunk 2077', 'CD Projekt Red', '2020-12-10', ['RPG', 'Ação', 'Shooter'], [PC, PS5, PS4, XS, XO, NS2], 4,
     'Na megacidade de Night City és V, um mercenário à procura de um implante que garante a imortalidade. '
     'Inclui a expansão Phantom Liberty.'),
    ('Red Dead Redemption 2', 'Rockstar Games', '2018-10-26', ['Ação', 'Aventura'], [PC, PS4, XO], 5,
     'Arthur Morgan e o bando de Van der Linde fogem da lei no final do Velho Oeste americano, em 1899. Um '
     'mundo aberto com um nível de detalhe impressionante.'),
    ('God of War Ragnarök', 'Santa Monica Studio', '2022-11-09', ['Ação', 'Aventura'], [PC, PS5, PS4], 5,
     'Kratos e Atreus viajam pelos Nove Reinos enquanto o Ragnarök se aproxima. A sequela do God of War de '
     '2018.'),
    ('The Legend of Zelda: Tears of the Kingdom', 'Nintendo', '2023-05-12', ['Aventura', 'Ação'], [NS, NS2], 5,
     'Link explora os céus, a superfície e as profundezas de Hyrule. As novas habilidades permitem construir '
     'veículos e engenhocas com total liberdade.'),
    ('Super Mario Bros. Wonder', 'Nintendo', '2023-10-20', ['Plataformas'], [NS], 4,
     'O regresso do Mario em 2D, no Reino das Flores, onde as Flores Maravilha transformam os níveis de '
     'formas surpreendentes.'),
    ('Balatro', 'LocalThunk', '2024-02-20', ['Roguelike', 'Estratégia', 'Indie'], [PC, PS5, PS4, XS, XO, NS, MOB], 5,
     'Um roguelike de construção de baralhos inspirado no póquer. Combina jokers com efeitos absurdos para '
     'atingir pontuações cada vez mais altas.'),
    ('Dead Cells', 'Motion Twin', '2018-08-07', ['Roguelike', 'Ação', 'Plataformas', 'Indie'], [PC, PS4, XO, NS, MOB], 4,
     'Roguevania de ação: explora um castelo em constante mudança, morre, aprende e volta a tentar.'),
    ('Counter-Strike 2', 'Valve', '2023-09-27', ['Shooter'], [PC], 4,
     'O shooter tático competitivo por excelência: terroristas contra contraterroristas, agora no motor '
     'Source 2.'),
    ('Valorant', 'Riot Games', '2020-06-02', ['Shooter', 'Estratégia'], [PC, PS5, XS], 4,
     'Shooter tático 5 contra 5 com agentes de habilidades únicas. Precisão e trabalho de equipa decidem cada '
     'ronda.'),
    ('League of Legends', 'Riot Games', '2009-10-27', ['Estratégia'], [PC], 3,
     'MOBA em que duas equipas de cinco campeões tentam destruir o Nexus inimigo. Um dos maiores jogos de '
     'desporto eletrónico do mundo.'),
    ('Fortnite', 'Epic Games', '2017-07-21', ['Shooter', 'Sandbox'], [PC, PS5, PS4, XS, XO, NS, NS2, MOB], 4,
     'Battle royale com construção, temporadas constantes e colaborações com tudo e mais alguma coisa. Inclui '
     'também modos criativos e o LEGO Fortnite.'),
    ('Rocket League', 'Psyonix', '2015-07-07', ['Desporto', 'Corrida'], [PC, PS4, XO, NS], 4,
     'Futebol com carros movidos a turbo. Fácil de aprender, impossível de dominar.'),
    ('EA Sports FC 25', 'EA Vancouver', '2024-09-27', ['Desporto'], [PC, PS5, PS4, XS, XO, NS], 3,
     'O simulador de futebol da EA com o novo modo Rush, de 5 contra 5, e o sistema tático FC IQ.'),
    ('Forza Horizon 5', 'Playground Games', '2021-11-09', ['Corrida'], [PC, PS5, XS, XO], 5,
     'Corridas em mundo aberto pelas paisagens do México. Festival Horizon, centenas de carros e estações '
     'dinâmicas.'),
    ('Gran Turismo 7', 'Polyphony Digital', '2022-03-04', ['Corrida', 'Simulação'], [PS5, PS4], 4,
     'O simulador de condução celebra os 25 anos da série com o Café, centenas de carros e circuitos '
     'lendários.'),
    ('Resident Evil 4', 'Capcom', '2023-03-24', ['Terror', 'Ação'], [PC, PS5, PS4, XS], 5,
     'Remake do clássico de 2005: Leon S. Kennedy procura a filha do presidente numa aldeia europeia dominada '
     'por um culto.'),
    ('Silent Hill 2', 'Bloober Team', '2024-10-08', ['Terror'], [PC, PS5], 4,
     'Remake do clássico de terror psicológico. James Sunderland regressa a Silent Hill depois de receber uma '
     'carta da mulher que morreu há três anos.'),
    ('Street Fighter 6', 'Capcom', '2023-06-02', ['Luta'], [PC, PS5, PS4, XS, NS2], 5,
     'A lendária série de luta com o novo sistema Drive, controlos modernos e o modo World Tour.'),
    ('Tekken 8', 'Bandai Namco Studios', '2024-01-26', ['Luta'], [PC, PS5, XS], 4,
     'O torneio King of Iron Fist regressa com o sistema Heat, combate agressivo e o capítulo seguinte da saga '
     'Mishima.'),
    ("Sid Meier's Civilization VI", 'Firaxis Games', '2016-10-21', ['Estratégia'], [PC, PS4, XO, NS, MOB], 4,
     'Constrói um império capaz de resistir ao teste do tempo, da Idade da Pedra à Era da Informação. Só mais '
     'um turno...'),
    ('Portal 2', 'Valve', '2011-04-19', ['Puzzle', 'Cooperativo'], [PC, NS], 5,
     'Puzzles de portais na primeira pessoa com a GLaDOS, o Wheatley e um modo cooperativo brilhante.'),
    ('Terraria', 'Re-Logic', '2011-05-16', ['Sandbox', 'Aventura', 'Indie'], [PC, PS4, XO, NS, MOB], 5,
     'Cava, luta, explora e constrói num mundo 2D cheio de chefes, biomas e segredos.'),
    ('Among Us', 'Innersloth', '2018-06-15', ['Cooperativo', 'Indie'], [PC, PS5, PS4, XS, XO, NS, MOB], 3,
     'Os tripulantes tentam reparar a nave enquanto os impostores sabotam e eliminam. Confiança, discussão e '
     'muita traição.'),
    ('Lethal Company', 'Zeekerss', '2023-10-23', ['Terror', 'Cooperativo', 'Indie'], [PC], 4,
     'Terror cooperativo: recolhe sucata em luas abandonadas para cumprir a quota da Empresa... sem seres '
     'apanhado pelo que lá vive.'),
    ('Helldivers 2', 'Arrowhead Game Studios', '2024-02-08', ['Shooter', 'Cooperativo'], [PC, PS5, XS], 4,
     'Shooter cooperativo para quatro jogadores: espalha a Democracia Gerida pela galáxia. Fogo amigo '
     'incluído.'),
    ('Black Myth: Wukong', 'Game Science', '2024-08-20', ['Ação', 'RPG'], [PC, PS5], 4,
     'RPG de ação inspirado no clássico Jornada ao Oeste. És o Predestinado, num mundo de mitologia chinesa '
     'deslumbrante.'),
    ('Astro Bot', 'Team Asobi', '2024-09-06', ['Plataformas'], [PS5], 5,
     'Plataformas 3D cheio de criatividade que celebra a história da PlayStation. Jogo do Ano nos The Game '
     'Awards 2024.'),
    ('Final Fantasy VII Rebirth', 'Square Enix', '2024-02-29', ['RPG', 'Ação'], [PC, PS5], 4,
     'A segunda parte do remake de Final Fantasy VII: Cloud e companhia deixam Midgar e partem à descoberta '
     'do mundo.'),
    ('Persona 5 Royal', 'Atlus', '2020-03-31', ['RPG'], [PC, PS5, PS4, XS, XO, NS], 5,
     'Estudante de dia, Ladrão Fantasma à noite. Infiltra os palácios da mente de adultos corruptos e muda os '
     'seus corações.'),
    ('Sekiro: Shadows Die Twice', 'FromSoftware', '2019-03-22', ['Ação', 'Aventura'], [PC, PS4, XO], 5,
     'No Japão do período Sengoku, o shinobi Lobo jura resgatar o seu jovem senhor. Combate de postura em que '
     'cada parry conta.'),
    ('Clair Obscur: Expedition 33', 'Sandfall Interactive', '2025-04-24', ['RPG'], [PC, PS5, XS], 5,
     'RPG por turnos com ação em tempo real, inspirado na Belle Époque francesa. A Expedição 33 parte para '
     'destruir a Pintora antes que ela pinte o número 33.'),
    ('Split Fiction', 'Hazelight Studios', '2025-03-06', ['Aventura', 'Cooperativo'], [PC, PS5, XS], 5,
     'Aventura cooperativa para dois: Mio e Zoe ficam presas nas suas próprias histórias de ficção científica '
     'e de fantasia.'),
    ('Monster Hunter Wilds', 'Capcom', '2025-02-28', ['Ação', 'RPG', 'Cooperativo'], [PC, PS5, XS], 4,
     'Caça monstros gigantes nas Terras Proibidas, sozinho ou com até três amigos.'),
    ('Kingdom Come: Deliverance II', 'Warhorse Studios', '2025-02-04', ['RPG', 'Aventura'], [PC, PS5, XS], 4,
     'RPG realista na Boémia do século XV. Henry de Skalitz procura vingança no meio de uma guerra civil '
     'medieval.'),
    ('Mario Kart World', 'Nintendo', '2025-06-05', ['Corrida'], [NS2], 4,
     'Corridas em mundo aberto com 24 pilotos por corrida. O título de lançamento da Nintendo Switch 2.'),
    ('Tetris Effect: Connected', 'Monstars e Resonair', '2020-11-10', ['Puzzle'], [PC, PS4, XS, XO, NS], 4,
     'Tetris como nunca o viste: música, luz e partículas que reagem a cada peça. Inclui modos multijogador.'),
]

# Jogos (fictícios) dos estúdios de exemplo: (título, estúdio, data, géneros, plataformas, estado, capa, descrição)
JOGOS_ESTUDIOS = [
    ('Neon Drift', 'neonforge', '2026-10-15', ['Corrida', 'Indie'], [PC, PS5, NS2], 'aprovado', 'neon-drift',
     'Corridas arcade numa cidade synthwave sem fim. Derrapa, apanha cones de energia e bate os fantasmas dos '
     'teus amigos nas tabelas de tempos.'),
    ('Skyline Siege', 'neonforge', '2027-03-12', ['Estratégia', 'Indie'], [PC], 'pendente', 'skyline-siege',
     'Tower defense vertical: defende os arranha-céus de Neo-Lisboa contra vagas de drones com lasers e '
     'escudos de néon.'),
    ('Crypt of Bytes', 'pixellagoon', '2026-06-12', ['Roguelike', 'Indie'], [PC, NS], 'aprovado', 'crypt-of-bytes',
     'Roguelike de masmorras em que cada sala é gerada por um algoritmo... com bugs. Explora a cripta, '
     'compila feitiços e corrige o código do Rei Esqueleto.'),
    ('Lagoon Tales', 'pixellagoon', '2027-02-20', ['Simulação', 'Indie', 'Cooperativo'], [PC, NS, NS2], 'aprovado',
     'lagoon-tales',
     'Gere uma pequena ilha tropical: pesca, cultiva, decora e recebe visitantes. Joga sozinho ou com até três '
     'amigos.'),
]


def criar_jogos(generos, plataformas, estudios):
    jogos = {}
    qualidade = {}
    for titulo, dev, data, lista_generos, lista_plataformas, nota, descricao in JOGOS:
        jogo = Jogo.objects.create(titulo=titulo, desenvolvedor=dev, descricao=descricao,
                                   data_lancamento=datetime.date.fromisoformat(data), capa=procurar_capa(criar_slug(titulo)),
                                   estado='aprovado', data_criacao=ha_dias(random.randint(60, 200)))
        for g in lista_generos:
            jogo.generos.add(generos[g])
        for p in lista_plataformas:
            jogo.plataformas.add(plataformas[p])
        jogos[titulo] = jogo
        qualidade[titulo] = nota

    for titulo, est, data, lista_generos, lista_plataformas, estado, capa, descricao in JOGOS_ESTUDIOS:
        estudio = estudios[est]
        jogo = Jogo.objects.create(titulo=titulo, desenvolvedor=estudio.nome, descricao=descricao,
                                   data_lancamento=datetime.date.fromisoformat(data), capa='capas/' + capa + '.png', estudio=estudio,
                                   estado=estado, data_criacao=ha_dias(random.randint(5, 40)))
        for g in lista_generos:
            jogo.generos.add(generos[g])
        for p in lista_plataformas:
            jogo.plataformas.add(plataformas[p])
        jogos[titulo] = jogo
        qualidade[titulo] = 4
    return jogos, qualidade


# ---------------------------------------------------------------------------
# 4. Favoritos, avaliações e gostos
# ---------------------------------------------------------------------------

TEXTOS_AVALIACAO = {
    5: ['Obra-prima. Daqueles jogos que ficam connosco muito depois dos créditos.',
        'Não consigo apontar um defeito. Jogabilidade, arte e música no máximo.',
        'Joguei de uma ponta à outra sem conseguir parar. Recomendo a toda a gente!',
        'Um dos melhores jogos que joguei nos últimos anos. Absolutamente essencial.',
        'Perfeito para sessões longas. Cada hora revela algo novo.',
        'A banda sonora sozinha já valia a compra. 10/10.'],
    4: ['Muito bom! Tem uns pormenores a melhorar, mas diverti-me imenso.',
        'Excelente jogo, só a parte final é que se arrasta um bocadinho.',
        'Bonito e viciante. Perde uma estrela por alguns problemas técnicos.',
        'Grande surpresa. Não esperava gostar tanto.',
        'Sólido em quase tudo. Vale bem o preço.'],
    3: ['É bom, mas não é para todos. Tem momentos altos e baixos.',
        'Divertido com amigos, sozinho cansa ao fim de umas horas.',
        'Esperava mais depois de tanto hype. Ainda assim, competente.',
        'Ideias interessantes mal aproveitadas. Fica-se pelo razoável.'],
    2: ['Não me convenceu. A repetição tomou conta ao fim de pouco tempo.',
        'Demasiados problemas de equilíbrio e de servidores.'],
    1: ['Desisti ao fim de duas horas. Não é mesmo para mim.'],
}


def nota_aleatoria(qualidade):
    nota = qualidade + random.choice([-2, -1, -1, 0, 0, 0, 0, 1])
    return max(1, min(5, nota))


def criar_favoritos_e_avaliacoes(utilizadores, jogos, qualidade):
    jogadores = ['pixel_ana', 'ruiRespawn', 'ritaRPG', 'joao_gg', 'ines.speedrun', 'tiago_noob',
                 'marta_cozy', 'bruno_fps', 'sofia_souls', 'diogo_dev', 'admin']
    lancados = []
    for titulo, jogo in jogos.items():
        if jogo.estado == 'aprovado' and jogo.lancado():
            lancados.append(titulo)

    preferidos = {
        'pixel_ana': ['Hollow Knight', 'Hollow Knight: Silksong', 'Celeste', 'Dead Cells', 'Crypt of Bytes'],
        'ruiRespawn': ['Monster Hunter Wilds', 'Elden Ring', 'Helldivers 2'],
        'ritaRPG': ["Baldur's Gate 3", 'The Witcher 3: Wild Hunt', 'Persona 5 Royal', 'Clair Obscur: Expedition 33'],
        'joao_gg': ['Counter-Strike 2', 'Valorant', 'League of Legends'],
        'ines.speedrun': ['Celeste', 'Hollow Knight', 'Super Mario Bros. Wonder'],
        'tiago_noob': ['Minecraft', 'Fortnite', 'Among Us', 'Stardew Valley'],
        'marta_cozy': ['Stardew Valley', 'Minecraft', 'Terraria'],
        'bruno_fps': ['Helldivers 2', 'Counter-Strike 2', 'Lethal Company'],
        'sofia_souls': ['Elden Ring', 'Sekiro: Shadows Die Twice', 'Silent Hill 2', 'Resident Evil 4'],
        'diogo_dev': ['Balatro', "Sid Meier's Civilization VI", 'Hades', 'Portal 2'],
        'admin': ['Tetris Effect: Connected', 'Portal 2'],
    }

    for username in jogadores:
        user = utilizadores[username]
        escolhidos = list(preferidos[username])
        for titulo in random.sample(lancados, 9):
            if titulo not in escolhidos:
                escolhidos.append(titulo)

        # lista de favoritos com o estado de cada jogo
        for titulo in escolhidos[:random.randint(7, 11)]:
            JogoFavorito.objects.create(user=user, jogo=jogos[titulo],
                                        estado=random.choice(['jogado', 'jogado', 'a_jogar', 'quero_jogar']),
                                        data_adicao=ha_dias(random.randint(1, 120)))

        # avaliações
        for titulo in escolhidos[:random.randint(5, 9)]:
            if titulo not in lancados:
                continue
            nota = nota_aleatoria(qualidade[titulo])
            if titulo in preferidos[username]:
                nota = max(nota, 4)
            Avaliacao.objects.create(user=user, jogo=jogos[titulo], nota=nota,
                                     texto=random.choice(TEXTOS_AVALIACAO[nota]),
                                     data=ha_dias(random.randint(0, 110), random.randint(0, 23)))

    # Algumas avaliações mais detalhadas
    detalhadas = [
        ('sofia_souls', 'Elden Ring', 5, False,
         'Malenia levou-me 87 tentativas e cada uma valeu a pena. O mundo aberto da FromSoftware é exploração '
         'pura: vês um castelo ao longe e podes mesmo lá ir. O DLC Shadow of the Erdtree é igualmente brilhante.'),
        ('ritaRPG', "Baldur's Gate 3", 5, False,
         'O RPG mais reativo que já joguei. Cada problema tem cinco soluções diferentes e o jogo lembra-se de tudo. '
         'Fiz o Honour Mode com um bardo carismático e convenci meio Faerûn a lutar por mim.'),
        ('ines.speedrun', 'Celeste', 5, False,
         'Controlos perfeitos ao frame. As fases B-Side e C-Side são das plataformas mais exigentes (e justas) que '
         'existem. E a história sobre ansiedade tocou-me mais do que esperava.'),
        ('diogo_dev', 'Balatro', 5, False,
         'Instalei para "experimentar dez minutos" e acabei às 4 da manhã com um baralho só de copas e um '
         'Blueprint a copiar o Brainstorm. Perigosamente viciante.'),
        ('marta_cozy', 'Stardew Valley', 5, False,
         'O meu jogo de conforto. Joguei o primeiro ano sozinha e agora tenho uma quinta cooperativa com amigos. '
         'A atualização 1.6 trouxe imenso conteúdo novo.'),
        ('pixel_ana', 'Hollow Knight: Silksong', 5, True,
         'Valeu cada ano de espera. A Hornet é muito mais ágil que o Cavaleiro e Pharloom é enorme. ATENÇÃO: o '
         'último ato muda completamente o mapa — não leiam spoilers!'),
        ('tiago_noob', 'League of Legends', 2, False,
         'Talvez seja só eu, mas a comunidade não é nada simpática para principiantes. Voltei para o Minecraft.'),
    ]
    for username, titulo, nota, spoiler, texto in detalhadas:
        Avaliacao.objects.filter(user=utilizadores[username], jogo=jogos[titulo]).delete()
        Avaliacao.objects.create(user=utilizadores[username], jogo=jogos[titulo], nota=nota, texto=texto,
                                 spoiler=spoiler, data=ha_dias(random.randint(1, 30)))

    # gostos nas avaliações
    todos = list(utilizadores.values())
    for avaliacao in Avaliacao.objects.all():
        for user in random.sample(todos, random.randint(0, 6)):
            if user != avaliacao.user:
                GostoAvaliacao.objects.create(user=user, avaliacao=avaliacao)


# ---------------------------------------------------------------------------
# 5. Publicações, comentários e votos
# ---------------------------------------------------------------------------

def criar_publicacoes(u, jogos, generos):
    # (autor, tipo, título, jogo, género, dias atrás, texto, [comentários (autor, texto)])
    dados = [
        ('admin', 'anuncio', 'Bem-vindos ao INSERT COIN! 🎮', None, None, 60,
         'Este é o ponto de encontro de quem joga. Descobre jogos, deixa avaliações, entra nas salas de chat do '
         'teu género favorito e encontra pessoas para jogar.\n\nRegras básicas: respeito acima de tudo, '
         'spoilers sempre assinalados e nada de spam. Usa o botão de denúncia se vires algo errado. GLHF!',
         [('pixel_ana', 'Finalmente um sítio português para falar de jogos! 💜'),
          ('tiago_noob', 'Obrigado! Já criei a minha lista de favoritos.'),
          ('bruno_fps', 'Pela Super Terra e pelo INSERT COIN!')]),
        ('admin', 'anuncio', 'Fight Night #1: torneio de Street Fighter 6 — inscrições abertas', jogos['Street Fighter 6'],
         generos['Luta'], 5,
         'O primeiro torneio oficial da comunidade é já no dia 19 de dezembro! Formato double elimination, '
         'online, 32 vagas. Inscreve-te na página de Eventos. Controlos clássicos e modernos são permitidos.',
         [('joao_gg', 'Bora! Vou de Ken, como toda a gente 😅'),
          ('sofia_souls', 'Inscrita! A minha Juri está pronta.')]),
        ('sofia_souls', 'discussao', 'Qual foi o chefe que mais vos custou no Elden Ring?', jogos['Elden Ring'],
         generos['RPG'], 9,
         'Para mim foi a Malenia, sem dúvida. 87 tentativas, Waterfowl Dance de pesadelo. E vocês? Vale tudo, '
         'incluindo o DLC.',
         [('ruiRespawn', 'O Messmer no DLC. Aquelas chamas cobriam o ecrã inteiro.'),
          ('pixel_ana', 'Godskin Duo. Odeio. Odeio muito.'),
          ('ritaRPG', 'Radahn na versão original antes do nerf, ainda tenho pesadelos.'),
          ('tiago_noob', 'Ainda estou no Margit... há esperança para mim? 😭'),
          ('sofia_souls', '@tiago_noob claro! Explora Limgrave um pouco mais e chama os espíritos.')]),
        ('bruno_fps', 'grupo', 'Procuro grupo para Helldivers 2 — dificuldade 7+ (PT, com micro)',
         jogos['Helldivers 2'], generos['Shooter'], 2,
         'Jogo à noite (21h-00h) durante a semana. Procuro 2-3 pessoas para squad fixo, dificuldade 7 a 10, com '
         'microfone. Eu levo o Railgun e a Orbital Laser. Mandem mensagem!',
         [('ruiRespawn', 'Alinho! Costumo jogar de Arc Thrower. Mando-te mensagem.'),
          ('pixel_ana', 'Eu sou nova mas aprendo depressa, posso juntar-me?'),
          ('bruno_fps', '@pixel_ana claro que sim, quanto mais melhor!')]),
        ('joao_gg', 'grupo', 'LFG Counter-Strike 2 Premier — rating ~15k', jogos['Counter-Strike 2'],
         generos['Shooter'], 4,
         'Procuro malta para Premier, rating entre 13k e 17k. Jogo AWP mas também faço entry. Disponível sexta e '
         'sábado à noite. Comunicação em português.',
         [('bruno_fps', 'Estou nos 14k, posso entrar ao fim de semana.')]),
        ('marta_cozy', 'discussao', 'Dicas para o primeiro ano em Stardew Valley?', jogos['Stardew Valley'],
         generos['Simulação'], 15,
         'Uma amiga vai começar agora e pediu-me dicas. Até agora disse-lhe: plantar morangos no festival da '
         'primavera, fazer o Community Center e não se preocupar com eficiência. Mais alguma coisa?',
         [('tiago_noob', 'Eu gastei o dinheiro todo em sementes de couve-flor no primeiro dia, foi bom 😂'),
          ('pixel_ana', 'Aproveitar os dias de chuva para ir às minas!'),
          ('diogo_dev', 'Fazer barris e jarros cedo. Vinho de fruta antiga = dinheiro infinito.')]),
        ('ines.speedrun', 'discussao', 'Novo PB em Celeste Any%: 31:47! 🏔️', jogos['Celeste'], generos['Plataformas'], 6,
         'Depois de 3 meses a treinar, finalmente baixei dos 32 minutos! O segredo foi a rota do capítulo 6 com o '
         'novo skip. Próximo objetivo: sub-31. Alguém quer fazer uma corrida no evento de dezembro?',
         [('pixel_ana', 'Parabéns!! Isso é absurdo de rápido.'),
          ('admin', 'Fantástico! A Maratona de Speedrun é no dia 27, inscreve-te 😉')]),
        ('ritaRPG', 'discussao', 'Honour Mode concluído em Baldur\'s Gate 3 — dicas', jogos["Baldur's Gate 3"],
         generos['RPG'], 20,
         'Finalmente! Algumas dicas para quem vai tentar: guardem sempre pergaminhos de Revivify, não subestimem '
         'o Grym na fundição e usem e abusem de barris de pólvora. Bardo + Paladino foi a combinação vencedora.',
         [('sofia_souls', 'Parabéns! Eu perdi a run no Raphael...'),
          ('diogo_dev', 'O Grym com o martelo é a melhor luta do jogo.')]),
        ('neonforge', 'atualizacao', 'Neon Drift — Patch 1.2: modo foto e nova pista "Miami Nights"',
         jogos['Neon Drift'], generos['Corrida'], 3,
         'Olá, pilotos! O patch 1.2 já está disponível:\n• Nova pista "Miami Nights" com 4 variantes\n• Modo foto '
         'com filtros VHS\n• Tabelas de tempos semanais\n• Correções de desempenho na Switch 2\n\nObrigado por '
         'todo o feedback. Vemo-nos no torneio Time Trial de janeiro!',
         [('ines.speedrun', 'Tabelas semanais?! Lá se vai o meu sono.'),
          ('tiago_noob', 'O modo foto está lindíssimo.')]),
        ('pixellagoon', 'atualizacao', 'Lagoon Tales chega a 20 de fevereiro — demo já disponível!',
         jogos['Lagoon Tales'], generos['Simulação'], 8,
         'Temos data! Lagoon Tales sai a 20 de fevereiro de 2027 para PC, Switch e Switch 2. A demo com o '
         'primeiro mês na ilha já está disponível. Contem-nos o que acharam!',
         [('marta_cozy', 'JÁ ADICIONEI À LISTA. A demo é tão relaxante 🥥'),
          ('pixel_ana', 'A pixel art está incrível!')]),
        ('pixellagoon', 'atualizacao', 'Crypt of Bytes — atualização "Bitwise Bestiary"', jogos['Crypt of Bytes'],
         generos['Roguelike'], 12,
         'A maior atualização desde o lançamento: 12 novos inimigos, 3 chefes, o feitiço "Segfault" e um novo '
         'modo diário com seeds partilhadas. Live de apresentação a 8 de janeiro!',
         [('diogo_dev', 'O feitiço Segfault é OP, por favor não lhe façam nerf 🙏')]),
        ('tiago_noob', 'discussao', 'Que indies recomendam para quem está a começar?', None, generos['Indie'], 11,
         'Joguei Stardew e Among Us e adorei. Quero experimentar mais indies mas não sei por onde começar. '
         'Nada muito difícil, por favor!',
         [('pixel_ana', 'Hades! É difícil mas o jogo ajuda-te imenso com o God Mode.'),
          ('diogo_dev', 'Balatro, sem dúvida. E Terraria se gostaste de Minecraft.'),
          ('marta_cozy', 'Lagoon Tales quando sair 😄 E Celeste tem modo assistido.')]),
        ('pixel_ana', 'discussao', 'Silksong valeu a espera? (sem spoilers)', jogos['Hollow Knight: Silksong'],
         generos['Plataformas'], 25,
         'Já vou com 40 horas e estou a adorar, mas sinto que é bem mais difícil que o primeiro. Como está a ser '
         'para vocês?',
         [('ines.speedrun', 'Muito mais difícil, mas também muito mais rápido. Os speedruns vão ser loucos.'),
          ('sofia_souls', 'Para quem vem dos souls é perfeito!')]),
        ('ruiRespawn', 'grupo', 'Caçadas cooperativas em Monster Hunter Wilds — quem alinha?',
         jogos['Monster Hunter Wilds'], generos['Cooperativo'], 7,
         'Estou a fazer as missões de rank alto e procuro caçadores para farmar Arkveld. Jogo de Long Sword. '
         'PS5 ou PC (crossplay).',
         [('sofia_souls', 'Eu jogo de Insect Glaive no PC, conta comigo.')]),
        ('diogo_dev', 'discussao', 'Balatro destruiu a minha vida social 🃏', jogos['Balatro'],
         generos['Roguelike'], 1,
         'Só mais uma ronda, diziam. Alguém já completou o deck dourado em todas as stakes? Qual é a vossa '
         'combinação de jokers preferida?',
         [('joao_gg', 'Baron + Mime com reis de aço. Nada bate isso.'),
          ('tiago_noob', 'Vou experimentar por causa deste post. Se eu desaparecer, já sabem porquê.')]),
        ('marta_cozy', 'grupo', 'Servidor de Minecraft PT (sobrevivência) — procuramos jogadores', jogos['Minecraft'],
         generos['Sandbox'], 18,
         'Temos um servidor Java 1.21 de sobrevivência sem grief, com uma vila comunitária e eventos ao fim de '
         'semana. Idade 16+. Mandem mensagem privada para receber o IP!',
         [('tiago_noob', 'Quero entrar! Vou mandar mensagem.')]),
        ('sofia_souls', 'discussao', 'Silent Hill 2 (remake): melhor do que o original?', jogos['Silent Hill 2'],
         generos['Terror'], 30,
         'Acabei agora o remake da Bloober Team. A atmosfera está incrível e o combate é muito melhor. Mas há '
         'algo no original de 2001 que nunca vai ser igualado. Opiniões?',
         [('pixel_ana', 'A banda sonora do Akira Yamaoka continua perfeita nas duas versões.')]),
        ('joao_gg', 'discussao', 'Clair Obscur: Expedition 33 é o melhor RPG dos últimos anos?',
         jogos['Clair Obscur: Expedition 33'], generos['RPG'], 40,
         'Combate por turnos com parry e esquiva em tempo real, uma banda sonora absurda e uma história que me '
         'deixou de boca aberta. Para um estúdio estreante, isto é inacreditável.',
         [('ritaRPG', 'Concordo a 100%. O sistema de Pictos é genial.'),
          ('sofia_souls', 'As lutas contra os Nevrons com parry perfeito são tão satisfatórias.')]),
    ]

    todos = list(u.values())
    publicacoes = {}
    for autor, tipo, titulo, jogo, genero, dias, texto, comentarios in dados:
        pub = Publicacao.objects.create(autor=u[autor], tipo=tipo, titulo=titulo, texto=texto, jogo=jogo,
                                        genero=genero, data=ha_dias(dias, random.randint(0, 12)))
        for i, (autor_c, texto_c) in enumerate(comentarios):
            Comentario.objects.create(autor=u[autor_c], publicacao=pub, texto=texto_c,
                                      data=pub.data + datetime.timedelta(hours=i * 3 + random.randint(1, 3)))
        for user in random.sample(todos, random.randint(3, 11)):
            if user != pub.autor:
                Voto.objects.create(user=user, publicacao=pub, valor=random.choice([1, 1, 1, 1, -1]))
        publicacoes[titulo] = pub
    return publicacoes


# ---------------------------------------------------------------------------
# 6. Salas de chat, mensagens e conversas privadas
# ---------------------------------------------------------------------------

def criar_chats(u, jogos, generos):
    salas = [
        ('Taverna RPG', 'Conversa geral sobre RPG: builds, histórias e recomendações.', 'RPG', None,
         [('ritaRPG', 'Boa noite, aventureiros! Alguém a jogar Clair Obscur?'),
          ('joao_gg', 'Acabei ontem. Que final...'),
          ('ritaRPG', 'Sem spoilers por favor, estou no ato 2 😅'),
          ('sofia_souls', 'Alguém recomenda um RPG curto para o Natal?'),
          ('ritaRPG', 'Persona 5 Royal... curto não é, mas vale muito a pena 😂')]),
        ('Elden Ring — Terras Intermédias', 'Builds, chefes, invasões e ajuda cooperativa.', 'RPG', 'Elden Ring',
         [('sofia_souls', 'Alguém me ajuda com o Mohg? Senha de grupo: INSERTCOIN'),
          ('ruiRespawn', 'Vou já, deixa a marca de invocação perto do local de graça'),
          ('sofia_souls', 'Obrigada!! Era impossível sozinha'),
          ('tiago_noob', 'Que build recomendam para principiante?'),
          ('sofia_souls', 'Força/fé com a espada Blasphemous Blade é fácil e muito forte')]),
        ('Shooters — LFG competitivo', 'Procura equipa para CS2, Valorant e outros shooters.', 'Shooter', None,
         [('joao_gg', 'Falta 1 para Premier, alguém?'),
          ('bruno_fps', 'Eu! Dá-me 5 minutos'),
          ('joao_gg', 'Ok, convite enviado')]),
        ('Helldivers 2 — Super Terra', 'Squads, estratagemas e ordens maiores.', 'Shooter', 'Helldivers 2',
         [('bruno_fps', 'Ordem maior nova! Bora libertar Malevelon Creek outra vez'),
          ('ruiRespawn', 'Malevelon Creek nunca mais 😭'),
          ('pixel_ana', 'Posso entrar? Ainda estou no nível 15'),
          ('bruno_fps', 'Claro! Entra no lobby, estamos em dificuldade 6')]),
        ('Indie Corner', 'Jogos independentes: descobertas, demos e recomendações.', 'Indie', None,
         [('pixel_ana', 'Experimentaram a demo do Lagoon Tales?'),
          ('marta_cozy', 'Sim! Já está na minha lista'),
          ('diogo_dev', 'Os estúdios portugueses estão em grande este ano')]),
        ('Plataformas & Speedruns', 'Rotas, PBs, skips e muita precisão.', 'Plataformas', None,
         [('ines.speedrun', 'Novo PB em Celeste, 31:47!'),
          ('pixel_ana', 'Monstra!'),
          ('ines.speedrun', 'Estou a preparar a rota de Silksong agora')]),
        ('Terror às escuras', 'Jogos de terror, recomendações e sustos partilhados.', 'Terror', None,
         [('sofia_souls', 'Lethal Company hoje às 22h, quem tem coragem?'),
          ('bruno_fps', 'Eu vou, mas sou o primeiro a fugir'),
          ('tiago_noob', 'Nunca joguei, posso ir? Prometo não gritar muito')]),
        ('Sala de Guerra — Estratégia', 'Civilization, MOBAs, táticas e jogos de cartas.', 'Estratégia', None,
         [('diogo_dev', 'Civilization VI: qual a vossa civilização favorita?'),
          ('joao_gg', 'Portugal, claro. Navegadores e feitorias!')]),
        ('Cozy Games ☕', 'Quintas, ilhas e jogos para relaxar.', 'Simulação', None,
         [('marta_cozy', 'Bom dia! Alguém quer entrar na minha quinta cooperativa?'),
          ('tiago_noob', 'Eu! Sou péssimo a pescar mas aprendo'),
          ('marta_cozy', 'Perfeito, ficas encarregado das galinhas 🐔')]),
        ('Arcade FGC — Luta', 'Street Fighter, Tekken e a comunidade de jogos de luta.', 'Luta', 'Street Fighter 6',
         [('joao_gg', 'Alguém para treinar antes do Fight Night?'),
          ('sofia_souls', 'Eu! Lobby de treino em 10 minutos')]),
        ('Desporto & Corrida', 'Rocket League, FC, Forza e afins.', 'Desporto', None,
         [('tiago_noob', 'Rocket League 2v2 alguém?'),
          ('ines.speedrun', 'Vamos lá treinar para o torneio de janeiro')]),
    ]
    for nome, descricao, genero, jogo, mensagens in salas:
        sala = Chat.objects.create(nome=nome, descricao=descricao, tipo='publico', genero=generos[genero],
                                   jogo=jogos[jogo] if jogo else None, data_criacao=ha_dias(50))
        inicio = random.randint(1, 6)
        for i, (autor, texto) in enumerate(mensagens):
            Mensagem.objects.create(chat=sala, autor=u[autor], texto=texto,
                                    data=ha_dias(inicio, 0, (len(mensagens) - i) * 7))

    conversas = [
        ('bruno_fps', 'ruiRespawn',
         [('ruiRespawn', 'Olá! Vi o teu post de Helldivers. Ainda procuras gente?'),
          ('bruno_fps', 'Sim! Hoje às 21h dá-te jeito?'),
          ('ruiRespawn', 'Perfeito. Qual é o teu ID?'),
          ('bruno_fps', 'É bruno_fps também, envio convite')]),
        ('sofia_souls', 'ritaRPG',
         [('sofia_souls', 'Rita, preciso de ajuda com o Honour Mode do BG3 😅'),
          ('ritaRPG', 'Claro! Em que ato estás?'),
          ('sofia_souls', 'Ato 2, mesmo antes da Ketheric'),
          ('ritaRPG', 'Prepara muitas poções de resistência e leva o Halsin')]),
        ('marta_cozy', 'tiago_noob',
         [('tiago_noob', 'Olá! Podes mandar-me o IP do servidor de Minecraft?'),
          ('marta_cozy', 'Claro! Mandei-te por email, vê o spam 😊')]),
    ]
    for user1, user2, mensagens in conversas:
        chat = Chat.objects.create(tipo='privado', data_criacao=ha_dias(10))
        chat.participantes.add(u[user1], u[user2])
        for i, (autor, texto) in enumerate(mensagens):
            Mensagem.objects.create(chat=chat, autor=u[autor], texto=texto,
                                    data=ha_dias(2, 0, (len(mensagens) - i) * 4))


# ---------------------------------------------------------------------------
# 7. Eventos e inscrições
# ---------------------------------------------------------------------------

def criar_eventos(u, jogos, estudios):
    dados = [
        ('INSERT COIN Fight Night #1', 'Street Fighter 6', None, 'torneio', data_hora(2026, 12, 19, 21), 'Online — Discord INSERT COIN', 32,
         'O primeiro torneio da comunidade! Double elimination, partidas à melhor de 3 (final à melhor de 5). '
         'Controlos clássicos e modernos permitidos. O vencedor ganha o título de Campeão do Fight Night e um '
         'lugar de destaque no site.'),
        ('Maratona de Speedrun de Natal', 'Celeste', None, 'comunidade', data_hora(2026, 12, 27, 15), 'Online — Twitch', 0,
         'Uma tarde de speedruns ao vivo para celebrar o Natal: Celeste, Hollow Knight, Super Mario Bros. '
         'Wonder e muito mais. Inscreve-te para correres ou simplesmente para assistires.'),
        ('Crypt of Bytes — Live "Bitwise Bestiary"', 'Crypt of Bytes', 'pixellagoon', 'atualizacao', data_hora(2027, 1, 8, 19),
         'Online — YouTube Pixel Lagoon', 0,
         'A equipa da Pixel Lagoon apresenta em direto a atualização "Bitwise Bestiary", responde a perguntas e '
         'joga o novo modo diário com a comunidade.'),
        ('Neon Drift — Torneio Time Trial', 'Neon Drift', 'neonforge', 'torneio', data_hora(2027, 1, 16, 20), 'Online', 64,
         'Quem faz a volta mais rápida em "Miami Nights"? Uma semana de qualificação nas tabelas de tempos e uma '
         'final ao vivo com os 8 melhores pilotos.'),
        ('Torneio Rocket League 2v2', 'Rocket League', None, 'torneio', data_hora(2027, 1, 30, 20), 'Online', 32,
         'Junta um parceiro e inscreve-te! Torneio 2v2 em formato suíço seguido de playoffs.'),
        ('LAN Party INSERT COIN — Lisboa', 'Counter-Strike 2', None, 'comunidade', data_hora(2027, 2, 6, 14),
         'Lisboa — LX Factory', 40,
         'O primeiro encontro presencial da comunidade! Traz o teu PC (ou portátil) e o teu headset. Torneio '
         'de CS2, jogos de festa e pizza. Lugares limitados.'),
        ('Lagoon Tales — Live de lançamento', 'Lagoon Tales', 'pixellagoon', 'lancamento', data_hora(2027, 2, 20, 18),
         'Online — Twitch Pixel Lagoon', 0,
         'Celebra connosco o lançamento de Lagoon Tales! Vamos jogar em direto, mostrar os bastidores do '
         'desenvolvimento e sortear códigos entre os inscritos.'),
        ('Mario Kart World — Grand Prix da Comunidade', 'Mario Kart World', None, 'torneio', data_hora(2027, 3, 6, 16),
         'Online', 24,
         'Grand Prix com 24 pilotos da comunidade, quatro taças e muita casca de banana.'),
        ('Helldivers 2 — Operação Democracia', 'Helldivers 2', None, 'comunidade', data_hora(2026, 11, 28, 21), 'Online', 0,
         'Evento cooperativo da comunidade para libertar um planeta inteiro numa só noite. Missão cumprida!'),
    ]
    jogadores = ['pixel_ana', 'ruiRespawn', 'ritaRPG', 'joao_gg', 'ines.speedrun', 'tiago_noob',
                 'marta_cozy', 'bruno_fps', 'sofia_souls', 'diogo_dev']
    for titulo, jogo, estudio, tipo, inicio, local, vagas, descricao in dados:
        evento = EventoJogo.objects.create(titulo=titulo, jogo=jogos[jogo],
                                           estudio=estudios[estudio] if estudio else None, tipo=tipo,
                                           data_inicio=inicio, local=local, vagas=vagas, descricao=descricao,
                                           imagem='eventos/' + tipo + '.png')
        for username in random.sample(jogadores, random.randint(3, 8)):
            Inscricao.objects.create(user=u[username], evento=evento, data=ha_dias(random.randint(1, 10)))


# ---------------------------------------------------------------------------
# 8. Promoções dos estúdios
# ---------------------------------------------------------------------------

def criar_promocoes(jogos, generos):
    dados = [
        ('Neon Drift', 'Corrida', 'A corrida synthwave que estavas à espera — já disponível!', -40, 110),
        ('Neon Drift', 'Indie', 'Feito em Lisboa, com muito néon. Patch 1.2 já disponível!', -10, 90),
        ('Crypt of Bytes', 'Roguelike', 'Morre. Aprende. Compila. Repete. Nova atualização gratuita!', -20, 100),
        ('Lagoon Tales', 'Simulação', 'A ilha mais relaxante de 2027. Experimenta a demo grátis!', -5, 80),
    ]
    hoje = datetime.date.today()
    for jogo, genero, slogan, inicio, fim in dados:
        Promocao.objects.create(jogo=jogos[jogo], genero=generos[genero], slogan=slogan,
                                data_inicio=hoje + datetime.timedelta(days=inicio),
                                data_fim=hoje + datetime.timedelta(days=fim))


# ---------------------------------------------------------------------------
# 9. Denúncias de exemplo
# ---------------------------------------------------------------------------

def criar_denuncias(u, jogos, generos, publicacoes):
    spam = Publicacao.objects.create(
        autor=u['spam_bot_99'], tipo='discussao', titulo='MOEDAS V-BUCKS GRÁTIS!!! CLICA AQUI 💰💰',
        texto='Ganha 10000 moedas grátis para todos os jogos em www.moedas-gratis.exemplo. 100% real!!!',
        genero=generos['Shooter'], data=ha_dias(0, 5))
    Denuncia.objects.create(autor=u['joao_gg'], publicacao=spam, motivo='spam',
                            descricao='Burla evidente, link suspeito.', data=ha_dias(0, 4))
    Denuncia.objects.create(autor=u['marta_cozy'], publicacao=spam, motivo='spam', data=ha_dias(0, 3))

    pub = publicacoes['Qual foi o chefe que mais vos custou no Elden Ring?']
    insulto = Comentario.objects.create(autor=u['troll_420'], publicacao=pub,
                                        texto='lol se morres ao Margit desinstala o jogo, és mesmo noob',
                                        data=ha_dias(1))
    Denuncia.objects.create(autor=u['sofia_souls'], comentario=insulto, motivo='ofensivo',
                            descricao='A gozar com um jogador principiante.', data=ha_dias(0, 20))

    avaliacao = Avaliacao.objects.create(user=u['troll_420'], jogo=jogos['Hollow Knight: Silksong'], nota=1,
                                         texto='O final é quando a Hornet descobre que [SPOILER REMOVIDO]... '
                                               'jogo aborrecido', data=ha_dias(2))
    Denuncia.objects.create(autor=u['pixel_ana'], avaliacao=avaliacao, motivo='spoiler',
                            descricao='Revela o final do jogo sem aviso.', data=ha_dias(1))

    # uma denúncia já analisada (histórico)
    Denuncia.objects.create(autor=u['tiago_noob'], publicacao=publicacoes['Balatro destruiu a minha vida social 🃏'],
                            motivo='outro', descricao='Engano, carreguei no botão sem querer.',
                            estado='rejeitada', data=ha_dias(1))


# ---------------------------------------------------------------------------
# Execução
# ---------------------------------------------------------------------------

def popular():
    limpar_dados()
    utilizadores, estudios = criar_utilizadores()
    generos = criar_generos()
    plataformas = criar_plataformas()
    jogos, qualidade = criar_jogos(generos, plataformas, estudios)
    criar_favoritos_e_avaliacoes(utilizadores, jogos, qualidade)
    publicacoes = criar_publicacoes(utilizadores, jogos, generos)
    criar_chats(utilizadores, jogos, generos)
    criar_eventos(utilizadores, jogos, estudios)
    criar_promocoes(jogos, generos)
    criar_denuncias(utilizadores, jogos, generos, publicacoes)

    print('Base de dados populada:')
    print(' ', User.objects.count(), 'utilizadores |', Jogo.objects.count(), 'jogos |',
          Avaliacao.objects.count(), 'avaliações |', Publicacao.objects.count(), 'publicações |',
          Mensagem.objects.count(), 'mensagens |', EventoJogo.objects.count(), 'eventos')
    sem_capa = []
    for titulo, _, _, _, _, _, _ in JOGOS:
        if procurar_capa(criar_slug(titulo)) == 'capas/default.png':
            sem_capa.append(criar_slug(titulo))
    print(' ', len(JOGOS) - len(sem_capa), 'de', len(JOGOS), 'jogos reais têm capa.')
    if len(sem_capa) > 0:
        print('  Capas em falta (arcade/media/capas/<slug>.jpg):', ', '.join(sem_capa))


popular()
