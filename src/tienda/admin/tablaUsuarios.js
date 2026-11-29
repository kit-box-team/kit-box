
export function textoOGuion(valor) {
    return valor || "—";
}

export function formatearFecha(fechaIso) {
    if (!fechaIso) {
        return "—";
    }
    return new Date(fechaIso).toLocaleDateString("es-CO");
}

export function pintarUsuarios(usuarios) {
    const contenedor = document.getElementById("lista-usuarios");
    if (usuarios.length === 0) {
    contenedor.innerHTML = `<p class="text-muted">No se encontraron usuarios.</p>`
    return
    }       
    let filas = "";

    for (const usuario of usuarios) {
        filas += `
            <tr>
                <td>${usuario.id}</td>
                <td>${usuario.nombre} ${usuario.apellido ?? ""}</td>
                <td>${usuario.correo}</td>
                <td>${textoOGuion(usuario.telefono)}</td>
                <td>${usuario.rol}</td>
                <td>${formatearFecha(usuario.fechaRegistro)}</td>
            </tr>
        `;
    }

    contenedor.innerHTML = `
        <h2 class="h4 mb-3">Usuarios</h2>
        <table class="table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Teléfono</th>
                    <th>Rol</th>
                    <th>Registro</th>
                </tr>
            </thead>
            <tbody>${filas}</tbody>
        </table>
    `;
}