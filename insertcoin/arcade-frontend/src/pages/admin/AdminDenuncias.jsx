import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API, comCSRF, mensagemErro } from "../../api";
import { MOTIVOS_DENUNCIA, tempoDecorrido } from "../../utils";
import LinhaAutor from "../../components/LinhaAutor";

const CORES_ESTADO = {pendente: "#ffe600", resolvida: "#39ff14", rejeitada: "#9a9ac0"};
const NOMES_ESTADO = {pendente: "PENDENTE", resolvida: "CONTEÚDO REMOVIDO", rejeitada: "REJEITADA"};

// Moderação: o administrador remove o conteúdo denunciado ou rejeita a denúncia
function AdminDenuncias({ denuncias, aoAlterar }) {

    const navigate = useNavigate();
    const [filtro, setFiltro] = useState("pendente");

    const decidir = (denuncia, acao) => {
        const pergunta = acao === "remover" ?
            "Remover o conteúdo denunciado? Esta ação não pode ser anulada." :
            "Rejeitar esta denúncia (o conteúdo mantém-se)?";
        if (!confirm(pergunta)) {
            return;
        }
        axios.put(API + 'denuncia/' + denuncia.id, {acao: acao}, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível resolver a denúncia.")));
    };

    // Abre a página onde está o conteúdo denunciado
    const verConteudo = (alvo) => {
        if (alvo.tipo === "Publicação") {
            navigate("/publicacao", {state: {id: alvo.id}});
        } else if (alvo.tipo === "Comentário") {
            navigate("/publicacao", {state: {id: alvo.publicacao}});
        } else if (alvo.tipo === "Avaliação") {
            navigate("/jogo", {state: {id: alvo.jogo}});
        } else if (alvo.tipo === "Mensagem") {
            navigate("/sala", {state: {id: alvo.chat}});
        }
    };

    const lista = [];
    for (const d of denuncias) {
        if (filtro === "todas" || d.estado === filtro) {
            lista.push(d);
        }
    }

    return (
        <div>
            <div className="mb-3">
                <button className={"filtro" + (filtro === "pendente" ? " ativo" : "")} onClick={() => setFiltro("pendente")}>Pendentes</button>
                <button className={"filtro" + (filtro === "resolvida" ? " ativo" : "")} onClick={() => setFiltro("resolvida")}>Resolvidas</button>
                <button className={"filtro" + (filtro === "rejeitada" ? " ativo" : "")} onClick={() => setFiltro("rejeitada")}>Rejeitadas</button>
                <button className={"filtro" + (filtro === "todas" ? " ativo" : "")} onClick={() => setFiltro("todas")}>Todas</button>
            </div>

            {lista.length === 0 &&
                <div className="vidro ecra-mensagem">
                    <img src="/img/sprites/trofeu.png" width="56" height="56" alt=""/>
                    <h4 className="pixel neon-verde">TUDO LIMPO!</h4>
                    <p className="texto-suave mb-0">Não há denúncias nesta lista.</p>
                </div>
            }

            {lista.map(d =>
                <div key={d.id} className="cartao-publicacao" style={{borderColor: d.estado === "pendente" ? "#ff3860" : "#23234d"}}>
                    <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                        <div>
                            <span className="selo-tipo selo-staff">⚑ {MOTIVOS_DENUNCIA[d.motivo]}</span>
                            <span className="selo-tipo" style={{backgroundColor: CORES_ESTADO[d.estado]}}>{NOMES_ESTADO[d.estado]}</span>
                        </div>
                        <span className="texto-pequeno texto-suave">
                            Denunciado por <b>{d.autor_info.username}</b> · {tempoDecorrido(d.data)}
                        </span>
                    </div>
                    {d.descricao && <p className="texto-pequeno mb-2">“{d.descricao}”</p>}

                    {d.alvo_info ?
                        <div className="vidro-escuro p-2 mb-2" style={{border: "1px dashed #44447a"}}>
                            <div className="mb-1">
                                <span className="chip">{d.alvo_info.tipo}</span>
                                <LinhaAutor autor={d.alvo_info.autor}/>
                            </div>
                            <p className="mb-0">{d.alvo_info.texto}</p>
                        </div>
                        :
                        <p className="texto-pequeno texto-suave">O conteúdo já foi removido.</p>
                    }

                    <div className="d-flex flex-wrap gap-2">
                        {d.alvo_info &&
                            <button className="btn-arcade btn-pequeno btn-escuro" onClick={() => verConteudo(d.alvo_info)}>👁 VER NO SITE</button>
                        }
                        {d.estado === "pendente" && d.alvo_info &&
                            <>
                                <button className="btn-arcade btn-pequeno btn-vermelho" onClick={() => decidir(d, "remover")}>🗑️ REMOVER CONTEÚDO</button>
                                <button className="btn-arcade btn-pequeno btn-ciano" onClick={() => decidir(d, "rejeitar")}>✖ REJEITAR DENÚNCIA</button>
                            </>
                        }
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDenuncias;
