import { useEffect, useState } from "react";
import { Row, Col, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../../UserProvider";
import { API, comSessao, comFicheiros, media, mensagemErro } from "../../api";

// Dados públicos do estúdio (nome, descrição, website e logótipo)
function EstudioDados() {

    const { atualizarUser } = useUserContext();
    const [inputs, setInputs] = useState(null);
    const [logoAtual, setLogoAtual] = useState("");
    const [logo, setLogo] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [mensagem, setMensagem] = useState("");

    const carregar = () => {
        axios.get(API + 'estudio/', comSessao).then(res => {
            setInputs({nome: res.data.nome, descricao: res.data.descricao, website: res.data.website});
            setLogoAtual(res.data.logo);
        });
    };

    useEffect(() => {
        carregar();
    }, []);

    if (inputs === null) {
        return null;
    }

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const handleImageSelection = (e) => {
        e.preventDefault();
        const image = e.target.files[0];
        if (image) {
            setLogo(image);
            setPreviewUrl(URL.createObjectURL(image));
        } else {
            setLogo(null);
            setPreviewUrl("");
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const estudio = {...inputs};
        if (logo) {
            estudio.logo = logo;
        }
        axios.put(API + 'estudio/', estudio, comFicheiros())
            .then(() => {
                setMensagem("Dados do estúdio guardados!");
                setLogo(null);
                setPreviewUrl("");
                carregar();
                atualizarUser();
            })
            .catch(err => setMensagem(mensagemErro(err, "Não foi possível guardar os dados.")));
    };

    return (
        <div className="vidro">
            <Form onSubmit={handleSubmit}>
                <Row>
                    <Col md="3" className="text-center mb-3">
                        <img src={previewUrl ? previewUrl : media(logoAtual)} width="140" height="140"
                             className="avatar avatar-grande object-fit-cover mb-2" alt="Logótipo"/>
                        <input type="file" accept="image/*" className="form-control form-control-sm" onChange={handleImageSelection}/>
                    </Col>
                    <Col md="9">
                        <FormGroup>
                            <Label className="rotulo">Nome do estúdio</Label>
                            <input name="nome" className="form-control" required maxLength="100"
                                   value={inputs.nome} onChange={handleChange}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Descrição</Label>
                            <textarea name="descricao" className="form-control" rows="4"
                                      value={inputs.descricao} onChange={handleChange}/>
                        </FormGroup>
                        <FormGroup>
                            <Label className="rotulo">Website</Label>
                            <input name="website" className="form-control" maxLength="200"
                                   value={inputs.website} onChange={handleChange}/>
                        </FormGroup>
                        {mensagem && <div className="alerta-neon">{mensagem}</div>}
                        <button type="submit" className="btn-arcade btn-verde">💾 GUARDAR</button>
                    </Col>
                </Row>
            </Form>
        </div>
    );
}

export default EstudioDados;
