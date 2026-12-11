import { useNavigate } from "react-router-dom";
import { media } from "../api";
import { TIPOS_EVENTO, formatarDataHora } from "../utils";

function CartaoEvento({ evento }) {

    const navigate = useNavigate();

    return (
        <div className="cartao-evento" role="button" onClick={() => navigate("/evento", {state: {id: evento.id}})}>
            <img src={media(evento.imagem)} className="banner-evento" alt=""/>
            <div className="p-3">
                <div className="mb-1">
                    <span className="selo-tipo selo-estudio">{TIPOS_EVENTO[evento.tipo]}</span>
                    {evento.comecou && <span className="selo-tipo selo-staff">JÁ COMEÇOU</span>}
                </div>
                <h6 className="mb-1">{evento.titulo}</h6>
                <div className="data-evento mb-1">📅 {formatarDataHora(evento.data_inicio)}</div>
                <div className="texto-pequeno texto-suave">
                    🎮 {evento.jogo_info.titulo} · 📍 {evento.local}
                </div>
                <div className="texto-pequeno mt-1">
                    👥 {evento.num_inscritos} inscritos
                    {evento.vagas_restantes !== null &&
                        <span className={evento.vagas_restantes > 0 ? "neon-verde" : "neon-vermelho"}>
                            {" "}· {evento.vagas_restantes > 0 ? evento.vagas_restantes + " vagas" : "ESGOTADO"}
                        </span>
                    }
                </div>
            </div>
        </div>
    );
}

export default CartaoEvento;
