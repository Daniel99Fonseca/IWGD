import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import { formatarData } from "../utils";
import Carregando from "../components/Carregando";
import ChatJanela from "../components/ChatJanela";
import BadgeGenero from "../components/BadgeGenero";

function Sala() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const id = location.state ? location.state.id : null;

    const [sala, setSala] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);

    useEffect(() => {
        if (!id) {
            return;
        }
        axios.get(API + 'chat/' + id, comSessao)
            .then(res => setSala(res.data))
            .catch(() => setNaoExiste(true));
    }, [id]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">SALA NÃO ENCONTRADA</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/salas")}>VER SALAS</button>
                </div>
            </Container>
        );
    }

    if (sala === null) {
        return <Carregando/>;
    }

    const apagarSala = () => {
        if (!confirm("Apagar a sala \"" + sala.nome + "\" e todas as suas mensagens?")) {
            return;
        }
        axios.delete(API + 'chat/' + id, comCSRF())
            .then(() => navigate("/salas"))
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a sala.")));
    };

    const cor = sala.genero_info ? sala.genero_info.cor : "#00f0ff";

    return (
        <Container className="conteudo">
            <button className="btn-link-neon mb-3" onClick={() => navigate("/salas")}>← todas as salas</button>
            <Row>
                <Col lg="8" className="mb-4">
                    <h1 className="titulo-pagina" style={{color: cor}}>
                        {sala.genero_info ? sala.genero_info.icone : "💬"} {sala.nome}
                    </h1>
                    <p className="texto-suave">{sala.descricao}</p>
                    <ChatJanela chatId={sala.id}/>
                </Col>
                <Col lg="4">
                    <div className="vidro mb-4">
                        <h2 className="titulo-seccao">ℹ️ SOBRE A SALA</h2>
                        <p className="texto-pequeno">Criada a {formatarData(sala.data_criacao)}</p>
                        <p className="texto-pequeno">💬 {sala.num_mensagens} mensagens</p>
                        {sala.genero_info && <div className="mb-2"><BadgeGenero genero={sala.genero_info}/></div>}
                        {sala.jogo_info &&
                            <div className="d-flex gap-2 align-items-center" role="button"
                                 onClick={() => navigate("/jogo", {state: {id: sala.jogo_info.id}})}>
                                <img src={media(sala.jogo_info.capa)} width="45" height="60" className="miniatura object-fit-cover" alt=""/>
                                <span className="neon-ciano">{sala.jogo_info.titulo} →</span>
                            </div>
                        }
                        {user && user.is_staff &&
                            <button className="btn-arcade btn-vermelho btn-pequeno mt-3" onClick={apagarSala}>🗑️ APAGAR SALA</button>
                        }
                    </div>
                    <div className="vidro texto-pequeno">
                        <h2 className="titulo-seccao">📜 REGRAS</h2>
                        <p className="mb-0">
                            As mensagens são atualizadas automaticamente a cada 3 segundos. Sê simpático,
                            evita spoilers e usa ⚑ para denunciar mensagens impróprias.
                        </p>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default Sala;
