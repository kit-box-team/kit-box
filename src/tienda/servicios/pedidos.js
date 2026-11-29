import { API_URL } from "../../js/config.js";

export async function obtenerPedidos(token) {
    const response = await fetch(`${API_URL}/api/pedidos?size=100`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    if (!response.ok) {
        throw new Error("Error al cargar los pedidos: " + response.status);
    }

    const pagina = await response.json();
    return pagina.content;
}