import { useNavigate } from "react-router-dom";
import { tempoDecorrido } from "../utils";

function CartaoSala({ sala }) {

    const navigate = useNavigate();
    const cor = sala.genero_info ? sala.genero_info.cor : "#00f0ff";

    return (
        <div className="cartao-sala" style={{borderColor: "#23234d #23234d #23234d " + cor}} role="button"
             onClick={() => navigate("/sala", {state: {id: sala.id}})}>
            <div className="d-flex justify-content-between">
                <h6 className="mb-1" style={{color: cor}}>
                    {sala.genero_info ? sala.genero_info.icone : "💬"} {sala.nome}
                </h6>
                <span className="chip">💬 {sala.num_mensagens}</span>
            </div>
            <p className="texto-pequeno texto-suave mb-1">{sala.descricao}</p>
            {sala.jogo_info && <span className="chip">🎮 {sala.jogo_info.titulo}</span>}
            {sala.ultima_mensagem &&
                <div className="texto-pequeno mt-1">
                    <span className="neon-ciano">{sala.ultima_mensagem.autor}:</span> {sala.ultima_mensagem.texto}
                    <span className="texto-suave"> · {tempoDecorrido(sala.ultima_mensagem.data)}</span>
                </div>
            }
        </div>
    );
}

export default CartaoSala;
