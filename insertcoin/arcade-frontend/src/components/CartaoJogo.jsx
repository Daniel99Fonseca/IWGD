import { useNavigate } from "react-router-dom";
import { media } from "../api";
import { anoDe } from "../utils";
import Estrelas from "./Estrelas";
import BadgeGenero from "./BadgeGenero";

function CartaoJogo({ jogo, selo }) {

    const navigate = useNavigate();

    return (
        <div className="cartao-jogo" role="button" onClick={() => navigate("/jogo", {state: {id: jogo.id}})}>
            <div className="caixa-capa">
                <img src={media(jogo.capa)} alt={jogo.titulo} className="object-fit-cover"/>
                {!jogo.lancado && <span className="selo">EM BREVE</span>}
                {selo && <span className="selo selo-direita">{selo}</span>}
            </div>
            <div className="info">
                <div className="titulo">{jogo.titulo}</div>
                <div className="texto-pequeno texto-suave mb-1">{anoDe(jogo.data_lancamento)} · {jogo.desenvolvedor}</div>
                <div className="mb-1">
                    <Estrelas nota={jogo.media_avaliacoes} tamanho="0.9em"/>
                    <span className="texto-pequeno ms-1">
                        {jogo.num_avaliacoes > 0 ? jogo.media_avaliacoes : "—"}
                        <span className="texto-suave"> ({jogo.num_avaliacoes})</span>
                    </span>
                </div>
                {jogo.generos_info.slice(0, 2).map(g => <BadgeGenero genero={g} key={g.id}/>)}
            </div>
        </div>
    );
}

export default CartaoJogo;
