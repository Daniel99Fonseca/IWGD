import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import { tempoDecorrido } from "../utils";
import ChatJanela from "../components/ChatJanela";

// Conversas privadas entre dois utilizadores
function Mensagens() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();

    const [conversas, setConversas] = useState([]);
    const [ativa, setAtiva] = useState(null);
    const [username, setUsername] = useState("");
    const [erro, setErro] = useState("");

    const carregarConversas = () => {
        axios.get(API + 'conversas/', comSessao).then(res => setConversas(res.data));
    };

    // Inicia (ou reabre) uma conversa com outro utilizador
    const iniciarConversa = (nome) => {
        axios.post(API + 'conversas/', {username: nome}, comCSRF())
            .then(res => {
                setAtiva(res.data);
                setUsername("");
                setErro("");
                carregarConversas();
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível iniciar a conversa.")));
    };

    useEffect(() => {
        carregarConversas();
        // vindo do perfil de um jogador ("Enviar mensagem")
        if (location.state && location.state.username) {
            iniciarConversa(location.state.username);
        }
        // a lista de conversas (últimas mensagens) é atualizada de 10 em 10 segundos
        const intervalo = setInterval(carregarConversas, 10000);
        return () => {
            clearInterval(intervalo);
        };
    }, [location]);

    // O "outro" participante de uma conversa
    const outroDe = (conversa) => {
        for (const p of conversa.participantes_info) {
            if (p.id !== user.id) {
                return p;
            }
        }
        return conversa.participantes_info[0];
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (username.trim() !== "") {
            iniciarConversa(username.trim());
        }
    };

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">💬 MENSAGENS PRIVADAS</h1>
            <p className="texto-suave">Conversa diretamente com outros jogadores e estúdios.</p>
            <Row>
                <Col md="4" className="mb-4">
                    <div className="vidro">
                        <form className="d-flex gap-2 mb-2" onSubmit={handleSubmit}>
                            <input className="form-control form-control-sm" placeholder="Username do jogador..."
                                   value={username} onChange={(e) => setUsername(e.target.value)}/>
                            <button type="submit" className="btn-arcade btn-pequeno">➕</button>
                        </form>
                        {erro && <div className="alerta-neon alerta-erro texto-pequeno">{erro}</div>}

                        {conversas.length === 0 &&
                            <p className="texto-pequeno texto-suave mt-3">
                                Ainda não tens conversas. Escreve o username de um jogador acima ou visita o seu perfil.
                            </p>
                        }
                        {conversas.map(c => {
                            const outro = outroDe(c);
                            return (
                                <div key={c.id} role="button" onClick={() => setAtiva(c)}
                                     className={"item-conversa d-flex gap-2 align-items-center" + (ativa && ativa.id === c.id ? " ativo" : "")}>
                                    <img src={media(outro.avatar)} width="38" height="38" className="avatar" alt=""/>
                                    <div className="flex-grow-1">
                                        <div className="fw-bold">{outro.username}</div>
                                        {c.ultima_mensagem &&
                                            <div className="texto-pequeno texto-suave">
                                                {c.ultima_mensagem.texto.slice(0, 40)}
                                                {c.ultima_mensagem.texto.length > 40 ? "..." : ""}
                                                {" · "}{tempoDecorrido(c.ultima_mensagem.data)}
                                            </div>
                                        }
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Col>
                <Col md="8">
                    {ativa ?
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <img src={media(outroDe(ativa).avatar)} width="32" height="32" className="avatar" alt=""/>
                                <h4 className="mb-0 nome-autor" role="button"
                                    onClick={() => navigate("/jogador", {state: {username: outroDe(ativa).username}})}>
                                    {outroDe(ativa).username}
                                </h4>
                            </div>
                            <ChatJanela chatId={ativa.id}/>
                        </div>
                        :
                        <div className="vidro ecra-mensagem">
                            <img src="/img/sprites/joystick.png" width="56" height="56" alt=""/>
                            <h4 className="pixel neon-ciano">ESCOLHE UMA CONVERSA</h4>
                            <p className="texto-suave">Seleciona uma conversa à esquerda ou começa uma nova.</p>
                        </div>
                    }
                </Col>
            </Row>
        </Container>
    );
}

export default Mensagens;
