import { useEffect, useState } from "react";
import { Container } from "reactstrap";
import axios from "axios";
import { API, comSessao } from "../../api";
import AdminResumo from "./AdminResumo";
import AdminJogos from "./AdminJogos";
import AdminGeneros from "./AdminGeneros";
import AdminUtilizadores from "./AdminUtilizadores";
import AdminDenuncias from "./AdminDenuncias";
import AdminSalas from "./AdminSalas";

// Área de administração (apenas para utilizadores staff)
function PainelAdmin() {

    const [separador, setSeparador] = useState("resumo");
    const [estatisticas, setEstatisticas] = useState(null);
    const [jogos, setJogos] = useState([]);
    const [estudios, setEstudios] = useState([]);
    const [utilizadores, setUtilizadores] = useState([]);
    const [denuncias, setDenuncias] = useState([]);
    const [salas, setSalas] = useState([]);

    const carregarJogos = () => {
        axios.get(API + 'admin/jogos/', comSessao).then(res => setJogos(res.data));
        axios.get(API + 'estatisticas/', comSessao).then(res => setEstatisticas(res.data));
    };
    const carregarUtilizadores = () => {
        axios.get(API + 'admin/utilizadores/', comSessao).then(res => setUtilizadores(res.data));
        axios.get(API + 'admin/estudios/', comSessao).then(res => setEstudios(res.data));
    };
    const carregarDenuncias = () => {
        axios.get(API + 'denuncias/', comSessao).then(res => setDenuncias(res.data));
    };
    const carregarSalas = () => {
        axios.get(API + 'chats/', comSessao).then(res => setSalas(res.data));
    };

    useEffect(() => {
        carregarJogos();
        carregarUtilizadores();
        carregarDenuncias();
        carregarSalas();
    }, []);

    // Contagens de pendentes (para os avisos nos separadores)
    let jogosPendentes = 0;
    for (const j of jogos) {
        if (j.estado === "pendente") {
            jogosPendentes++;
        }
    }
    let estudiosPendentes = 0;
    for (const e of estudios) {
        if (!e.aprovado) {
            estudiosPendentes++;
        }
    }
    let denunciasPendentes = 0;
    for (const d of denuncias) {
        if (d.estado === "pendente") {
            denunciasPendentes++;
        }
    }
    const pendentes = {jogos: jogosPendentes, estudios: estudiosPendentes, denuncias: denunciasPendentes};

    const botao = (id, texto, contador) =>
        <button className={"separador" + (separador === id ? " ativo" : "")} onClick={() => setSeparador(id)}>
            {texto}{contador > 0 && <span className="neon-vermelho"> ({contador})</span>}
        </button>;

    return (
        <Container className="conteudo">
            <h1 className="titulo-pagina">🛡️ ADMINISTRAÇÃO</h1>
            <p className="texto-suave">Gestão do catálogo, dos géneros, dos utilizadores, das salas e dos conteúdos denunciados.</p>

            <div className="separadores">
                {botao("resumo", "📊 RESUMO", 0)}
                {botao("jogos", "🎮 JOGOS", jogosPendentes)}
                {botao("generos", "🎨 GÉNEROS E PLATAFORMAS", 0)}
                {botao("utilizadores", "👥 UTILIZADORES", estudiosPendentes)}
                {botao("denuncias", "⚑ DENÚNCIAS", denunciasPendentes)}
                {botao("salas", "🗨️ SALAS", 0)}
            </div>

            {separador === "resumo" &&
                <AdminResumo estatisticas={estatisticas} pendentes={pendentes} irPara={setSeparador}/>
            }
            {separador === "jogos" && <AdminJogos jogos={jogos} aoAlterar={carregarJogos}/>}
            {separador === "generos" && <AdminGeneros/>}
            {separador === "utilizadores" &&
                <AdminUtilizadores utilizadores={utilizadores} estudios={estudios} aoAlterar={carregarUtilizadores}/>
            }
            {separador === "denuncias" && <AdminDenuncias denuncias={denuncias} aoAlterar={carregarDenuncias}/>}
            {separador === "salas" && <AdminSalas salas={salas} aoAlterar={carregarSalas}/>}
        </Container>
    );
}

export default PainelAdmin;
