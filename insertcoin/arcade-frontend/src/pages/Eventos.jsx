import { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { API, comSessao } from "../api";
import { TIPOS_EVENTO } from "../utils";
import Carregando from "../components/Carregando";
import CartaoEvento from "../components/CartaoEvento";

function Eventos() {

    const [eventos, setEventos] = useState(null);
    const [tipo, setTipo] = useState("todos");
    const [quando, setQuando] = useState("proximos");

    useEffect(() => {
        axios.get(API + 'eventos/', comSessao).then(res => setEventos(res.data));
    }, []);

    if (eventos === null) {
        return <Carregando/>;
    }

    const lista = [];
    for (const e of eventos) {
        const futuro = !e.comecou;
        if ((quando === "proximos" && futuro) || (quando === "passados" && !futuro)) {
            if (tipo === "todos" || e.tipo === tipo) {
                lista.push(e);
            }
        }
    }
    if (quando === "passados") {
        lista.reverse();   // os mais recentes primeiro
    }

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">📅 EVENTOS</h1>
            <p className="texto-suave">Torneios, lançamentos, lives e encontros organizados pelos estúdios e pela comunidade.</p>

            <div className="separadores">
                <button className={"separador" + (quando === "proximos" ? " ativo" : "")}
                        onClick={() => setQuando("proximos")}>▶ PRÓXIMOS</button>
                <button className={"separador" + (quando === "passados" ? " ativo" : "")}
                        onClick={() => setQuando("passados")}>⏮ JÁ COMEÇARAM</button>
            </div>

            <div className="mb-3">
                <button className={"filtro" + (tipo === "todos" ? " ativo" : "")} onClick={() => setTipo("todos")}>Todos</button>
                {Object.keys(TIPOS_EVENTO).map(t =>
                    <button key={t} className={"filtro" + (tipo === t ? " ativo" : "")} onClick={() => setTipo(t)}>
                        {TIPOS_EVENTO[t]}
                    </button>
                )}
            </div>

            {lista.length === 0 && <p className="texto-suave">Não há eventos para mostrar.</p>}
            <Row>
                {lista.map(e =>
                    <Col md="6" lg="4" className="mb-4" key={e.id}><CartaoEvento evento={e}/></Col>
                )}
            </Row>
        </Container>
    );
}

export default Eventos;
