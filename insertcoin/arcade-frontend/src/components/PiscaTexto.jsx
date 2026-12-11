import { useEffect, useState } from "react";

// Texto a piscar como nos ecrãs das máquinas arcade ("PRESS START").
// O efeito é feito com um temporizador que alterna a classe opacity-0 do Bootstrap.
function PiscaTexto({ texto, className, intervalo }) {

    const [visivel, setVisivel] = useState(true);

    useEffect(() => {
        const temporizador = setInterval(() => {
            setVisivel(anterior => !anterior);
        }, intervalo ? intervalo : 600);
        return () => {
            clearInterval(temporizador);
        };
    }, [intervalo]);

    return (
        <span className={(className ? className : "press-start") + (visivel ? "" : " opacity-0")}>
            {texto}
        </span>
    );
}

export default PiscaTexto;
