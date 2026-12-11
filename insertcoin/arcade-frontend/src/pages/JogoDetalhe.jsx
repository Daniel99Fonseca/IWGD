import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, FormGroup, Label } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, comCSRF, media, mensagemErro } from "../api";
import {
    formatarData, anoDe, registarVisto, temLinguagemOfensiva,
    ESTADOS_FAVORITO, ICONES_FAVORITO, ESTADOS_JOGO, NOMES_NOTAS
} from "../utils";
import Carregando from "../components/Carregando";
import Estrelas from "../components/Estrelas";
import SeletorEstrelas from "../components/SeletorEstrelas";
import BadgeGenero from "../components/BadgeGenero";
import LinhaAutor from "../components/LinhaAutor";
import BotaoDenunciar from "../components/BotaoDenunciar";
import CartaoJogo from "../components/CartaoJogo";
import CartaoPublicacao from "../components/CartaoPublicacao";
import CartaoEvento from "../components/CartaoEvento";
import CartaoSala from "../components/CartaoSala";

const FORM_VAZIO = {nota: 0, texto: "", spoiler: false};

function JogoDetalhe() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useUserContext();
    const id = location.state ? location.state.id : null;

    const [jogo, setJogo] = useState(null);
    const [naoExiste, setNaoExiste] = useState(false);
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [extra, setExtra] = useState({publicacoes: [], eventos: [], salas: [], relacionados: []});
    const [favorito, setFavorito] = useState(null);
    const [separador, setSeparador] = useState("avaliacoes");
    const [spoilersVistos, setSpoilersVistos] = useState([]);
    const [form, setForm] = useState(FORM_VAZIO);
    const [formAberto, setFormAberto] = useState(null);   // id do jogo cujo formulário está aberto
    const [erroForm, setErroForm] = useState("");

    const carregarJogo = () => {
        axios.get(API + 'jogo/' + id, comSessao)
            .then(res => {
                setJogo(res.data);
                setNaoExiste(false);
                registarVisto(res.data);
            })
            .catch(() => setNaoExiste(true));
    };

    const carregarAvaliacoes = () => {
        axios.get(API + 'jogo/' + id + '/avaliacoes', comSessao).then(res => setAvaliacoes(res.data));
    };

    useEffect(() => {
        if (!id) {
            return;
        }
        carregarJogo();
        carregarAvaliacoes();
        axios.get(API + 'jogo/' + id + '/extra', comSessao).then(res => setExtra(res.data));
        if (user) {
            // procurar este jogo na coleção do utilizador
            axios.get(API + 'favoritos/', comSessao).then(res => {
                let encontrado = null;
                for (const f of res.data) {
                    if (f.jogo === id) {
                        encontrado = f;
                    }
                }
                setFavorito(encontrado);
            });
        }
    }, [id, user]);

    if (!id || naoExiste) {
        return (
            <Container className="conteudo">
                <div className="vidro ecra-mensagem">
                    <h2 className="game-over">JOGO NÃO ENCONTRADO</h2>
                    <button className="btn-arcade mt-3" onClick={() => navigate("/jogos")}>IR PARA O CATÁLOGO</button>
                </div>
            </Container>
        );
    }

    // enquanto o jogo pedido não chega (também quando se passa de um jogo para outro)
    if (jogo === null || jogo.id !== id) {
        return <Carregando/>;
    }

    // ---------- Coleção (favoritos) ----------
    const escolherEstado = (estado) => {
        if (favorito === null) {
            axios.post(API + 'favoritos/', {jogo: id, estado: estado}, comCSRF())
                .then(res => {
                    setFavorito(res.data);
                    setJogo({...jogo, num_favoritos: jogo.num_favoritos + 1});
                })
                .catch(err => alert(mensagemErro(err, "Não foi possível adicionar à coleção.")));
        } else {
            axios.put(API + 'favorito/' + favorito.id, {estado: estado}, comCSRF())
                .then(res => setFavorito(res.data))
                .catch(err => alert(mensagemErro(err, "Não foi possível alterar o estado.")));
        }
    };

    const removerFavorito = () => {
        axios.delete(API + 'favorito/' + favorito.id, comCSRF())
            .then(() => {
                setFavorito(null);
                setJogo({...jogo, num_favoritos: jogo.num_favoritos - 1});
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível remover da coleção.")));
    };

    // ---------- Avaliações ----------
    let minhaAvaliacao = null;
    if (user) {
        for (const a of avaliacoes) {
            if (a.autor_info.id === user.id) {
                minhaAvaliacao = a;
            }
        }
    }

    const abrirFormulario = () => {
        if (minhaAvaliacao) {
            setForm({nota: minhaAvaliacao.nota, texto: minhaAvaliacao.texto, spoiler: minhaAvaliacao.spoiler});
        } else {
            setForm(FORM_VAZIO);
        }
        setErroForm("");
        setFormAberto(id);
    };

    const handleSubmitAvaliacao = (e) => {
        e.preventDefault();
        if (form.nota === 0) {
            setErroForm("Escolhe uma nota de 1 a 5 estrelas.");
            return;
        }
        const avaliacao = {...form, jogo: id};
        const pedido = minhaAvaliacao ?
            axios.put(API + 'avaliacao/' + minhaAvaliacao.id, avaliacao, comCSRF()) :
            axios.post(API + 'jogo/' + id + '/avaliacoes', avaliacao, comCSRF());
        pedido
            .then(() => {
                setFormAberto(null);
                carregarAvaliacoes();
                carregarJogo();
            })
            .catch(err => setErroForm(mensagemErro(err, "Não foi possível guardar a avaliação.")));
    };

    const apagarAvaliacao = (avaliacao) => {
        if (!confirm("Apagar esta avaliação?")) {
            return;
        }
        axios.delete(API + 'avaliacao/' + avaliacao.id, comCSRF())
            .then(() => {
                carregarAvaliacoes();
                carregarJogo();
            })
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a avaliação.")));
    };

    const darGosto = (avaliacao) => {
        if (!user) {
            navigate("/login");
            return;
        }
        axios.post(API + 'avaliacao/' + avaliacao.id + '/gosto', {}, comCSRF())
            .then(res => setAvaliacoes(avaliacoes.map(a => a.id === res.data.id ? res.data : a)))
            .catch(err => alert(mensagemErro(err, "Não foi possível registar o gosto.")));
    };

    const atualizarPublicacao = (nova) => {
        setExtra({...extra, publicacoes: extra.publicacoes.map(p => p.id === nova.id ? nova : p)});
    };

    // Distribuição das notas (barras)
    let maximo = 1;
    for (const n of jogo.distribuicao_notas) {
        if (n > maximo) {
            maximo = n;
        }
    }

    const ofensivo = temLinguagemOfensiva(form.texto);

    return (
        <Container className="conteudo">
            {jogo.estado !== "aprovado" &&
                <div className="alerta-neon alerta-erro">
                    ⚠ Este jogo está no estado "{ESTADOS_JOGO[jogo.estado]}" e não aparece no catálogo público.
                </div>
            }

            <Row>
                {/* ---------- Coluna da capa e da coleção ---------- */}
                <Col md="4" lg="3" className="mb-4">
                    <img src={media(jogo.capa)} alt={jogo.titulo} className="capa-detalhe mb-3"/>

                    <div className="vidro mb-3">
                        <h6 className="pixel neon-amarelo">A MINHA COLEÇÃO</h6>
                        {user ?
                            <>
                                {Object.keys(ESTADOS_FAVORITO).map(estado =>
                                    <button key={estado}
                                            className={"btn-arcade btn-largo mb-2 " + (favorito && favorito.estado === estado ? "btn-verde" : "btn-escuro")}
                                            onClick={() => escolherEstado(estado)}>
                                        {ICONES_FAVORITO[estado]} {ESTADOS_FAVORITO[estado].toUpperCase()}
                                    </button>
                                )}
                                {favorito &&
                                    <button className="btn-link-neon" onClick={removerFavorito}>✖ remover da coleção</button>
                                }
                            </>
                            :
                            <button className="btn-arcade btn-largo" onClick={() => navigate("/login")}>
                                INICIA SESSÃO PARA GUARDAR
                            </button>
                        }
                    </div>

                    <div className="vidro texto-pequeno">
                        <p className="mb-2"><span className="rotulo">DESENVOLVEDOR</span><br/>{jogo.desenvolvedor}</p>
                        {jogo.estudio_info &&
                            <p className="mb-2"><span className="rotulo">ESTÚDIO NA COMUNIDADE</span><br/>
                                <span role="button" className="neon-magenta"
                                      onClick={() => navigate("/estudio", {state: {id: jogo.estudio_info.id}})}>
                                    🏢 {jogo.estudio_info.nome}
                                </span>
                            </p>
                        }
                        <p className="mb-2"><span className="rotulo">LANÇAMENTO</span><br/>{formatarData(jogo.data_lancamento)}</p>
                        <p className="mb-2"><span className="rotulo">PLATAFORMAS</span><br/>
                            {jogo.plataformas_info.map(p => <span className="chip" key={p.id}>{p.nome}</span>)}
                        </p>
                        <p className="mb-0">❤ <b>{jogo.num_favoritos}</b> jogadores têm este jogo na coleção</p>
                    </div>
                </Col>

                {/* ---------- Informação principal ---------- */}
                <Col md="8" lg="9">
                    <h1 className="titulo-jogo mb-0">{jogo.titulo}</h1>
                    <p className="texto-suave">{anoDe(jogo.data_lancamento)} · {jogo.desenvolvedor}
                        {!jogo.lancado && <span className="selo-tipo selo-staff ms-2">EM BREVE</span>}
                    </p>
                    <div className="mb-3">
                        {jogo.generos_info.map(g => <BadgeGenero genero={g} key={g.id}/>)}
                    </div>

                    <Row className="mb-3">
                        <Col sm="5" className="mb-3">
                            <div className="vidro text-center">
                                <div className="nota-grande">{jogo.num_avaliacoes > 0 ? jogo.media_avaliacoes : "—"}</div>
                                <Estrelas nota={jogo.media_avaliacoes} tamanho="1.4em"/>
                                <div className="texto-pequeno texto-suave">{jogo.num_avaliacoes} avaliações</div>
                            </div>
                        </Col>
                        <Col sm="7" className="mb-3">
                            <div className="vidro">
                                {[5, 4, 3, 2, 1].map(n =>
                                    <div key={n} className="d-flex align-items-center gap-2 mb-1 texto-pequeno">
                                        <span style={{width: "28px"}}>{n}★</span>
                                        <div className="barra-distribuicao flex-grow-1">
                                            <div className="barra-distribuicao-preenchida"
                                                 style={{width: (jogo.distribuicao_notas[n - 1] / maximo * 100) + "%"}}></div>
                                        </div>
                                        <span style={{width: "24px"}}>{jogo.distribuicao_notas[n - 1]}</span>
                                    </div>
                                )}
                            </div>
                        </Col>
                    </Row>

                    <p>{jogo.descricao}</p>

                    {/* ---------- Separadores ---------- */}
                    <div className="separadores mt-4">
                        <button className={"separador" + (separador === "avaliacoes" ? " ativo" : "")}
                                onClick={() => setSeparador("avaliacoes")}>⭐ AVALIAÇÕES ({avaliacoes.length})</button>
                        <button className={"separador" + (separador === "comunidade" ? " ativo" : "")}
                                onClick={() => setSeparador("comunidade")}>💬 COMUNIDADE ({extra.publicacoes.length})</button>
                        <button className={"separador" + (separador === "eventos" ? " ativo" : "")}
                                onClick={() => setSeparador("eventos")}>📅 EVENTOS ({extra.eventos.length})</button>
                        <button className={"separador" + (separador === "salas" ? " ativo" : "")}
                                onClick={() => setSeparador("salas")}>🗨️ SALAS ({extra.salas.length})</button>
                    </div>

                    {separador === "avaliacoes" &&
                        <div>
                            {user && formAberto !== id &&
                                <button className="btn-arcade mb-3" onClick={abrirFormulario}>
                                    {minhaAvaliacao ? "✏️ EDITAR A MINHA AVALIAÇÃO" : "⭐ AVALIAR ESTE JOGO"}
                                </button>
                            }
                            {!user &&
                                <div className="alerta-neon">
                                    <span role="button" className="neon-amarelo" onClick={() => navigate("/login")}>Inicia sessão</span> para
                                    avaliar este jogo.
                                </div>
                            }

                            {formAberto === id &&
                                <div className="vidro borda-amarela mb-4">
                                    <Form onSubmit={handleSubmitAvaliacao}>
                                        <FormGroup>
                                            <Label className="rotulo">A tua nota</Label>
                                            <SeletorEstrelas valor={form.nota} onChange={(n) => setForm({...form, nota: n})}/>
                                        </FormGroup>
                                        <FormGroup>
                                            <Label className="rotulo">A tua opinião (opcional)</Label>
                                            <textarea className="form-control" rows="4" value={form.texto}
                                                      placeholder="O que achaste do jogo?"
                                                      onChange={(e) => setForm({...form, texto: e.target.value})}/>
                                            {ofensivo && <div className="aviso-linguagem mt-1">⚠ Modera a tua linguagem, por favor!</div>}
                                        </FormGroup>
                                        <FormGroup check className="mb-3">
                                            <Label check>
                                                <input type="checkbox" className="form-check-input" checked={form.spoiler}
                                                       onChange={(e) => setForm({...form, spoiler: e.target.checked})}/>
                                                {" "}A minha avaliação contém spoilers
                                            </Label>
                                        </FormGroup>
                                        {erroForm && <div className="alerta-neon alerta-erro">{erroForm}</div>}
                                        <button type="submit" className="btn-arcade btn-verde me-2" disabled={ofensivo}>💾 GUARDAR</button>
                                        <button type="button" className="btn-arcade btn-escuro" onClick={() => setFormAberto(null)}>CANCELAR</button>
                                    </Form>
                                </div>
                            }

                            {avaliacoes.length === 0 && <p className="texto-suave">Ainda ninguém avaliou este jogo. Sê o primeiro!</p>}

                            {avaliacoes.map(a => {
                                const propria = user && a.autor_info.id === user.id;
                                const escondida = a.spoiler && !propria && !spoilersVistos.includes(a.id);
                                const gostei = user && a.gostos_ids.includes(user.id);
                                return (
                                    <div key={a.id} className="avaliacao">
                                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                                            <LinhaAutor autor={a.autor_info} data={a.data}/>
                                            <span>
                                                <Estrelas nota={a.nota}/>
                                                <span className="pixel texto-pequeno neon-amarelo ms-2">{NOMES_NOTAS[a.nota]}</span>
                                            </span>
                                        </div>
                                        {a.spoiler && <span className="selo-tipo selo-staff">SPOILER</span>}
                                        {escondida ?
                                            <p className="spoiler-oculto p-2 mt-1" role="button"
                                               onClick={() => setSpoilersVistos([...spoilersVistos, a.id])}>
                                                <span className="neon-amarelo">⚠ Esta avaliação contém spoilers — clica para revelar.</span>
                                            </p>
                                            :
                                            <p className="mt-1 mb-1">{a.texto}</p>
                                        }
                                        <div className="d-flex gap-3 align-items-center">
                                            <button className={"btn-voto" + (gostei ? " cima" : "")} style={{width: "auto", padding: "0 8px"}}
                                                    onClick={() => darGosto(a)}>♥ {a.num_gostos}</button>
                                            {user && (propria || user.is_staff) &&
                                                <button className="btn-link-neon texto-pequeno" onClick={() => apagarAvaliacao(a)}>✖ apagar</button>
                                            }
                                            {!propria && <BotaoDenunciar campo="avaliacao" id={a.id}/>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    }

                    {separador === "comunidade" &&
                        <div>
                            <button className="btn-arcade mb-3" onClick={() => navigate("/nova-publicacao", {state: {jogo: jogo.id}})}>
                                ✏️ NOVA PUBLICAÇÃO SOBRE {jogo.titulo.toUpperCase()}
                            </button>
                            {extra.publicacoes.length === 0 && <p className="texto-suave">Ainda não há publicações sobre este jogo.</p>}
                            {extra.publicacoes.map(p =>
                                <CartaoPublicacao publicacao={p} key={p.id} aoAtualizar={atualizarPublicacao}/>
                            )}
                        </div>
                    }

                    {separador === "eventos" &&
                        <Row>
                            {extra.eventos.length === 0 && <p className="texto-suave">Não há eventos para este jogo.</p>}
                            {extra.eventos.map(e =>
                                <Col md="6" className="mb-4" key={e.id}><CartaoEvento evento={e}/></Col>
                            )}
                        </Row>
                    }

                    {separador === "salas" &&
                        <Row>
                            {extra.salas.length === 0 && <p className="texto-suave">Ainda não há salas de conversa sobre este jogo.</p>}
                            {extra.salas.map(s =>
                                <Col md="6" className="mb-3" key={s.id}><CartaoSala sala={s}/></Col>
                            )}
                        </Row>
                    }
                </Col>
            </Row>

            {/* ---------- Jogos relacionados ---------- */}
            {extra.relacionados.length > 0 &&
                <section className="mt-5">
                    <h2 className="titulo-seccao">🎯 SE GOSTAS DESTE, EXPERIMENTA...</h2>
                    <Row>
                        {extra.relacionados.map(j =>
                            <Col xs="6" sm="4" lg="2" className="mb-4" key={j.id}><CartaoJogo jogo={j}/></Col>
                        )}
                    </Row>
                </section>
            }
        </Container>
    );
}

export default JogoDetalhe;
