import PiscaTexto from "./PiscaTexto";

function Carregando({ texto }) {
    return (
        <div className="ecra-mensagem">
            <img src="/img/sprites/joystick.png" width="64" height="64" alt=""/>
            <h4><PiscaTexto texto={texto ? texto : "A CARREGAR..."} className="neon-ciano" intervalo={400}/></h4>
        </div>
    );
}

export default Carregando;
