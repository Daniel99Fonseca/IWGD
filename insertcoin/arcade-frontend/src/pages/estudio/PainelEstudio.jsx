import { useEffect, useState } from "react";
import { Container } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../../UserProvider";
import { API, comSessao, media } from "../../api";
import PiscaTexto from "../../components/PiscaTexto";
import EstudioJogos from "./EstudioJogos";
import EstudioPromocoes from "./EstudioPromocoes";
import EstudioEventos from "./EstudioEventos";
import EstudioDados from "./EstudioDados";

// Área reservada às contas de estúdio
function PainelEstudio() {

    const { user } = useUserContext();
    const aprovado = user.estudio.aprovado;

    const [separador, setSeparador] = useState(aprovado ? "jogos" : "dados");
    const [dados, setDados] = useState({jogos: [], promocoes: [], eventos: []});

    const carregar = () => {
        if (aprovado) {
            axios.get(API + 'estudio/jogos/', comSessao).then(res => setDados(res.data));
        }
    };

    useEffect(() => {
        carregar();
    }, []);

    // Apenas os jogos aprovados podem ser promovidos ou ter eventos
    const jogosAprovados = [];
    for (const j of dados.jogos) {
        if (j.estado === "aprovado") {
            jogosAprovados.push(j);
        }
    }

    return (
        <Container className="conteudo">
            <div className="vidro borda-ciano mb-4 d-flex flex-wrap gap-3 align-items-center">
                <img src={media(user.estudio.logo)} width="80" height="80" className="avatar avatar-grande" alt=""/>
                <div className="flex-grow-1">
                    <span className="selo-tipo selo-estudio">PAINEL DO ESTÚDIO</span>
                    <h1 className="titulo-pagina mb-0">{user.estudio.nome}</h1>
                    {aprovado ?
                        <span className="neon-verde texto-pequeno">✔ Estúdio verificado pela administração</span>
                        :
                        <PiscaTexto texto="⏳ A AGUARDAR APROVAÇÃO DA ADMINISTRAÇÃO" className="pixel neon-amarelo texto-pequeno" intervalo={900}/>
                    }
                </div>
                {aprovado &&
                    <div className="d-flex flex-wrap">
                        <div className="placar"><span className="placar-numero">{dados.jogos.length}</span><span className="placar-label">JOGOS</span></div>
                        <div className="placar"><span className="placar-numero">{dados.promocoes.length}</span><span className="placar-label">PROMOÇÕES</span></div>
                        <div className="placar"><span className="placar-numero">{dados.eventos.length}</span><span className="placar-label">EVENTOS</span></div>
                    </div>
                }
            </div>

            {!aprovado &&
                <div className="alerta-neon">
                    A tua conta de estúdio ainda está a ser verificada. Quando for aprovada vais poder sugerir
                    jogos para o catálogo, promovê-los nas secções de género, publicar atualizações e anunciar eventos.
                    Entretanto, completa os dados do teu estúdio.
                </div>
            }

            <div className="separadores">
                {aprovado &&
                    <>
                        <button className={"separador" + (separador === "jogos" ? " ativo" : "")}
                                onClick={() => setSeparador("jogos")}>🎮 OS MEUS JOGOS</button>
                        <button className={"separador" + (separador === "promocoes" ? " ativo" : "")}
                                onClick={() => setSeparador("promocoes")}>★ PROMOÇÕES</button>
                        <button className={"separador" + (separador === "eventos" ? " ativo" : "")}
                                onClick={() => setSeparador("eventos")}>📅 EVENTOS</button>
                    </>
                }
                <button className={"separador" + (separador === "dados" ? " ativo" : "")}
                        onClick={() => setSeparador("dados")}>🏢 DADOS DO ESTÚDIO</button>
            </div>

            {separador === "jogos" && <EstudioJogos jogos={dados.jogos} aoAlterar={carregar}/>}
            {separador === "promocoes" &&
                <EstudioPromocoes promocoes={dados.promocoes} jogos={jogosAprovados} aoAlterar={carregar}/>
            }
            {separador === "eventos" &&
                <EstudioEventos eventos={dados.eventos} jogos={jogosAprovados} aoAlterar={carregar}/>
            }
            {separador === "dados" && <EstudioDados/>}
        </Container>
    );
}

export default PainelEstudio;
