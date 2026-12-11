import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { useUserContext } from "../UserProvider";
import { API, comSessao, media } from "../api";
import Logo from "./Logo";

function BarraNavegacao() {

    const { user, setUser } = useUserContext();
    const navigate = useNavigate();

    const [pesquisa, setPesquisa] = useState("");
    const [menuAberto, setMenuAberto] = useState(false);       // menu do utilizador
    const [navAberta, setNavAberta] = useState(false);         // menu em ecrãs pequenos

    const irPara = (caminho) => {
        setMenuAberto(false);
        setNavAberta(false);
        navigate(caminho);
    };

    const handlePesquisa = (e) => {
        e.preventDefault();
        setNavAberta(false);
        navigate("/jogos", {state: {pesquisa: pesquisa}});
        setPesquisa("");
    };

    const handleLogout = () => {
        axios.get(API + 'logout/', comSessao)
            .then(() => {
                setUser(null);
                irPara("/");
            })
            .catch(() => alert("Não foi possível terminar a sessão."));
    };

    return (
        <nav className="navbar navbar-expand-lg barra-nav sticky-top">
            <div className="container">
                <span className="navbar-brand" role="button" onClick={() => irPara("/")}>
                    <Logo/>
                </span>

                <button className="navbar-toggler" type="button" onClick={() => setNavAberta(!navAberta)}>
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className={"collapse navbar-collapse" + (navAberta ? " show" : "")}>
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/" end onClick={() => setNavAberta(false)}>INÍCIO</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/jogos" onClick={() => setNavAberta(false)}>JOGOS</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/generos" onClick={() => setNavAberta(false)}>GÉNEROS</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/comunidade" onClick={() => setNavAberta(false)}>COMUNIDADE</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/salas" onClick={() => setNavAberta(false)}>SALAS</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className="nav-link" to="/eventos" onClick={() => setNavAberta(false)}>EVENTOS</NavLink>
                        </li>
                    </ul>

                    <form className="d-flex me-lg-3 my-2 my-lg-0" onSubmit={handlePesquisa}>
                        <input className="form-control form-control-sm pesquisa-nav" type="text"
                               placeholder="🔍 Procurar jogos..." value={pesquisa}
                               onChange={(e) => setPesquisa(e.target.value)}/>
                    </form>

                    {user ?
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn-arcade btn-escuro btn-pequeno" title="Mensagens privadas"
                                    onClick={() => irPara("/mensagens")}>💬</button>

                            <div className="dropdown">
                                <button className="btn-arcade btn-escuro btn-pequeno d-flex align-items-center gap-2"
                                        onClick={() => setMenuAberto(!menuAberto)}>
                                    <img src={media(user.avatar)} width="24" height="24" className="avatar" alt=""/>
                                    {user.username} ▾
                                </button>
                                {menuAberto &&
                                    <ul className="dropdown-menu dropdown-menu-end show" data-bs-popper="static">
                                        <li><span className="dropdown-item" role="button" onClick={() => irPara("/perfil")}>👾 O meu perfil</span></li>
                                        <li><span className="dropdown-item" role="button" onClick={() => irPara("/mensagens")}>💬 Mensagens</span></li>
                                        <li><span className="dropdown-item" role="button" onClick={() => irPara("/nova-publicacao")}>✏️ Nova publicação</span></li>
                                        {user.estudio &&
                                            <li><span className="dropdown-item" role="button" onClick={() => irPara("/painel-estudio")}>🏢 Painel do estúdio</span></li>
                                        }
                                        {user.is_staff &&
                                            <li><span className="dropdown-item" role="button" onClick={() => irPara("/administracao")}>🛡️ Administração</span></li>
                                        }
                                        <li><hr className="dropdown-divider"/></li>
                                        <li><span className="dropdown-item" role="button" onClick={handleLogout}>⏻ Terminar sessão</span></li>
                                    </ul>
                                }
                            </div>
                        </div>
                        :
                        <div className="d-flex gap-2">
                            <button className="btn-arcade btn-ciano btn-pequeno" onClick={() => irPara("/login")}>LOGIN</button>
                            <button className="btn-arcade btn-pequeno" onClick={() => irPara("/signup")}>CRIAR CONTA</button>
                        </div>
                    }
                </div>
            </div>
        </nav>
    );
}

export default BarraNavegacao;
