import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Form, FormGroup, Label, Modal, ModalHeader, ModalBody, Table } from "reactstrap";
import axios from "axios";
import { API, comCSRF, comFicheiros, mensagemErro } from "../../api";
import { TIPOS_EVENTO, formatarDataHora } from "../../utils";

const EVENTO_VAZIO = {jogo: "", titulo: "", descricao: "", tipo: "torneio", data_inicio: "", local: "Online", vagas: 0};

// Eventos anunciados pelo estúdio (torneios, lançamentos, lives...)
function EstudioEventos({ eventos, jogos, aoAlterar }) {

    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [inputs, setInputs] = useState(EVENTO_VAZIO);
    const [imagem, setImagem] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [erro, setErro] = useState("");

    const toggleModal = () => {
        setInputs(EVENTO_VAZIO);
        setImagem(null);
        setPreviewUrl("");
        setErro("");
        setShowModal(!showModal);
    };

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const handleImageSelection = (e) => {
        e.preventDefault();
        const image = e.target.files[0];
        if (image) {
            setImagem(image);
            setPreviewUrl(URL.createObjectURL(image));
        } else {
            setImagem(null);
            setPreviewUrl("");
        }
    };

    const terminar = () => {
        setShowModal(false);
        aoAlterar();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post(API + 'eventos/', inputs, comCSRF())
            .then(res => {
                if (imagem) {
                    axios.put(API + 'evento/' + res.data.id + '/imagem', {imagem: imagem}, comFicheiros())
                        .then(() => terminar())
                        .catch(() => terminar());
                } else {
                    terminar();
                }
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível criar o evento. Verifica os campos.")));
    };

    const apagar = (evento) => {
        if (!confirm("Cancelar e apagar o evento \"" + evento.titulo + "\"?")) {
            return;
        }
        axios.delete(API + 'evento/' + evento.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o evento.")));
    };

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <p className="texto-suave mb-0">Anuncia torneios, lançamentos e lives dos teus jogos à comunidade.</p>
                <button className="btn-arcade" onClick={toggleModal} disabled={jogos.length === 0}>➕ NOVO EVENTO</button>
            </div>

            {eventos.length === 0 ?
                <p className="texto-suave">Ainda não anunciaste eventos.</p>
                :
                <div className="vidro p-2">
                    <Table responsive className="tabela-admin mb-0">
                        <thead>
                            <tr><th>Evento</th><th>Tipo</th><th>Jogo</th><th>Data</th><th>Inscritos</th><th></th></tr>
                        </thead>
                        <tbody>
                            {eventos.map(ev =>
                                <tr key={ev.id}>
                                    <td><b>{ev.titulo}</b></td>
                                    <td>{TIPOS_EVENTO[ev.tipo]}</td>
                                    <td>{ev.jogo_info.titulo}</td>
                                    <td className="data-evento">{formatarDataHora(ev.data_inicio)}</td>
                                    <td>{ev.num_inscritos}{ev.vagas > 0 && " / " + ev.vagas}</td>
                                    <td className="text-end">
                                        <button className="btn-arcade btn-pequeno btn-escuro me-1 mb-1"
                                                onClick={() => navigate("/evento", {state: {id: ev.id}})}>VER</button>
                                        <button className="btn-arcade btn-pequeno btn-vermelho mb-1" onClick={() => apagar(ev)}>APAGAR</button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            }

            <Modal isOpen={showModal} toggle={toggleModal} size="lg">
                <ModalHeader toggle={toggleModal}>📅 NOVO EVENTO</ModalHeader>
                <ModalBody>
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md="6">
                                <FormGroup>
                                    <Label className="rotulo">Jogo</Label>
                                    <select name="jogo" className="form-select" required value={inputs.jogo} onChange={handleChange}>
                                        <option value="">— Escolhe um jogo —</option>
                                        {jogos.map(j => <option key={j.id} value={j.id}>{j.titulo}</option>)}
                                    </select>
                                </FormGroup>
                            </Col>
                            <Col md="6">
                                <FormGroup>
                                    <Label className="rotulo">Tipo</Label>
                                    <select name="tipo" className="form-select" value={inputs.tipo} onChange={handleChange}>
                                        {Object.keys(TIPOS_EVENTO).map(t => <option key={t} value={t}>{TIPOS_EVENTO[t]}</option>)}
                                    </select>
                                </FormGroup>
                            </Col>
                        </Row>
                        <FormGroup>
                            <Label className="rotulo">Título</Label>
                            <input name="titulo" className="form-control" required maxLength="150"
                                   value={inputs.titulo} onChange={handleChange}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Descrição</Label>
                            <textarea name="descricao" className="form-control" rows="3" required
                                      value={inputs.descricao} onChange={handleChange}/>
                        </FormGroup>
                        <Row>
                            <Col md="5">
                                <FormGroup>
                                    <Label className="rotulo">Data e hora</Label>
                                    <input name="data_inicio" type="datetime-local" className="form-control" required
                                           value={inputs.data_inicio} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                            <Col md="4">
                                <FormGroup>
                                    <Label className="rotulo">Local</Label>
                                    <input name="local" className="form-control" maxLength="150"
                                           value={inputs.local} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                            <Col md="3">
                                <FormGroup>
                                    <Label className="rotulo">Vagas (0 = ∞)</Label>
                                    <input name="vagas" type="number" min="0" className="form-control"
                                           value={inputs.vagas} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                        </Row>
                        <FormGroup>
                            <Label className="rotulo">Banner (opcional)</Label>
                            <input type="file" accept="image/*" className="form-control" onChange={handleImageSelection}/>
                            {previewUrl && <img src={previewUrl} className="banner-evento mt-2" alt="Banner"/>}
                        </FormGroup>
                        {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                        <button type="submit" className="btn-arcade btn-verde">📢 ANUNCIAR EVENTO</button>
                    </Form>
                </ModalBody>
            </Modal>
        </div>
    );
}

export default EstudioEventos;
