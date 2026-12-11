# ==========================================================================
# INSERT COIN — associa as capas dos jogos sem repovoar a base de dados
#
# 1. Copiar as imagens para arcade/media/capas/ com o nome <slug>.<extensão>
#    (ex.: elden-ring.jpg, hollow-knight.png) — ver capas/LEIA-ME.txt
# 2. Executar (com o venv ativo, na pasta do projeto):
#    python manage.py shell -c "exec(open('atualizar_capas.py', encoding='utf-8').read())"
# ==========================================================================
import os
import unicodedata
from django.conf import settings
from arcade.models import Jogo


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
    for extensao in ['jpg', 'jpeg', 'png', 'webp', 'avif']:
        nome = 'capas/' + slug + '.' + extensao
        if os.path.exists(os.path.join(settings.MEDIA_ROOT, nome)):
            return nome
    return None


atualizados = 0
em_falta = []
for jogo in Jogo.objects.order_by('titulo'):
    capa = procurar_capa(criar_slug(jogo.titulo))
    if capa is not None:
        if jogo.capa.name != capa:
            jogo.capa = capa
            jogo.save()
            atualizados += 1
    elif jogo.capa.name == 'capas/default.png':
        em_falta.append(criar_slug(jogo.titulo))

print('Capas associadas agora:', atualizados)
print('Jogos ainda sem capa:', len(em_falta))
for slug in em_falta:
    print('  ' + slug)
