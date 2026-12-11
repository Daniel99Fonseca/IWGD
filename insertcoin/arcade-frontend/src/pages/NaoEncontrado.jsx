import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container } from "reactstrap";
import PiscaTexto from "../components/PiscaTexto";

// Página 404 em estilo arcade: "GAME OVER - CONTINUE?" com contagem decrescente
function NaoEncontrado() {

    const navigate = useNavigate();
    const [segundos, setSegundos] = useState(9);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setSegundos(anterior => anterior - 1);
        }, 1000);
        return () => {
            clearInterval(intervalo);
        };
    }, []);

    useEffect(() => {
        if (segundos === 0) {
            navigate("/");
        }
    }, [segundos, navigate]);

    return (
        <Container className="conteudo">
            <div className="vidro ecra-mensagem borda-magenta">
                <h1 className="game-over">GAME OVER</h1>
                <p className="texto-suave">A página que procuras não existe (erro 404).</p>
                <h2 className="pixel neon-amarelo">CONTINUE? <span className="neon-verde">{segundos}</span></h2>
                <div className="mb-4"><PiscaTexto texto="▶ PRESS START" intervalo={400}/></div>
                <button className="btn-arcade" onClick={() => navigate("/")}>🪙 CONTINUE</button>
            </div>
        </Container>
    );
}

export default NaoEncontrado;
