import { useNavigate } from "react-router-dom";
import { media } from "../api";
import { formatarData } from "../utils";
import Estrelas from "./Estrelas";

// Avaliações de um utilizador (no perfil), com a capa de cada jogo
function ListaAvaliacoes({ avaliacoes }) {

    const navigate = useNavigate();

    if (avaliacoes.length === 0) {
        return <p className="texto-suave">Ainda não há avaliações.</p>;
    }

    return (
        <div>
            {avaliacoes.map(a =>
                <div key={a.id} className="avaliacao d-flex gap-3">
                    <img src={media(a.jogo_info.capa)} width="60" height="80" className="miniatura object-fit-cover"
                         role="button" alt="" onClick={() => navigate("/jogo", {state: {id: a.jogo_info.id}})}/>
                    <div>
                        <div className="fw-bold" role="button" onClick={() => navigate("/jogo", {state: {id: a.jogo_info.id}})}>
                            {a.jogo_info.titulo}
                        </div>
                        <Estrelas nota={a.nota}/>
                        <span className="texto-pequeno texto-suave ms-2">{formatarData(a.data)} · ♥ {a.num_gostos}</span>
                        {a.spoiler ?
                            <p className="texto-pequeno neon-amarelo mb-0">⚠ Contém spoilers (lê na página do jogo)</p>
                            :
                            <p className="texto-pequeno mb-0">{a.texto}</p>
                        }
                    </div>
                </div>
            )}
        </div>
    );
}

export default ListaAvaliacoes;
