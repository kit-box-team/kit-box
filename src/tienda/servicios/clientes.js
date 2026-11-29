import { API_URL } from "../../js/config.js";

export async function obtenerClientes(token) {
    const response = await fetch(`${API_URL}/api/cliente`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (!response.ok) {
        throw new Error("Error al cargar los usuarios: " + response.status);
    }

    return await response.json();
}