import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col } from "reactstrap";
import { media } from "../api";
import { ESTADOS_FAVORITO, ICONES_FAVORITO, formatarData } from "../utils";

// Coleção de jogos de um jogador, com filtro pelo estado (à Backloggd).
// Se "editavel", permite mudar o estado e remover jogos da coleção.
function GrelhaColecao({ favoritos, editavel, aoMudarEstado, aoRemover }) {

    const navigate = useNavigate();
    const [filtro, setFiltro] = useState("todos");

    const contar = (estado) => {
        let n = 0;
        for (const f of favoritos) {
            if (f.estado === estado) {
                n++;
            }
        }
        return n;
    };

    const lista = [];
    for (const f of favoritos) {
        if (filtro === "todos" || f.estado === filtro) {
            lista.push(f);
        }
    }

    return (
        <div>
            <div className="mb-3">
                <button className={"filtro" + (filtro === "todos" ? " ativo" : "")} onClick={() => setFiltro("todos")}>
                    Todos ({favoritos.length})
                </button>
                {Object.keys(ESTADOS_FAVORITO).map(e =>
                    <button key={e} className={"filtro" + (filtro === e ? " ativo" : "")} onClick={() => setFiltro(e)}>
                        {ICONES_FAVORITO[e]} {ESTADOS_FAVORITO[e]} ({contar(e)})
                    </button>
                )}
            </div>
            {lista.length === 0 && <p className="texto-suave">Não há jogos nesta lista.</p>}
            <Row>
                {lista.map(f =>
                    <Col xs="6" sm="4" md="3" lg="2" className="mb-4" key={f.id}>
                        <div className="cartao-jogo">
                            <div className="caixa-capa" role="button" onClick={() => navigate("/jogo", {state: {id: f.jogo_info.id}})}>
                                <img src={media(f.jogo_info.capa)} className="object-fit-cover" alt={f.jogo_info.titulo}/>
                                <span className="selo selo-direita">{ICONES_FAVORITO[f.estado]}</span>
                            </div>
                            <div className="info">
                                <div className="titulo">{f.jogo_info.titulo}</div>
                                <div className="texto-pequeno texto-suave mb-1">desde {formatarData(f.data_adicao)}</div>
                                {editavel ?
                                    <>
                                        <select className="form-select form-select-sm mb-1" value={f.estado}
                                                onChange={(e) => aoMudarEstado(f, e.target.value)}>
                                            {Object.keys(ESTADOS_FAVORITO).map(e =>
                                                <option key={e} value={e}>{ESTADOS_FAVORITO[e]}</option>
                                            )}
                                        </select>
                                        <button className="btn-link-neon texto-pequeno" onClick={() => aoRemover(f)}>✖ remover</button>
                                    </>
                                    :
                                    <span className="chip">{ESTADOS_FAVORITO[f.estado]}</span>
                                }
                            </div>
                        </div>
                    </Col>
                )}
            </Row>
        </div>
    );
}

export default GrelhaColecao;
