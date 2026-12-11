import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useUserContext } from "./UserProvider";

import BarraNavegacao from "./components/BarraNavegacao";
import Rodape from "./components/Rodape";
import TopoDaPagina from "./components/TopoDaPagina";
import Carregando from "./components/Carregando";
import MensagemLogin from "./components/MensagemLogin";
import SemPermissao from "./components/SemPermissao";

import Home from "./pages/Home";
import Catalogo from "./pages/Catalogo";
import JogoDetalhe from "./pages/JogoDetalhe";
import Generos from "./pages/Generos";
import GeneroDetalhe from "./pages/GeneroDetalhe";
import Comunidade from "./pages/Comunidade";
import PublicacaoDetalhe from "./pages/PublicacaoDetalhe";
import NovaPublicacao from "./pages/NovaPublicacao";
import Salas from "./pages/Salas";
import Sala from "./pages/Sala";
import Mensagens from "./pages/Mensagens";
import Eventos from "./pages/Eventos";
import EventoDetalhe from "./pages/EventoDetalhe";
import Perfil from "./pages/Perfil";
import PerfilPublico from "./pages/PerfilPublico";
import EstudioPublico from "./pages/EstudioPublico";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PainelEstudio from "./pages/estudio/PainelEstudio";
import PainelAdmin from "./pages/admin/PainelAdmin";
import NaoEncontrado from "./pages/NaoEncontrado";

function SiteRoutes() {

    const { user, verificado } = useUserContext();

    return (
        <BrowserRouter>
            <TopoDaPagina/>
            <BarraNavegacao/>
            <main>
                {!verificado ?
                    <Carregando/>
                    :
                    <Routes>
                        {/* Páginas públicas (visitantes) */}
                        <Route path="/" element={<Home/>}/>
                        <Route path="/jogos" element={<Catalogo/>}/>
                        <Route path="/jogo" element={<JogoDetalhe/>}/>
                        <Route path="/generos" element={<Generos/>}/>
                        <Route path="/genero" element={<GeneroDetalhe/>}/>
                        <Route path="/comunidade" element={<Comunidade/>}/>
                        <Route path="/publicacao" element={<PublicacaoDetalhe/>}/>
                        <Route path="/salas" element={<Salas/>}/>
                        <Route path="/sala" element={<Sala/>}/>
                        <Route path="/eventos" element={<Eventos/>}/>
                        <Route path="/evento" element={<EventoDetalhe/>}/>
                        <Route path="/jogador" element={<PerfilPublico/>}/>
                        <Route path="/estudio" element={<EstudioPublico/>}/>
                        <Route path="/login" element={<Login/>}/>
                        <Route path="/signup" element={<Signup/>}/>

                        {/* Páginas de utilizadores registados */}
                        <Route path="/perfil" element={user ? <Perfil/> : <MensagemLogin/>}/>
                        <Route path="/mensagens" element={user ? <Mensagens/> : <MensagemLogin/>}/>
                        <Route path="/nova-publicacao" element={user ? <NovaPublicacao/> : <MensagemLogin/>}/>

                        {/* Área dos estúdios */}
                        <Route path="/painel-estudio" element={
                            !user ? <MensagemLogin/> :
                                (user.estudio ? <PainelEstudio/> :
                                    <SemPermissao texto="Esta área é exclusiva para contas de estúdio."/>)
                        }/>

                        {/* Área de administração */}
                        <Route path="/administracao" element={
                            !user ? <MensagemLogin/> :
                                (user.is_staff ? <PainelAdmin/> :
                                    <SemPermissao texto="Esta área é exclusiva para a equipa de administração."/>)
                        }/>

                        <Route path="*" element={<NaoEncontrado/>}/>
                    </Routes>
                }
            </main>
            <Rodape/>
        </BrowserRouter>
    );
}

export default SiteRoutes;
