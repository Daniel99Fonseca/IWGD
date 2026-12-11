import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { API, comSessao } from "../api";
import Carregando from "../components/Carregando";
import Slideshow from "../components/Slideshow";
import CartaoJogo from "../components/CartaoJogo";
import CartaoPublicacao from "../components/CartaoPublicacao";
import CartaoSala from "../components/CartaoSala";

function GeneroDetalhe() {

    const location = useLocation();
    const navigate = useNavigate();
    const id = location.state ? location.state.id : null;

    const [dados, setDados] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);
    const [separador, setSeparador] = useState("jogos");

    useEffect(() => {
        if (!id) {
            return;
        }
        axios.get(API + 'genero/' + id, comSessao)
            .then(res => {
                setDados(res.data);
                setNaoExiste(false);
            })
            .catch(() => setNaoExiste(true));
    }, [id]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">GÉNERO NÃO ENCONTRADO</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/generos")}>VER GÉNEROS</button>
                </div>
            </Container>
        );
    }

    if (dados === null || dados.genero.id !== id) {
        return <Carregando/>;
    }

    const genero = dados.genero;

    const atualizarPublicacao = (nova) => {
        setDados({...dados, publicacoes: dados.publicacoes.map(p => p.id === nova.id ? nova : p)});
    };

    return (
        <Container className="conteudo">
            <div className="vidro mb-4" style={{borderColor: genero.cor}}>
                <div className="d-flex align-items-center gap-3">
                    <span className="icone-genero">{genero.icone}</span>
                    <div>
                        <h1 className="titulo-pagina mb-0" style={{color: genero.cor}}>{genero.nome.toUpperCase()}</h1>
                        <p className="texto-suave mb-0">{genero.descricao}</p>
                    </div>
                </div>
            </div>

            <Slideshow promocoes={dados.promocoes} titulo={"★ DESTAQUE EM " + genero.nome.toUpperCase()}/>

            <div className="separadores">
                <button className={"separador" + (separador === "jogos" ? " ativo" : "")}
                        onClick={() => setSeparador("jogos")}>🎮 JOGOS ({dados.jogos.length})</button>
                <button className={"separador" + (separador === "comunidade" ? " ativo" : "")}
                        onClick={() => setSeparador("comunidade")}>💬 COMUNIDADE ({dados.publicacoes.length})</button>
                <button className={"separador" + (separador === "salas" ? " ativo" : "")}
                        onClick={() => setSeparador("salas")}>🗨️ SALAS ({dados.salas.length})</button>
            </div>

            {separador === "jogos" &&
                <Row>
                    {dados.jogos.map(jogo =>
                        <Col xs="6" sm="4" md="3" xl="2" className="mb-4" key={jogo.id}>
                            <CartaoJogo jogo={jogo}/>
                        </Col>
                    )}
                </Row>
            }

            {separador === "comunidade" &&
                <div>
                    <button className="btn-arcade mb-3" onClick={() => navigate("/nova-publicacao", {state: {genero: genero.id}})}>
                        ✏️ NOVA PUBLICAÇÃO EM {genero.nome.toUpperCase()}
                    </button>
                    {dados.publicacoes.length === 0 && <p className="texto-suave">Ainda não há publicações neste género.</p>}
                    {dados.publicacoes.map(p =>
                        <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                    )}
                </div>
            }

            {separador === "salas" &&
                <Row>
                    {dados.salas.length === 0 && <p className="texto-suave">Ainda não há salas deste género.</p>}
                    {dados.salas.map(s =>
                        <Col md="6" className="mb-3" key={s.id}><CartaoSala sala={s}/></Col>
                    )}
                </Row>
            }
        </Container>
    );
}

export default GeneroDetalhe;
