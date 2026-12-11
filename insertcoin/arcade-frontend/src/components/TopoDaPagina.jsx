import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Sempre que se muda de página (novo location), volta ao topo da janela
function TopoDaPagina() {

    const location = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location]);

    return null;
}

export default TopoDaPagina;
