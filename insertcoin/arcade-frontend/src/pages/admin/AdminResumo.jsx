import { useNavigate } from "react-router-dom";
import { Row, Col } from "reactstrap";

function AdminResumo({ estatisticas, pendentes, irPara }) {

    const navigate = useNavigate();

    const cartao = (numero, texto, separador, cor) =>
        <Col md="4" className="mb-4">
            <div className="vidro text-center" style={{borderColor: numero > 0 ? cor : "#2c2c66"}}>
                <div className="nota-grande" style={{color: numero > 0 ? cor : "#9a9ac0"}}>{numero}</div>
                <p className="pixel">{texto}</p>
                <button className="btn-arcade btn-pequeno btn-escuro" onClick={() => irPara(separador)}>REVER →</button>
            </div>
        </Col>;

    return (
        <div>
            <h2 className="titulo-seccao">⚠ À ESPERA DE DECISÃO</h2>
            <Row>
                {cartao(pendentes.jogos, "JOGOS SUGERIDOS PENDENTES", "jogos", "#ffe600")}
                {cartao(pendentes.estudios, "ESTÚDIOS POR APROVAR", "utilizadores", "#00f0ff")}
                {cartao(pendentes.denuncias, "DENÚNCIAS POR RESOLVER", "denuncias", "#ff3860")}
            </Row>

            {estatisticas &&
                <>
                    <h2 className="titulo-seccao">📊 A COMUNIDADE EM NÚMEROS</h2>
                    <div className="mb-4">
                        <div className="placar"><span className="placar-numero">{estatisticas.jogos}</span><span className="placar-label">JOGOS NO CATÁLOGO</span></div>
                        <div className="placar"><span className="placar-numero">{estatisticas.jogadores}</span><span className="placar-label">CONTAS ATIVAS</span></div>
                        <div className="placar"><span className="placar-numero">{estatisticas.avaliacoes}</span><span className="placar-label">AVALIAÇÕES</span></div>
                        <div className="placar"><span className="placar-numero">{estatisticas.publicacoes}</span><span className="placar-label">PUBLICAÇÕES</span></div>
                        <div className="placar"><span className="placar-numero">{estatisticas.salas}</span><span className="placar-label">SALAS</span></div>
                        <div className="placar"><span className="placar-numero">{estatisticas.eventos}</span><span className="placar-label">EVENTOS FUTUROS</span></div>
                    </div>
                </>
            }

            <h2 className="titulo-seccao">⚡ AÇÕES RÁPIDAS</h2>
            <div>
                <button className="btn-arcade me-2 mb-2" onClick={() => navigate("/nova-publicacao", {state: {tipo: "anuncio"}})}>
                    📢 PUBLICAR ANÚNCIO
                </button>
                <button className="btn-arcade btn-ciano me-2 mb-2" onClick={() => irPara("jogos")}>➕ ADICIONAR JOGO</button>
                <button className="btn-arcade btn-magenta me-2 mb-2" onClick={() => irPara("generos")}>🎨 GERIR GÉNEROS</button>
            </div>
        </div>
    );
}

export default AdminResumo;
