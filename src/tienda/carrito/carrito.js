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

// obtenerSesion();
//   console.log(sesionUsuario)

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
    await realizarPedido(carrito, sesionUsuario.clienteId)
    modalPedido.hide();
  } catch (error) {
    console.error(error)
  }
})

botonRechazar.addEventListener("click", () => {
  modalPedido.hide();
})


// Aquí puedes agregar la lógica para crear el pedido, como enviar los datos al servidor
// Por ejemplo, podrías hacer una solicitud fetch para enviar el carrito al backend

async function realizarPedido(carrito, idUsuario) {

  const { sesionUsuario, token } = obtenerSesionCarrito();

  const pedidoBody = {
    total_pedido: 0,
    direccion_entrega: sesionUsuario.direccion,
    clienteId: Number(sesionUsuario.id)
  }

  console.log(token)

  console.log((sesionUsuario.id))

  popUp.style.display = "block"

  const response = await fetch("http://localhost:8080/api/pedidos", {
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

  //const carrito = JSON.parse(localStorage.getItem("kitbox_carrito")) || [];
  for (const item of carrito) {
    const detallePedidoBody = {
      productoId: item.id,
      cantidad: item.cantidad
    }


  const responseDetalle = await fetch(`http://localhost:8080/api/detalles-pedido/pedido/${idPedido.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: JSON.stringify(detallePedidoBody)
  })

  if (!responseDetalle.ok) {
    throw new Error("Error al crear el detalle del pedido: " + responseDetalle.status)
  }
  console.log("Paso por POST de detalle pedido")

  location.reload()

}
}
// function mostrarAlertaConfirmarPedido(){
//   popUp.innerHTML = ``
// }

async function obtenerPedidos(token){
   const response = await fetch ("http://localhost:8080/api/pedidos?size=100", {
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

async function pintarPedidos(pedidos, token) {
  const contenedor = document.getElementById("pedidos-contenedor")
  contenedor.innerHTML = ""

  for (const pedido of pedidos) {
    const detalles = await obtenerDetalles(pedido.id, token)

    let productosHTML = ""
    for (const detalle of detalles) {
      const producto = await obtenerProducto(detalle.productoId, token)
      productosHTML += `<p class="pedido-producto">${producto.nombre} x ${detalle.cantidad}</p>`
    }

    contenedor.innerHTML += `
      <div class="pedido-card">
        <div class="pedido-header">
          <span class="pedido-numero">Pedido #${pedido.id}</span>
          <span class="pedido-estado">${pedido.estado}</span>
        </div>
        ${productosHTML}
        <p class="pedido-fecha">${pedido.fecha_pedido}</p>
        <p class="pedido-direccion">${pedido.direccion_entrega}</p>
        <p class="pedido-total">Total: $${pedido.total_pedido}</p>
      </div>
    `
  }
}

async function cargarPedidos (){

  const { sesionUsuario, token } = obtenerSesionCarrito();
  const pedidosUsuario = await obtenerPedidosUsuario(token, sesionUsuario.id)
  await pintarPedidos(pedidosUsuario, token)
}

cargarPedidos();

async function obtenerDetalles (pedidoId, token){
  const response = await fetch(`http://localhost:8080/api/detalles-pedido/pedido/${pedidoId}`, {
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
  }) 
  if (!response.ok) {
    throw new Error("Error al cargar el detalle de los pedidos: " + response.status)
  }
  return await response.json()
}

async function obtenerProducto(productoId, token){
  const response = await fetch(`http://localhost:8080/api/productos/${productoId}`, {
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
  }) 
  if (!response.ok) {
    throw new Error("Error al cargar el producto: " + response.status)
  }
  return await response.json()
}