import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao } from "../api";
import Carregando from "../components/Carregando";
import CabecalhoPerfil from "../components/CabecalhoPerfil";
import GrelhaColecao from "../components/GrelhaColecao";
import ListaAvaliacoes from "../components/ListaAvaliacoes";
import CartaoPublicacao from "../components/CartaoPublicacao";

// Perfil público de um jogador (o username chega através do state do URL)
function PerfilPublico() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const username = location.state ? location.state.username : null;

    const [dados, setDados] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);
    const [separador, setSeparador] = useState("colecao");

    useEffect(() => {
        if (!username) {
            return;
        }
        axios.get(API + 'utilizador/' + username, comSessao)
            .then(res => {
                setDados(res.data);
                setNaoExiste(false);
            })
            .catch(() => setNaoExiste(true));
    }, [username]);

    if (!username || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">PLAYER NOT FOUND</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/comunidade")}>VOLTAR À COMUNIDADE</button>
                </div>
            </Container>
        );
    }

    if (dados === null || dados.utilizador.username !== username) {
        return <Carregando/>;
    }

    const utilizador = dados.utilizador;
    const proprio = user && user.id === utilizador.id;

    const atualizarPublicacao = (nova) => {
        setDados({...dados, publicacoes: dados.publicacoes.map(p => p.id === nova.id ? nova : p)});
    };

    const numeros = [
        {label: "JOGOS", valor: dados.favoritos.length},
        {label: "AVALIAÇÕES", valor: dados.avaliacoes.length},
        {label: "POSTS", valor: dados.publicacoes.length},
    ];

    return (
        <Container className="conteudo">
            <CabecalhoPerfil utilizador={utilizador} numeros={numeros}>
                {proprio &&
                    <button className="btn-arcade btn-pequeno" onClick={() => navigate("/perfil")}>✏️ EDITAR O MEU PERFIL</button>
                }
                {user && !proprio &&
                    <button className="btn-arcade btn-pequeno btn-magenta me-2"
                            onClick={() => navigate("/mensagens", {state: {username: utilizador.username}})}>
                        💬 ENVIAR MENSAGEM
                    </button>
                }
                {utilizador.estudio && utilizador.estudio.aprovado &&
                    <button className="btn-arcade btn-pequeno btn-ciano"
                            onClick={() => navigate("/estudio", {state: {id: utilizador.estudio.id}})}>
                        🏢 PÁGINA DO ESTÚDIO
                    </button>
                }
            </CabecalhoPerfil>

            <div className="separadores">
                <button className={"separador" + (separador === "colecao" ? " ativo" : "")}
                        onClick={() => setSeparador("colecao")}>🎮 COLEÇÃO</button>
                <button className={"separador" + (separador === "avaliacoes" ? " ativo" : "")}
                        onClick={() => setSeparador("avaliacoes")}>⭐ AVALIAÇÕES</button>
                <button className={"separador" + (separador === "publicacoes" ? " ativo" : "")}
                        onClick={() => setSeparador("publicacoes")}>💬 PUBLICAÇÕES</button>
            </div>

            {separador === "colecao" && <GrelhaColecao favoritos={dados.favoritos} editavel={false}/>}

            {separador === "avaliacoes" && <ListaAvaliacoes avaliacoes={dados.avaliacoes}/>}

            {separador === "publicacoes" &&
                <div>
                    {dados.publicacoes.length === 0 && <p className="texto-suave">Ainda não há publicações.</p>}
                    {dados.publicacoes.map(p =>
                        <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                    )}
                </div>
            }
        </Container>
    );
}

export default PerfilPublico;
