// ===== Cantidades del carrito: botones + y − =====
// Usa obtenerCarrito() y actualizarCantidad() de localStorage.js
// y renderizarCarrito() de render.js.
// Por eso en carrito.html este archivo se carga de último.

const CANTIDAD_MINIMA = 1;

// Calcula la nueva cantidad según el botón que se tocó,
// sin bajar del mínimo ni pasar del stock disponible.
function calcularNuevaCantidad(producto, accion) {
    const cantidadActual = Number(producto.cantidad);
    const stock = Number(producto.stock);
    const tieneStock = Number.isFinite(stock) && stock > 0; // si no hay dato de stock, no ponemos tope

    if (accion === "aumentar") {
        if (tieneStock && cantidadActual >= stock) {
            return cantidadActual; // ya no hay más unidades disponibles
        }
        return cantidadActual + 1;
        
    }

    if (accion === "disminuir") {
        if (cantidadActual <= CANTIDAD_MINIMA) {
            return cantidadActual; // para quitarlo del todo está el botón de eliminar
        }
        return cantidadActual - 1;
        
    }

    return cantidadActual;
}

// Se ejecuta con cualquier clic dentro de la lista del carrito
function manejarClickCantidad(evento) {
    // 1. ¿Lo que se tocó es (o está dentro de) un botón + o −?
    const boton = evento.target.closest('[data-accion="aumentar"], [data-accion="disminuir"]');
    if (!boton) {
        return; // fue otro clic, no hacemos nada
    }

    // 2. Saber qué producto es y qué botón se usó
    const id = boton.dataset.id;
    const accion = boton.dataset.accion;

    // 3. Buscar el producto en el carrito guardado
    const producto = obtenerCarrito().find(item => String(item.id) === String(id));
    if (!producto) {
        return;
    }

    // 4. Calcular la cantidad nueva y, si no cambió, no hacer nada
const nuevaCantidad = calcularNuevaCantidad(producto, accion);
if (nuevaCantidad === Number(producto.cantidad)) {
    if (accion === "disminuir") {
        mostrarMensajeAdvertencia("La cantidad mínima es 1. Si no lo quieres, usa Eliminar.");
    } else {
        mostrarMensajeAdvertencia(`Solo hay ${producto.stock} unidades disponibles de este kit.`);
    }
    return;
}

    // 5. Guardar y volver a pintar (actualiza cantidad, subtotal y total)
    actualizarCantidad(id, nuevaCantidad);
    renderizarCarrito();

    //Actualiza el contador del carrito
    actualizarContadorCarrito();
}

// Un solo listener en el contenedor (delegación de eventos):
// funciona aunque las tarjetas se borren y se vuelvan a pintar.
// ==========================================
// GESTIÓN DE CLICS EN EL CARRITO (+, − y ELIMINAR)
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const lista = document.getElementById("lista-carrito");

    if (!lista) {
        console.error("No se encontró el contenedor lista-carrito");
        return;
    }

    // Un solo listener en el contenedor (Delegación de eventos)
    lista.addEventListener("click", (e) => {
        
        // 1. ¿Se tocó un botón de Aumentar o Disminuir?
        const botonCantidad = e.target.closest('[data-accion="aumentar"], [data-accion="disminuir"]');
        if (botonCantidad) {
            const id = botonCantidad.dataset.id;
            const accion = botonCantidad.dataset.accion;
            
            const producto = obtenerCarrito().find(item => String(item.id) === String(id));
            if (!producto) return;

            const nuevaCantidad = calcularNuevaCantidad(producto, accion);
            if (nuevaCantidad === Number(producto.cantidad)) {
                if (accion === "disminuir") {
                    mostrarMensajeAdvertencia("Cantidad mínima", "Si no lo quieres, usa Eliminar.");                
                } else {
                    mostrarMensajeAdvertencia("Stock máximo", `Solo hay ${producto.stock} unidades disponibles de este kit.`);
                }
                return;
            }

            actualizarCantidad(id, nuevaCantidad);
            renderizarCarrito();
            actualizarContadorCarrito();
            return; 
        }

        // 2. ¿Se tocó el botón de Eliminar?
        // 2. ¿Se tocó el botón de Eliminar?
        const botonEliminar = e.target.closest('[data-accion="eliminar"]');
        if (botonEliminar) {

            const idProducto = botonEliminar.dataset.id;
            if (!idProducto) {
                console.error("El ID del producto es nulo. Revisa el atributo data-id en tu HTML.");
                return;
            }

            const carrito = obtenerCarrito();
            const producto = carrito.find(item => String(item.id) === String(idProducto));
            const carritoActualizado = carrito.filter(item => String(item.id) !== String(idProducto));

            guardarCarrito(carritoActualizado);
            renderizarCarrito();
            actualizarContadorCarrito();

            if (producto) {
                mostrarMensajeEliminado(producto.nombre);
            }
            return;
        }
    });
});