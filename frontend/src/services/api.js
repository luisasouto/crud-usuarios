import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

export function createUsuario(usuario) {
    return api.post("/usuarios", usuario);
}

export function updateUsuario(id, usuario) {
    return api.put(`/usuarios/${id}`, usuario);
}

export function deleteUsuario(id) {
    return api.delete(`/usuarios/${id}`);
}

export function getUsuarios() {
    return api.get("/usuarios");
}

export default api;
