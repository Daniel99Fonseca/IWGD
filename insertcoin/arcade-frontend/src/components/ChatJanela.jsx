import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import { formatarHora, formatarData, temLinguagemOfensiva } from "../utils";
import BotaoDenunciar from "./BotaoDenunciar";

// Janela de chat: as mensagens são pedidas ao backend a cada 3 segundos
// (setInterval dentro de um useEffect, com cleanup)
function ChatJanela({ chatId }) {

    const { user } = useUserContext();
    const navigate = useNavigate();
    const [mensagens, setMensagens] = useState([]);
    const [texto, setTexto] = useState("");
    const [erro, setErro] = useState("");

    useEffect(() => {
        const carregar = () => {
            axios.get(API + 'chat/' + chatId + '/mensagens', comSessao)
                .then(res => setMensagens(res.data))
                .catch(err => setErro(mensagemErro(err, "Não foi possível carregar as mensagens.")));
        };
        carregar();
        const intervalo = setInterval(carregar, 3000);
        return () => {
            clearInterval(intervalo);
        };
    }, [chatId]);

    const ofensivo = temLinguagemOfensiva(texto);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (texto.trim() === "" || ofensivo) {
            return;
        }
        axios.post(API + 'chat/' + chatId + '/mensagens', {texto: texto, chat: chatId}, comCSRF())
            .then(res => {
                setMensagens([...mensagens, res.data]);
                setTexto("");
                setErro("");
            })
            .catch(err => setErro(mensagemErro(err, "Não foi possível enviar a mensagem.")));
    };

    const apagar = (id) => {
        if (!confirm("Apagar esta mensagem?")) {
            return;
        }
        axios.delete(API + 'mensagem/' + id, comCSRF())
            .then(() => {
                const restantes = [];
                for (const m of mensagens) {
                    if (m.id !== id) {
                        restantes.push(m);
                    }
                }
                setMensagens(restantes);
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a mensagem.")));
    };

    // A caixa usa flex-flow: column-reverse (a mensagem mais recente fica em baixo
    // e a caixa começa "encostada" ao fim), por isso as mensagens vão pela ordem inversa.
    const invertidas = [...mensagens].reverse();

    return (
        <div>
            <div className="caixa-mensagens">
                {invertidas.map(m => {
                    const propria = user && m.autor_info.id === user.id;
                    return (
                        <div key={m.id} className={"mensagem" + (propria ? " mensagem-propria" : "")}>
                            <div className="balao">
                                <div className="texto-pequeno mb-1">
                                    <img src={media(m.autor_info.avatar)} width="18" height="18" className="avatar me-1" alt=""/>
                                    <span className="nome-autor" role="button"
                                          onClick={() => navigate("/jogador", {state: {username: m.autor_info.username}})}>
                                        {m.autor_info.username}
                                    </span>
                                    {m.autor_info.is_staff && <span className="selo-tipo selo-staff ms-1">STAFF</span>}
                                    <span className="texto-suave ms-2" title={formatarData(m.data)}>{formatarHora(m.data)}</span>
                                </div>
                                <div>{m.texto}</div>
                                <div className="text-end">
                                    {user && (propria || user.is_staff) &&
                                        <button className="btn-link-neon texto-pequeno me-2" onClick={() => apagar(m.id)}>✖ apagar</button>
                                    }
                                    {user && !propria && <BotaoDenunciar campo="mensagem" id={m.id}/>}
                                </div>
                            </div>
                        </div>
                    );
                })}
                {mensagens.length === 0 &&
                    <p className="text-center texto-suave my-auto">Ainda não há mensagens. Diz olá! 👋</p>
                }
            </div>

            {erro && <div className="alerta-neon alerta-erro mt-2">{erro}</div>}

            {user ?
                <form className="d-flex gap-2 mt-2" onSubmit={handleSubmit}>
                    <input className="form-control" type="text" maxLength="500" placeholder="Escreve uma mensagem..."
                           value={texto} onChange={(e) => setTexto(e.target.value)}/>
                    <button type="submit" className="btn-arcade btn-magenta" disabled={ofensivo || texto.trim() === ""}>
                        ENVIAR
                    </button>
                </form>
                :
                <div className="alerta-neon mt-2">
                    Para participar na conversa tens de <span role="button" className="neon-amarelo"
                    onClick={() => navigate("/login")}>iniciar sessão</span>.
                </div>
            }
            {ofensivo && <div className="aviso-linguagem mt-1">⚠ Modera a tua linguagem, por favor!</div>}
        </div>
    );
}

export default ChatJanela;
