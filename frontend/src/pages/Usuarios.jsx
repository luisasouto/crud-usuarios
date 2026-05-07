import { useOutletContext } from "react-router-dom";
import { IonIcon } from "@ionic/react";
import { createOutline, trashOutline } from "ionicons/icons";
import "./Usuarios.css";

function getUsuarioEmail(usuario) {
    return usuario?.acf?.email || "Email não informado";
}

function getUsuarioFoto(usuario) {
    const foto = usuario?.acf?.foto;

    if (!foto) {
        return "";
    }

    if (typeof foto === "string") {
        return foto;
    }

    return foto.sizes?.thumbnail || foto.url || "";
}

function getUsuarioInitials(nome = "") {
    return nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

export default function Usuarios() {
    const {
        usuarios = [],
        isLoadingUsuarios = false,
        onEditUsuario,
        onDeleteUsuario,
    } = useOutletContext();

    return (
        <section className="usuarios">
            <div className="usuarios__header">
                <div>
                    <h1 className="usuarios__title">Usuários</h1>
                    <p className="usuarios__description">
                        Gerencie os usuários cadastrados no sistema.
                    </p>
                </div>
            </div>

            <div className="usuarios__content">
                {isLoadingUsuarios ? (
                    <p className="usuarios__feedback">Carregando usuários...</p>
                ) : usuarios.length === 0 ? (
                    <p className="usuarios__feedback">Nenhum usuário cadastrado ainda.</p>
                ) : (
                    <div className="usuarios__list">
                        {usuarios.map((usuario) => (
                            <article className="usuario-card" key={usuario.id}>
                                <div className="usuario-card__main">
                                    <div className="usuario-card__avatar">
                                        {getUsuarioFoto(usuario) ? (
                                            <img
                                                src={getUsuarioFoto(usuario)}
                                                alt={`Foto de ${usuario.nome}`}
                                            />
                                        ) : (
                                            <span>{getUsuarioInitials(usuario.nome) || "?"}</span>
                                        )}
                                    </div>

                                    <div className="usuario-card__info">
                                        <h2>{usuario.nome}</h2>
                                        <span>{getUsuarioEmail(usuario)}</span>
                                    </div>
                                </div>

                                <div className="usuario-card__actions">
                                    <button
                                        className="usuario-card__button edit"
                                        type="button"
                                        aria-label={`Editar ${usuario.nome}`}
                                        onClick={() => onEditUsuario(usuario)}
                                    >
                                        <IonIcon icon={createOutline} />
                                    </button>
                                    <button
                                        className="usuario-card__button delete"
                                        type="button"
                                        aria-label={`Excluir ${usuario.nome}`}
                                        onClick={() => onDeleteUsuario(usuario)}
                                    >
                                        <IonIcon icon={trashOutline} />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
