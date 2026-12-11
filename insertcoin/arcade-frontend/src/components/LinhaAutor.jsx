import { useNavigate } from "react-router-dom";
import { media } from "../api";
import { tempoDecorrido } from "../utils";

// Avatar + nome do autor (com ligação ao perfil público) + selos + data
function LinhaAutor({ autor, data, tamanho }) {

    const navigate = useNavigate();

    const abrirPerfil = (e) => {
        e.stopPropagation();
        navigate("/jogador", {state: {username: autor.username}});
    };

    return (
        <span className="d-inline-flex align-items-center gap-2 texto-pequeno">
            <img src={media(autor.avatar)} width={tamanho ? tamanho : 26} height={tamanho ? tamanho : 26}
                 className="avatar" alt=""/>
            <span className="nome-autor" role="button" onClick={abrirPerfil}>{autor.username}</span>
            {autor.is_staff && <span className="selo-tipo selo-staff">STAFF</span>}
            {autor.estudio && <span className="selo-tipo selo-estudio">ESTÚDIO</span>}
            {data && <span className="texto-suave">· {tempoDecorrido(data)}</span>}
        </span>
    );
}

export default LinhaAutor;
