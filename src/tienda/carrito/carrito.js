//import { mostrarMensajeAdvertencia } from "./agr-carrito.js";

const botonCrearPedido = document.getElementById("boton-realizar-pedido");
const popUp = document.getElementById("carrito-pedido");
const botonConfirmar = document.getElementById("pedido-confirmado")
const botonRechazar = document.getElementById("pedido-rechazado")


function obtenerSesion() {
  const sesionUsuario = JSON.parse(localStorage.getItem("kitbox_sesion"))
  const token = localStorage.getItem("kitbox_token")
  return { sesionUsuario, token }
}

// obtenerSesion();
//   console.log(sesionUsuario)

botonCrearPedido.addEventListener("click", () => {
  popUp.style.display = "inline-block"
})

botonConfirmar.addEventListener("click", async () => {
  const carrito = JSON.parse(localStorage.getItem("kitbox_carrito")) || [];
  if (carrito.length === 0) {
    alert("El carrito está vacío. Agrega productos antes de realizar el pedido.");
    return;
  }

  const { sesionUsuario } = obtenerSesion();
  if (!sesionUsuario) {
    alert("Debes iniciar sesión")
    return
  }

  try {
    await realizarPedido(carrito, sesionUsuario.clienteId)
  } catch (error) {
    console.error(error)
  }
})

botonRechazar.addEventListener("click", () => {
  popUp.style.display = "none"
})


// Aquí puedes agregar la lógica para crear el pedido, como enviar los datos al servidor
// Por ejemplo, podrías hacer una solicitud fetch para enviar el carrito al backend

async function realizarPedido(carrito, idUsuario) {

  const { sesionUsuario, token } = obtenerSesion();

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
    throw new Error("Error al crear el detalle del pedido: " + response.status)
  }
  console.log("Paso por POST de detalle pedido")



}
}
// function mostrarAlertaConfirmarPedido(){
//   popUp.innerHTML = ``
// }

