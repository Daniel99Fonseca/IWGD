import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comCSRF, mensagemErro } from "../api";
import { temLinguagemOfensiva } from "../utils";
import TextoSombra from "../components/TextoSombra";

function Signup() {

    const navigate = useNavigate();
    const { setUser } = useUserContext();

    const [inputs, setInputs] = useState({
        tipo: "jogador",
        username: "",
        email: "",
        password: "",
        confirmacao: "",
        nome_estudio: "",
        descricao_estudio: "",
        website: "",
    });
    const [erro, setErro] = useState("");

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputs.password !== inputs.confirmacao) {
            setErro("As passwords não coincidem.");
            return;
        }
        if (temLinguagemOfensiva(inputs.username)) {
            setErro("Escolhe um username apropriado.");
            return;
        }
        axios.post(API + 'signup/', inputs, comCSRF())
            .then(res => {
                setUser(res.data);   // depois do registo a sessão fica iniciada
                navigate(res.data.estudio ? "/painel-estudio" : "/perfil");
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível criar a conta.")));
    };

    const estudio = inputs.tipo === "estudio";

    return (
        <Container className="conteudo">
            <Row className="justify-content-center">
                <Col md="9" lg="7">
                    <div className="vidro borda-amarela">
                        <div className="text-center mb-3">
                            <h1 className="hero-titulo" style={{fontSize: "2.2em"}}><TextoSombra texto="NEW PLAYER"/></h1>
                            <p className="texto-suave">Escolhe o tipo de conta e entra no jogo.</p>
                        </div>

                        {/* Escolha do tipo de conta */}
                        <Row className="mb-3">
                            <Col xs="6">
                                <div role="button" onClick={() => setInputs({...inputs, tipo: "jogador"})}
                                     className={"cartao-genero" + (estudio ? "" : " borda-verde")}
                                     style={{borderColor: estudio ? "#2c2c66" : "#39ff14"}}>
                                    <img src="/img/sprites/joystick.png" width="48" height="48" alt=""/>
                                    <h6 className="pixel neon-verde mt-2">JOGADOR</h6>
                                    <p className="texto-pequeno texto-suave mb-0">Coleção, avaliações, publicações e chat.</p>
                                </div>
                            </Col>
                            <Col xs="6">
                                <div role="button" onClick={() => setInputs({...inputs, tipo: "estudio"})}
                                     className={"cartao-genero" + (estudio ? " borda-ciano" : "")}
                                     style={{borderColor: estudio ? "#00f0ff" : "#2c2c66"}}>
                                    <img src="/img/sprites/trofeu.png" width="48" height="48" alt=""/>
                                    <h6 className="pixel neon-ciano mt-2">ESTÚDIO</h6>
                                    <p className="texto-pequeno texto-suave mb-0">Sugere jogos, promove-os e anuncia eventos.</p>
                                </div>
                            </Col>
                        </Row>

                        <Form onSubmit={handleSubmit}>
                            <Row>
                                <Col sm="6">
                                    <FormGroup>
                                        <Label className="rotulo">Username</Label>
                                        <input name="username" className="form-control" required maxLength="150"
                                               value={inputs.username} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                                <Col sm="6">
                                    <FormGroup>
                                        <Label className="rotulo">Email</Label>
                                        <input name="email" type="email" className="form-control"
                                               value={inputs.email} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                                <Col sm="6">
                                    <FormGroup>
                                        <Label className="rotulo">Password</Label>
                                        <input name="password" type="password" className="form-control" required minLength="4"
                                               value={inputs.password} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                                <Col sm="6">
                                    <FormGroup>
                                        <Label className="rotulo">Confirmar password</Label>
                                        <input name="confirmacao" type="password" className="form-control" required
                                               value={inputs.confirmacao} onChange={handleChange}/>
                                    </FormGroup>
                                </Col>
                            </Row>

                            {estudio &&
                                <div className="vidro-escuro p-3 mb-3 borda-ciano">
                                    <p className="texto-pequeno neon-ciano">
                                        As contas de estúdio são verificadas pela administração antes de poderem publicar jogos.
                                    </p>
                                    <FormGroup>
                                        <Label className="rotulo">Nome do estúdio</Label>
                                        <input name="nome_estudio" className="form-control" required maxLength="100"
                                               value={inputs.nome_estudio} onChange={handleChange}/>
                                    </FormGroup>
                                    <FormGroup>
                                        <Label className="rotulo">Descrição</Label>
                                        <textarea name="descricao_estudio" className="form-control" rows="3"
                                                  value={inputs.descricao_estudio} onChange={handleChange}/>
                                    </FormGroup>
                                    <FormGroup className="mb-0">
                                        <Label className="rotulo">Website</Label>
                                        <input name="website" className="form-control" maxLength="200" placeholder="https://"
                                               value={inputs.website} onChange={handleChange}/>
                                    </FormGroup>
                                </div>
                            }

                            {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                            <button type="submit" className="btn-arcade btn-largo mb-3">🪙 CRIAR CONTA</button>
                        </Form>
                        <p className="text-center texto-pequeno mb-0">
                            Já tens conta?{" "}
                            <span role="button" className="neon-amarelo" onClick={() => navigate("/login")}>Inicia sessão</span>.
                        </p>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default Signup;
