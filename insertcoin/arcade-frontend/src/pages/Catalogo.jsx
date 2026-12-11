import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import axios from "axios";
import { API, comSessao } from "../api";
import CartaoJogo from "../components/CartaoJogo";
import Carregando from "../components/Carregando";

function Catalogo() {

    const location = useLocation();
    const estado = location.state ? location.state : {};

    const [jogos, setJogos] = useState(null);
    const [generos, setGeneros] = useState([]);
    const [plataformas, setPlataformas] = useState([]);
    const [filtros, setFiltros] = useState({
        pesquisa: estado.pesquisa ? estado.pesquisa : "",
        genero: estado.genero ? String(estado.genero) : "",
        plataforma: "",
        ordem: estado.ordem ? estado.ordem : "titulo",
        lancamento: "todos",
    });

    useEffect(() => {
        axios.get(API + 'jogos/', comSessao).then(res => setJogos(res.data));
        axios.get(API + 'generos/', comSessao).then(res => setGeneros(res.data));
        axios.get(API + 'plataformas/', comSessao).then(res => setPlataformas(res.data));
    }, []);

    // Se for feita uma nova pesquisa na barra de navegação, já estando nesta página
    useEffect(() => {
        if (location.state && location.state.pesquisa !== undefined) {
            setFiltros(anteriores => ({...anteriores, pesquisa: location.state.pesquisa}));
        }
    }, [location]);

    const handleChange = (e) => {
        setFiltros({...filtros, [e.target.name]: e.target.value});
    };

    const limparFiltros = () => {
        setFiltros({pesquisa: "", genero: "", plataforma: "", ordem: "titulo", lancamento: "todos"});
    };

    if (jogos === null) {
        return <Carregando/>;
    }

    // Aplicar os filtros
    const texto = filtros.pesquisa.toLowerCase();
    const resultado = [];
    for (const jogo of jogos) {
        let mostrar = true;
        if (texto !== "" && !jogo.titulo.toLowerCase().includes(texto) && !jogo.desenvolvedor.toLowerCase().includes(texto)) {
            mostrar = false;
        }
        if (filtros.genero !== "" && !jogo.generos.includes(parseInt(filtros.genero))) {
            mostrar = false;
        }
        if (filtros.plataforma !== "" && !jogo.plataformas.includes(parseInt(filtros.plataforma))) {
            mostrar = false;
        }
        if (filtros.lancamento === "lancados" && !jogo.lancado) {
            mostrar = false;
        }
        if (filtros.lancamento === "embreve" && jogo.lancado) {
            mostrar = false;
        }
        if (mostrar) {
            resultado.push(jogo);
        }
    }

    // Ordenar
    if (filtros.ordem === "nota") {
        resultado.sort((a, b) => b.media_avaliacoes - a.media_avaliacoes || b.num_avaliacoes - a.num_avaliacoes);
    } else if (filtros.ordem === "recentes") {
        resultado.sort((a, b) => (a.data_lancamento < b.data_lancamento ? 1 : -1));
    } else if (filtros.ordem === "populares") {
        resultado.sort((a, b) => b.num_favoritos - a.num_favoritos);
    }

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">🎮 CATÁLOGO DE JOGOS</h1>
            <p className="texto-suave">{resultado.length} de {jogos.length} jogos · encontra o teu próximo vício</p>

            <div className="vidro mb-4">
                <Row className="g-2 align-items-end">
                    <Col lg="4" md="12">
                        <label className="rotulo">Pesquisar</label>
                        <input name="pesquisa" className="form-control" placeholder="Título ou desenvolvedor..."
                               value={filtros.pesquisa} onChange={handleChange}/>
                    </Col>
                    <Col lg="2" md="3" xs="6">
                        <label className="rotulo">Género</label>
                        <select name="genero" className="form-select" value={filtros.genero} onChange={handleChange}>
                            <option value="">Todos</option>
                            {generos.map(g => <option key={g.id} value={g.id}>{g.icone} {g.nome}</option>)}
                        </select>
                    </Col>
                    <Col lg="2" md="3" xs="6">
                        <label className="rotulo">Plataforma</label>
                        <select name="plataforma" className="form-select" value={filtros.plataforma} onChange={handleChange}>
                            <option value="">Todas</option>
                            {plataformas.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                        </select>
                    </Col>
                    <Col lg="2" md="3" xs="6">
                        <label className="rotulo">Lançamento</label>
                        <select name="lancamento" className="form-select" value={filtros.lancamento} onChange={handleChange}>
                            <option value="todos">Todos</option>
                            <option value="lancados">Já lançados</option>
                            <option value="embreve">Em breve</option>
                        </select>
                    </Col>
                    <Col lg="2" md="3" xs="6">
                        <label className="rotulo">Ordenar por</label>
                        <select name="ordem" className="form-select" value={filtros.ordem} onChange={handleChange}>
                            <option value="titulo">Título (A-Z)</option>
                            <option value="nota">Melhor avaliados</option>
                            <option value="recentes">Mais recentes</option>
                            <option value="populares">Mais populares</option>
                        </select>
                    </Col>
                </Row>
            </div>

            {resultado.length === 0 ?
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">NO GAMES FOUND</h2>
                    <p className="texto-suave">Nenhum jogo corresponde aos filtros escolhidos.</p>
                    <button className="btn-arcade" onClick={limparFiltros}>↺ LIMPAR FILTROS</button>
                </div>
                :
                <Row>
                    {resultado.map(jogo =>
                        <Col xs="6" sm="4" md="3" xl="2" className="mb-4" key={jogo.id}>
                            <CartaoJogo jogo={jogo}/>
                        </Col>
                    )}
                </Row>
            }
        </Container>
    );
}

export default Catalogo;
