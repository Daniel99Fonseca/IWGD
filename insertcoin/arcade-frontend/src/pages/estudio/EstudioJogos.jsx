import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Modal, ModalHeader, ModalBody } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../../UserProvider";
import { API, comCSRF, media, mensagemErro } from "../../api";
import { ESTADOS_JOGO, formatarData } from "../../utils";
import FormJogo from "../../components/FormJogo";
import Estrelas from "../../components/Estrelas";

const CORES_ESTADO = {pendente: "#ffe600", aprovado: "#39ff14", rejeitado: "#ff3860"};

function EstudioJogos({ jogos, aoAlterar }) {

    const navigate = useNavigate();
    const { user } = useUserContext();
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

    const apagar = (jogo) => {
        if (!confirm("Apagar o jogo \"" + jogo.titulo + "\"? Todas as avaliações e publicações associadas serão apagadas.")) {
            return;
        }
        axios.delete(API + 'jogo/' + jogo.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o jogo.")));
    };

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <p className="texto-suave mb-0">
                    Os jogos que sugeres ficam pendentes até a administração os aprovar para o catálogo.
                </p>
                <button className="btn-arcade" onClick={() => abrirFormulario(null)}>➕ SUGERIR JOGO</button>
            </div>

            {jogos.length === 0 ?
                <p className="texto-suave">Ainda não sugeriste nenhum jogo.</p>
                :
                <div className="vidro p-2">
                    <Table responsive className="tabela-admin mb-0">
                        <thead>
                            <tr><th>Jogo</th><th>Estado</th><th>Lançamento</th><th>Avaliação</th><th>Coleções</th><th></th></tr>
                        </thead>
                        <tbody>
                            {jogos.map(j =>
                                <tr key={j.id}>
                                    <td>
                                        <img src={media(j.capa)} width="36" height="48" className="miniatura object-fit-cover me-2" alt=""/>
                                        <b>{j.titulo}</b>
                                    </td>
                                    <td><span className="selo-tipo" style={{backgroundColor: CORES_ESTADO[j.estado]}}>{ESTADOS_JOGO[j.estado]}</span></td>
                                    <td>{formatarData(j.data_lancamento)}</td>
                                    <td><Estrelas nota={j.media_avaliacoes}/> ({j.num_avaliacoes})</td>
                                    <td>❤ {j.num_favoritos}</td>
                                    <td className="text-end">
                                        <button className="btn-arcade btn-pequeno btn-escuro me-1 mb-1" onClick={() => navigate("/jogo", {state: {id: j.id}})}>VER</button>
                                        <button className="btn-arcade btn-pequeno btn-ciano me-1 mb-1" onClick={() => abrirFormulario(j)}>EDITAR</button>
                                        {j.estado === "aprovado" &&
                                            <button className="btn-arcade btn-pequeno me-1 mb-1"
                                                    onClick={() => navigate("/nova-publicacao", {state: {tipo: "atualizacao", jogo: j.id}})}>
                                                📢 ATUALIZAÇÃO
                                            </button>
                                        }
                                        <button className="btn-arcade btn-pequeno btn-vermelho mb-1" onClick={() => apagar(j)}>APAGAR</button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            }

            <Modal isOpen={showModal} toggle={toggleModal} size="lg">
                <ModalHeader toggle={toggleModal}>{jogoEditado ? "✏️ EDITAR " + jogoEditado.titulo.toUpperCase() : "➕ SUGERIR JOGO"}</ModalHeader>
                <ModalBody>
                    <FormJogo jogo={jogoEditado} desenvolvedorPadrao={user.estudio.nome} aoGuardar={aoGuardar}/>
                </ModalBody>
            </Modal>
        </div>
    );
}

export default EstudioJogos;
