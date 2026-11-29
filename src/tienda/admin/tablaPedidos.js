import { formatearFecha } from "./tablaUsuarios.js";

function nombreDelCliente(clienteId, usuarios) {
    const cliente = usuarios.find(usuario => usuario.id === clienteId);
    return cliente ? `${cliente.nombre} ${cliente.apellido ?? ""}` : "—";
}

export function pintarTablaPedidos(pedidos, usuarios) {
    const contenedor = document.getElementById("lista-pedidos");

    if (pedidos.length === 0) {
        contenedor.innerHTML = `<p class="text-muted">Aún no hay pedidos.</p>`;
        return;
    }

    const recientesPrimero = [...pedidos].sort((a, b) => b.id - a.id);
    let filas = "";

    for (const pedido of recientesPrimero) {
        filas += `
            <tr>
                <td>#${pedido.id}</td>
                <td>${nombreDelCliente(pedido.clienteId, usuarios)}</td>
                <td>${formatearFecha(pedido.fecha_pedido)}</td>
                <td>${pedido.direccion_entrega}</td>
                <td>$${pedido.total_pedido.toLocaleString("es-CO")}</td>
                <td>${pedido.estado}</td>
            </tr>
        `;
    }

    contenedor.innerHTML = `
        <h2 class="h4 mb-3">Pedidos</h2>
        <table class="table">
            <thead>
                <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Dirección</th>
                    <th>Total</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>${filas}</tbody>
        </table>
    `;
}