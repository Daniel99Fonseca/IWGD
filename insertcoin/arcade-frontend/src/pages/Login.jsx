import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comCSRF, mensagemErro } from "../api";
import TextoSombra from "../components/TextoSombra";
import PiscaTexto from "../components/PiscaTexto";

function Login() {

    const navigate = useNavigate();
    const { setUser } = useUserContext();

    const [inputs, setInputs] = useState({username: "", password: ""});
    const [erro, setErro] = useState("");

    const handleChange = (e) => {
        setInputs({...inputs, [e.target.name]: e.target.value});
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post(API + 'login/', inputs, comCSRF())
            .then(res => {
                setUser(res.data);
                if (res.data.is_staff) {
                    navigate("/administracao");
                } else if (res.data.estudio) {
                    navigate("/painel-estudio");
                } else {
                    navigate("/");
                }
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível iniciar sessão.")));
    };

    return (
        <Container className="conteudo">
            <Row className="justify-content-center">
                <Col md="7" lg="5">
                    <div className="vidro borda-magenta">
                        <div className="text-center mb-3">
                            <img src="/img/logo/moeda-1.png" width="56" height="56" alt=""/>
                            <h1 className="hero-titulo" style={{fontSize: "2.2em"}}><TextoSombra texto="PLAYER LOGIN"/></h1>
                            <PiscaTexto texto="▶ INSERT COIN"/>
                        </div>
                        <Form onSubmit={handleSubmit}>
                            <FormGroup>
                                <Label className="rotulo">Username</Label>
                                <input name="username" className="form-control" required autoFocus
                                       value={inputs.username} onChange={handleChange}/>
                            </FormGroup>
                            <FormGroup>
                                <Label className="rotulo">Password</Label>
                                <input name="password" type="password" className="form-control" required
                                       value={inputs.password} onChange={handleChange}/>
                            </FormGroup>
                            {erro && <div className="alerta-neon alerta-erro">{erro}</div>}
                            <button type="submit" className="btn-arcade btn-largo mb-3">▶ START</button>
                        </Form>
                        <p className="text-center texto-pequeno mb-0">
                            Ainda não tens conta?{" "}
                            <span role="button" className="neon-amarelo" onClick={() => navigate("/signup")}>Cria uma aqui</span>.
                        </p>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default Login;
