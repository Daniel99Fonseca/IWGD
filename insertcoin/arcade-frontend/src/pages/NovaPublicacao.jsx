import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, comFicheiros, mensagemErro } from "../api";
import { TIPOS_PUBLICACAO, temLinguagemOfensiva } from "../utils";

function NovaPublicacao() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const inicial = location.state ? location.state : {};

    const estudioAprovado = user.estudio !== null && user.estudio.aprovado;

    const [jogos, setJogos] = useState([]);
    const [meusJogos, setMeusJogos] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [inputs, setInputs] = useState({
        tipo: inicial.tipo ? inicial.tipo : "discussao",
        titulo: "",
        texto: "",
        jogo: inicial.jogo ? String(inicial.jogo) : "",
        genero: inicial.genero ? String(inicial.genero) : "",
    });
    const [imagem, setImagem] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [erro, setErro] = useState("");

    useEffect(() => {
        axios.get(API + 'jogos/', comSessao).then(res => setJogos(res.data));
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
        if (estudioAprovado) {
            axios.get(API + 'estudio/jogos/', comSessao).then(res => {
                const aprovados = [];
                for (const j of res.data.jogos) {
                    if (j.estado === "aprovado") {
                        aprovados.push(j);
                    }
                }
                setMeusJogos(aprovados);
            });
        }
    }, [estudioAprovado]);

    // Tipos de publicação disponíveis para cada tipo de utilizador
    const tipos = ["discussao", "grupo"];
    if (estudioAprovado) {
        tipos.push("atualizacao");
    }
    if (user.is_staff) {
        tipos.push("anuncio");
    }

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

    const ofensivo = temLinguagemOfensiva(inputs.titulo) || temLinguagemOfensiva(inputs.texto);

    const irParaPublicacao = (publicacaoId) => {
        navigate("/publicacao", {state: {id: publicacaoId}});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (ofensivo) {
            return;
        }
        if (inputs.tipo === "atualizacao" && inputs.jogo === "") {
            setErro("Escolhe o jogo a que se refere a atualização.");
            return;
        }
        const publicacao = {
            ...inputs,
            jogo: inputs.jogo === "" ? null : inputs.jogo,
            genero: inputs.genero === "" ? null : inputs.genero,
        };
        axios.post(API + 'publicacoes/', publicacao, comCSRF())
            .then(res => {
                const nova = res.data;
                if (imagem) {
                    // a imagem é enviada num segundo pedido (multipart/form-data)
                    axios.put(API + 'publicacao/' + nova.id + '/imagem', {imagem: imagem}, comFicheiros())
                        .then(() => irParaPublicacao(nova.id))
                        .catch(() => irParaPublicacao(nova.id));
                } else {
                    irParaPublicacao(nova.id);
                }
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível criar a publicação. Verifica os campos.")));
    };

    const listaJogos = inputs.tipo === "atualizacao" ? meusJogos : jogos;

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">✏️ NOVA PUBLICAÇÃO</h1>
            <p className="texto-suave">Partilha uma ideia, faz uma pergunta ou procura companheiros de jogo.</p>

            <div className="vidro">
                <Form onSubmit={handleSubmit}>
                    <FormGroup>
                        <Label className="rotulo">Tipo de publicação</Label>
                        <div>
                            {tipos.map(t =>
                                <button type="button" key={t} className={"filtro" + (inputs.tipo === t ? " ativo" : "")}
                                        onClick={() => setInputs({...inputs, tipo: t})}>
                                    {TIPOS_PUBLICACAO[t]}
                                </button>
                            )}
                        </div>
                    </FormGroup>
                    <Row>
                        <Col md="8">
                            <FormGroup>
                                <Label className="rotulo">Título</Label>
                                <input name="titulo" className="form-control" maxLength="200" required
                                       value={inputs.titulo} onChange={handleChange}/>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Texto</Label>
                                <textarea name="texto" className="form-control" rows="8" required
                                          value={inputs.texto} onChange={handleChange}/>
                            </FormGroup>
                            {ofensivo && <div className="aviso-linguagem mb-3">⚠ Modera a tua linguagem, por favor!</div>}
                        </Col>
                        <Col md="4">
                            <FormGroup>
                                <Label className="rotulo">Jogo {inputs.tipo === "atualizacao" ? "(obrigatório)" : "(opcional)"}</Label>
                                <select name="jogo" className="form-select" value={inputs.jogo} onChange={handleChange}>
                                    <option value="">— Nenhum —</option>
                                    {listaJogos.map(j => <option key={j.id} value={j.id}>{j.titulo}</option>)}
                                </select>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Género (opcional)</Label>
                                <select name="genero" className="form-select" value={inputs.genero} onChange={handleChange}>
                                    <option value="">— Nenhum —</option>
                                    {generos.map(g => <option key={g.id} value={g.id}>{g.icone} {g.nome}</option>)}
                                </select>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Imagem (opcional)</Label>
                                <input type="file" accept="image/*" className="form-control" onChange={handleImageSelection}/>
                                {previewUrl && <img src={previewUrl} className="imagem-publicacao mt-2" alt="Pré-visualização"/>}
                            </FormGroup>
                        </Col>
                    </Row>
                    {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                    <button type="submit" className="btn-arcade btn-magenta me-2" disabled={ofensivo}>🚀 PUBLICAR</button>
                    <button type="button" className="btn-arcade btn-escuro" onClick={() => navigate("/comunidade")}>CANCELAR</button>
                </Form>
            </div>
        </Container>
    );
}

export default NovaPublicacao;
