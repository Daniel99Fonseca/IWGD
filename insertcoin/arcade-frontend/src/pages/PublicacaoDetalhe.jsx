import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col, Modal, ModalHeader, ModalBody, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import { TIPOS_PUBLICACAO, CORES_PUBLICACAO, formatarDataHora, temLinguagemOfensiva } from "../utils";
import Carregando from "../components/Carregando";
import Votos from "../components/Votos";
import LinhaAutor from "../components/LinhaAutor";
import BadgeGenero from "../components/BadgeGenero";
import BotaoDenunciar from "../components/BotaoDenunciar";

function PublicacaoDetalhe() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const id = location.state ? location.state.id : null;

    const [publicacao, setPublicacao] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);
    const [comentarios, setComentarios] = useState([]);
    const [novoComentario, setNovoComentario] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [edicao, setEdicao] = useState({titulo: "", texto: ""});

    useEffect(() => {
        if (!id) {
            return;
        }
        axios.get(API + 'publicacao/' + id, comSessao)
            .then(res => setPublicacao(res.data))
            .catch(() => setNaoExiste(true));
        axios.get(API + 'publicacao/' + id + '/comentarios', comSessao).then(res => setComentarios(res.data));
    }, [id]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">PUBLICAÇÃO NÃO ENCONTRADA</h2>
                    <p className="texto-suave">Pode ter sido apagada pelo autor ou pela moderação.</p>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/comunidade")}>VOLTAR À COMUNIDADE</button>
                </div>
            </Container>
        );
    }

    if (publicacao === null) {
        return <Carregando/>;
    }

    const propria = user && publicacao.autor_info.id === user.id;
    const ofensivo = temLinguagemOfensiva(novoComentario);
    const edicaoOfensiva = temLinguagemOfensiva(edicao.titulo) || temLinguagemOfensiva(edicao.texto);

    const toggleModal = () => {
        setEdicao({titulo: publicacao.titulo, texto: publicacao.texto});
        setShowModal(!showModal);
    };

    const guardarEdicao = (e) => {
        e.preventDefault();
        axios.put(API + 'publicacao/' + id, edicao, comCSRF())
            .then(res => {
                setPublicacao(res.data);
                setShowModal(false);
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível guardar as alterações.")));
    };

    const apagarPublicacao = () => {
        if (!confirm("Tens a certeza que queres apagar esta publicação?")) {
            return;
        }
        axios.delete(API + 'publicacao/' + id, comCSRF())
            .then(() => navigate("/comunidade"))
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a publicação.")));
    };

    const comentar = (e) => {
        e.preventDefault();
        if (novoComentario.trim() === "" || ofensivo) {
            return;
        }
        axios.post(API + 'publicacao/' + id + '/comentarios', {texto: novoComentario, publicacao: id}, comCSRF())
            .then(res => {
                setComentarios([...comentarios, res.data]);
                setPublicacao({...publicacao, num_comentarios: publicacao.num_comentarios + 1});
                setNovoComentario("");
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível publicar o comentário.")));
    };

    const apagarComentario = (comentario) => {
        if (!confirm("Apagar este comentário?")) {
            return;
        }
        axios.delete(API + 'comentario/' + comentario.id, comCSRF())
            .then(() => {
                const restantes = [];
                for (const c of comentarios) {
                    if (c.id !== comentario.id) {
                        restantes.push(c);
                    }
                }
                setComentarios(restantes);
                setPublicacao({...publicacao, num_comentarios: publicacao.num_comentarios - 1});
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o comentário.")));
    };

    return (
        <Container className="conteudo">
            <button className="btn-link-neon mb-3" onClick={() => navigate("/comunidade")}>← voltar à comunidade</button>
            <Row>
                <Col lg="9">
                    <div className="vidro mb-4">
                        <div className="d-flex gap-3">
                            <Votos publicacao={publicacao} aoVotar={setPublicacao}/>
                            <div className="flex-grow-1">
                                <div className="mb-2">
                                    <span className="selo-tipo" style={{backgroundColor: CORES_PUBLICACAO[publicacao.tipo]}}>
                                        {TIPOS_PUBLICACAO[publicacao.tipo]}
                                    </span>
                                    {publicacao.genero_info && <BadgeGenero genero={publicacao.genero_info}/>}
                                    {publicacao.jogo_info &&
                                        <span className="chip" role="button"
                                              onClick={() => navigate("/jogo", {state: {id: publicacao.jogo_info.id}})}>
                                            🎮 {publicacao.jogo_info.titulo}
                                        </span>
                                    }
                                </div>
                                <h2>{publicacao.titulo}</h2>
                                <div className="mb-3">
                                    <LinhaAutor autor={publicacao.autor_info} data={publicacao.data} tamanho={30}/>
                                    <span className="texto-pequeno texto-suave ms-2">({formatarDataHora(publicacao.data)})</span>
                                </div>
                                <p>{publicacao.texto}</p>
                                {publicacao.imagem &&
                                    <img src={media(publicacao.imagem)} className="imagem-publicacao mb-3" alt=""/>
                                }
                                <div className="d-flex gap-3 align-items-center">
                                    {propria &&
                                        <button className="btn-link-neon" onClick={toggleModal}>✏️ editar</button>
                                    }
                                    {user && (propria || user.is_staff) &&
                                        <button className="btn-link-neon" onClick={apagarPublicacao}>✖ apagar</button>
                                    }
                                    {!propria && <BotaoDenunciar campo="publicacao" id={publicacao.id}/>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ---------- Comentários ---------- */}
                    <h2 className="titulo-seccao">💬 {publicacao.num_comentarios} {publicacao.num_comentarios === 1 ? "COMENTÁRIO" : "COMENTÁRIOS"}</h2>

                    {user ?
                        <form className="mb-4" onSubmit={comentar}>
                            <textarea className="form-control mb-2" rows="3" placeholder="Escreve um comentário..."
                                      value={novoComentario} onChange={(e) => setNovoComentario(e.target.value)}/>
                            {ofensivo && <div className="aviso-linguagem mb-2">⚠ Modera a tua linguagem, por favor!</div>}
                            <button type="submit" className="btn-arcade btn-magenta"
                                    disabled={ofensivo || novoComentario.trim() === ""}>COMENTAR</button>
                        </form>
                        :
                        <div className="alerta-neon">
                            <span role="button" className="neon-amarelo" onClick={() => navigate("/login")}>Inicia sessão</span> para
                            comentar.
                        </div>
                    }

                    {comentarios.map(c => {
                        const meu = user && c.autor_info.id === user.id;
                        return (
                            <div key={c.id} className="comentario">
                                <LinhaAutor autor={c.autor_info} data={c.data}/>
                                <p className="mb-1 mt-1">{c.texto}</p>
                                <div className="d-flex gap-3">
                                    {user && (meu || user.is_staff) &&
                                        <button className="btn-link-neon texto-pequeno" onClick={() => apagarComentario(c)}>✖ apagar</button>
                                    }
                                    {!meu && <BotaoDenunciar campo="comentario" id={c.id}/>}
                                </div>
                            </div>
                        );
                    })}
                </Col>

                <Col lg="3">
                    {publicacao.jogo_info &&
                        <div className="vidro d-flex gap-3 align-items-center mb-4" role="button"
                             onClick={() => navigate("/jogo", {state: {id: publicacao.jogo_info.id}})}>
                            <img src={media(publicacao.jogo_info.capa)} width="75" height="100" className="miniatura object-fit-cover" alt=""/>
                            <div>
                                <b>{publicacao.jogo_info.titulo}</b>
                                <div className="texto-pequeno neon-ciano">ver página do jogo →</div>
                            </div>
                        </div>
                    }
                </Col>
            </Row>

            <Modal isOpen={showModal} toggle={toggleModal}>
                <ModalHeader toggle={toggleModal}>✏️ EDITAR PUBLICAÇÃO</ModalHeader>
                <ModalBody>
                    <Form onSubmit={guardarEdicao}>
                        <FormGroup>
                            <Label className="rotulo">Título</Label>
                            <input className="form-control" maxLength="200" required value={edicao.titulo}
                                   onChange={(e) => setEdicao({...edicao, titulo: e.target.value})}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Texto</Label>
                            <textarea className="form-control" rows="6" required value={edicao.texto}
                                      onChange={(e) => setEdicao({...edicao, texto: e.target.value})}/>
                        </FormGroup>
                        {edicaoOfensiva && <div className="aviso-linguagem mb-2">⚠ Modera a tua linguagem, por favor!</div>}
                        <button type="submit" className="btn-arcade btn-verde" disabled={edicaoOfensiva}>💾 GUARDAR</button>
                    </Form>
                </ModalBody>
            </Modal>
        </Container>
    );
}

export default PublicacaoDetalhe;
