import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import { TIPOS_EVENTO, formatarDataHora } from "../utils";
import Carregando from "../components/Carregando";
import Contagem from "../components/Contagem";

function EventoDetalhe() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const id = location.state ? location.state.id : null;

    const [evento, setEvento] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        if (!id) {
            return;
        }
        axios.get(API + 'evento/' + id, comSessao)
            .then(res => setEvento(res.data))
            .catch(() => setNaoExiste(true));
    }, [id]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">EVENTO NÃO ENCONTRADO</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/eventos")}>VER EVENTOS</button>
                </div>
            </Container>
        );
    }

    if (evento === null) {
        return <Carregando/>;
    }

    const inscrito = user && evento.inscritos_ids.includes(user.id);
    const comecou = evento.comecou;
    const esgotado = evento.vagas_restantes !== null && evento.vagas_restantes <= 0;

    const alternarInscricao = () => {
        axios.post(API + 'evento/' + id + '/inscricao', {}, comCSRF())
            .then(res => {
                setEvento(res.data);
                setMensagem(inscrito ? "Inscrição cancelada." : "Inscrição feita! Vemo-nos lá 🎮");
            })
            .catch(err => setMensagem(mensagemErro(err, "Não foi possível alterar a inscrição.")));
    };

    const apagarEvento = () => {
        if (!confirm("Apagar este evento?")) {
            return;
        }
        axios.delete(API + 'evento/' + id, comCSRF())
            .then(() => navigate("/eventos"))
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o evento.")));
    };

    return (
        <Container className="conteudo">
            <button className="btn-link-neon mb-3" onClick={() => navigate("/eventos")}>← todos os eventos</button>
            <div className="vidro p-0 mb-4" style={{overflow: "hidden"}}>
                <img src={media(evento.imagem)} className="banner-detalhe object-fit-cover" alt=""/>
            </div>
            <Row>
                <Col lg="8" className="mb-4">
                    <span className="selo-tipo selo-estudio">{TIPOS_EVENTO[evento.tipo]}</span>
                    <h1 className="titulo-jogo mt-2">{evento.titulo}</h1>
                    <p className="texto-suave">Organizado por <b className="neon-magenta">{evento.organizador}</b></p>
                    <p>{evento.descricao}</p>

                    <h2 className="titulo-seccao mt-3">⏳ COMEÇA EM</h2>
                    <Contagem data={evento.data_inicio}/>
                </Col>
                <Col lg="4">
                    <div className="vidro borda-verde mb-4">
                        <p className="data-evento mb-2">📅 {formatarDataHora(evento.data_inicio)}</p>
                        <p className="mb-2">📍 {evento.local}</p>
                        <p className="mb-2" role="button" onClick={() => navigate("/jogo", {state: {id: evento.jogo_info.id}})}>
                            🎮 <span className="neon-ciano">{evento.jogo_info.titulo}</span>
                        </p>
                        <p className="mb-3">
                            👥 {evento.num_inscritos} inscritos
                            {evento.vagas > 0 && <span> · {evento.vagas} vagas no total</span>}
                        </p>

                        {mensagem && <div className="alerta-neon">{mensagem}</div>}

                        {!user &&
                            <button className="btn-arcade btn-largo" onClick={() => navigate("/login")}>INICIA SESSÃO PARA TE INSCREVERES</button>
                        }
                        {user && inscrito &&
                            <button className="btn-arcade btn-largo btn-vermelho" onClick={alternarInscricao}>✖ CANCELAR INSCRIÇÃO</button>
                        }
                        {user && !inscrito &&
                            <button className="btn-arcade btn-largo btn-verde" onClick={alternarInscricao} disabled={comecou || esgotado}>
                                {comecou ? "INSCRIÇÕES FECHADAS" : (esgotado ? "ESGOTADO" : "🎟️ INSCREVER-ME")}
                            </button>
                        }
                        {user && user.is_staff &&
                            <button className="btn-arcade btn-pequeno btn-escuro mt-3" onClick={apagarEvento}>🗑️ APAGAR EVENTO</button>
                        }
                    </div>
                    <div className="vidro d-flex gap-3 align-items-center" role="button"
                         onClick={() => navigate("/jogo", {state: {id: evento.jogo_info.id}})}>
                        <img src={media(evento.jogo_info.capa)} width="90" height="120" className="miniatura object-fit-cover" alt=""/>
                        <div>
                            <b>{evento.jogo_info.titulo}</b>
                            <div className="texto-pequeno neon-ciano">ver página do jogo →</div>
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default EventoDetalhe;
