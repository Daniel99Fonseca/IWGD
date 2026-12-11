import { useEffect, useState } from "react";
import { Form, FormGroup, Label, Row, Col } from "reactstrap";
import axios from "axios";
import { API, comSessao, comCSRF, comFicheiros, media, mensagemErro } from "../api";

// Formulário para adicionar / editar um jogo. É usado pelo administrador
// (o jogo entra logo no catálogo) e pelos estúdios (o jogo fica pendente).
function FormJogo({ jogo, desenvolvedorPadrao, aoGuardar }) {

    const [generos, setGeneros] = useState([]);
    const [plataformas, setPlataformas] = useState([]);
    const [inputs, setInputs] = useState({
        titulo: jogo ? jogo.titulo : "",
        descricao: jogo ? jogo.descricao : "",
        desenvolvedor: jogo ? jogo.desenvolvedor : (desenvolvedorPadrao ? desenvolvedorPadrao : ""),
        data_lancamento: jogo ? jogo.data_lancamento : "",
        generos: jogo ? jogo.generos : [],
        plataformas: jogo ? jogo.plataformas : [],
    });
    const [capa, setCapa] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(jogo ? media(jogo.capa) : "");
    const [erro, setErro] = useState("");
    const [aGuardar, setAGuardar] = useState(false);

    useEffect(() => {
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
        axios.get(API + 'plataformas/', comSessao).then(res => setPlataformas(res.data));
    }, []);

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    // Acrescenta ou retira um id da lista de géneros / plataformas escolhidos
    const alternar = (campo, id) => {
        const lista = [];
        let existia = false;
        for (const x of inputs[campo]) {
            if (x === id) {
                existia = true;
            } else {
                lista.push(x);
            }
        }
        if (!existia) {
            lista.push(id);
        }
        setInputs({...inputs, [campo]: lista});
    };

    const handleImageSelection = (e) => {
        e.preventDefault();
        const image = e.target.files[0];
        if (image) {
            setCapa(image);
            setPreviewUrl(URL.createObjectURL(image));
        } else {
            setCapa(null);
            setPreviewUrl(jogo ? media(jogo.capa) : "");
        }
    };

    // Depois de guardar os dados, se foi escolhida uma capa, envia-a (multipart)
    const enviarCapa = (jogoGuardado) => {
        if (capa) {
            axios.put(API + 'jogo/' + jogoGuardado.id + '/capa', {capa: capa}, comFicheiros())
                .then(res => aoGuardar(res.data))
                .catch(err => {
                    setAGuardar(false);
                    setErro(mensagemErro(err, "O jogo foi guardado, mas a capa não foi carregada."));
                });
        } else {
            aoGuardar(jogoGuardado);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputs.generos.length === 0 || inputs.plataformas.length === 0) {
            setErro("Escolhe pelo menos um género e uma plataforma.");
            return;
        }
        setErro("");
        setAGuardar(true);
        const pedido = jogo ?
            axios.put(API + 'jogo/' + jogo.id, inputs, comCSRF()) :
            axios.post(API + 'jogos/', inputs, comCSRF());
        pedido
            .then(res => enviarCapa(res.data))
            .catch(err => {
                setAGuardar(false);
                setErro(mensagemErro(err, "Verifica os dados do jogo (todos os campos são obrigatórios)."));
            });
    };

    return (
        <Form onSubmit={handleSubmit}>
            <Row>
                <Col md="8">
                    <FormGroup>
                        <Label className="rotulo">Título</Label>
                        <input name="titulo" className="form-control" maxLength="150" required
                               value={inputs.titulo} onChange={handleChange}/>
                    </FormGroup>
                    <Row>
                        <Col sm="7">
                            <FormGroup>
                                <Label className="rotulo">Desenvolvedor</Label>
                                <input name="desenvolvedor" className="form-control" maxLength="100" required
                                       value={inputs.desenvolvedor} onChange={handleChange}/>
                            </FormGroup>
                        </Col>
                        <Col sm="5">
                            <FormGroup>
                                <Label className="rotulo">Data de lançamento</Label>
                                <input name="data_lancamento" type="date" className="form-control" required
                                       value={inputs.data_lancamento} onChange={handleChange}/>
                            </FormGroup>
                        </Col>
                    </Row>
                    <FormGroup>
                        <Label className="rotulo">Descrição</Label>
                        <textarea name="descricao" className="form-control" rows="4" required
                                  value={inputs.descricao} onChange={handleChange}/>
                    </FormGroup>
                </Col>
                <Col md="4">
                    <Label className="rotulo">Capa</Label>
                    <div className="caixa-capa mb-2">
                        {previewUrl && <img src={previewUrl} alt="Capa" className="object-fit-cover"/>}
                    </div>
                    <input type="file" accept="image/*" className="form-control form-control-sm"
                           onChange={handleImageSelection}/>
                </Col>
            </Row>
            <Row className="mt-2">
                <Col sm="7">
                    <Label className="rotulo">Géneros</Label>
                    <div className="lista-verificacao">
                        {generos.map(g =>
                            <FormGroup check key={g.id}>
                                <Label check>
                                    <input type="checkbox" className="form-check-input"
                                           checked={inputs.generos.includes(g.id)}
                                           onChange={() => alternar("generos", g.id)}/>
                                    {" "}{g.icone} {g.nome}
                                </Label>
                            </FormGroup>
                        )}
                    </div>
                </Col>
                <Col sm="5">
                    <Label className="rotulo">Plataformas</Label>
                    <div className="lista-verificacao">
                        {plataformas.map(p =>
                            <FormGroup check key={p.id}>
                                <Label check>
                                    <input type="checkbox" className="form-check-input"
                                           checked={inputs.plataformas.includes(p.id)}
                                           onChange={() => alternar("plataformas", p.id)}/>
                                    {" "}{p.nome}
                                </Label>
                            </FormGroup>
                        )}
                    </div>
                </Col>
            </Row>
            {erro && <div className="alerta-neon alerta-erro mt-3">{erro}</div>}
            <button type="submit" className="btn-arcade btn-verde mt-3" disabled={aGuardar}>
                {aGuardar ? "A GUARDAR..." : "💾 GUARDAR JOGO"}
            </button>
        </Form>
    );
}

export default FormJogo;
