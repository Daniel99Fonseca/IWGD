import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col } from "reactstrap";
import { media } from "../api";
import Estrelas from "./Estrelas";
import BadgeGenero from "./BadgeGenero";
import PiscaTexto from "./PiscaTexto";

// Slideshow com as promoções dos estúdios (como no exercício de JavaScript:
// um array, um índice e um temporizador que avança para o slide seguinte)
function Slideshow({ promocoes, titulo }) {

    const navigate = useNavigate();
    const [indice, setIndice] = useState(0);
    const total = promocoes.length;

    useEffect(() => {
        if (total < 2) {
            return;
        }
        const temporizador = setInterval(() => {
            setIndice(anterior => (anterior + 1) % total);
        }, 6000);
        return () => {
            clearInterval(temporizador);
        };
    }, [total]);

    if (total === 0) {
        return null;
    }

    const promocao = promocoes[indice % total];
    const jogo = promocao.jogo_info;

    let descricao = jogo.descricao;
    if (descricao.length > 260) {
        descricao = descricao.slice(0, 260) + "...";
    }

    const anterior = () => setIndice((indice - 1 + total) % total);
    const seguinte = () => setIndice((indice + 1) % total);

    return (
        <div className="slideshow vidro">
            <Row className="align-items-center">
                <Col md="3" sm="4" xs="5">
                    <div className="caixa-capa" role="button" onClick={() => navigate("/jogo", {state: {id: jogo.id}})}>
                        <img src={media(jogo.capa)} alt={jogo.titulo} className="object-fit-cover capa-slide"/>
                    </div>
                </Col>
                <Col md="9" sm="8" xs="7">
                    <div className="mb-2">
                        <PiscaTexto texto={titulo ? titulo : "★ EM DESTAQUE"} className="pixel neon-amarelo" intervalo={800}/>
                        <span className="texto-pequeno texto-suave ms-2">Promovido por {jogo.estudio}</span>
                    </div>
                    <h2 className="mb-1">{jogo.titulo}</h2>
                    <h5 className="neon-magenta">“{promocao.slogan}”</h5>
                    <div className="mb-2">
                        <BadgeGenero genero={promocao.genero_info}/>
                        <Estrelas nota={jogo.media_avaliacoes}/>
                    </div>
                    <p className="texto-suave d-none d-md-block">{descricao}</p>
                    <button className="btn-arcade" onClick={() => navigate("/jogo", {state: {id: jogo.id}})}>
                        ▶ VER JOGO
                    </button>
                </Col>
            </Row>
            {total > 1 &&
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <button className="btn-arcade btn-escuro btn-pequeno" onClick={anterior}>◀</button>
                    <div className="pontos-slide">
                        {promocoes.map((p, i) =>
                            <button key={p.id} className={"ponto-slide" + (i === indice % total ? " ativo" : "")}
                                    onClick={() => setIndice(i)}></button>
                        )}
                    </div>
                    <button className="btn-arcade btn-escuro btn-pequeno" onClick={seguinte}>▶</button>
                </div>
            }
        </div>
    );
}

export default Slideshow;
