import { useNavigate } from "react-router-dom";
import PiscaTexto from "./PiscaTexto";

// Mostrada nas rotas protegidas quando não existe sessão iniciada
function MensagemLogin() {

    const navigate = useNavigate();

    return (
        <div className="container conteudo">
            <div className="vidro ecra-mensagem borda-amarela">
                <img src="/img/logo/moeda-1.png" width="72" height="72" alt=""/>
                <h1 className="pixel neon-amarelo">INSERT COIN TO CONTINUE</h1>
                <p className="texto-suave">Para aceder a esta página tens de iniciar sessão.</p>
                <h5 className="mb-4"><PiscaTexto texto="▶ PRESS START"/></h5>
                <button className="btn-arcade me-2" onClick={() => navigate("/login")}>INICIAR SESSÃO</button>
                <button className="btn-arcade btn-magenta" onClick={() => navigate("/signup")}>CRIAR CONTA</button>
            </div>
        </div>
    );
}

export default MensagemLogin;
