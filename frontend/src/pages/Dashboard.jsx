import { useOutletContext } from "react-router-dom";
import "./Dashboard.css";

function getUsuarioEmail(usuario) {
    return usuario?.acf?.email || "Email não informado";
}

export default function Dashboard() {
    const { usuarios = [], isLoadingUsuarios = false } = useOutletContext();
    const latestUsuarios = usuarios.slice(0, 6);

    return (
        <section className="dashboard">
            <div className="dashboard__header">
                <h1>Dashboard</h1>
                <p>Acompanhe os usuários cadastrados no sistema.</p>
            </div>

            <ul className="dashboard__metrics">
                <li className="dashboard__metric">
                    <span>Total de usuários</span>
                    <strong>{usuarios.length}</strong>
                </li>
                <li className="dashboard__metric">
                    <span>Últimos registros</span>
                    <strong>{latestUsuarios.length}</strong>
                </li>
                <li className="dashboard__metric">
                    <span>Status</span>
                    <strong>{isLoadingUsuarios ? "Carregando" : "Online"}</strong>
                </li>
            </ul>

            <div className="dashboard__panel">
                <div className="dashboard__panel-header">
                    <h2>Usuários cadastrados</h2>
                    <span>{usuarios.length} no total</span>
                </div>

                {isLoadingUsuarios ? (
                    <p className="dashboard__feedback">Carregando usuários...</p>
                ) : latestUsuarios.length === 0 ? (
                    <p className="dashboard__feedback">Nenhum usuário cadastrado ainda.</p>
                ) : (
                    <ul className="dashboard__users">
                        {latestUsuarios.map((usuario) => (
                            <li className="dashboard-user" key={usuario.id}>
                                <div>
                                    <strong>{usuario.nome}</strong>
                                    <span>{getUsuarioEmail(usuario)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
