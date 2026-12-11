import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, media } from "../api";
import { formatarData } from "../utils";
import Carregando from "../components/Carregando";
import CartaoJogo from "../components/CartaoJogo";
import CartaoEvento from "../components/CartaoEvento";
import CartaoPublicacao from "../components/CartaoPublicacao";

function EstudioPublico() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const id = location.state ? location.state.id : null;

    const [dados, setDados] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);

    useEffect(() => {
        if (!id) {
            return;
        }
        axios.get(API + 'estudio/' + id, comSessao)
            .then(res => setDados(res.data))
            .catch(() => setNaoExiste(true));
    }, [id]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">ESTÚDIO NÃO ENCONTRADO</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/jogos")}>IR PARA O CATÁLOGO</button>
                </div>
            </Container>
        );
    }

    if (dados === null) {
        return <Carregando/>;
    }

    const estudio = dados.estudio;

    const atualizarPublicacao = (nova) => {
        setDados({...dados, publicacoes: dados.publicacoes.map(p => p.id === nova.id ? nova : p)});
    };

    return (
        <Container className="conteudo">
            <div className="vidro borda-ciano mb-4">
                <div className="d-flex flex-wrap gap-4 align-items-center">
                    <img src={media(estudio.logo)} width="120" height="120" className="avatar avatar-grande" alt=""/>
                    <div className="flex-grow-1">
                        <span className="selo-tipo selo-estudio">ESTÚDIO VERIFICADO ✔</span>
                        <h1 className="titulo-pagina mt-1 mb-1">{estudio.nome}</h1>
                        <p className="mb-1">{estudio.descricao}</p>
                        <p className="texto-pequeno texto-suave mb-2">
                            Na comunidade desde {formatarData(estudio.data_pedido)}
                            {estudio.website && <> · 🌐 <a href={estudio.website} target="_blank" rel="noreferrer">{estudio.website}</a></>}
                        </p>
                        {user && user.username !== estudio.username &&
                            <button className="btn-arcade btn-pequeno btn-magenta"
                                    onClick={() => navigate("/mensagens", {state: {username: estudio.username}})}>
                                💬 CONTACTAR O ESTÚDIO
                            </button>
                        }
                    </div>
                    <div className="placar">
                        <span className="placar-numero">{dados.jogos.length}</span>
                        <span className="placar-label">JOGOS</span>
                    </div>
                </div>
            </div>

            <h2 className="titulo-seccao">🎮 JOGOS DO ESTÚDIO</h2>
            <Row>
                {dados.jogos.map(jogo =>
                    <Col xs="6" sm="4" md="3" xl="2" className="mb-4" key={jogo.id}><CartaoJogo jogo={jogo}/></Col>
                )}
            </Row>

            {dados.eventos.length > 0 &&
                <>
                    <h2 className="titulo-seccao">📅 EVENTOS</h2>
                    <Row>
                        {dados.eventos.map(e =>
                            <Col md="6" lg="4" className="mb-4" key={e.id}><CartaoEvento evento={e}/></Col>
                        )}
                    </Row>
                </>
            }

            <h2 className="titulo-seccao">📢 ATUALIZAÇÕES E PUBLICAÇÕES</h2>
            {dados.publicacoes.length === 0 && <p className="texto-suave">O estúdio ainda não publicou nada.</p>}
            {dados.publicacoes.map(p =>
                <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
            )}
        </Container>
    );
}

export default EstudioPublico;
