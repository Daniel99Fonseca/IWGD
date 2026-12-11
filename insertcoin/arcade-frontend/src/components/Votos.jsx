import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comCSRF, mensagemErro } from "../api";

// Upvote / downvote de uma publicação (à Reddit)
function Votos({ publicacao, aoVotar }) {

    const { user } = useUserContext();
    const navigate = useNavigate();

    // votos_info é um objeto {id_do_utilizador: +1 ou -1}
    let meuVoto = 0;
    if (user && publicacao.votos_info[user.id]) {
        meuVoto = publicacao.votos_info[user.id];
    }

    const votar = (e, valor) => {
        e.stopPropagation();
        if (!user) {
            navigate("/login");
            return;
        }
        axios.post(API + 'publicacao/' + publicacao.id + '/votar', {valor: valor}, comCSRF())
            .then(res => aoVotar(res.data))
            .catch(err => alert(mensagemErro(err, "Não foi possível registar o voto.")));
    };

    return (
        <div className="coluna-votos">
            <button className={"btn-voto" + (meuVoto === 1 ? " cima" : "")} title="Gosto"
                    onClick={(e) => votar(e, 1)}>▲</button>
            <div className={meuVoto === 1 ? "neon-verde" : (meuVoto === -1 ? "neon-vermelho" : "")}>
                {publicacao.pontuacao}
            </div>
            <button className={"btn-voto" + (meuVoto === -1 ? " baixo" : "")} title="Não gosto"
                    onClick={(e) => votar(e, -1)}>▼</button>
        </div>
    );
}

export default Votos;
