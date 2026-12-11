import { useNavigate } from "react-router-dom";
import { Table } from "reactstrap";
import axios from "axios";
import { API, comCSRF, mensagemErro } from "../../api";
import { formatarData, tempoDecorrido } from "../../utils";

// Gestão das salas de chat públicas da comunidade
function AdminSalas({ salas, aoAlterar }) {

    const navigate = useNavigate();

    const apagar = (sala) => {
        if (!confirm("Apagar a sala \"" + sala.nome + "\" e todas as suas mensagens?")) {
            return;
        }
        axios.delete(API + 'chat/' + sala.id, comCSRF())
            .then(() => aoAlterar())
            .catch(err => alert(mensagemErro(err, "Não foi possível apagar a sala.")));
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="texto-suave mb-0">As salas públicas podem ser criadas por qualquer utilizador registado.</p>
                <button className="btn-arcade" onClick={() => navigate("/salas")}>➕ CRIAR SALA</button>
            </div>
            <div className="vidro p-2">
                <Table responsive className="tabela-admin mb-0">
                    <thead>
                        <tr><th>Sala</th><th>Género</th><th>Jogo</th><th>Criada</th><th>Mensagens</th><th>Última atividade</th><th></th></tr>
                    </thead>
                    <tbody>
                        {salas.map(s =>
                            <tr key={s.id}>
                                <td><b role="button" onClick={() => navigate("/sala", {state: {id: s.id}})}>{s.nome}</b></td>
                                <td>{s.genero_info && <span style={{color: s.genero_info.cor}}>{s.genero_info.icone} {s.genero_info.nome}</span>}</td>
                                <td>{s.jogo_info && s.jogo_info.titulo}</td>
                                <td>{formatarData(s.data_criacao)}</td>
                                <td>{s.num_mensagens}</td>
                                <td>{s.ultima_mensagem ? tempoDecorrido(s.ultima_mensagem.data) : "—"}</td>
                                <td className="text-end">
                                    <button className="btn-arcade btn-pequeno btn-escuro me-1 mb-1" onClick={() => navigate("/sala", {state: {id: s.id}})}>VER</button>
                                    <button className="btn-arcade btn-pequeno btn-vermelho mb-1" onClick={() => apagar(s)}>🗑️</button>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            </div>
        </div>
    );
}

export default AdminSalas;
