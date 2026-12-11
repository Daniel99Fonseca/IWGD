import { media } from "../api";
import { formatarData } from "../utils";

// Cabeçalho dos perfis (próprio e público): avatar, nome, selos e biografia.
// Os botões de cada página são passados como children.
function CabecalhoPerfil({ utilizador, numeros, children }) {
    return (
        <div className="vidro mb-4">
            <div className="d-flex flex-wrap gap-4 align-items-center">
                <img src={media(utilizador.avatar)} width="120" height="120" className="avatar avatar-grande" alt=""/>
                <div className="flex-grow-1">
                    <div className="mb-1">
                        {utilizador.is_staff && <span className="selo-tipo selo-staff">STAFF</span>}
                        {utilizador.estudio && <span className="selo-tipo selo-estudio">ESTÚDIO</span>}
                        {!utilizador.estudio && <span className="selo-tipo" style={{backgroundColor: "#39ff14"}}>JOGADOR</span>}
                    </div>
                    <h1 className="titulo-pagina mb-1">{utilizador.username}</h1>
                    <p className="mb-1">{utilizador.bio ? utilizador.bio : <span className="texto-suave">Sem biografia... ainda.</span>}</p>
                    <p className="texto-pequeno texto-suave mb-2">🕹️ Membro desde {formatarData(utilizador.data_registo)}</p>
                    {children}
                </div>
                <div className="d-flex flex-wrap">
                    {numeros.map(n =>
                        <div className="placar" key={n.label}>
                            <span className="placar-numero">{n.valor}</span>
                            <span className="placar-label">{n.label}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CabecalhoPerfil;
