//import { mostrarMensajeAdvertencia } from "./agr-carrito.js";

const botonCrearPedido = document.getElementById("boton-realizar-pedido");
const popUp = document.getElementById("pedido-popup");
const botonConfirmar = document.getElementById("pedido-confirmado")
const botonRechazar = document.getElementById("pedido-rechazado")
const modalPedido = new bootstrap.Modal(popUp);


function obtenerSesionCarrito() {
  const sesionUsuario = JSON.parse(localStorage.getItem("kitbox_sesion"))
  const token = localStorage.getItem("kitbox_token")
  return { sesionUsuario, token }
}

async function obtenerApiUrl() {
  const { API_URL } = await import("../../js/config.js");
  return API_URL;
}


botonCrearPedido.addEventListener("click", () => {
  modalPedido.show();
})

botonConfirmar.addEventListener("click", async () => {
  const carrito = JSON.parse(localStorage.getItem("kitbox_carrito")) || [];
  if (carrito.length === 0) {
    alert("El carrito está vacío. Agrega productos antes de realizar el pedido.");
    return;
  }

  const { sesionUsuario } = obtenerSesionCarrito();
  if (!sesionUsuario) {
    alert("Debes iniciar sesión")
    return
  }

  try {
    modalPedido.hide();
    await realizarPedido(carrito, sesionUsuario.clienteId)
  } catch (error) {
    console.error(error)
  }
})

botonRechazar.addEventListener("click", () => {
  modalPedido.hide();
})


async function realizarPedido(carrito, idUsuario) {
  const API_URL = await obtenerApiUrl();
  const { sesionUsuario, token } = obtenerSesionCarrito();

  const pedidoBody = {
    total_pedido: 0,
    direccion_entrega: sesionUsuario.direccion,
    clienteId: Number(sesionUsuario.id)
  }

  popUp.style.display = "block"

  const response = await fetch(`${API_URL}/api/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: JSON.stringify(pedidoBody)
  })

  if (!response.ok) {
    throw new Error("Error al crear el pedido: " + response.status)
  }
  console.log("Paso por POST de pedido")

  const idPedido = await response.json()
  console.log(idPedido.id)

  /* -------------------------- DETALLE PEDIDO ---------------------------- */

  for (const item of carrito) {
    const detallePedidoBody = {
      productoId: item.id,
      cantidad: item.cantidad
    }

    const responseDetalle = await fetch(`${API_URL}/api/detalles-pedido/pedido/${idPedido.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(detallePedidoBody)
    })

    if (!responseDetalle.ok) {
      throw new Error("Error al crear el detalle del pedido: " + responseDetalle.status)
    }
    console.log("Paso por POST de detalle pedido")
  }
  localStorage.removeItem("kitbox_carrito");
  renderizarCarrito();
  actualizarContadorCarrito();
  await cargarPedidos()
}


async function obtenerPedidos(token){
  const API_URL = await obtenerApiUrl();
   const response = await fetch (`${API_URL}/api/pedidos?size=100`, {
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
  }) 
  if (!response.ok) {
    throw new Error("Error al cargar todos los pedidos: " + response.status)
  }
  const productos = await response.json()
  return productos.content;
}

async function obtenerPedidosUsuario (token, idUsuario){
  
  const pedidosUsuario = await obtenerPedidos(token)
  return pedidosUsuario.filter(pedido => pedido.clienteId === idUsuario)
}

async function crearTarjetaPedido(pedido, token) {
  const detalles = await obtenerDetalles(pedido.id, token)

  const lineas = await Promise.all(
    detalles.map(async (detalle) => {
      const producto = await obtenerProducto(detalle.productoId, token)
      return `<p class="pedido-producto">${producto.nombre} x ${detalle.cantidad}</p>`
    })
  )

  return `
    <div class="pedido-card">
      <div class="pedido-header">
        <span class="pedido-numero">Pedido #${pedido.id}</span>
        <span class="pedido-estado">${pedido.estado}</span>
      </div>
      ${lineas.join("")}
      <p class="pedido-fecha">${pedido.fecha_pedido}</p>
      <p class="pedido-direccion">${pedido.direccion_entrega}</p>
      <p class="pedido-total">Total: $${pedido.total_pedido}</p>
    </div>
  `
}

async function pintarPedidos(pedidos, token) {
  const contenedor = document.getElementById("pedidos-contenedor")

  const tarjetas = await Promise.all(
    pedidos.map(pedido => crearTarjetaPedido(pedido, token))
  )

  contenedor.innerHTML = tarjetas.join("")
}

function mostrarMensajePedidos(texto, clase) {
  const contenedor = document.getElementById("pedidos-contenedor")
  contenedor.innerHTML = `<p class="${clase}" role="status">${texto}</p>`
}

async function cargarPedidos() {
  try {
    const { sesionUsuario, token } = obtenerSesionCarrito();
    const pedidosUsuario = await obtenerPedidosUsuario(token, sesionUsuario.id)

    if (pedidosUsuario.length === 0) {
      mostrarMensajePedidos("Aún no tienes pedidos. ¡Explora el catálogo y arma tu primer kit!", "pedidos-vacio")
      return
    }

    await pintarPedidos(pedidosUsuario, token)
  } catch (error) {
    console.error(error)
    mostrarMensajePedidos("No pudimos cargar tus pedidos. Intenta recargar la página.", "pedidos-error")
  }
}

cargarPedidos();

async function obtenerDetalles (pedidoId, token){
  const API_URL = await obtenerApiUrl();
  const response = await fetch(`${API_URL}/api/detalles-pedido/pedido/${pedidoId}`, {
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
  }) 
  if (!response.ok) {
    throw new Error("Error al cargar el detalle de los pedidos: " + response.status)
  }
  return await response.json()
}

async function obtenerProducto(productoId, token){
  const API_URL = await obtenerApiUrl();
  const response = await fetch(`${API_URL}/api/productos/${productoId}`, {
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
  }) 
  if (!response.ok) {
    throw new Error("Error al cargar el producto: " + response.status)
  }
  return await response.json()
}