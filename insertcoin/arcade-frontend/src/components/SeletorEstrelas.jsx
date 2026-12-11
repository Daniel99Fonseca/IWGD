import { useState } from "react";
import { NOMES_NOTAS } from "../utils";

// Escolha da nota de uma avaliação: ao passar o rato (onMouseOver) as
// estrelas acendem; ao clicar (onClick) a nota fica escolhida.
function SeletorEstrelas({ valor, onChange }) {

    const [destaque, setDestaque] = useState(0);
    const mostrar = destaque > 0 ? destaque : valor;

    return (
        <div>
            <span className="seletor-estrelas" onMouseOut={() => setDestaque(0)}>
                {[1, 2, 3, 4, 5].map(n =>
                    <span key={n} role="button"
                          className={"estrela" + (n <= mostrar ? " acesa" : "")}
                          onMouseOver={() => setDestaque(n)}
                          onClick={() => onChange(n)}>★</span>
                )}
            </span>
            <span className="pixel neon-amarelo ms-2">{NOMES_NOTAS[mostrar]}</span>
        </div>
    );
}

export default SeletorEstrelas;
