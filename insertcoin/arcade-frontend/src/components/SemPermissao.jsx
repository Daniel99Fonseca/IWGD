import { useNavigate } from "react-router-dom";

// Mostrada quando o utilizador não tem o tipo de conta necessário
function SemPermissao({ texto }) {

    const navigate = useNavigate();

    return (
        <div className="container conteudo">
            <div className="vidro ecra-mensagem">
                <img src="/img/sprites/coracao.png" width="64" height="64" alt=""/>
                <h1 className="pixel neon-vermelho">ACESSO NEGADO</h1>
                <p className="texto-suave">{texto ? texto : "A tua conta não tem acesso a esta área."}</p>
                <button className="btn-arcade" onClick={() => navigate("/")}>VOLTAR AO INÍCIO</button>
            </div>
        </div>
    );
}

export default SemPermissao;
