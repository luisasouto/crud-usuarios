import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { IonIcon } from "@ionic/react";
import {
    alertCircleOutline,
    checkmarkCircleOutline,
    closeOutline,
    personAddOutline,
} from "ionicons/icons";
import Modal from "react-modal";
import { useMask } from "@react-input/mask";
import Sidebar from "./Sidebar";
import UsuarioForm from "./UsuarioForm";
import { createUsuario, deleteUsuario, getUsuarios, updateUsuario } from "../services/api";

import "./Layout.css";

Modal.setAppElement("#root");

const initialFormData = {
    nome: "",
    email: "",
    senha: "",
    cpf: "",
    data_nascimento: "",
    foto: null,
};

function formatDateToInput(date) {
    if (!date || !date.includes("-")) {
        return date || "";
    }

    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
}

const modalStyles = {
    overlay: {
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        position: "relative",
        inset: "unset",
        border: "none",
        background: "transparent",
        padding: 0,
        overflow: "visible",
    },
};

export default function Layout() {
    const [modalIsOpen, setIsOpen] = useState(false);
    const [editingUsuario, setEditingUsuario] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(initialFormData);
    const [usuarios, setUsuarios] = useState([]);
    const [isLoadingUsuarios, setIsLoadingUsuarios] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notification, setNotification] = useState(null);

    const cpfRef = useMask({
        mask: "___.___.___-__",
        replacement: { _: /\d/ },
    });

    const dataRef = useMask({
        mask: "__/__/____",
        replacement: { _: /\d/ },
    });

    const fetchUsuarios = useCallback(async () => {
        const { data } = await getUsuarios();
        return Array.isArray(data) ? data : [];
    }, []);

    const loadUsuarios = useCallback(async () => {
        try {
            setIsLoadingUsuarios(true);
            const nextUsuarios = await fetchUsuarios();
            setUsuarios(nextUsuarios);
        } catch (error) {
            console.error(error);
            setUsuarios([]);
        } finally {
            setIsLoadingUsuarios(false);
        }
    }, [fetchUsuarios]);

    useEffect(() => {
        async function loadInitialUsuarios() {
            try {
                const nextUsuarios = await fetchUsuarios();
                setUsuarios(nextUsuarios);
            } catch (error) {
                console.error(error);
                setUsuarios([]);
            } finally {
                setIsLoadingUsuarios(false);
            }
        }

        loadInitialUsuarios();
    }, [fetchUsuarios]);

    useEffect(() => {
        if (!notification) {
            return;
        }

        const timeoutId = setTimeout(() => {
            setNotification(null);
        }, 3500);

        return () => clearTimeout(timeoutId);
    }, [notification]);

    function openCreateModal() {
        setEditingUsuario(null);
        setFormData(initialFormData);
        setIsOpen(true);
    }

    function closeModal() {
        setIsOpen(false);
        setEditingUsuario(null);
        setFormData(initialFormData);
    }

    function openEditModal(usuario) {
        setEditingUsuario(usuario);
        setFormData({
            nome: usuario.nome || "",
            email: usuario.acf?.email || "",
            senha: "",
            cpf: usuario.acf?.cpf || "",
            data_nascimento: formatDateToInput(usuario.acf?.data_nascimento),
            foto: null,
        });
        setIsOpen(true);
    }

    function handleChange(e) {
        const { files, name, type, value } = e.target;

        if (type === "file") {
            const file = files?.[0] || null;

            if (!file) {
                setFormData((prev) => ({
                    ...prev,
                    [name]: null,
                }));
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                setFormData((prev) => ({
                    ...prev,
                    [name]: {
                        data: reader.result,
                        name: file.name,
                        type: file.type,
                    },
                }));
            };

            reader.readAsDataURL(file);
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const isEditing = Boolean(editingUsuario);

        try {
            setIsSubmitting(true);
            const payload = {
                ...formData,
                ...(isEditing && !formData.senha ? { senha: undefined } : {}),
            };

            const { data } = isEditing
                ? await updateUsuario(editingUsuario.id, payload)
                : await createUsuario(payload);

            if (!data?.success) {
                throw new Error(data?.message || "Erro ao salvar usuário");
            }

            setNotification({
                type: "success",
                message: isEditing
                    ? "Usuário atualizado com sucesso!"
                    : "Usuário criado com sucesso!",
            });
            closeModal();
            await loadUsuarios();
        } catch (error) {
            console.error(error);
            setNotification({
                type: "error",
                message: "Erro ao salvar usuário. Tente novamente.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    function openDeleteConfirm(usuario) {
        setDeleteTarget(usuario);
    }

    function closeDeleteConfirm() {
        setDeleteTarget(null);
    }

    async function handleDeleteUsuario() {
        try {
            const { data } = await deleteUsuario(deleteTarget.id);

            if (!data?.success) {
                throw new Error(data?.message || "Erro ao excluir usuário");
            }

            setNotification({
                type: "success",
                message: "Usuário excluído com sucesso!",
            });
            closeDeleteConfirm();
            await loadUsuarios();
        } catch (error) {
            console.error(error);
            setNotification({
                type: "error",
                message: "Erro ao excluir usuário. Tente novamente.",
            });
        }
    }

    return (
        <div className="layout-container">
            <Sidebar />

            <Outlet
                context={{
                    usuarios,
                    isLoadingUsuarios,
                    reloadUsuarios: loadUsuarios,
                    onEditUsuario: openEditModal,
                    onDeleteUsuario: openDeleteConfirm,
                }}
            />

            <Modal
                isOpen={modalIsOpen}
                onRequestClose={closeModal}
                style={modalStyles}
                contentLabel={editingUsuario ? "Editar usuário" : "Cadastrar usuário"}
            >
                <div className="modal-container">
                    <div className="modal-header">
                        <h2>{editingUsuario ? "Editar usuário" : "Cadastrar usuário"}</h2>

                        <button
                            type="button"
                            className="modal-close"
                            onClick={closeModal}
                            aria-label="Fechar modal"
                        >
                            <IonIcon icon={closeOutline} />
                        </button>
                    </div>

                    <UsuarioForm
                        formData={formData}
                        onChange={handleChange}
                        onSubmit={handleSubmit}
                        cpfRef={cpfRef}
                        dataRef={dataRef}
                        isSubmitting={isSubmitting}
                        isEditing={Boolean(editingUsuario)}
                    />
                </div>
            </Modal>

            {deleteTarget && (
                <div className="confirm-overlay" role="dialog" aria-modal="true">
                    <div className="confirm-card">
                        <div className="confirm-card__icon">
                            <IonIcon icon={alertCircleOutline} />
                        </div>

                        <div className="confirm-card__content">
                            <h2>Excluir usuário?</h2>
                            <p>
                                Essa ação vai remover {deleteTarget.nome} da listagem e não
                                poderá ser desfeita.
                            </p>
                        </div>

                        <div className="confirm-card__actions">
                            <button
                                type="button"
                                className="confirm-card__button confirm-card__button--ghost"
                                onClick={closeDeleteConfirm}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="confirm-card__button confirm-card__button--danger"
                                onClick={handleDeleteUsuario}
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {notification && (
                <div className={`toast toast--${notification.type}`} role="status">
                    <IonIcon icon={checkmarkCircleOutline} />
                    <span>{notification.message}</span>
                </div>
            )}

            <button
                onClick={openCreateModal}
                className="fab"
                aria-label="Cadastrar usuário"
            >
                <IonIcon icon={personAddOutline} />
            </button>
        </div>
    );
}
