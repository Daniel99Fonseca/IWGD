import { useState } from "react";
import { Modal, ModalHeader, ModalBody, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comCSRF, mensagemErro } from "../api";
import { MOTIVOS_DENUNCIA } from "../utils";

// Botão + janela modal para denunciar um conteúdo à administração.
// "campo" indica o tipo de conteúdo: publicacao, comentario, avaliacao ou mensagem
function BotaoDenunciar({ campo, id }) {

    const { user } = useUserContext();
    const [showModal, setShowModal] = useState(false);
    const [inputs, setInputs] = useState({motivo: "spam", descricao: ""});

    const toggleModal = () => {
        setShowModal(!showModal);
    };

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const denuncia = {...inputs, [campo]: id};
        axios.post(API + 'denuncias/', denuncia, comCSRF())
            .then(res => {
                alert(res.data.msg);
                setInputs({motivo: "spam", descricao: ""});
                toggleModal();
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível enviar a denúncia.")));
    };

    if (!user) {
        return null;
    }

    return (
        <>
            <button className="btn-link-neon texto-pequeno" title="Denunciar"
                    onClick={(e) => { e.stopPropagation(); toggleModal(); }}>⚑ Denunciar</button>

            <Modal isOpen={showModal} toggle={toggleModal}>
                <ModalHeader toggle={toggleModal}>⚑ DENUNCIAR CONTEÚDO</ModalHeader>
                <ModalBody>
                    <Form onSubmit={handleSubmit}>
                        <p className="texto-suave texto-pequeno">
                            A equipa de administração vai analisar a tua denúncia. Obrigado por ajudares
                            a manter a comunidade um sítio fixe para todos.
                        </p>
                        <FormGroup>
                            <Label className="rotulo">Motivo</Label>
                            <select name="motivo" className="form-select" value={inputs.motivo} onChange={handleChange}>
                                {Object.keys(MOTIVOS_DENUNCIA).map(m =>
                                    <option key={m} value={m}>{MOTIVOS_DENUNCIA[m]}</option>
                                )}
                            </select>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Detalhes (opcional)</Label>
                            <textarea name="descricao" className="form-control" rows="3" maxLength="500"
                                      value={inputs.descricao} onChange={handleChange}/>
                        </FormGroup>
                        <button type="submit" className="btn-arcade btn-vermelho">ENVIAR DENÚNCIA</button>
                    </Form>
                </ModalBody>
            </Modal>
        </>
    );
}

export default BotaoDenunciar;
