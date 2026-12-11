import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { API, comSessao } from "../api";
import Carregando from "../components/Carregando";

function Generos() {

    const navigate = useNavigate();
    const [generos, setGeneros] = useState(null);

    useEffect(() => {
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
    }, []);

    if (generos === null) {
        return <Carregando/>;
    }

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">🎨 GÉNEROS</h1>
            <p className="texto-suave">
                Cada género tem a sua secção: jogos, destaques dos estúdios, salas de conversa e publicações.
            </p>
            <Row>
                {generos.map(g =>
                    <Col xs="6" md="4" lg="3" className="mb-4" key={g.id}>
                        <div className="cartao-genero" role="button" style={{borderColor: g.cor}}
                             onClick={() => navigate("/genero", {state: {id: g.id}})}>
                            <div className="icone-genero">{g.icone}</div>
                            <h5 className="pixel" style={{color: g.cor}}>{g.nome.toUpperCase()}</h5>
                            <p className="texto-pequeno texto-suave mb-2">{g.descricao}</p>
                            <span className="chip">🎮 {g.num_jogos} jogos</span>
                            <span className="chip">💬 {g.num_salas} salas</span>
                        </div>
                    </Col>
                )}
            </Row>
        </Container>
    );
}

export default Generos;
