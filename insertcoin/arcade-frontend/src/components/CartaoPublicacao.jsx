import { useNavigate } from "react-router-dom";
import { media } from "../api";
import { TIPOS_PUBLICACAO, CORES_PUBLICACAO } from "../utils";
import Votos from "./Votos";
import LinhaAutor from "./LinhaAutor";
import BadgeGenero from "./BadgeGenero";

function CartaoPublicacao({ publicacao, aoAtualizar }) {

    const navigate = useNavigate();

    const abrir = () => navigate("/publicacao", {state: {id: publicacao.id}});

    const abrirJogo = (e) => {
        e.stopPropagation();
        navigate("/jogo", {state: {id: publicacao.jogo_info.id}});
    };

    let resumo = publicacao.texto;
    if (resumo.length > 220) {
        resumo = resumo.slice(0, 220) + "...";
    }

    return (
        <div className="cartao-publicacao d-flex gap-3" role="button" onClick={abrir}>
            <Votos publicacao={publicacao} aoVotar={aoAtualizar}/>
            <div className="flex-grow-1">
                <div className="mb-1">
                    <span className="selo-tipo" style={{backgroundColor: CORES_PUBLICACAO[publicacao.tipo]}}>
                        {TIPOS_PUBLICACAO[publicacao.tipo]}
                    </span>
                    {publicacao.genero_info && <BadgeGenero genero={publicacao.genero_info}/>}
                    {publicacao.jogo_info &&
                        <span className="chip" role="button" onClick={abrirJogo}>🎮 {publicacao.jogo_info.titulo}</span>
                    }
                </div>
                <div className="d-flex gap-3">
                    <div className="flex-grow-1">
                        <div className="titulo">{publicacao.titulo}</div>
                        <p className="texto-pequeno texto-suave mb-2">{resumo}</p>
                    </div>
                    {publicacao.imagem &&
                        <img src={media(publicacao.imagem)} className="miniatura object-fit-cover" alt=""/>
                    }
                </div>
                <div className="d-flex flex-wrap gap-3 align-items-center">
                    <LinhaAutor autor={publicacao.autor_info} data={publicacao.data}/>
                    <span className="texto-pequeno neon-ciano">💬 {publicacao.num_comentarios} comentários</span>
                </div>
            </div>
        </div>
    );
}

export default CartaoPublicacao;
