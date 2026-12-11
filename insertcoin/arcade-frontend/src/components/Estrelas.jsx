// Mostra uma nota de 0 a 5 com estrelas (incluindo meias estrelas).
// Cada estrela tem uma camada amarela por cima, com uma largura em %
// e overflow: hidden, para "cortar" a estrela no sítio certo.
function Estrelas({ nota, tamanho }) {

    const estrelas = [];
    for (let i = 0; i < 5; i++) {
        let preenchimento = nota - i;
        if (preenchimento > 1) {
            preenchimento = 1;
        }
        if (preenchimento < 0) {
            preenchimento = 0;
        }
        estrelas.push(
            <span className="estrela" key={i}>
                ★
                <span className="estrela-cheia" style={{width: (preenchimento * 100) + "%"}}>★</span>
            </span>
        );
    }

    return (
        <span className="estrelas" style={{fontSize: tamanho ? tamanho : "1em"}} title={nota + " / 5"}>
            {estrelas}
        </span>
    );
}

export default Estrelas;
