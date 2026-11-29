// ===================================================================================
// SESIÓN DEL USUARIO: localStorage de la sesión
// ===================================================================================
// Estas funciones antes estaban dentro de validacionesLogin.js, pero ese archivo solo
// se carga en la página de login. Aquí quedan para TODAS las páginas, porque las usan:
// - el login (validacionesLogin.js), para iniciar sesión
// - el header (header.js), para mostrar quién está conectado y cerrar sesión
// Por eso este archivo se carga en cada página ANTES de components.js.

// Clave donde se guarda quién tiene la sesión abierta
const CLAVE_SESION = "kitbox_sesion";
const RUTA_INICIO = new URL("../index.html", document.currentScript.src).href;
// Clave de la "notita" para saludar una sola vez después de iniciar sesión.
// Va en sessionStorage: se borra sola cuando se cierra el navegador.
const CLAVE_SALUDO_PENDIENTE = "kitbox_saludo_pendiente";

// 1. Guardar la sesión. OJO: nunca guardar la contraseña
function guardarSesion(usuario) {
    const sesion = {
        id: usuario.id || null,
        nombreCompleto: usuario.nombreCompleto,
        correo: usuario.correo,
        direccion: usuario.direccion,
        rol: usuario.rol || "CLIENTE",
        fechaInicio: new Date().toISOString()
    };

    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    return sesion;
}

// 2. Leer la sesión guardada (null si nadie ha iniciado sesión)
function obtenerSesion() {
    const sesionGuardada = localStorage.getItem(CLAVE_SESION);

    if (sesionGuardada === null) {
        return null;
    }

    try {
        return JSON.parse(sesionGuardada);
    } catch (error) {
        console.error("No se pudo leer la sesión guardada.", error);
        return null;
    }
}

// 3. Saber si hay alguien con la sesión abierta
function haySesionActiva() {
    return obtenerSesion() !== null;
}

// 4. Cerrar la sesión
function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
    localStorage.removeItem("kitbox_token");
    window.location.href = RUTA_INICIO;
}

// 5. Sacar el primer nombre de la persona: "Dayana Marcela Vallejo" -> "Dayana" ("" si no hay nombre)
//    La usan el header ("Hola, Dayana") y el pop-up de bienvenida ("¡Bienvenido a Kit-Box, Dayana!")
function obtenerPrimerNombre(nombreCompleto) {
    const palabras = (nombreCompleto || "").trim().split(/\s+/).filter(Boolean);
    return palabras.length > 0 ? palabras[0] : "";
}

// 6. Dejar la notita de "salúdala" (la deja el login justo antes de llevar al inicio)
function marcarSaludoPendiente() {
    sessionStorage.setItem(CLAVE_SALUDO_PENDIENTE, "si");
}

// 7. Leer la notita y botarla, para que el saludo salga UNA sola vez.
//    Devuelve true si había saludo pendiente.
function tomarSaludoPendiente() {
    const haySaludo = sessionStorage.getItem(CLAVE_SALUDO_PENDIENTE) !== null;
    sessionStorage.removeItem(CLAVE_SALUDO_PENDIENTE);
    return haySaludo;
}
