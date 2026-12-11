# INSERT COIN — comunidade de jogadores

Projeto final de **Interfaces Web para Gestão de Dados** (ISCTE-IUL, 2026/27).
Backend em Django + Django REST Framework, frontend em React (Vite).

Grupo: Daniel Fonseca (125158), João Filipe (130665), Guilherme Pires (131658).

## Estrutura

```
insertcoin/
├── insertcoin/          configuração do projeto Django (settings, urls)
├── arcade/              aplicação Django: models, serializers, views (API), urls, admin
│   └── media/           imagens carregadas (avatares, capas, logótipos, eventos, publicações)
├── arcade-frontend/     aplicação React (Vite)
│   ├── public/img/      imagens da interface em pixel art (fundo, vidro, scanlines, moeda...)
│   └── src/             componentes, páginas, contexto do utilizador, CSS
├── dados_exemplo.py     script que repõe a base de dados com dados de exemplo
├── atualizar_capas.py   script que associa as capas colocadas em arcade/media/capas
└── db.sqlite3           base de dados (já povoada)
```

## Instalação

Backend (na pasta `insertcoin`):

```
python -m venv venv
venv\Scripts\activate
pip install django djangorestframework django-cors-headers pillow
python manage.py migrate
```

Frontend (na pasta `insertcoin/arcade-frontend`):

```
npm install
```

O `npm install` instala as dependências do `package.json`: react, react-dom,
react-router-dom, axios, bootstrap, reactstrap e moment.

## Execução

Em dois terminais:

```
# terminal 1 — pasta insertcoin (com o venv ativo)
python manage.py runserver

# terminal 2 — pasta insertcoin/arcade-frontend
npm run dev
```

Abrir **http://localhost:5173** (usar `localhost` e não `127.0.0.1`, para o
cookie da sessão ser partilhado com o backend em `localhost:8000`).

A administração do Django continua disponível em http://localhost:8000/admin/.

## Contas de demonstração

| Tipo | Username | Password |
|---|---|---|
| Administrador | `admin` | `admin123` |
| Jogador | `pixel_ana`, `ruiRespawn`, `ritaRPG`, `sofia_souls`, `bruno_fps`... | `12345` |
| Estúdio aprovado | `neonforge` (Neon Forge Studios), `pixellagoon` (Pixel Lagoon) | `12345` |
| Estúdio por aprovar | `bytebrawlers` (Byte Brawlers) | `12345` |

## Repor os dados de exemplo

```
python manage.py shell -c "exec(open('dados_exemplo.py', encoding='utf-8').read())"
```

Apaga todos os dados e volta a criar utilizadores, jogos, avaliações, publicações,
salas, eventos, promoções e denúncias.

## Capas dos jogos

Os 46 jogos reais usam a capa `default.png` até serem colocadas as imagens em
`arcade/media/capas/` com o nome indicado em `arcade/media/capas/LEIA-ME.txt`
(ex.: `elden-ring.jpg`). Depois basta executar:

```
python manage.py shell -c "exec(open('atualizar_capas.py', encoding='utf-8').read())"
```
