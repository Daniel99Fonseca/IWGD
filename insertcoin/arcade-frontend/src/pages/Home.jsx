import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, media } from "../api";
import { obterVistos, limparVistos, formatarDataHora, TIPOS_EVENTO } from "../utils";
import TextoSombra from "../components/TextoSombra";
import PiscaTexto from "../components/PiscaTexto";
import CartaoJogo from "../components/CartaoJogo";
import CartaoPublicacao from "../components/CartaoPublicacao";
import Slideshow from "../components/Slideshow";
import Estrelas from "../components/Estrelas";
import LinhaAutor from "../components/LinhaAutor";

function Home() {

    const { user } = useUserContext();
    const navigate = useNavigate();

    const [estatisticas, setEstatisticas] = useState(null);
    const [jogos, setJogos] = useState([]);
    const [promocoes, setPromocoes] = useState([]);
    const [publicacoes, setPublicacoes] = useState([]);
    const [eventos, setEventos] = useState([]);
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [vistos, setVistos] = useState(obterVistos());

    useEffect(() => {
        axios.get(API + 'estatisticas/', comSessao).then(res => setEstatisticas(res.data));
        axios.get(API + 'jogos/', comSessao).then(res => setJogos(res.data));
        axios.get(API + 'promocoes/', comSessao).then(res => setPromocoes(res.data));
        axios.get(API + 'publicacoes/', comSessao).then(res => setPublicacoes(res.data));
        axios.get(API + 'eventos/', comSessao).then(res => setEventos(res.data));
        axios.get(API + 'avaliacoes/recentes', comSessao).then(res => setAvaliacoes(res.data));
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
    }, []);

    // Top 6: jogos com avaliações, ordenados pela média
    const avaliados = [];
    for (const jogo of jogos) {
        if (jogo.num_avaliacoes > 0) {
            avaliados.push(jogo);
        }
    }
    avaliados.sort((a, b) => b.media_avaliacoes - a.media_avaliacoes || b.num_avaliacoes - a.num_avaliacoes);
    const melhores = avaliados.slice(0, 6);

    // Lançamentos mais recentes (já lançados)
    const lancados = [];
    for (const jogo of jogos) {
        if (jogo.lancado) {
            lancados.push(jogo);
        }
    }
    lancados.sort((a, b) => (a.data_lancamento < b.data_lancamento ? 1 : -1));
    const recentes = lancados.slice(0, 6);

    // Próximos eventos
    const proximos = [];
    for (const evento of eventos) {
        if (!evento.comecou && proximos.length < 4) {
            proximos.push(evento);
        }
    }

    const atualizarPublicacao = (nova) => {
        setPublicacoes(publicacoes.map(p => p.id === nova.id ? nova : p));
    };

    const apagarVistos = () => {
        limparVistos();
        setVistos([]);
    };

    return (
        <Container className="conteudo">

            {/* ---------- Banner principal ---------- */}
            <section className="hero">
                <div className="scanlines"></div>
                <div className="hero-conteudo">
                    <div className="mb-2">
                        <PiscaTexto texto={user ? "▶ PLAYER " + user.username.toUpperCase() + " READY" : "▶ PRESS START"}/>
                    </div>
                    <h1 className="hero-titulo"><TextoSombra texto="INSERT COIN"/></h1>
                    <p className="hero-subtitulo">
                        A comunidade onde cada jogador tem sempre mais uma vida. Descobre jogos, regista o que
                        jogas, escreve avaliações, junta-te às salas de conversa e encontra o teu próximo grupo.
                    </p>
                    <div className="mb-4">
                        {user ?
                            <>
                                <button className="btn-arcade me-2 mb-2" onClick={() => navigate("/perfil")}>👾 A MINHA COLEÇÃO</button>
                                <button className="btn-arcade btn-ciano me-2 mb-2" onClick={() => navigate("/comunidade")}>💬 COMUNIDADE</button>
                            </>
                            :
                            <>
                                <button className="btn-arcade me-2 mb-2" onClick={() => navigate("/signup")}>🪙 CRIAR CONTA GRÁTIS</button>
                                <button className="btn-arcade btn-ciano me-2 mb-2" onClick={() => navigate("/jogos")}>🎮 EXPLORAR JOGOS</button>
                            </>
                        }
                    </div>
                    {estatisticas &&
                        <div>
                            <div className="placar"><span className="placar-numero">{estatisticas.jogos}</span><span className="placar-label">JOGOS</span></div>
                            <div className="placar"><span className="placar-numero">{estatisticas.jogadores}</span><span className="placar-label">JOGADORES</span></div>
                            <div className="placar"><span className="placar-numero">{estatisticas.avaliacoes}</span><span className="placar-label">AVALIAÇÕES</span></div>
                            <div className="placar"><span className="placar-numero">{estatisticas.publicacoes}</span><span className="placar-label">PUBLICAÇÕES</span></div>
                            <div className="placar"><span className="placar-numero">{estatisticas.salas}</span><span className="placar-label">SALAS</span></div>
                        </div>
                    }
                </div>
            </section>

            {/* ---------- Promoções dos estúdios ---------- */}
            <Slideshow promocoes={promocoes}/>

            {/* ---------- Vistos recentemente (localStorage) ---------- */}
            {vistos.length > 0 &&
                <section className="mb-4">
                    <div className="d-flex justify-content-between align-items-center">
                        <h2 className="titulo-seccao">🕹️ CONTINUA DE ONDE FICASTE</h2>
                        <button className="btn-link-neon" onClick={apagarVistos}>limpar</button>
                    </div>
                    <div className="d-flex flex-wrap gap-3">
                        {vistos.map(v =>
                            <div key={v.id} className="text-center" role="button" style={{width: "90px"}}
                                 onClick={() => navigate("/jogo", {state: {id: v.id}})}>
                                <img src={media(v.capa)} width="90" height="120" className="miniatura object-fit-cover" alt=""/>
                                <div className="texto-pequeno">{v.titulo}</div>
                            </div>
                        )}
                    </div>
                </section>
            }

            {/* ---------- Mais bem avaliados ---------- */}
            <section className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <h2 className="titulo-seccao">🏆 HALL OF FAME</h2>
                    <button className="btn-link-neon" onClick={() => navigate("/jogos", {state: {ordem: "nota"}})}>ver ranking →</button>
                </div>
                <Row>
                    {melhores.map((jogo, i) =>
                        <Col xs="6" sm="4" lg="2" className="mb-4" key={jogo.id}>
                            <CartaoJogo jogo={jogo} selo={"#" + (i + 1)}/>
                        </Col>
                    )}
                </Row>
            </section>

            {/* ---------- Lançamentos recentes ---------- */}
            <section className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <h2 className="titulo-seccao">🆕 LANÇAMENTOS RECENTES</h2>
                    <button className="btn-link-neon" onClick={() => navigate("/jogos", {state: {ordem: "recentes"}})}>ver todos →</button>
                </div>
                <Row>
                    {recentes.map(jogo =>
                        <Col xs="6" sm="4" lg="2" className="mb-4" key={jogo.id}>
                            <CartaoJogo jogo={jogo}/>
                        </Col>
                    )}
                </Row>
            </section>

            <Row>
                {/* ---------- Comunidade ---------- */}
                <Col lg="8" className="mb-4">
                    <div className="d-flex justify-content-between align-items-center">
                        <h2 className="titulo-seccao">🔥 NA COMUNIDADE</h2>
                        <button className="btn-link-neon" onClick={() => navigate("/comunidade")}>ver tudo →</button>
                    </div>
                    {publicacoes.slice(0, 5).map(p =>
                        <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                    )}
                </Col>

                <Col lg="4">
                    {/* ---------- Próximos eventos ---------- */}
                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">📅 PRÓXIMOS EVENTOS</h2>
                        {proximos.map(e =>
                            <div key={e.id} className="mb-3" role="button" onClick={() => navigate("/evento", {state: {id: e.id}})}>
                                <div className="data-evento">{formatarDataHora(e.data_inicio)}</div>
                                <div className="fw-bold">{e.titulo}</div>
                                <div className="texto-pequeno texto-suave">{TIPOS_EVENTO[e.tipo]} · {e.jogo_info.titulo}</div>
                            </div>
                        )}
                        <button className="btn-arcade btn-pequeno btn-ciano" onClick={() => navigate("/eventos")}>TODOS OS EVENTOS</button>
                    </div>

                    {/* ---------- Avaliações recentes ---------- */}
                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">⭐ ÚLTIMAS AVALIAÇÕES</h2>
                        {avaliacoes.slice(0, 5).map(a =>
                            <div key={a.id} className="d-flex gap-2 mb-3">
                                <img src={media(a.jogo_info.capa)} width="42" height="56" className="miniatura object-fit-cover"
                                     role="button" alt="" onClick={() => navigate("/jogo", {state: {id: a.jogo_info.id}})}/>
                                <div>
                                    <div className="fw-bold texto-pequeno" role="button"
                                         onClick={() => navigate("/jogo", {state: {id: a.jogo_info.id}})}>{a.jogo_info.titulo}</div>
                                    <Estrelas nota={a.nota} tamanho="0.85em"/>
                                    <div><LinhaAutor autor={a.autor_info} data={a.data} tamanho={18}/></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ---------- Géneros ---------- */}
                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">🎨 GÉNEROS</h2>
                        <div>
                            {generos.map(g =>
                                <span key={g.id} className="badge-genero" role="button" style={{color: g.cor, borderColor: g.cor}}
                                      onClick={() => navigate("/genero", {state: {id: g.id}})}>
                                    {g.icone} {g.nome}
                                </span>
                            )}
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default Home;
