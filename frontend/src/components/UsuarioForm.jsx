export default function UsuarioForm({
    formData,
    onChange,
    onSubmit,
    cpfRef,
    dataRef,
    isSubmitting,
    isEditing,
}) {
    const photoPreview = formData.foto?.data;

    return (
        <form className="modal-form" onSubmit={onSubmit} autoComplete="off">
            <div className="form-group">
                <label htmlFor="nome">Nome</label>
                <input
                    id="nome"
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={onChange}
                    placeholder="Digite o nome"
                    autoComplete="off"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={onChange}
                    placeholder="Digite o email"
                    autoComplete="off"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="senha">Senha</label>
                <input
                    id="senha"
                    type="password"
                    name="senha"
                    value={formData.senha}
                    onChange={onChange}
                    placeholder={isEditing ? "Deixe em branco para manter" : "Digite a senha"}
                    autoComplete="new-password"
                    required={!isEditing}
                />
            </div>

            <div className="form-group">
                <label htmlFor="cpf">CPF</label>
                <input
                    id="cpf"
                    ref={cpfRef}
                    type="text"
                    name="cpf"
                    value={formData.cpf}
                    onChange={onChange}
                    placeholder="000.000.000-00"
                    autoComplete="off"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="data_nascimento">Data de nascimento</label>
                <input
                    id="data_nascimento"
                    ref={dataRef}
                    type="text"
                    name="data_nascimento"
                    value={formData.data_nascimento}
                    onChange={onChange}
                    placeholder="00/00/0000"
                    autoComplete="off"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="foto">Foto</label>
                <input
                    id="foto"
                    type="file"
                    name="foto"
                    onChange={onChange}
                    accept="image/*"
                />
                {formData.foto?.name && (
                    <span className="file-name">{formData.foto.name}</span>
                )}
                {photoPreview && (
                    <img
                        className="form-photo-preview"
                        src={photoPreview}
                        alt="Prévia da foto selecionada"
                    />
                )}
                {isEditing && !formData.foto?.name && (
                    <span className="file-name">Selecione uma nova foto para substituir a atual.</span>
                )}
            </div>

            <button
                className="submit-button"
                type="submit"
                disabled={isSubmitting}
            >
                {isSubmitting
                    ? "Salvando..."
                    : isEditing
                      ? "Salvar alterações"
                      : "Cadastrar usuário"}
            </button>
        </form>
    );
}
