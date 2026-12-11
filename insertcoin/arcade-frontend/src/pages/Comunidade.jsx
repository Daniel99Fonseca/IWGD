import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao } from "../api";
import { TIPOS_PUBLICACAO } from "../utils";
import Carregando from "../components/Carregando";
import CartaoPublicacao from "../components/CartaoPublicacao";

function Comunidade() {

    const navigate = useNavigate();
    const { user } = useUserContext();

    const [publicacoes, setPublicacoes] = useState(null);
    const [generos, setGeneros] = useState([]);
    const [tipo, setTipo] = useState("todos");
    const [genero, setGenero] = useState(null);
    const [ordem, setOrdem] = useState("recentes");
    const [pesquisa, setPesquisa] = useState("");

    useEffect(() => {
        axios.get(API + 'publicacoes/', comSessao).then(res => setPublicacoes(res.data));
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
    }, []);

    if (publicacoes === null) {
        return <Carregando/>;
    }

    const atualizarPublicacao = (nova) => {
        setPublicacoes(publicacoes.map(p => p.id === nova.id ? nova : p));
    };

    // Filtrar
    const texto = pesquisa.toLowerCase();
    const lista = [];
    for (const p of publicacoes) {
        let mostrar = true;
        if (tipo !== "todos" && p.tipo !== tipo) {
            mostrar = false;
        }
        if (genero !== null && (p.genero_info === null || p.genero_info.id !== genero.id)) {
            mostrar = false;
        }
        if (texto !== "" && !p.titulo.toLowerCase().includes(texto) && !p.texto.toLowerCase().includes(texto)) {
            mostrar = false;
        }
        if (mostrar) {
            lista.push(p);
        }
    }

    // Ordenar ("recentes" já vem ordenado do backend)
    if (ordem === "top") {
        lista.sort((a, b) => b.pontuacao - a.pontuacao);
    } else if (ordem === "comentadas") {
        lista.sort((a, b) => b.num_comentarios - a.num_comentarios);
    }

    return (
        <Container className="conteudo">
            <Row>
                <Col lg="8">
                    <h1 className="titulo-pagina">💬 COMUNIDADE</h1>
                    <p className="texto-suave">Discussões, pedidos de grupo, atualizações dos estúdios e anúncios da equipa.</p>

                    <div className="mb-2">
                        <button className={"filtro" + (tipo === "todos" ? " ativo" : "")} onClick={() => setTipo("todos")}>Todas</button>
                        {Object.keys(TIPOS_PUBLICACAO).map(t =>
                            <button key={t} className={"filtro" + (tipo === t ? " ativo" : "")} onClick={() => setTipo(t)}>
                                {TIPOS_PUBLICACAO[t]}
                            </button>
                        )}
                    </div>
                    <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                        <button className={"filtro" + (ordem === "recentes" ? " ativo" : "")} onClick={() => setOrdem("recentes")}>🆕 Recentes</button>
                        <button className={"filtro" + (ordem === "top" ? " ativo" : "")} onClick={() => setOrdem("top")}>🔥 Mais votadas</button>
                        <button className={"filtro" + (ordem === "comentadas" ? " ativo" : "")} onClick={() => setOrdem("comentadas")}>💬 Mais comentadas</button>
                        <input className="form-control form-control-sm flex-grow-1" style={{maxWidth: "260px"}}
                               placeholder="🔍 Procurar publicações..." value={pesquisa} onChange={(e) => setPesquisa(e.target.value)}/>
                    </div>

                    {genero !== null &&
                        <div className="alerta-neon">
                            A mostrar apenas: {genero.icone} {genero.nome}
                            <button className="btn-link-neon ms-2" onClick={() => setGenero(null)}>✖ limpar</button>
                        </div>
                    }

                    {lista.length === 0 && <p className="texto-suave">Não há publicações para mostrar.</p>}
                    {lista.map(p =>
                        <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                    )}
                </Col>

                <Col lg="4">
                    <div className="vidro borda-magenta mb-4 text-center">
                        <img src="/img/sprites/joystick.png" width="56" height="56" alt=""/>
                        <h5 className="pixel neon-amarelo mt-2">TENS ALGO A DIZER?</h5>
                        <p className="texto-pequeno texto-suave">Abre uma discussão ou procura companheiros de equipa.</p>
                        <button className="btn-arcade btn-largo"
                                onClick={() => navigate(user ? "/nova-publicacao" : "/login")}>
                            ✏️ CRIAR PUBLICAÇÃO
                        </button>
                    </div>

                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">🎨 GÉNEROS</h2>
                        {generos.map(g =>
                            <span key={g.id} className="badge-genero" role="button"
                                  style={{color: g.cor, borderColor: g.cor}} onClick={() => setGenero(g)}>
                                {g.icone} {g.nome}
                            </span>
                        )}
                    </div>

                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">📜 REGRAS DA COMUNIDADE</h2>
                        <ol className="texto-pequeno mb-0">
                            <li>Respeita os outros jogadores.</li>
                            <li>Assinala os spoilers nas avaliações.</li>
                            <li>Nada de spam nem publicidade.</li>
                            <li>Usa o botão ⚑ para denunciar conteúdos.</li>
                            <li>GG no fim de cada partida!</li>
                        </ol>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default Comunidade;
