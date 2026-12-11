import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Modal, ModalHeader, ModalBody, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, comFicheiros, media, mensagemErro } from "../api";
import { TIPOS_EVENTO, formatarDataHora, temLinguagemOfensiva } from "../utils";
import Carregando from "../components/Carregando";
import CabecalhoPerfil from "../components/CabecalhoPerfil";
import GrelhaColecao from "../components/GrelhaColecao";
import ListaAvaliacoes from "../components/ListaAvaliacoes";
import CartaoPublicacao from "../components/CartaoPublicacao";

// Perfil do próprio utilizador (rota protegida)
function Perfil() {

    const navigate = useNavigate();
    const { user, setUser } = useUserContext();

    const [dados, setDados] = useState(null);
    const [inscricoes, setInscricoes] = useState([]);
    const [separador, setSeparador] = useState("colecao");

    // edição do perfil (avatar + bio), como no exemplo do perfil com imagem dos slides
    const [showModal, setShowModal] = useState(false);
    const [bio, setBio] = useState("");
    const [image, setImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const carregar = () => {
        axios.get(API + 'utilizador/' + user.username, comSessao).then(res => setDados(res.data));
        axios.get(API + 'inscricoes/', comSessao).then(res => setInscricoes(res.data));
    };

    useEffect(() => {
        carregar();
    }, []);

    if (dados === null) {
        return <Carregando/>;
    }

    const toggleModal = () => {
        setBio(user.bio);
        setImage(null);
        setPreviewUrl("");
        setShowModal(!showModal);
    };

    const handleImageSelection = (e) => {
        e.preventDefault();
        const imagem = e.target.files[0];
        if (imagem) {
            setImage(imagem);
            setPreviewUrl(URL.createObjectURL(imagem));
        } else {
            setImage(null);
            setPreviewUrl("");
        }
    };

    const handleUpload = (e) => {
        e.preventDefault();
        const updatedProfile = {user: user.id, tipo: user.tipo, bio: bio};
        if (image) {
            updatedProfile.avatar = image;
        }
        axios.put(API + 'perfil/', updatedProfile, comFicheiros())
            .then(res => {
                setUser(res.data);
                setShowModal(false);
                carregar();
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível atualizar o perfil.")));
    };

    // ---------- Coleção ----------
    const mudarEstado = (favorito, estado) => {
        axios.put(API + 'favorito/' + favorito.id, {estado: estado}, comCSRF())
            .then(res => setDados({...dados, favoritos: dados.favoritos.map(f => f.id === res.data.id ? res.data : f)}))
            .catch(err => alert(mensagemErro(err, "Não foi possível alterar o estado.")));
    };

    const remover = (favorito) => {
        if (!confirm("Remover " + favorito.jogo_info.titulo + " da tua coleção?")) {
            return;
        }
        axios.delete(API + 'favorito/' + favorito.id, comCSRF())
            .then(() => {
                const restantes = [];
                for (const f of dados.favoritos) {
                    if (f.id !== favorito.id) {
                        restantes.push(f);
                    }
                }
                setDados({...dados, favoritos: restantes});
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível remover o jogo.")));
    };

    const cancelarInscricao = (inscricao) => {
        axios.post(API + 'evento/' + inscricao.evento + '/inscricao', {}, comCSRF())
            .then(() => axios.get(API + 'inscricoes/', comSessao).then(res => setInscricoes(res.data)))
            .catch(err => alert(mensagemErro(err, "Não foi possível cancelar a inscrição.")));
    };

    const atualizarPublicacao = (nova) => {
        setDados({...dados, publicacoes: dados.publicacoes.map(p => p.id === nova.id ? nova : p)});
    };

    const numeros = [
        {label: "JOGOS", valor: dados.favoritos.length},
        {label: "AVALIAÇÕES", valor: dados.avaliacoes.length},
        {label: "POSTS", valor: dados.publicacoes.length},
    ];

    return (
        <Container className="conteudo">
            <CabecalhoPerfil utilizador={user} numeros={numeros}>
                <button className="btn-arcade btn-pequeno me-2" onClick={toggleModal}>✏️ EDITAR PERFIL</button>
                {user.estudio &&
                    <button className="btn-arcade btn-pequeno btn-ciano me-2" onClick={() => navigate("/painel-estudio")}>🏢 PAINEL DO ESTÚDIO</button>
                }
                {user.is_staff &&
                    <button className="btn-arcade btn-pequeno btn-vermelho" onClick={() => navigate("/administracao")}>🛡️ ADMINISTRAÇÃO</button>
                }
            </CabecalhoPerfil>

            <div className="separadores">
                <button className={"separador" + (separador === "colecao" ? " ativo" : "")}
                        onClick={() => setSeparador("colecao")}>🎮 A MINHA COLEÇÃO</button>
                <button className={"separador" + (separador === "avaliacoes" ? " ativo" : "")}
                        onClick={() => setSeparador("avaliacoes")}>⭐ AVALIAÇÕES</button>
                <button className={"separador" + (separador === "publicacoes" ? " ativo" : "")}
                        onClick={() => setSeparador("publicacoes")}>💬 PUBLICAÇÕES</button>
                <button className={"separador" + (separador === "eventos" ? " ativo" : "")}
                        onClick={() => setSeparador("eventos")}>📅 EVENTOS ({inscricoes.length})</button>
            </div>

            {separador === "colecao" &&
                <>
                    {dados.favoritos.length === 0 &&
                        <div className="alerta-neon">
                            A tua coleção está vazia. Visita o <span role="button" className="neon-amarelo"
                            onClick={() => navigate("/jogos")}>catálogo</span> e marca os jogos que queres jogar, que estás a jogar ou que já jogaste.
                        </div>
                    }
                    <GrelhaColecao favoritos={dados.favoritos} editavel={true} aoMudarEstado={mudarEstado} aoRemover={remover}/>
                </>
            }

            {separador === "avaliacoes" && <ListaAvaliacoes avaliacoes={dados.avaliacoes}/>}

            {separador === "publicacoes" &&
                <div>
                    <button className="btn-arcade mb-3" onClick={() => navigate("/nova-publicacao")}>✏️ NOVA PUBLICAÇÃO</button>
                    {dados.publicacoes.length === 0 && <p className="texto-suave">Ainda não publicaste nada.</p>}
                    {dados.publicacoes.map(p =>
                        <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                    )}
                </div>
            }

            {separador === "eventos" &&
                <Row>
                    {inscricoes.length === 0 && <p className="texto-suave">Não estás inscrito em nenhum evento.</p>}
                    {inscricoes.map(i =>
                        <Col md="6" className="mb-3" key={i.id}>
                            <div className="cartao-publicacao d-flex gap-3 align-items-center">
                                <img src={media(i.evento_info.jogo.capa)} width="50" height="66" className="miniatura object-fit-cover" alt=""/>
                                <div className="flex-grow-1" role="button" onClick={() => navigate("/evento", {state: {id: i.evento}})}>
                                    <div className="data-evento">{formatarDataHora(i.evento_info.data_inicio)}</div>
                                    <div className="fw-bold">{i.evento_info.titulo}</div>
                                    <div className="texto-pequeno texto-suave">{TIPOS_EVENTO[i.evento_info.tipo]} · {i.evento_info.jogo.titulo}</div>
                                </div>
                                {!i.evento_info.comecou &&
                                    <button className="btn-arcade btn-pequeno btn-vermelho" onClick={() => cancelarInscricao(i)}>CANCELAR</button>
                                }
                            </div>
                        </Col>
                    )}
                </Row>
            }

            <Modal isOpen={showModal} toggle={toggleModal}>
                <ModalHeader toggle={toggleModal}>✏️ EDITAR PERFIL</ModalHeader>
                <ModalBody>
                    <Form onSubmit={handleUpload}>
                        <FormGroup className="text-center">
                            <img src={previewUrl ? previewUrl : media(user.avatar)} width="120" height="120"
                                 className="avatar avatar-grande mb-2 object-fit-cover" alt="Avatar"/>
                            <input type="file" accept="image/*" className="form-control" onChange={handleImageSelection}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Biografia</Label>
                            <textarea className="form-control" rows="3" maxLength="300" value={bio}
                                      placeholder="Que jogos te definem?" onChange={(e) => setBio(e.target.value)}/>
                            {temLinguagemOfensiva(bio) && <div className="aviso-linguagem mt-1">⚠ Modera a tua linguagem, por favor!</div>}
                        </FormGroup>
                        <button type="submit" className="btn-arcade btn-verde" disabled={temLinguagemOfensiva(bio)}>💾 GUARDAR</button>
                    </Form>
                </ModalBody>
            </Modal>
        </Container>
    );
}

export default Perfil;
