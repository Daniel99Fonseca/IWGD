import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "reactstrap";
import axios from "axios";
import { useUserContext } from "../../UserProvider";
import { API, comCSRF, media, mensagemErro } from "../../api";
import { formatarData } from "../../utils";

// Gestão de utilizadores (suspender, promover a admin, apagar) e aprovação de estúdios
function AdminUtilizadores({ utilizadores, estudios, aoAlterar }) {

    const navigate = useNavigate();
    const { user } = useUserContext();
    const [pesquisa, setPesquisa] = useState("");

    const aprovarEstudio = (estudio, aprovado) => {
        axios.put(API + 'admin/estudio/' + estudio.id, {aprovado: aprovado}, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível alterar o estúdio.")));
    };

    const alterar = (utilizador, campos) => {
        axios.put(API + 'admin/utilizador/' + utilizador.id, campos, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível alterar o utilizador.")));
    };

    const apagar = (utilizador) => {
        if (!confirm("Apagar definitivamente a conta de " + utilizador.username + " e todos os seus conteúdos?")) {
            return;
        }
        axios.delete(API + 'admin/utilizador/' + utilizador.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar o utilizador.")));
    };

    const texto = pesquisa.toLowerCase();
    const lista = [];
    for (const u of utilizadores) {
        if (texto === "" || u.username.toLowerCase().includes(texto)) {
            lista.push(u);
        }
    }

    return (
        <div>
            <h2 className="titulo-seccao">🏢 ESTÚDIOS</h2>
            <div className="vidro p-2 mb-4">
                <Table responsive className="tabela-admin mb-0">
                    <thead>
                        <tr><th>Estúdio</th><th>Conta</th><th>Website</th><th>Pedido</th><th>Jogos</th><th>Estado</th><th></th></tr>
                    </thead>
                    <tbody>
                        {estudios.map(e =>
                            <tr key={e.id}>
                                <td>
                                    <img src={media(e.logo)} width="32" height="32" className="avatar me-2" alt=""/>
                                    <b>{e.nome}</b>
                                    <div className="texto-pequeno texto-suave">{e.descricao.slice(0, 80)}</div>
                                </td>
                                <td>{e.username}</td>
                                <td className="texto-pequeno">{e.website}</td>
                                <td>{formatarData(e.data_pedido)}</td>
                                <td>{e.num_jogos}</td>
                                <td>
                                    {e.aprovado ?
                                        <span className="selo-tipo" style={{backgroundColor: "#39ff14"}}>APROVADO</span>
                                        :
                                        <span className="selo-tipo" style={{backgroundColor: "#ffe600"}}>PENDENTE</span>
                                    }
                                </td>
                                <td className="text-end">
                                    {e.aprovado ?
                                        <button className="btn-arcade btn-pequeno btn-escuro" onClick={() => aprovarEstudio(e, false)}>REVOGAR</button>
                                        :
                                        <button className="btn-arcade btn-pequeno btn-verde" onClick={() => aprovarEstudio(e, true)}>✔ APROVAR</button>
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <h2 className="titulo-seccao">👥 UTILIZADORES ({utilizadores.length})</h2>
                <input className="form-control form-control-sm mb-3" style={{maxWidth: "240px"}} placeholder="🔍 Procurar username..."
                       value={pesquisa} onChange={(e) => setPesquisa(e.target.value)}/>
            </div>
            <div className="vidro p-2">
                <Table responsive className="tabela-admin mb-0">
                    <thead>
                        <tr><th>Utilizador</th><th>Tipo</th><th>Email</th><th>Registo</th><th>Posts</th><th>Aval.</th><th>Estado</th><th></th></tr>
                    </thead>
                    <tbody>
                        {lista.map(u =>
                            <tr key={u.id}>
                                <td>
                                    <img src={media(u.avatar)} width="28" height="28" className="avatar me-2" alt=""/>
                                    <b role="button" onClick={() => navigate("/jogador", {state: {username: u.username}})}>{u.username}</b>
                                    {u.is_staff && <span className="selo-tipo selo-staff ms-2">STAFF</span>}
                                </td>
                                <td>{u.estudio ? "Estúdio" : "Jogador"}</td>
                                <td className="texto-pequeno">{u.email}</td>
                                <td>{formatarData(u.data_registo)}</td>
                                <td>{u.num_publicacoes}</td>
                                <td>{u.num_avaliacoes}</td>
                                <td>
                                    {u.is_active ?
                                        <span className="neon-verde">● ativa</span>
                                        :
                                        <span className="neon-vermelho">● suspensa</span>
                                    }
                                </td>
                                <td className="text-end">
                                    {u.id !== user.id &&
                                        <>
                                            <button className="btn-arcade btn-pequeno btn-escuro me-1 mb-1"
                                                    onClick={() => alterar(u, {is_active: !u.is_active})}>
                                                {u.is_active ? "SUSPENDER" : "REATIVAR"}
                                            </button>
                                            <button className="btn-arcade btn-pequeno btn-ciano me-1 mb-1"
                                                    onClick={() => alterar(u, {is_staff: !u.is_staff})}>
                                                {u.is_staff ? "TIRAR ADMIN" : "TORNAR ADMIN"}
                                            </button>
                                            <button className="btn-arcade btn-pequeno btn-vermelho mb-1" onClick={() => apagar(u)}>🗑️</button>
                                        </>
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            </div>
        </div>
    );
}

export default AdminUtilizadores;
