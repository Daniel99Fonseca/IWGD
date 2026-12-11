import { useEffect, useState } from "react";
import { Row, Col, Form, FormGroup, Label, Table } from "reactstrap";
import axios from "axios";
import { API, comSessao, comCSRF, mensagemErro } from "../../api";

const GENERO_VAZIO = {nome: "", descricao: "", cor: "#00f0ff", icone: "🎮"};

// Gestão dos géneros (com cor neon e ícone) e das plataformas
function AdminGeneros() {

    const [generos, setGeneros] = useState([]);
    const [plataformas, setPlataformas] = useState([]);
    const [inputs, setInputs] = useState(GENERO_VAZIO);
    const [emEdicao, setEmEdicao] = useState(null);       // id do género a editar (ou null)
    const [novaPlataforma, setNovaPlataforma] = useState("");

    const carregar = () => {
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
        axios.get(API + 'plataformas/', comSessao).then(res => setPlataformas(res.data));
    };

    useEffect(() => {
        carregar();
    }, []);

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const editar = (genero) => {
        setEmEdicao(genero.id);
        setInputs({nome: genero.nome, descricao: genero.descricao, cor: genero.cor, icone: genero.icone});
    };

    const cancelar = () => {
        setEmEdicao(null);
        setInputs(GENERO_VAZIO);
    };

    const guardarGenero = (e) => {
        e.preventDefault();
        const pedido = emEdicao ?
            axios.put(API + 'genero/' + emEdicao, inputs, comCSRF()) :
            axios.post(API + 'generos/', inputs, comCSRF());
        pedido
            .then(() => {
                cancelar();
                carregar();
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível guardar o género.")));
    };

    const apagarGenero = (genero) => {
        if (!confirm("Apagar o género \"" + genero.nome + "\"? As salas e publicações desse género também serão apagadas.")) {
            return;
        }
        axios.delete(API + 'genero/' + genero.id, comCSRF())
            .then(() => carregar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o género.")));
    };

    const adicionarPlataforma = (e) => {
        e.preventDefault();
        if (novaPlataforma.trim() === "") {
            return;
        }
        axios.post(API + 'plataformas/', {nome: novaPlataforma}, comCSRF())
            .then(() => {
                setNovaPlataforma("");
                carregar();
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível adicionar a plataforma.")));
    };

    const apagarPlataforma = (plataforma) => {
        if (!confirm("Apagar a plataforma \"" + plataforma.nome + "\"?")) {
            return;
        }
        axios.delete(API + 'plataforma/' + plataforma.id, comCSRF())
            .then(() => carregar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a plataforma.")));
    };

    return (
        <Row>
            <Col lg="8" className="mb-4">
                <div className="vidro mb-3">
                    <h2 className="titulo-seccao">{emEdicao ? "✏️ EDITAR GÉNERO" : "➕ NOVO GÉNERO"}</h2>
                    <Form onSubmit={guardarGenero}>
                        <Row>
                            <Col sm="5">
                                <FormGroup>
                                    <Label className="rotulo">Nome</Label>
                                    <input name="nome" className="form-control" required maxLength="50"
                                           value={inputs.nome} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                            <Col sm="3" xs="6">
                                <FormGroup>
                                    <Label className="rotulo">Cor neon</Label>
                                    <input name="cor" type="color" className="form-control form-control-color w-100"
                                           value={inputs.cor} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                            <Col sm="4" xs="6">
                                <FormGroup>
                                    <Label className="rotulo">Ícone (emoji)</Label>
                                    <input name="icone" className="form-control" maxLength="8"
                                           value={inputs.icone} onChange={handleChange}/>
                                </FormGroup>
                            </Col>
                        </Row>
                        <FormGroup>
                            <Label className="rotulo">Descrição</Label>
                            <input name="descricao" className="form-control" maxLength="300"
                                   value={inputs.descricao} onChange={handleChange}/>
                        </FormGroup>
                        <span className="badge-genero me-3" style={{color: inputs.cor, borderColor: inputs.cor}}>
                            {inputs.icone} {inputs.nome ? inputs.nome : "Pré-visualização"}
                        </span>
                        <button type="submit" className="btn-arcade btn-verde btn-pequeno me-2">💾 GUARDAR</button>
                        {emEdicao && <button type="button" className="btn-arcade btn-escuro btn-pequeno" onClick={cancelar}>CANCELAR</button>}
                    </Form>
                </div>

                <div className="vidro p-2">
                    <Table responsive className="tabela-admin mb-0">
                        <thead>
                            <tr><th>Género</th><th>Descrição</th><th>Jogos</th><th>Salas</th><th></th></tr>
                        </thead>
                        <tbody>
                            {generos.map(g =>
                                <tr key={g.id}>
                                    <td><span className="badge-genero" style={{color: g.cor, borderColor: g.cor}}>{g.icone} {g.nome}</span></td>
                                    <td className="texto-pequeno">{g.descricao}</td>
                                    <td>{g.num_jogos}</td>
                                    <td>{g.num_salas}</td>
                                    <td className="text-end">
                                        <button className="btn-arcade btn-pequeno btn-ciano me-1 mb-1" onClick={() => editar(g)}>EDITAR</button>
                                        <button className="btn-arcade btn-pequeno btn-escuro mb-1" onClick={() => apagarGenero(g)}>🗑️</button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            </Col>

            <Col lg="4">
                <div className="vidro">
                    <h2 className="titulo-seccao">🕹️ PLATAFORMAS</h2>
                    <form className="d-flex gap-2 mb-3" onSubmit={adicionarPlataforma}>
                        <input className="form-control form-control-sm" placeholder="Nova plataforma..." maxLength="50"
                               value={novaPlataforma} onChange={(e) => setNovaPlataforma(e.target.value)}/>
                        <button type="submit" className="btn-arcade btn-pequeno">➕</button>
                    </form>
                    {plataformas.map(p =>
                        <div key={p.id} className="d-flex justify-content-between align-items-center mb-2">
                            <span className="chip">{p.nome}</span>
                            <button className="btn-link-neon texto-pequeno" onClick={() => apagarPlataforma(p)}>✖ apagar</button>
                        </div>
                    )}
                </div>
            </Col>
        </Row>
    );
}

export default AdminGeneros;
