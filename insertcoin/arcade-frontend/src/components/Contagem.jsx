import { useEffect, useState } from "react";
import { calcularContagem } from "../utils";

// Contagem decrescente até ao início de um evento, atualizada a cada segundo
function Contagem({ data }) {

    const [falta, setFalta] = useState(calcularContagem(data));

    useEffect(() => {
        const intervalo = setInterval(() => {
            setFalta(calcularContagem(data));
        }, 1000);
        return () => {
            clearInterval(intervalo);
        };
    }, [data]);

    if (falta === null) {
        return <div className="pixel neon-magenta">▶ O EVENTO JÁ COMEÇOU</div>;
    }

    return (
        <div>
            <div className="bloco-contagem">
                <span className="numero-contagem">{falta.dias}</span>
                <span className="legenda-contagem">DIAS</span>
            </div>
            <div className="bloco-contagem">
                <span className="numero-contagem">{falta.horas}</span>
                <span className="legenda-contagem">HORAS</span>
            </div>
            <div className="bloco-contagem">
                <span className="numero-contagem">{falta.minutos}</span>
                <span className="legenda-contagem">MIN</span>
            </div>
            <div className="bloco-contagem">
                <span className="numero-contagem">{falta.segundos}</span>
                <span className="legenda-contagem">SEG</span>
            </div>
        </div>
    );
}

export default Contagem;
