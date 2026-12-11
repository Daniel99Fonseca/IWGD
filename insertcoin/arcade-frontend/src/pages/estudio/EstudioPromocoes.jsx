import { useState } from "react";
import moment from "moment";
import { Row, Col, Form, FormGroup, Label, Table } from "reactstrap";
import axios from "axios";
import { API, comCSRF, mensagemErro } from "../../api";
import { formatarData } from "../../utils";

// Promoções: um estúdio destaca um dos seus jogos na secção de um género
function EstudioPromocoes({ promocoes, jogos, aoAlterar }) {

    const vazio = {jogo: "", genero: "", slogan: "", data_inicio: moment().format("YYYY-MM-DD"), data_fim: ""};
    const [inputs, setInputs] = useState(vazio);
    const [erro, setErro] = useState("");

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const escolherJogo = (e) => {
        // ao mudar de jogo, o género escolhido deixa de ser válido
        setInputs({...inputs, jogo: e.target.value, genero: ""});
    };

    // Géneros do jogo escolhido (só se pode promover o jogo num dos seus géneros)
    let generosDoJogo = [];
    for (const j of jogos) {
        if (String(j.id) === inputs.jogo) {
            generosDoJogo = j.generos_info;
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post(API + 'promocoes/', inputs, comCSRF())
            .then(() => {
                setInputs(vazio);
                setErro("");
                aoAlterar();
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível criar a promoção. Verifica os campos.")));
    };

    const apagar = (promocao) => {
        if (!confirm("Terminar e apagar esta promoção?")) {
            return;
        }
        axios.delete(API + 'promocao/' + promocao.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a promoção.")));
    };

    return (
        <Row>
            <Col lg="5" className="mb-4">
                <div className="vidro borda-amarela">
                    <h2 className="titulo-seccao">★ NOVA PROMOÇÃO</h2>
                    <p className="texto-pequeno texto-suave">
                        O jogo aparece em destaque no topo da página do género escolhido (e na página inicial)
                        durante o período indicado.
                    </p>
                    {jogos.length === 0 ?
                        <p className="neon-amarelo">Precisas de ter pelo menos um jogo aprovado.</p>
                        :
                        <Form onSubmit={handleSubmit}>
                            <FormGroup>
                                <Label className="rotulo">Jogo</Label>
                                <select name="jogo" className="form-select" required value={inputs.jogo} onChange={escolherJogo}>
                                    <option value="">— Escolhe um jogo —</option>
                                    {jogos.map(j => <option key={j.id} value={j.id}>{j.titulo}</option>)}
                                </select>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Secção (género)</Label>
                                <select name="genero" className="form-select" required value={inputs.genero} onChange={handleChange}>
                                    <option value="">— Escolhe um género —</option>
                                    {generosDoJogo.map(g => <option key={g.id} value={g.id}>{g.icone} {g.nome}</option>)}
                                </select>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Slogan</Label>
                                <input name="slogan" className="form-control" required maxLength="150"
                                       placeholder="Ex.: Acelera para o futuro!" value={inputs.slogan} onChange={handleChange}/>
                            </FormGroup>
                            <Row>
                                <Col xs="6">
                                    <FormGroup>
                                        <Label className="rotulo">Início</Label>
                                        <input name="data_inicio" type="date" className="form-control" required
                                               value={inputs.data_inicio} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                                <Col xs="6">
                                    <FormGroup>
                                        <Label className="rotulo">Fim</Label>
                                        <input name="data_fim" type="date" className="form-control" required
                                               value={inputs.data_fim} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                            </Row>
                            {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                            <button type="submit" className="btn-arcade">★ PROMOVER</button>
                        </Form>
                    }
                </div>
            </Col>
            <Col lg="7">
                <h2 className="titulo-seccao">AS MINHAS PROMOÇÕES</h2>
                {promocoes.length === 0 ?
                    <p className="texto-suave">Ainda não criaste promoções.</p>
                    :
                    <div className="vidro p-2">
                        <Table responsive className="tabela-admin mb-0">
                            <thead>
                                <tr><th>Jogo</th><th>Género</th><th>Slogan</th><th>Período</th><th></th></tr>
                            </thead>
                            <tbody>
                                {promocoes.map(p =>
                                    <tr key={p.id}>
                                        <td><b>{p.jogo_info.titulo}</b></td>
                                        <td style={{color: p.genero_info.cor}}>{p.genero_info.icone} {p.genero_info.nome}</td>
                                        <td>“{p.slogan}”</td>
                                        <td>
                                            {formatarData(p.data_inicio)} → {formatarData(p.data_fim)}
                                            {p.ativa && <span className="selo-tipo ms-1" style={{backgroundColor: "#39ff14"}}>ATIVA</span>}
                                        </td>
                                        <td><button className="btn-arcade btn-pequeno btn-vermelho" onClick={() => apagar(p)}>APAGAR</button></td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                }
            </Col>
        </Row>
    );
}

export default EstudioPromocoes;
