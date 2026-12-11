// Título com "sombra" em 3D: duas camadas do mesmo texto, sobrepostas com
// position: absolute e ligeiramente deslocadas (ver .texto-3d no CSS)
function TextoSombra({ texto, className }) {
    return (
        <span className={"texto-3d " + (className ? className : "")}>
            <span className="camada-sombra">{texto}</span>
            <span className="camada-frente">{texto}</span>
        </span>
    );
}

export default TextoSombra;
