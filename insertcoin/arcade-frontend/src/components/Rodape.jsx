import { useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import Logo from "./Logo";

function Rodape() {

    const navigate = useNavigate();

    return (
        <footer className="rodape">
            <Container>
                <Row>
                    <Col md="5" className="mb-3">
                        <Logo/>
                        <p className="mt-3">
                            A comunidade onde cada jogador tem sempre mais uma vida: descobre jogos,
                            guarda a tua coleção, escreve avaliações e encontra o teu próximo grupo.
                        </p>
                    </Col>
                    <Col md="3" className="mb-3">
                        <h6 className="pixel">EXPLORAR</h6>
                        <ul>
                            <li><span role="button" className="neon-ciano" onClick={() => navigate("/jogos")}>Catálogo de jogos</span></li>
                            <li><span role="button" className="neon-ciano" onClick={() => navigate("/generos")}>Géneros</span></li>
                            <li><span role="button" className="neon-ciano" onClick={() => navigate("/comunidade")}>Comunidade</span></li>
                            <li><span role="button" className="neon-ciano" onClick={() => navigate("/eventos")}>Eventos</span></li>
                        </ul>
                    </Col>
                    <Col md="4" className="mb-3">
                        <h6 className="pixel">ÉS UM ESTÚDIO?</h6>
                        <p>
                            Cria uma conta de estúdio para sugerir os teus jogos, promovê-los nas
                            secções de género e anunciar eventos à comunidade.
                        </p>
                        <button className="btn-arcade btn-pequeno btn-magenta" onClick={() => navigate("/signup")}>
                            REGISTAR ESTÚDIO
                        </button>
                    </Col>
                </Row>
                <hr/>
                <p className="text-center texto-pequeno mb-0">
                    INSERT COIN © 2026 · Projeto de Interfaces Web para Gestão de Dados · ISCTE-IUL
                </p>
            </Container>
        </footer>
    );
}

export default Rodape;
