import { useNavigate } from "react-router-dom";

// Etiqueta de um género, com a cor neon desse género
function BadgeGenero({ genero }) {

    const navigate = useNavigate();

    const abrirGenero = (e) => {
        e.stopPropagation();   // para não ativar também o clique do cartão onde está
        navigate("/genero", {state: {id: genero.id}});
    };

    return (
        <span className="badge-genero" role="button" onClick={abrirGenero}
              style={{color: genero.cor, borderColor: genero.cor}}>
            {genero.icone} {genero.nome}
        </span>
    );
}

export default BadgeGenero;
