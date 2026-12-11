import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Modal, ModalHeader, ModalBody } from "reactstrap";
import axios from "axios";
import { API, comCSRF, media, mensagemErro } from "../../api";
import { ESTADOS_JOGO, anoDe } from "../../utils";
import FormJogo from "../../components/FormJogo";

const CORES_ESTADO = {pendente: "#ffe600", aprovado: "#39ff14", rejeitado: "#ff3860"};

// Gestão do catálogo: aprovar sugestões dos estúdios, adicionar, editar e apagar jogos
function AdminJogos({ jogos, aoAlterar }) {

    const navigate = useNavigate();
    const [filtro, setFiltro] = useState("todos");
    const [pesquisa, setPesquisa] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [jogoEditado, setJogoEditado] = useState(null);

    const abrirFormulario = (jogo) => {
        setJogoEditado(jogo);
        setShowModal(true);
    };

    const toggleModal = () => {
        setShowModal(!showModal);
    };

    const aoGuardar = () => {
        setShowModal(false);
        aoAlterar();
    };

    const mudarEstado = (jogo, estado) => {
        axios.put(API + 'jogo/' + jogo.id + '/estado', {estado: estado}, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível alterar o estado.")));
    };

    const apagar = (jogo) => {
        if (!confirm("Apagar \"" + jogo.titulo + "\" do catálogo? As avaliações, publicações e eventos do jogo também serão apagados.")) {
            return;
        }
        axios.delete(API + 'jogo/' + jogo.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o jogo.")));
    };

    const texto = pesquisa.toLowerCase();
    const lista = [];
    for (const j of jogos) {
        if ((filtro === "todos" || j.estado === filtro) && (texto === "" || j.titulo.toLowerCase().includes(texto))) {
            lista.push(j);
        }
    }

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="d-flex flex-wrap align-items-center">
                    <button className={"filtro" + (filtro === "todos" ? " ativo" : "")} onClick={() => setFiltro("todos")}>Todos</button>
                    {Object.keys(ESTADOS_JOGO).map(e =>
                        <button key={e} className={"filtro" + (filtro === e ? " ativo" : "")} onClick={() => setFiltro(e)}>
                            {ESTADOS_JOGO[e]}
                        </button>
                    )}
                    <input className="form-control form-control-sm mb-1" style={{maxWidth: "220px"}} placeholder="🔍 Procurar..."
                           value={pesquisa} onChange={(e) => setPesquisa(e.target.value)}/>
                </div>
                <button className="btn-arcade" onClick={() => abrirFormulario(null)}>➕ ADICIONAR JOGO</button>
            </div>

            <div className="vidro p-2">
                <Table responsive className="tabela-admin mb-0">
                    <thead>
                        <tr><th>Jogo</th><th>Estúdio / Dev.</th><th>Ano</th><th>Estado</th><th>Avaliações</th><th></th></tr>
                    </thead>
                    <tbody>
                        {lista.map(j =>
                            <tr key={j.id}>
                                <td>
                                    <img src={media(j.capa)} width="30" height="40" className="miniatura object-fit-cover me-2" alt=""/>
                                    <b role="button" onClick={() => navigate("/jogo", {state: {id: j.id}})}>{j.titulo}</b>
                                </td>
                                <td>{j.estudio_info ? <span className="neon-ciano">🏢 {j.estudio_info.nome}</span> : j.desenvolvedor}</td>
                                <td>{anoDe(j.data_lancamento)}</td>
                                <td><span className="selo-tipo" style={{backgroundColor: CORES_ESTADO[j.estado]}}>{ESTADOS_JOGO[j.estado]}</span></td>
                                <td>{j.num_avaliacoes} ({j.media_avaliacoes}★)</td>
                                <td className="text-end">
                                    {j.estado !== "aprovado" &&
                                        <button className="btn-arcade btn-pequeno btn-verde me-1 mb-1" onClick={() => mudarEstado(j, "aprovado")}>✔ APROVAR</button>
                                    }
                                    {j.estado === "pendente" &&
                                        <button className="btn-arcade btn-pequeno btn-vermelho me-1 mb-1" onClick={() => mudarEstado(j, "rejeitado")}>✖ REJEITAR</button>
                                    }
                                    <button className="btn-arcade btn-pequeno btn-ciano me-1 mb-1" onClick={() => abrirFormulario(j)}>EDITAR</button>
                                    <button className="btn-arcade btn-pequeno btn-escuro mb-1" onClick={() => apagar(j)}>🗑️</button>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            </div>

            <Modal isOpen={showModal} toggle={toggleModal} size="lg">
                <ModalHeader toggle={toggleModal}>{jogoEditado ? "✏️ EDITAR " + jogoEditado.titulo.toUpperCase() : "➕ NOVO JOGO"}</ModalHeader>
                <ModalBody>
                    <FormJogo jogo={jogoEditado} aoGuardar={aoGuardar}/>
                </ModalBody>
            </Modal>
        </div>
    );
}

export default AdminJogos;
