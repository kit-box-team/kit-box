import { productos, cargarProductosIniciales, eliminarProducto } from "./lista.js"  //se agrega productos
import { pintarProductos, pintarProducto } from "./tabla.js"
import { agregarProducto } from "../servicios/productos.js"  //se agrega productos
import { API_URL } from "../../js/config.js";
import { obtenerClientes } from "../servicios/clientes.js"
import { pintarUsuarios } from "./tablaUsuarios.js"
import { obtenerPedidos } from "../servicios/pedidos.js"
import { pintarTablaPedidos } from "./tablaPedidos.js"
// Esperamos a que el HTML esté disponible.
document.addEventListener("DOMContentLoaded", async () => {
    const formulario = document.getElementById("formulario-producto");

    if (!formulario) {
        console.error("No se encontró el formulario de productos.");
        return;
    }

    // Cargamos los productos iniciales.
    await cargarProductosIniciales();
    pintarProductos(productos);
    activarBotonEliminar();

    // Capturamos el envío del formulario.
    formulario.addEventListener("submit", async (event) => {
        event.preventDefault();

        // Obtenemos los valores de los campos.
        const formData = new FormData(formulario);

        // Construimos el objeto producto.
        const producto = {
            nombre: formData.get("nombre").trim(),
            descripcion: formData.get("descripcion").trim(),
            precio: Number(formData.get("precio")),
            imagen: formData.get("imagen").trim(),
            stock: Number(formData.get("stock")),
            categoria: formData.get("categoria"),
            destacado: formData.get("destacado") === "true"
        };

        // Validación básica.
        if (
            !producto.nombre ||
            !producto.descripcion ||
            !producto.imagen ||
            !producto.categoria ||
            !Number.isFinite(producto.precio) ||
            producto.precio < 0 ||
            !Number.isInteger(producto.stock) ||
            producto.stock < 0
        ) {
            console.error("Revisa los datos del producto.");
            return;
        }

        //const productos = await obtenerProductos(); // Obtenemos la lista actualizada de productos desde la API

        // Agregamos el producto a la lista.
        const result = await agregarProducto(producto);
        
        productos.push(result); // Agregamos el producto devuelto por la API a la lista de productos
        pintarProductos(productos);
        activarBotonEliminar();

        // Limpiamos el formulario.
        formulario.reset();

        console.log("Producto agregado correctamente.");
    });
});

function activarBotonEliminar() {

    const botonesEliminar = document.querySelectorAll(".boton-eliminar");

    botonesEliminar.forEach((boton) => {
        boton.addEventListener("click", async () => {
            try {
                await eliminarProducto(boton.dataset.id);
                pintarProductos(productos);
                activarBotonEliminar();
            } catch (error) {
                console.error("No se pudo eliminar el producto ", error)
            }
        })
    })
}

const botonBuscarProducto = document.getElementById("boton-buscar-tabla")
const idBuscado = document.getElementById("buscar-producto-id")

botonBuscarProducto.addEventListener("click", async () => {
    const id = idBuscado.value

    const response = await fetch(`${API_URL}/api/productos/${id}`)

    if (!response.ok) {
        throw new Error("Error al buscar el producto: " + response.status)
    }

    const producto = await response.json()
    pintarProducto(producto)
})

const formularioActualizar = document.getElementById("formulario-actualizar")
const idActualizar = document.getElementById("buscar-id")
const botonBuscar = document.getElementById("boton-buscar")
const { sesionUsuario, token } = obtenerSesionCarrito();

let idProductoEditando = null

botonBuscar.addEventListener("click", async () => {

    const id = idActualizar.value
    const response = await fetch(`${API_URL}/api/productos/${id}`)

    if (!response.ok) {
        throw new Error("Error al buscar el producto: " + response.status)
    }

    const producto = await response.json()
    idProductoEditando = id
    document.getElementById("act-nombre").value = producto.nombre
    document.getElementById("act-descripcion").value = producto.descripcion
    document.getElementById("act-precio").value = producto.precio
    document.getElementById("act-imagen").value = producto.imagen
    document.getElementById("act-stock").value = producto.stock
    document.getElementById("act-categoria").value = producto.categoria
    document.getElementById("act-destacado").value = producto.destacado

    console.log(producto)
})

// -------------------------- FUNCION ACTUALIZAR PRODUCTO --------------------------------

formularioActualizar.addEventListener("submit", async (e) => {
    e.preventDefault()

    if (idProductoEditando === null) {
        console.error("Primero busca un producto por id.")
        return
    }

    const productoActualizado = {
        nombre: document.getElementById("act-nombre").value.trim(),
        descripcion: document.getElementById("act-descripcion").value.trim(),
        precio: Number(document.getElementById("act-precio").value),
        imagen: document.getElementById("act-imagen").value.trim(),
        stock: Number(document.getElementById("act-stock").value),
        categoria: document.getElementById("act-categoria").value,
        destacado: document.getElementById("act-destacado").value === "true"
    }

    const response = await fetch(`${API_URL}/api/productos/${idProductoEditando}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json", "Authorization": `Bearer ${token}`},
        body: JSON.stringify(productoActualizado)
    })

    if (!response.ok) {
        throw new Error("Error al actualizar el producto: " + response.status)
    }

    console.log("Producto actualizado", await response.json())
    location.reload()
})

function obtenerSesionCarrito() {
  const sesionUsuario = JSON.parse(localStorage.getItem("kitbox_sesion"))
  const token = localStorage.getItem("kitbox_token")
  return { sesionUsuario, token }
}

let usuarios = []

async function cargarUsuariosAdmin() {
    try {
        usuarios = await obtenerClientes(token)
        pintarUsuarios(usuarios)
    } catch (error) {
        console.error(error)
        document.getElementById("lista-usuarios").innerHTML =
            `<p class="text-danger">No pudimos cargar los usuarios.</p>`
    }
}

const campoCorreo = document.getElementById("buscar-usuario-correo")
const botonBuscarUsuario = document.getElementById("boton-buscar-usuario")

function buscarUsuarios() {
    const texto = campoCorreo.value.trim().toLowerCase()
    const resultado = usuarios.filter(usuario =>
        usuario.correo.toLowerCase().includes(texto)
    )
    pintarUsuarios(resultado)
}

botonBuscarUsuario.addEventListener("click", buscarUsuarios)
campoCorreo.addEventListener("input", buscarUsuarios)


async function cargarPedidos() {
    try {
        const pedidos = await obtenerPedidos(token)
        pintarTablaPedidos(pedidos, usuarios)
    } catch (error) {
        console.error(error)
        document.getElementById("lista-pedidos").innerHTML =
            `<p class="text-danger">No pudimos cargar los pedidos.</p>`
    }
}

async function iniciarPanelUsuariosYPedidos() {
    await cargarUsuariosAdmin()
    await cargarPedidos()
}



iniciarPanelUsuariosYPedidos()

obtenerPedidos(token).then(console.log)