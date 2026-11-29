// 3. Crear el objeto del usuario con los campos del formulario (modelo JSON)
const formulario = document.getElementById("formulario-crear-cuenta");

async function enviarUsuario() {     

        const formData = new FormData(formulario);

                const usuario1 = {
                nombre: formData.get("nombre").trim(),
                apellido: formData.get("apellido").trim(),
                telefono: (formData.get("telefono")),
                correo: formData.get("correo").trim(),
                direccion: (formData.get("direccion")),
                contrasenia: formData.get("contrasenia"),
            };

    const { API_URL } = await import("../js/config.js");
    const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuario1)
    });

    const mensaje = await response.text();

    if (!response.ok) {
        throw new Error(mensaje);
    }

    return mensaje;

}
