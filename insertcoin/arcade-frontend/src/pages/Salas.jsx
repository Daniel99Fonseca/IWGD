import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Modal, ModalHeader, ModalBody, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, mensagemErro } from "../api";
import { temLinguagemOfensiva } from "../utils";
import Carregando from "../components/Carregando";
import CartaoSala from "../components/CartaoSala";

const SALA_VAZIA = {nome: "", descricao: "", genero: "", jogo: ""};

function Salas() {

    const navigate = useNavigate();
    const { user } = useUserContext();

    const [salas, setSalas] = useState(null);
    const [generos, setGeneros] = useState([]);
    const [jogos, setJogos] = useState([]);
    const [filtroGenero, setFiltroGenero] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [inputs, setInputs] = useState(SALA_VAZIA);
    const [erro, setErro] = useState("");

    useEffect(() => {
        axios.get(API + 'chats/', comSessao).then(res => setSalas(res.data));
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
        axios.get(API + 'jogos/', comSessao).then(res => setJogos(res.data));
    }, []);

    if (salas === null) {
        return <Carregando/>;
    }

    const toggleModal = () => {
        setInputs(SALA_VAZIA);
        setErro("");
        setShowModal(!showModal);
    };

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const ofensivo = temLinguagemOfensiva(inputs.nome) || temLinguagemOfensiva(inputs.descricao);

    const criarSala = (e) => {
        e.preventDefault();
        const sala = {
            ...inputs,
            genero: inputs.genero === "" ? null : inputs.genero,
            jogo: inputs.jogo === "" ? null : inputs.jogo,
        };
        axios.post(API + 'chats/', sala, comCSRF())
            .then(res => navigate("/sala", {state: {id: res.data.id}}))
            .catch(err => setErro(mensagemErro(err, "Não foi possível criar a sala.")));
    };

    const lista = [];
    for (const s of salas) {
        if (filtroGenero === "" || (s.genero_info && String(s.genero_info.id) === filtroGenero)) {
            lista.push(s);
        }
    }

    return (
        <Container className="conteudo">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <h1 className="titulo-pagina">🗨️ SALAS DE CONVERSA</h1>
                    <p className="texto-suave">Salas públicas em tempo (quase) real, organizadas por género e por jogo.</p>
                </div>
                {user ?
                    <button className="btn-arcade" onClick={toggleModal}>➕ CRIAR SALA</button>
                    :
                    <button className="btn-arcade" onClick={() => navigate("/login")}>INICIA SESSÃO PARA CONVERSAR</button>
                }
            </div>

            <div className="mb-3">
                <button className={"filtro" + (filtroGenero === "" ? " ativo" : "")} onClick={() => setFiltroGenero("")}>Todas</button>
                {generos.map(g =>
                    g.num_salas > 0 &&
                    <button key={g.id} className={"filtro" + (filtroGenero === String(g.id) ? " ativo" : "")}
                            onClick={() => setFiltroGenero(String(g.id))}>{g.icone} {g.nome}</button>
                )}
            </div>

            <Row>
                {lista.map(s =>
                    <Col md="6" lg="4" className="mb-4" key={s.id}><CartaoSala sala={s}/></Col>
                )}
            </Row>

            <Modal isOpen={showModal} toggle={toggleModal}>
                <ModalHeader toggle={toggleModal}>➕ NOVA SALA</ModalHeader>
                <ModalBody>
                    <Form onSubmit={criarSala}>
                        <FormGroup>
                            <Label className="rotulo">Nome da sala</Label>
                            <input name="nome" className="form-control" maxLength="100" required
                                   value={inputs.nome} onChange={handleChange}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Descrição</Label>
                            <input name="descricao" className="form-control" maxLength="300"
                                   value={inputs.descricao} onChange={handleChange}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Género</Label>
                            <select name="genero" className="form-select" value={inputs.genero} onChange={handleChange}>
                                <option value="">— Nenhum —</option>
                                {generos.map(g => <option key={g.id} value={g.id}>{g.icone} {g.nome}</option>)}
                            </select>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Jogo</Label>
                            <select name="jogo" className="form-select" value={inputs.jogo} onChange={handleChange}>
                                <option value="">— Nenhum —</option>
                                {jogos.map(j => <option key={j.id} value={j.id}>{j.titulo}</option>)}
                            </select>
                        </FormGroup>
                        {ofensivo && <div className="aviso-linguagem mb-2">⚠ Modera a tua linguagem, por favor!</div>}
                        {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                        <button type="submit" className="btn-arcade btn-verde" disabled={ofensivo}>CRIAR SALA</button>
                    </Form>
                </ModalBody>
            </Modal>
        </Container>
    );
}

export default Salas;
